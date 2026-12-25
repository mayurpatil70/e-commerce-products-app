package in.haatway.catalog;

import in.haatway.common.ApiException;
import in.haatway.common.Db;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class CatalogService {
    private static final int PAGE_SIZE = 24;

    /** The columns every product card needs. */
    public static final String CARD = """
            SELECT p.id, p.slug, p.name, p.brand, p.price, p.mrp, p.image_url, p.moment, p.sold_count,
                   c.name AS category_name, c.slug AS category_slug,
                   EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.active AND v.stock > 0) AS in_stock,
                   (SELECT count(*) FROM reviews r WHERE r.product_id = p.id) AS review_count,
                   (SELECT round(avg(r.rating), 1) FROM reviews r WHERE r.product_id = p.id) AS rating
            FROM products p JOIN categories c ON c.id = p.category_id
            """;

    private final Db db;

    public CatalogService(Db db) {
        this.db = db;
    }

    public List<Map<String, Object>> categories() {
        return db.list("""
                SELECT c.id, c.slug, c.name, c.image_url, c.sort_order,
                       (SELECT count(*) FROM products p WHERE p.category_id = c.id AND p.active) AS product_count
                FROM categories c ORDER BY c.sort_order, c.name""");
    }

    public Map<String, Object> search(String category, String moment, String q, String size, Integer min, Integer max,
                                      boolean inStock, boolean onSale, String sort, int page) {
        List<Object> params = new ArrayList<>();
        StringBuilder where = new StringBuilder(" WHERE p.active");
        if (has(category)) {
            where.append(" AND c.slug = :category");
            add(params, "category", category);
        }
        if (has(moment)) {
            where.append(" AND p.moment = :moment");
            add(params, "moment", moment);
        }
        if (has(q)) {
            String[] words = q.trim().split("\\s+");
            for (int i = 0; i < Math.min(words.length, 6); i++) {
                where.append(" AND (p.name || ' ' || p.brand || ' ' || c.name || ' ' || p.moment || ' ' || p.description) ILIKE :w").append(i);
                add(params, "w" + i, like(words[i]));
            }
        }
        if (has(size)) {
            where.append(" AND EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.active AND v.stock > 0 AND v.label = :size)");
            add(params, "size", size);
        }
        if (min != null) {
            where.append(" AND p.price >= :min");
            add(params, "min", min);
        }
        if (max != null) {
            where.append(" AND p.price <= :max");
            add(params, "max", max);
        }
        if (inStock) {
            where.append(" AND EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.active AND v.stock > 0)");
        }
        if (onSale) {
            where.append(" AND p.mrp > p.price");
        }
        String order = switch (sort == null ? "" : sort) {
            case "price-low" -> " ORDER BY p.price, p.id";
            case "price-high" -> " ORDER BY p.price DESC, p.id";
            case "discount" -> " ORDER BY (p.mrp - p.price)::numeric / p.mrp DESC, p.id";
            case "popular" -> " ORDER BY p.sold_count DESC, p.id DESC";
            default -> " ORDER BY p.created_at DESC, p.id DESC";
        };
        long total = db.number("SELECT count(*) FROM products p JOIN categories c ON c.id = p.category_id" + where, params.toArray());
        int safePage = Math.min(Math.max(page, 1), 10_000);
        add(params, "limit", PAGE_SIZE);
        add(params, "offset", (safePage - 1) * PAGE_SIZE);
        var items = db.list(CARD + where + order + " LIMIT :limit OFFSET :offset", params.toArray());
        return Map.of("items", items, "total", total, "page", safePage,
                "pages", Math.max(1, (total + PAGE_SIZE - 1) / PAGE_SIZE));
    }

    /** Sizes that can be filtered on, optionally inside one category. */
    public List<String> sizes(String category) {
        String sql = """
                SELECT v.label FROM product_variants v JOIN products p ON p.id = v.product_id
                JOIN categories c ON c.id = p.category_id
                WHERE p.active AND v.active AND v.label <> 'Standard'""";
        String end = " GROUP BY v.label ORDER BY min(v.sort_order), v.label";
        return has(category)
                ? db.column(String.class, sql + " AND c.slug = :category" + end, "category", category)
                : db.column(String.class, sql + end);
    }

    public Map<String, Object> product(String slug) {
        Map<String, Object> product = db.one("This product is no longer available.",
                CARD.replace("p.moment,", "p.moment, p.description, p.details, p.category_id,")
                        + " WHERE p.slug = :slug AND p.active", "slug", slug);
        long id = Db.longOf(product, "id");
        product.put("images", db.column(String.class,
                "SELECT url FROM product_images WHERE product_id = :id ORDER BY sort_order, id", "id", id));
        product.put("variants", db.list("""
                SELECT id, label, stock FROM product_variants
                WHERE product_id = :id AND active ORDER BY sort_order, id""", "id", id));
        product.put("reviews", db.list("""
                SELECT r.rating, r.body, r.created_at, split_part(u.name, ' ', 1) AS name
                FROM reviews r JOIN users u ON u.id = r.user_id
                WHERE r.product_id = :id ORDER BY r.created_at DESC LIMIT 50""", "id", id));
        product.put("related", db.list(CARD + """
                 WHERE p.active AND p.id <> :id AND p.category_id = :category
                ORDER BY p.sold_count DESC, p.id DESC LIMIT 4""", "id", id, "category", product.get("categoryId")));
        return product;
    }

    /** Only customers who received the product can review it. */
    public void review(long userId, long productId, int rating, String body) {
        boolean received = db.number("""
                SELECT count(*) FROM order_items i JOIN orders o ON o.id = i.order_id
                WHERE o.user_id = :user AND i.product_id = :product AND o.status = 'DELIVERED'""",
                "user", userId, "product", productId) > 0;
        if (!received) {
            throw new ApiException(403, "You can review a product after it is delivered to you.");
        }
        db.run("""
                INSERT INTO reviews (product_id, user_id, rating, body) VALUES (:product, :user, :rating, :body)
                ON CONFLICT (product_id, user_id) DO UPDATE SET rating = :rating, body = :body, created_at = now()""",
                "product", productId, "user", userId, "rating", rating, "body", body == null ? "" : body.trim());
    }

    public List<Map<String, Object>> wishlist(long userId) {
        return db.list(CARD + """
                 JOIN wishlist w ON w.product_id = p.id
                WHERE w.user_id = :user AND p.active ORDER BY w.created_at DESC""", "user", userId);
    }

    public void addToWishlist(long userId, long productId) {
        db.run("""
                INSERT INTO wishlist (user_id, product_id) SELECT :user, id FROM products WHERE id = :product
                ON CONFLICT DO NOTHING""", "user", userId, "product", productId);
    }

    public void removeFromWishlist(long userId, long productId) {
        db.run("DELETE FROM wishlist WHERE user_id = :user AND product_id = :product", "user", userId, "product", productId);
    }

    public static boolean has(String value) {
        return value != null && !value.isBlank();
    }

    public static String like(String word) {
        return "%" + word.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%";
    }

    public static void add(List<Object> params, Object... pair) {
        params.addAll(Arrays.asList(pair));
    }
}
