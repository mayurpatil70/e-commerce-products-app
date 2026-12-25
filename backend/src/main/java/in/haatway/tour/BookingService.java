package in.haatway.tour;

import in.haatway.common.ApiException;
import in.haatway.common.Db;
import in.haatway.common.Tokens;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {
    /** Travellers younger than this pay the child price. */
    public static final int CHILD_UNDER = 12;

    private static final Map<String, Set<String>> NEXT = Map.of(
            "PENDING_PAYMENT", Set.of("CANCELLED"),
            "REQUESTED", Set.of("CONFIRMED", "CANCELLED"),
            "CONFIRMED", Set.of("COMPLETED", "CANCELLED"),
            "COMPLETED", Set.of(),
            "CANCELLED", Set.of());

    private final Db db;

    public BookingService(Db db) {
        this.db = db;
    }

    @Transactional
    public String book(long userId, TourController.Booking body) {
        var existing = db.first("SELECT booking_no FROM bookings WHERE user_id = :user AND request_id = :request",
                "user", userId, "request", body.requestId());
        if (existing.isPresent()) {
            return Db.text(existing.get(), "bookingNo");
        }
        int people = body.travellers().size();
        int children = (int) body.travellers().stream().filter(t -> t.age() < CHILD_UNDER).count();
        int adults = people - children;
        if (body.travellers().stream().noneMatch(t -> t.age() >= 18)) {
            throw ApiException.badRequest("At least one traveller must be 18 or older.");
        }
        var tour = db.one("This departure is no longer available.", """
                SELECT t.id, t.price, t.child_price FROM departures d JOIN tours t ON t.id = d.tour_id
                WHERE d.id = :id AND t.active AND d.depart_on > %s""".formatted(TourService.TODAY), "id", body.departureId());
        int total = adults * Db.intOf(tour, "price") + children * Db.intOf(tour, "childPrice");
        if (total != body.expectedTotal()) {
            throw ApiException.conflict("The price changed while you were booking. Check the new total and try again.");
        }
        if (db.run("UPDATE departures SET seats_booked = seats_booked + :n WHERE id = :id AND seats_booked + :n <= seats_total",
                "n", people, "id", body.departureId()) == 0) {
            throw ApiException.conflict("There are not enough seats left on this date. Choose another date.");
        }
        boolean online = "ONLINE".equals(body.paymentMethod());
        String no = Tokens.reference("HT");
        long id = db.number("""
                INSERT INTO bookings (booking_no, user_id, request_id, tour_id, departure_id, status, payment_method,
                                      payment_status, adults, children, total, contact_name, contact_phone, notes)
                VALUES (:no, :user, :request, :tour, :departure, :status, :method, 'PENDING', :adults, :children, :total,
                        :name, :phone, :notes) RETURNING id""",
                "no", no, "user", userId, "request", body.requestId(), "tour", tour.get("id"),
                "departure", body.departureId(), "status", online ? "PENDING_PAYMENT" : "REQUESTED",
                "method", body.paymentMethod(), "adults", adults, "children", children, "total", total,
                "name", body.contactName().trim(), "phone", body.contactPhone(),
                "notes", body.notes() == null ? "" : body.notes().trim());
        for (var t : body.travellers()) {
            db.run("INSERT INTO travellers (booking_id, name, age) VALUES (:id, :name, :age)",
                    "id", id, "name", t.name().trim(), "age", t.age());
        }
        return no;
    }

    private static final String ROW = """
            SELECT b.*, t.title, t.slug, t.image_url, t.days, t.start_city, d.depart_on,
                   u.name AS customer_name, u.email AS customer_email,
                   (b.status IN ('PENDING_PAYMENT','REQUESTED','CONFIRMED') AND d.depart_on > %s) AS can_cancel
            FROM bookings b JOIN tours t ON t.id = b.tour_id JOIN departures d ON d.id = b.departure_id
            JOIN users u ON u.id = b.user_id
            """.formatted(TourService.TODAY);

    public List<Map<String, Object>> listFor(long userId) {
        return db.list(ROW + " WHERE b.user_id = :user ORDER BY b.created_at DESC LIMIT 200", "user", userId);
    }

    public List<Map<String, Object>> listAll(String status) {
        return status.isEmpty()
                ? db.list(ROW + " ORDER BY b.created_at DESC LIMIT 300")
                : db.list(ROW + " WHERE b.status = :status ORDER BY b.created_at DESC LIMIT 300", "status", status);
    }

    public Map<String, Object> detail(String no) {
        var booking = db.one("Booking not found.", ROW + " WHERE b.booking_no = :no", "no", no);
        booking.put("nextStatuses", NEXT.get(Db.text(booking, "status")));
        booking.put("travellers", db.list("SELECT name, age FROM travellers WHERE booking_id = :id ORDER BY id", "id", booking.get("id")));
        return booking;
    }

    public Map<String, Object> detailFor(long userId, String no) {
        var booking = detail(no);
        if (Db.longOf(booking, "userId") != userId) {
            throw ApiException.notFound("Booking not found.");
        }
        return booking;
    }

    @Transactional
    public void cancelByCustomer(long userId, String no) {
        lock(no);
        var booking = detailFor(userId, no);
        if (!(Boolean) booking.get("canCancel")) {
            throw ApiException.conflict("This booking can no longer be cancelled online. Contact support.");
        }
        cancel(booking);
    }

    @Transactional
    public void cancelIfUnpaid(String no, String note) {
        lock(no);
        var booking = detail(no);
        if ("PENDING_PAYMENT".equals(booking.get("status"))) {
            cancel(booking);
        }
    }

    @Transactional
    public void changeStatus(String no, String status) {
        lock(no);
        var booking = detail(no);
        if (!NEXT.get(Db.text(booking, "status")).contains(status)) {
            throw ApiException.conflict("This booking cannot move to that status. Refresh the page and try again.");
        }
        if ("CANCELLED".equals(status)) {
            cancel(booking);
        } else {
            db.run("UPDATE bookings SET status = :status WHERE id = :id", "status", status, "id", booking.get("id"));
        }
    }

    /** For money received by UPI, bank transfer or cash, and for refunds already sent. */
    @Transactional
    public void changePayment(String no, String paymentStatus) {
        String from = "PAID".equals(paymentStatus) ? "PENDING" : "REFUND_DUE";
        if (db.run("""
                UPDATE bookings SET payment_status = :to WHERE booking_no = :no AND payment_status = :from
                  AND (:to = 'REFUNDED' OR status IN ('REQUESTED','CONFIRMED','COMPLETED'))""",
                "to", paymentStatus, "no", no, "from", from) == 0) {
            throw ApiException.conflict("This booking's payment cannot be changed that way.");
        }
    }

    private void lock(String no) {
        db.one("Booking not found.", "SELECT id FROM bookings WHERE booking_no = :no FOR UPDATE", "no", no);
    }

    private void cancel(Map<String, Object> booking) {
        db.run("UPDATE departures SET seats_booked = seats_booked - :n WHERE id = :id",
                "n", Db.intOf(booking, "adults") + Db.intOf(booking, "children"), "id", booking.get("departureId"));
        db.run("""
                UPDATE bookings SET status = 'CANCELLED',
                       payment_status = CASE WHEN payment_status = 'PAID' THEN 'REFUND_DUE' ELSE payment_status END
                WHERE id = :id""", "id", booking.get("id"));
    }

    // ---- Online payment ----

    public Map<String, Object> payable(String no, long userId, int windowMinutes) {
        return db.one("Booking not found.", """
                SELECT booking_no AS reference, status, total, razorpay_order_id, contact_name AS name, contact_phone AS phone,
                       (:window * 60 - extract(epoch FROM now() - created_at))::int AS seconds_left
                FROM bookings WHERE booking_no = :no AND user_id = :user""", "no", no, "user", userId, "window", windowMinutes);
    }

    public void saveRazorpayOrder(String no, String razorpayOrderId) {
        db.run("UPDATE bookings SET razorpay_order_id = :rzp WHERE booking_no = :no", "rzp", razorpayOrderId, "no", no);
    }

    /** Returns the booking number, or null when the payment belongs to something else. Safe to call twice. */
    @Transactional
    public String markPaid(String razorpayOrderId, String paymentId) {
        var found = db.first("SELECT id, booking_no, status, payment_status FROM bookings WHERE razorpay_order_id = :rzp FOR UPDATE",
                "rzp", razorpayOrderId);
        if (found.isEmpty()) {
            return null;
        }
        var booking = found.get();
        if ("PENDING".equals(booking.get("paymentStatus"))) {
            boolean late = "CANCELLED".equals(booking.get("status"));
            db.run("UPDATE bookings SET status = :status, payment_status = :payment, razorpay_payment_id = :pay WHERE id = :id",
                    "status", late ? "CANCELLED" : "CONFIRMED", "payment", late ? "REFUND_DUE" : "PAID",
                    "pay", paymentId, "id", booking.get("id"));
        }
        return Db.text(booking, "bookingNo");
    }

    public List<Map<String, Object>> unpaidOlderThan(int minutes) {
        return db.list("""
                SELECT booking_no AS reference, razorpay_order_id FROM bookings
                WHERE status = 'PENDING_PAYMENT' AND created_at < now() - make_interval(mins => :mins)""", "mins", minutes);
    }

    public long unpaidCount() {
        return db.number("SELECT count(*) FROM bookings WHERE status = 'PENDING_PAYMENT'");
    }
}
