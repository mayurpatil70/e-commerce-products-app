package in.haatway.admin;

import in.haatway.auth.AdminOnly;
import in.haatway.auth.AuthService;
import in.haatway.common.ApiException;
import in.haatway.common.Db;
import in.haatway.order.OrderService;
import in.haatway.tour.BookingService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Day-to-day work: dashboard, orders, returns, bookings, enquiries and customers. */
@AdminOnly
@RestController
@RequestMapping("/api/admin")
public class AdminOrdersController {
    public record StatusChange(
            @NotBlank(message = "Choose a status.") String status,
            @Size(max = 300, message = "Keep the note under 300 characters.") String note,
            @Size(max = 80, message = "Courier name is too long.") String courier,
            @Size(max = 80, message = "Tracking number is too long.") String trackingNo) {
    }

    public record PaymentChange(
            @NotNull(message = "Choose a payment status.") @Pattern(regexp = "PAID|REFUNDED", message = "Choose a payment status.") String paymentStatus) {
    }

    public record Flag(@NotNull(message = "Choose a value.") Boolean value) {
    }

    private final Db db;
    private final OrderService orders;
    private final BookingService bookings;
    private final AuthService auth;

    public AdminOrdersController(Db db, OrderService orders, BookingService bookings, AuthService auth) {
        this.db = db;
        this.orders = orders;
        this.bookings = bookings;
        this.auth = auth;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        Map<String, Object> out = new LinkedHashMap<>(db.one("", """
                SELECT (SELECT count(*) FROM orders WHERE status = 'PLACED') AS orders_to_pack,
                       (SELECT count(*) FROM bookings WHERE status = 'REQUESTED') AS bookings_to_confirm,
                       (SELECT count(*) FROM return_requests WHERE status = 'REQUESTED') AS returns_to_check,
                       (SELECT count(*) FROM enquiries WHERE NOT handled) AS enquiries_to_answer,
                       (SELECT count(*) FROM orders WHERE payment_status = 'REFUND_DUE')
                         + (SELECT count(*) FROM bookings WHERE payment_status = 'REFUND_DUE') AS refunds_due,
                       (SELECT count(*) FROM users WHERE role = 'CUSTOMER') AS customers,
                       (SELECT count(*) FROM subscribers) AS subscribers"""));
        out.put("days", db.list("""
                SELECT d::date AS day,
                       (SELECT coalesce(sum(total), 0) FROM orders o WHERE o.status NOT IN ('CANCELLED','PENDING_PAYMENT')
                         AND (o.created_at AT TIME ZONE 'Asia/Kolkata')::date = d::date) AS shop,
                       (SELECT coalesce(sum(total), 0) FROM bookings b WHERE b.status IN ('CONFIRMED','COMPLETED')
                         AND (b.created_at AT TIME ZONE 'Asia/Kolkata')::date = d::date) AS tours
                FROM generate_series((now() AT TIME ZONE 'Asia/Kolkata')::date - 13, (now() AT TIME ZONE 'Asia/Kolkata')::date,
                                     interval '1 day') d ORDER BY d"""));
        out.put("lowStock", db.list("""
                SELECT p.id, p.name, v.label, v.stock FROM product_variants v JOIN products p ON p.id = v.product_id
                WHERE p.active AND v.active AND v.stock <= 5 ORDER BY v.stock, p.name LIMIT 12"""));
        return out;
    }

    @GetMapping("/orders")
    public List<Map<String, Object>> orders(@RequestParam(name = "status", defaultValue = "") String status,
                                            @RequestParam(name = "q", defaultValue = "") String q) {
        String sql = """
                SELECT o.order_no, o.status, o.payment_method, o.payment_status, o.total, o.created_at, o.ship_name, o.ship_phone,
                       (SELECT sum(qty) FROM order_items i WHERE i.order_id = o.id) AS item_count
                FROM orders o WHERE (:status = '' OR o.status = :status)
                  AND (:q = '' OR o.order_no ILIKE '%' || :q || '%' OR o.ship_phone LIKE '%' || :q || '%' OR o.ship_name ILIKE '%' || :q || '%')
                ORDER BY o.created_at DESC LIMIT 300""";
        return db.list(sql, "status", status, "q", q.trim());
    }

    @GetMapping("/orders/{no}")
    public Map<String, Object> order(@PathVariable("no") String no) {
        return orders.detail(no);
    }

    @PostMapping("/orders/{no}/status")
    public Map<String, Object> orderStatus(@PathVariable("no") String no, @Valid @RequestBody StatusChange b) {
        orders.changeStatus(no, b.status(), text(b.note()), text(b.courier()), text(b.trackingNo()));
        return Map.of("ok", true);
    }

    @PostMapping("/orders/{no}/refunded")
    public Map<String, Object> orderRefunded(@PathVariable("no") String no) {
        orders.markRefunded(no);
        return Map.of("ok", true);
    }

    @GetMapping("/returns")
    public List<Map<String, Object>> returns() {
        return db.list("""
                SELECT rr.id, rr.kind, rr.reason, rr.qty, rr.refund_amount, rr.status, rr.created_at, i.name, i.variant_label,
                       i.image_url, o.order_no, o.ship_name, o.ship_phone, v.label AS exchange_label
                FROM return_requests rr JOIN order_items i ON i.id = rr.order_item_id JOIN orders o ON o.id = i.order_id
                LEFT JOIN product_variants v ON v.id = rr.exchange_variant_id
                ORDER BY (rr.status IN ('REQUESTED','APPROVED')) DESC, rr.id DESC LIMIT 300""");
    }

    @PostMapping("/returns/{id}/status")
    public Map<String, Object> returnStatus(@PathVariable("id") long id, @Valid @RequestBody StatusChange b) {
        orders.changeReturnStatus(id, b.status());
        return Map.of("ok", true);
    }

    @GetMapping("/bookings")
    public List<Map<String, Object>> bookings(@RequestParam(name = "status", defaultValue = "") String status) {
        return bookings.listAll(status);
    }

    @GetMapping("/bookings/{no}")
    public Map<String, Object> booking(@PathVariable("no") String no) {
        return bookings.detail(no);
    }

    @PostMapping("/bookings/{no}/status")
    public Map<String, Object> bookingStatus(@PathVariable("no") String no, @Valid @RequestBody StatusChange b) {
        bookings.changeStatus(no, b.status());
        return Map.of("ok", true);
    }

    @PostMapping("/bookings/{no}/payment")
    public Map<String, Object> bookingPayment(@PathVariable("no") String no, @Valid @RequestBody PaymentChange b) {
        bookings.changePayment(no, b.paymentStatus());
        return Map.of("ok", true);
    }

    @GetMapping("/enquiries")
    public List<Map<String, Object>> enquiries() {
        return db.list("SELECT * FROM enquiries ORDER BY handled, id DESC LIMIT 300");
    }

    @PostMapping("/enquiries/{id}/handled")
    public Map<String, Object> enquiryHandled(@PathVariable("id") long id, @Valid @RequestBody Flag b) {
        db.run("UPDATE enquiries SET handled = :value WHERE id = :id", "value", b.value(), "id", id);
        return Map.of("ok", true);
    }

    @GetMapping("/customers")
    public List<Map<String, Object>> customers(@RequestParam(name = "q", defaultValue = "") String q) {
        return db.list("""
                SELECT u.id, u.name, u.email, u.phone, u.active, u.created_at,
                       (SELECT count(*) FROM orders o WHERE o.user_id = u.id AND o.status NOT IN ('CANCELLED','PENDING_PAYMENT')) AS order_count,
                       (SELECT count(*) FROM bookings b WHERE b.user_id = u.id AND b.status IN ('REQUESTED','CONFIRMED','COMPLETED')) AS booking_count
                FROM users u WHERE u.role = 'CUSTOMER'
                  AND (:q = '' OR u.name ILIKE '%' || :q || '%' OR u.email ILIKE '%' || :q || '%' OR u.phone LIKE '%' || :q || '%')
                ORDER BY u.id DESC LIMIT 300""", "q", q.trim());
    }

    @PostMapping("/customers/{id}/active")
    public Map<String, Object> customerActive(@PathVariable("id") long id, @Valid @RequestBody Flag b) {
        if (db.run("UPDATE users SET active = :value WHERE id = :id AND role = 'CUSTOMER'", "value", b.value(), "id", id) == 0) {
            throw ApiException.notFound("Customer not found.");
        }
        return Map.of("ok", true);
    }

    @PostMapping("/customers/{id}/reset-link")
    public Map<String, Object> resetLink(@PathVariable("id") long id) {
        return Map.of("token", auth.createResetToken(id));
    }

    private static String text(String value) {
        return value == null ? "" : value.trim();
    }
}
