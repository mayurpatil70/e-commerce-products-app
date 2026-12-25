package in.haatway.order;

import in.haatway.common.ApiException;
import in.haatway.common.Db;
import in.haatway.common.Tokens;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {
    /** Which status can follow which. */
    private static final Map<String, Set<String>> NEXT = Map.of(
            "PENDING_PAYMENT", Set.of("CANCELLED"),
            "PLACED", Set.of("PACKED", "SHIPPED", "CANCELLED"),
            "PACKED", Set.of("SHIPPED", "CANCELLED"),
            "SHIPPED", Set.of("OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"),
            "OUT_FOR_DELIVERY", Set.of("DELIVERED", "CANCELLED"),
            "DELIVERED", Set.of(),
            "CANCELLED", Set.of());
    private static final Set<String> CUSTOMER_CAN_CANCEL = Set.of("PENDING_PAYMENT", "PLACED", "PACKED");

    private final Db db;
    private final PricingService pricing;
    private final int returnWindowDays;

    public OrderService(Db db, PricingService pricing, @Value("${app.return-window-days}") int returnWindowDays) {
        this.db = db;
        this.pricing = pricing;
        this.returnWindowDays = returnWindowDays;
    }

    /** Takes stock and saves the order in one transaction. Returns the order number. */
    @Transactional
    public String place(long userId, OrderController.Checkout body) {
        var existing = db.first("SELECT order_no FROM orders WHERE user_id = :user AND request_id = :request",
                "user", userId, "request", body.requestId());
        if (existing.isPresent()) {
            return Db.text(existing.get(), "orderNo");
        }
        var address = db.one("Choose a delivery address.", "SELECT * FROM addresses WHERE id = :id AND user_id = :user",
                "id", body.addressId(), "user", userId);
        PricingService.Quote quote = pricing.quote(body.items(), body.couponCode(), userId);
        if (quote.lines().isEmpty() || !quote.allAvailable()) {
            throw ApiException.conflict("Some items are sold out or low in stock. Check your cart.");
        }
        if (quote.couponError() != null) {
            throw ApiException.conflict(quote.couponError());
        }
        if (quote.total() != body.expectedTotal()) {
            throw ApiException.conflict("Prices changed while you were checking out. Check the new total and try again.");
        }
        if (quote.couponCode() != null && db.run("""
                UPDATE coupons SET used_count = used_count + 1
                WHERE code = :code AND active AND (usage_limit IS NULL OR used_count < usage_limit)""",
                "code", quote.couponCode()) == 0) {
            throw ApiException.conflict("This coupon has been fully used.");
        }

        boolean online = "ONLINE".equals(body.paymentMethod());
        String orderNo = Tokens.reference("HW");
        String line2 = Db.text(address, "line2");
        String fullAddress = Db.text(address, "line1") + (line2.isEmpty() ? "" : ", " + line2) + ", "
                + Db.text(address, "city") + ", " + Db.text(address, "state") + " " + Db.text(address, "pincode");
        long orderId = db.number("""
                INSERT INTO orders (order_no, user_id, request_id, status, payment_method, payment_status, subtotal,
                                    discount, shipping, total, coupon_code, ship_name, ship_phone, ship_address)
                VALUES (:no, :user, :request, :status, :method, 'PENDING', :subtotal, :discount, :shipping, :total,
                        :coupon, :name, :phone, :address) RETURNING id""",
                "no", orderNo, "user", userId, "request", body.requestId(),
                "status", online ? "PENDING_PAYMENT" : "PLACED", "method", body.paymentMethod(),
                "subtotal", quote.subtotal(), "discount", quote.discount(), "shipping", quote.shipping(),
                "total", quote.total(), "coupon", quote.couponCode(),
                "name", address.get("name"), "phone", address.get("phone"), "address", fullAddress);

        for (PricingService.Line line : quote.lines()) {
            takeStock(line.variantId(), line.qty(), line.name());
            db.run("UPDATE products SET sold_count = sold_count + :qty WHERE id = :id", "qty", line.qty(), "id", line.productId());
            db.run("""
                    INSERT INTO order_items (order_id, product_id, variant_id, name, variant_label, image_url, price, qty)
                    VALUES (:order, :product, :variant, :name, :label, :image, :price, :qty)""",
                    "order", orderId, "product", line.productId(), "variant", line.variantId(), "name", line.name(),
                    "label", line.variantLabel(), "image", line.imageUrl(), "price", line.price(), "qty", line.qty());
        }
        event(orderId, online ? "PENDING_PAYMENT" : "PLACED", online ? "Waiting for payment" : "Order placed, pay on delivery");
        return orderNo;
    }

    private void takeStock(long variantId, int qty, String name) {
        if (db.run("UPDATE product_variants SET stock = stock - :qty WHERE id = :id AND stock >= :qty",
                "qty", qty, "id", variantId) == 0) {
            throw ApiException.conflict(name + " just sold out. Remove it from your cart to continue.");
        }
    }

    private void event(long orderId, String status, String note) {
        db.run("INSERT INTO order_events (order_id, status, note) VALUES (:id, :status, :note)",
                "id", orderId, "status", status, "note", note);
    }

    public List<Map<String, Object>> listFor(long userId) {
        var orders = db.list("""
                SELECT id, order_no, status, payment_method, payment_status, total, created_at
                FROM orders WHERE user_id = :user ORDER BY created_at DESC LIMIT 200""", "user", userId);
        for (var order : orders) {
            order.put("items", items(Db.longOf(order, "id")));
        }
        return orders;
    }

    private List<Map<String, Object>> items(long orderId) {
        return db.list("""
                SELECT i.id, i.product_id, i.variant_id, i.name, i.variant_label, i.image_url, i.price, i.qty, p.slug,
                       rr.kind AS return_kind, rr.status AS return_status
                FROM order_items i JOIN products p ON p.id = i.product_id
                LEFT JOIN return_requests rr ON rr.order_item_id = i.id
                WHERE i.order_id = :id ORDER BY i.id""", "id", orderId);
    }

    private List<Map<String, Object>> events(long orderId) {
        return db.list("SELECT status, note, created_at FROM order_events WHERE order_id = :id ORDER BY id", "id", orderId);
    }

    public Map<String, Object> detail(String orderNo) {
        var order = db.one("Order not found.", """
                SELECT o.*, u.name AS customer_name, u.email AS customer_email,
                       (o.status = 'DELIVERED' AND o.delivered_at > now() - make_interval(days => :days)) AS can_return
                FROM orders o JOIN users u ON u.id = o.user_id WHERE o.order_no = :no""",
                "no", orderNo, "days", returnWindowDays);
        long id = Db.longOf(order, "id");
        order.put("canCancel", CUSTOMER_CAN_CANCEL.contains(Db.text(order, "status")));
        order.put("nextStatuses", NEXT.get(Db.text(order, "status")));
        order.put("items", items(id));
        order.put("events", events(id));
        return order;
    }

    public Map<String, Object> detailFor(long userId, String orderNo) {
        var order = detail(orderNo);
        if (Db.longOf(order, "userId") != userId) {
            throw ApiException.notFound("Order not found.");
        }
        return order;
    }

    /** Public tracking shows progress only, never the address or prices. */
    public Map<String, Object> track(String orderNo, String phone) {
        var order = db.one("No order matches this number and phone.", """
                SELECT id, order_no, status, courier, tracking_no, created_at FROM orders
                WHERE order_no = :no AND ship_phone = :phone""", "no", orderNo, "phone", phone);
        order.put("events", events(Db.longOf(order, "id")));
        order.remove("id");
        return order;
    }

    @Transactional
    public void cancelByCustomer(long userId, String orderNo) {
        var order = lock(orderNo);
        if (Db.longOf(order, "userId") != userId) {
            throw ApiException.notFound("Order not found.");
        }
        if (!CUSTOMER_CAN_CANCEL.contains(Db.text(order, "status"))) {
            throw ApiException.conflict("This order can no longer be cancelled. You can return it after delivery.");
        }
        cancel(order, "Cancelled by customer");
    }

    /** Used when the payment window ends or a payment cannot be started. */
    @Transactional
    public void cancelIfUnpaid(String orderNo, String note) {
        var order = lock(orderNo);
        if ("PENDING_PAYMENT".equals(order.get("status"))) {
            cancel(order, note);
        }
    }

    private Map<String, Object> lock(String orderNo) {
        return db.one("Order not found.", """
                SELECT id, user_id, status, payment_method, payment_status, coupon_code FROM orders
                WHERE order_no = :no FOR UPDATE""", "no", orderNo);
    }

    private void cancel(Map<String, Object> order, String note) {
        long id = Db.longOf(order, "id");
        for (var item : db.list("SELECT product_id, variant_id, qty FROM order_items WHERE order_id = :id ORDER BY variant_id", "id", id)) {
            db.run("UPDATE product_variants SET stock = stock + :qty WHERE id = :id", "qty", item.get("qty"), "id", item.get("variantId"));
            db.run("UPDATE products SET sold_count = greatest(0, sold_count - :qty) WHERE id = :id",
                    "qty", item.get("qty"), "id", item.get("productId"));
        }
        if (order.get("couponCode") != null) {
            db.run("UPDATE coupons SET used_count = greatest(0, used_count - 1) WHERE code = :code", "code", order.get("couponCode"));
        }
        db.run("""
                UPDATE orders SET status = 'CANCELLED',
                       payment_status = CASE WHEN payment_status = 'PAID' THEN 'REFUND_DUE' ELSE payment_status END
                WHERE id = :id""", "id", id);
        event(id, "CANCELLED", note);
    }

    @Transactional
    public void changeStatus(String orderNo, String status, String note, String courier, String trackingNo) {
        var order = lock(orderNo);
        if (!NEXT.get(Db.text(order, "status")).contains(status)) {
            throw ApiException.conflict("This order cannot move to that status. Refresh the page and try again.");
        }
        if ("CANCELLED".equals(status)) {
            cancel(order, note.isBlank() ? "Cancelled by the shop" : note);
            return;
        }
        long id = Db.longOf(order, "id");
        db.run("""
                UPDATE orders SET status = :status,
                       courier = CASE WHEN :courier = '' THEN courier ELSE :courier END,
                       tracking_no = CASE WHEN :tracking = '' THEN tracking_no ELSE :tracking END,
                       delivered_at = CASE WHEN :status = 'DELIVERED' THEN now() ELSE delivered_at END,
                       payment_status = CASE WHEN :status = 'DELIVERED' AND payment_method = 'COD' THEN 'PAID' ELSE payment_status END
                WHERE id = :id""", "status", status, "courier", courier, "tracking", trackingNo, "id", id);
        event(id, status, note);
    }

    @Transactional
    public void markRefunded(String orderNo) {
        if (db.run("UPDATE orders SET payment_status = 'REFUNDED' WHERE order_no = :no AND payment_status = 'REFUND_DUE'",
                "no", orderNo) == 0) {
            throw ApiException.conflict("There is no refund waiting on this order.");
        }
    }

    // ---- Online payment ----

    public Map<String, Object> payable(String orderNo, long userId, int windowMinutes) {
        return db.one("Order not found.", """
                SELECT order_no AS reference, status, total, razorpay_order_id, ship_name AS name, ship_phone AS phone,
                       (:window * 60 - extract(epoch FROM now() - created_at))::int AS seconds_left
                FROM orders WHERE order_no = :no AND user_id = :user""", "no", orderNo, "user", userId, "window", windowMinutes);
    }

    public void saveRazorpayOrder(String orderNo, String razorpayOrderId) {
        db.run("UPDATE orders SET razorpay_order_id = :rzp WHERE order_no = :no", "rzp", razorpayOrderId, "no", orderNo);
    }

    /** Returns the order number, or null when the payment belongs to something else. Safe to call twice. */
    @Transactional
    public String markPaid(String razorpayOrderId, String paymentId) {
        var found = db.first("SELECT id, order_no, status, payment_status FROM orders WHERE razorpay_order_id = :rzp FOR UPDATE",
                "rzp", razorpayOrderId);
        if (found.isEmpty()) {
            return null;
        }
        var order = found.get();
        if ("PENDING".equals(order.get("paymentStatus"))) {
            // Money that arrives after the order was cancelled has to go back to the customer.
            boolean late = "CANCELLED".equals(order.get("status"));
            long id = Db.longOf(order, "id");
            db.run("UPDATE orders SET status = :status, payment_status = :payment, razorpay_payment_id = :pay WHERE id = :id",
                    "status", late ? "CANCELLED" : "PLACED", "payment", late ? "REFUND_DUE" : "PAID", "pay", paymentId, "id", id);
            event(id, late ? "CANCELLED" : "PLACED", late ? "Payment arrived after cancellation, refund due" : "Payment received");
        }
        return Db.text(order, "orderNo");
    }

    public List<Map<String, Object>> unpaidOlderThan(int minutes) {
        return db.list("""
                SELECT order_no AS reference, razorpay_order_id FROM orders
                WHERE status = 'PENDING_PAYMENT' AND created_at < now() - make_interval(mins => :mins)""", "mins", minutes);
    }

    public long unpaidCount() {
        return db.number("SELECT count(*) FROM orders WHERE status = 'PENDING_PAYMENT'");
    }

    // ---- Returns and exchanges ----

    @Transactional
    public void requestReturn(long userId, long itemId, OrderController.ReturnBody body) {
        var item = db.one("Item not found.", """
                SELECT i.id, i.product_id, i.variant_id, i.qty, i.price, o.discount, o.subtotal,
                       (o.status = 'DELIVERED' AND o.delivered_at > now() - make_interval(days => :days)) AS allowed
                FROM order_items i JOIN orders o ON o.id = i.order_id WHERE i.id = :id AND o.user_id = :user""",
                "id", itemId, "user", userId, "days", returnWindowDays);
        if (!(Boolean) item.get("allowed")) {
            throw ApiException.conflict("Returns are open for " + returnWindowDays + " days after delivery.");
        }
        int qty = body.qty();
        if (qty > Db.intOf(item, "qty")) {
            throw ApiException.badRequest("You bought only " + item.get("qty") + " of this item.");
        }
        boolean exchange = "EXCHANGE".equals(body.kind());
        Long exchangeVariant = null;
        if (exchange) {
            exchangeVariant = db.first("""
                    SELECT id FROM product_variants WHERE id = :id AND product_id = :product AND active AND stock >= :qty""",
                    "id", body.exchangeVariantId() == null ? 0L : body.exchangeVariantId(),
                    "product", item.get("productId"), "qty", qty).map(v -> Db.longOf(v, "id"))
                    .orElseThrow(() -> ApiException.badRequest("Choose a size that is in stock."));
        }
        long paid = (long) Db.intOf(item, "price") * qty;
        long shareOfDiscount = Math.round((double) paid * Db.intOf(item, "discount") / Db.intOf(item, "subtotal"));
        if (db.run("""
                INSERT INTO return_requests (order_item_id, user_id, kind, reason, qty, exchange_variant_id, refund_amount)
                VALUES (:item, :user, :kind, :reason, :qty, :variant, :refund) ON CONFLICT (order_item_id) DO NOTHING""",
                "item", itemId, "user", userId, "kind", body.kind(), "reason", body.reason().trim(), "qty", qty,
                "variant", exchangeVariant, "refund", exchange ? 0 : (int) (paid - shareOfDiscount)) == 0) {
            throw ApiException.conflict("You have already sent a request for this item.");
        }
    }

    @Transactional
    public void changeReturnStatus(long id, String status) {
        var r = db.one("Request not found.", """
                SELECT rr.status, rr.kind, rr.qty, rr.exchange_variant_id, i.variant_id, i.name
                FROM return_requests rr JOIN order_items i ON i.id = rr.order_item_id
                WHERE rr.id = :id FOR UPDATE OF rr""", "id", id);
        String current = Db.text(r, "status");
        boolean allowed = "REQUESTED".equals(current) && Set.of("APPROVED", "REJECTED").contains(status)
                || "APPROVED".equals(current) && "COMPLETED".equals(status);
        if (!allowed) {
            throw ApiException.conflict("This request cannot move to that status. Refresh the page and try again.");
        }
        int qty = Db.intOf(r, "qty");
        if ("APPROVED".equals(status) && r.get("exchangeVariantId") != null) {
            takeStock(Db.longOf(r, "exchangeVariantId"), qty, Db.text(r, "name"));
        }
        if ("COMPLETED".equals(status)) {
            db.run("UPDATE product_variants SET stock = stock + :qty WHERE id = :id", "qty", qty, "id", r.get("variantId"));
        }
        db.run("UPDATE return_requests SET status = :status WHERE id = :id", "status", status, "id", id);
    }
}
