package in.mizaat.admin;

import in.mizaat.common.ApiException;
import in.mizaat.common.Db;
import java.text.Normalizer;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminCatalogService {
    private static final int MAX_PICTURE_BYTES = 3 * 1024 * 1024;

    private final Db db;

    public AdminCatalogService(Db db) {
        this.db = db;
    }

    // ---- Products ----

    public List<Map<String, Object>> products() {
        return db.list("""
                SELECT p.id, p.slug, p.name, p.brand, p.price, p.mrp, p.image_url, p.active, p.sold_count, c.name AS category_name,
                       (SELECT coalesce(sum(v.stock), 0) FROM product_variants v WHERE v.product_id = p.id AND v.active) AS stock
                FROM products p JOIN categories c ON c.id = p.category_id ORDER BY p.id DESC""");
    }

    public Map<String, Object> product(long id) {
        var product = db.one("Product not found.", "SELECT * FROM products WHERE id = :id", "id", id);
        product.put("images", db.column(String.class,
                "SELECT url FROM product_images WHERE product_id = :id ORDER BY sort_order, id", "id", id));
        product.put("variants", db.list(
                "SELECT label, stock FROM product_variants WHERE product_id = :id AND active ORDER BY sort_order, id", "id", id));
        return product;
    }

    @Transactional
    public long saveProduct(Long id, AdminCatalogController.Product b) {
        if (b.price() > b.mrp()) {
            throw ApiException.badRequest("The selling price cannot be more than the MRP.");
        }
        Object[] params = {"id", id, "name", b.name().trim(), "brand", clean(b.brand()), "category", b.categoryId(),
                "moment", clean(b.moment()), "description", clean(b.description()), "details", clean(b.details()),
                "mrp", b.mrp(), "price", b.price(), "image", clean(b.imageUrl()), "active", b.active(),
                "slug", id == null ? freeSlug("products", b.name()) : null};
        if (id == null) {
            id = db.number("""
                    INSERT INTO products (slug, name, brand, category_id, moment, description, details, mrp, price, image_url, active)
                    VALUES (:slug, :name, :brand, :category, :moment, :description, :details, :mrp, :price, :image, :active)
                    RETURNING id""", params);
        } else if (db.run("""
                UPDATE products SET name = :name, brand = :brand, category_id = :category, moment = :moment,
                       description = :description, details = :details, mrp = :mrp, price = :price, image_url = :image,
                       active = :active WHERE id = :id""", params) == 0) {
            throw ApiException.notFound("Product not found.");
        }

        db.run("DELETE FROM product_images WHERE product_id = :id", "id", id);
        List<String> images = b.images() == null ? List.of() : b.images();
        for (int i = 0; i < images.size(); i++) {
            String url = images.get(i);
            if (url == null || url.isBlank() || url.length() > 500 || !url.matches(AdminCatalogController.IMAGE)) {
                throw ApiException.badRequest(AdminCatalogController.IMAGE_HELP);
            }
            db.run("INSERT INTO product_images (product_id, url, sort_order) VALUES (:id, :url, :sort)", "id", id, "url", url, "sort", i);
        }

        // Sizes are matched by name. A removed size is hidden, not deleted, because old orders point to it.
        db.run("UPDATE product_variants SET active = FALSE WHERE product_id = :id", "id", id);
        Set<String> seen = new HashSet<>();
        int sort = 0;
        for (var v : b.variants()) {
            String label = v.label().trim();
            if (!seen.add(label.toLowerCase(Locale.ROOT))) {
                throw ApiException.badRequest("The size \"" + label + "\" is listed twice.");
            }
            // stockWas is what the form showed when it opened. Applying the difference keeps any sales made since.
            int change = v.stock() - (v.stockWas() == null ? v.stock() : v.stockWas());
            db.run("""
                    INSERT INTO product_variants (product_id, label, stock, sort_order) VALUES (:id, :label, :stock, :sort)
                    ON CONFLICT (product_id, label) DO UPDATE SET active = TRUE, sort_order = :sort,
                       stock = CASE WHEN :known THEN greatest(0, product_variants.stock + :change) ELSE :stock END""",
                    "id", id, "label", label, "stock", v.stock(), "sort", sort++, "known", v.stockWas() != null, "change", change);
        }
        return id;
    }

    @Transactional
    public void deleteProduct(long id) {
        if (db.number("SELECT count(*) FROM order_items WHERE product_id = :id", "id", id) > 0) {
            throw ApiException.conflict("This product is part of past orders. Hide it instead of deleting it.");
        }
        db.run("DELETE FROM products WHERE id = :id", "id", id);
    }

    // ---- Categories ----

    @Transactional
    public long saveCategory(Long id, AdminCatalogController.Category b) {
        if (id == null) {
            return db.number("INSERT INTO categories (slug, name, image_url, sort_order) VALUES (:slug, :name, :image, :sort) RETURNING id",
                    "slug", freeSlug("categories", b.name()), "name", b.name().trim(), "image", clean(b.imageUrl()), "sort", b.sortOrder());
        }
        if (db.run("UPDATE categories SET name = :name, image_url = :image, sort_order = :sort WHERE id = :id",
                "name", b.name().trim(), "image", clean(b.imageUrl()), "sort", b.sortOrder(), "id", id) == 0) {
            throw ApiException.notFound("Category not found.");
        }
        return id;
    }

    @Transactional
    public void deleteCategory(long id) {
        if (db.number("SELECT count(*) FROM products WHERE category_id = :id", "id", id) > 0) {
            throw ApiException.conflict("Move this category's products to another category first.");
        }
        db.run("DELETE FROM categories WHERE id = :id", "id", id);
    }

    // ---- Tours ----

    public List<Map<String, Object>> tours() {
        return db.list("""
                SELECT t.id, t.slug, t.title, t.destination, t.days, t.price, t.image_url, t.active,
                       (SELECT count(*) FROM departures d WHERE d.tour_id = t.id AND d.depart_on > (now() AT TIME ZONE 'Asia/Kolkata')::date) AS upcoming,
                       (SELECT count(*) FROM bookings b WHERE b.tour_id = t.id AND b.status <> 'CANCELLED') AS booking_count
                FROM tours t ORDER BY t.id DESC""");
    }

    public Map<String, Object> tour(long id) {
        var tour = db.one("Tour not found.", "SELECT * FROM tours WHERE id = :id", "id", id);
        tour.put("days", db.list("SELECT title, description FROM tour_days WHERE tour_id = :id ORDER BY day_no", "id", id));
        tour.put("departures", db.list(
                "SELECT depart_on, seats_total, seats_booked FROM departures WHERE tour_id = :id ORDER BY depart_on", "id", id));
        return tour;
    }

    @Transactional
    public long saveTour(Long id, AdminCatalogController.Tour b) {
        if (b.price() > b.mrp()) {
            throw ApiException.badRequest("The adult price cannot be more than the full price.");
        }
        Object[] params = {"id", id, "title", b.title().trim(), "destination", b.destination().trim(), "theme", b.theme(),
                "city", b.startCity().trim(), "days", b.days().size(), "mrp", b.mrp(), "price", b.price(), "child", b.childPrice(),
                "image", clean(b.imageUrl()), "summary", clean(b.summary()), "inclusions", clean(b.inclusions()),
                "exclusions", clean(b.exclusions()), "active", b.active(),
                "slug", id == null ? freeSlug("tours", b.title()) : null};
        if (id == null) {
            id = db.number("""
                    INSERT INTO tours (slug, title, destination, theme, start_city, days, mrp, price, child_price, image_url,
                                       summary, inclusions, exclusions, active)
                    VALUES (:slug, :title, :destination, :theme, :city, :days, :mrp, :price, :child, :image,
                            :summary, :inclusions, :exclusions, :active) RETURNING id""", params);
        } else if (db.run("""
                UPDATE tours SET title = :title, destination = :destination, theme = :theme, start_city = :city, days = :days,
                       mrp = :mrp, price = :price, child_price = :child, image_url = :image, summary = :summary,
                       inclusions = :inclusions, exclusions = :exclusions, active = :active WHERE id = :id""", params) == 0) {
            throw ApiException.notFound("Tour not found.");
        }

        db.run("DELETE FROM tour_days WHERE tour_id = :id", "id", id);
        int dayNo = 1;
        for (var day : b.days()) {
            db.run("INSERT INTO tour_days (tour_id, day_no, title, description) VALUES (:id, :no, :title, :description)",
                    "id", id, "no", dayNo++, "title", day.title().trim(), "description", clean(day.description()));
        }
        saveDepartures(id, b.departures());
        return id;
    }

    private void saveDepartures(long tourId, List<AdminCatalogController.Departure> departures) {
        Set<LocalDate> keep = new HashSet<>();
        for (var d : departures) {
            if (!keep.add(d.departOn())) {
                throw ApiException.badRequest("The date " + d.departOn() + " is listed twice.");
            }
        }
        for (var old : db.list("""
                SELECT d.id, d.depart_on, (SELECT count(*) FROM bookings b WHERE b.departure_id = d.id) AS bookings
                FROM departures d WHERE d.tour_id = :id FOR UPDATE OF d""", "id", tourId)) {
            if (!keep.contains(LocalDate.parse(Db.text(old, "departOn")))) {
                if (Db.longOf(old, "bookings") > 0) {
                    throw ApiException.conflict("The departure on " + old.get("departOn") + " has bookings, so it cannot be removed.");
                }
                db.run("DELETE FROM departures WHERE id = :id", "id", old.get("id"));
            }
        }
        for (var d : departures) {
            int saved = db.run("""
                    INSERT INTO departures (tour_id, depart_on, seats_total) VALUES (:tour, :date, :seats)
                    ON CONFLICT (tour_id, depart_on) DO UPDATE SET seats_total = :seats WHERE departures.seats_booked <= :seats""",
                    "tour", tourId, "date", d.departOn(), "seats", d.seatsTotal());
            if (saved == 0) {
                throw ApiException.conflict("More seats than that are already booked for " + d.departOn() + ".");
            }
        }
    }

    @Transactional
    public void deleteTour(long id) {
        if (db.number("SELECT count(*) FROM bookings WHERE tour_id = :id", "id", id) > 0) {
            throw ApiException.conflict("This tour has bookings. Hide it instead of deleting it.");
        }
        db.run("DELETE FROM tours WHERE id = :id", "id", id);
    }

    // ---- Coupons ----

    @Transactional
    public void saveCoupon(AdminCatalogController.Coupon b) {
        if ("PERCENT".equals(b.kind()) && b.value() > 90) {
            throw ApiException.badRequest("A percentage discount can be up to 90.");
        }
        db.run("""
                INSERT INTO coupons (code, kind, value, min_order, max_discount, usage_limit, once_per_customer, active, show_on_site, expires_on)
                VALUES (:code, :kind, :value, :min, :max, :limit, :once, :active, :show, :expires)
                ON CONFLICT (code) DO UPDATE SET kind = excluded.kind, value = excluded.value, min_order = excluded.min_order,
                   max_discount = excluded.max_discount, usage_limit = excluded.usage_limit,
                   once_per_customer = excluded.once_per_customer, active = excluded.active, show_on_site = excluded.show_on_site,
                   expires_on = excluded.expires_on""",
                "code", b.code(), "kind", b.kind(), "value", b.value(), "min", b.minOrder(), "max", b.maxDiscount(),
                "limit", b.usageLimit(), "once", b.oncePerCustomer(), "active", b.active(),
                "show", b.showOnSite(), "expires", b.expiresOn());
    }

    // ---- Pictures ----

    public String savePicture(byte[] data) {
        if (data.length > MAX_PICTURE_BYTES) {
            throw ApiException.badRequest("Use a picture smaller than 3 MB.");
        }
        UUID id = UUID.randomUUID();
        db.run("INSERT INTO media (id, content_type, data) VALUES (:id, :type, :data)", "id", id, "type", pictureType(data), "data", data);
        return "/api/media/" + id;
    }

    /** Looks at the file itself, not at what the browser claims it is. */
    private static String pictureType(byte[] d) {
        if (d.length > 12) {
            if ((d[0] & 0xFF) == 0xFF && (d[1] & 0xFF) == 0xD8) {
                return "image/jpeg";
            }
            if ((d[0] & 0xFF) == 0x89 && d[1] == 'P' && d[2] == 'N' && d[3] == 'G') {
                return "image/png";
            }
            if (d[0] == 'R' && d[1] == 'I' && d[2] == 'F' && d[3] == 'F' && d[8] == 'W' && d[9] == 'E' && d[10] == 'B' && d[11] == 'P') {
                return "image/webp";
            }
        }
        throw ApiException.badRequest("Use a JPG, PNG or WebP picture.");
    }

    private static String clean(String value) {
        return value == null ? "" : value.trim();
    }

    /** "Festive Kurta Set" becomes festive-kurta-set, with a number added if that is taken. */
    private String freeSlug(String table, String name) {
        String base = Normalizer.normalize(name, Normalizer.Form.NFD).toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (base.isEmpty()) {
            base = "item";
        }
        if (base.length() > 70) {
            base = base.substring(0, 70).replaceAll("-$", "");
        }
        String slug = base;
        for (int n = 2; db.number("SELECT count(*) FROM " + table + " WHERE slug = :slug", "slug", slug) > 0; n++) {
            slug = base + "-" + n;
        }
        return slug;
    }
}
