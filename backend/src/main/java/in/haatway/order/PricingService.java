package in.haatway.order;

import in.haatway.catalog.CatalogService;
import in.haatway.common.ApiException;
import in.haatway.common.Db;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/** Works out what a cart costs. The browser's own numbers are never trusted. */
@Service
public class PricingService {

    public record Line(long variantId, long productId, String slug, String name, String variantLabel, String imageUrl,
                       int price, int mrp, int qty, int stock, boolean available) {
    }

    public record Quote(List<Line> lines, int subtotal, int savings, int discount, int shipping, int total,
                        String couponCode, String couponError, int freeShippingAbove) {
        public boolean allAvailable() {
            return lines.stream().allMatch(Line::available);
        }
    }

    private final Db db;
    private final int freeShippingAbove;
    private final int shippingFee;

    public PricingService(Db db, @Value("${app.free-shipping-above}") int freeShippingAbove,
                          @Value("${app.shipping-fee}") int shippingFee) {
        this.db = db;
        this.freeShippingAbove = freeShippingAbove;
        this.shippingFee = shippingFee;
    }

    /** userId is null for visitors who have not signed in. */
    public Quote quote(List<CartItem> items, String couponCode, Long userId) {
        // Sorted by variant id, so two orders always lock stock rows in the same order.
        Map<Long, Integer> wanted = new TreeMap<>();
        items.forEach(i -> wanted.merge(i.variantId(), i.qty(), Integer::sum));

        List<Line> lines = new ArrayList<>();
        int subtotal = 0;
        int savings = 0;
        if (!wanted.isEmpty()) {
            var rows = db.list("""
                    SELECT v.id, v.label, v.stock, v.product_id, p.slug, p.name, p.image_url, p.price, p.mrp,
                           (p.active AND v.active) AS on_sale
                    FROM product_variants v JOIN products p ON p.id = v.product_id
                    WHERE v.id IN (:ids) ORDER BY v.id""", "ids", wanted.keySet());
            for (var r : rows) {
                int qty = wanted.get(Db.longOf(r, "id"));
                int stock = (Boolean) r.get("onSale") ? Db.intOf(r, "stock") : 0;
                boolean available = stock >= qty && qty <= 10;
                int price = Db.intOf(r, "price");
                int mrp = Db.intOf(r, "mrp");
                lines.add(new Line(Db.longOf(r, "id"), Db.longOf(r, "productId"), Db.text(r, "slug"), Db.text(r, "name"),
                        Db.text(r, "label"), Db.text(r, "imageUrl"), price, mrp, qty, stock, available));
                if (available) {
                    subtotal += price * qty;
                    savings += (mrp - price) * qty;
                }
            }
        }

        int discount = 0;
        String applied = null;
        String couponError = null;
        if (CatalogService.has(couponCode) && subtotal > 0) {
            try {
                String code = couponCode.trim().toUpperCase(Locale.ROOT);
                discount = couponDiscount(code, subtotal, userId);
                applied = code;
            } catch (ApiException e) {
                couponError = e.getMessage();
            }
        }
        int payable = subtotal - discount;
        int shipping = subtotal == 0 || payable >= freeShippingAbove ? 0 : shippingFee;
        return new Quote(lines, subtotal, savings, discount, shipping, payable + shipping, applied, couponError, freeShippingAbove);
    }

    private int couponDiscount(String code, int subtotal, Long userId) {
        var c = db.first("""
                SELECT kind, value, min_order, max_discount, once_per_customer,
                       (usage_limit IS NOT NULL AND used_count >= usage_limit) AS used_up
                FROM coupons WHERE code = :code AND active
                  AND (expires_on IS NULL OR expires_on >= (now() AT TIME ZONE 'Asia/Kolkata')::date)""", "code", code)
                .orElseThrow(() -> ApiException.badRequest("This coupon is not valid or has expired."));
        if ((Boolean) c.get("usedUp")) {
            throw ApiException.badRequest("This coupon has been fully used.");
        }
        int minOrder = Db.intOf(c, "minOrder");
        if (subtotal < minOrder) {
            throw ApiException.badRequest("Add items worth ₹" + (minOrder - subtotal) + " more to use this coupon.");
        }
        if ((Boolean) c.get("oncePerCustomer") && userId != null && db.number("""
                SELECT count(*) FROM orders WHERE user_id = :user AND coupon_code = :code AND status <> 'CANCELLED'""",
                "user", userId, "code", code) > 0) {
            throw ApiException.badRequest("You have already used this coupon.");
        }
        int value = Db.intOf(c, "value");
        int discount = "PERCENT".equals(c.get("kind")) ? (int) ((long) subtotal * value / 100) : value;
        if (c.get("maxDiscount") != null) {
            discount = Math.min(discount, Db.intOf(c, "maxDiscount"));
        }
        // Always leave at least one rupee to pay.
        return Math.min(discount, subtotal - 1);
    }
}
