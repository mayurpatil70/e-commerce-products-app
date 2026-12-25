package in.haatway.order;

import in.haatway.common.ApiException;
import in.haatway.common.Db;
import in.haatway.tour.BookingService;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.BiConsumer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

/** Online payment for both shop orders (HW...) and tour bookings (HT...). */
@Service
public class PaymentService {
    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    private final OrderService orders;
    private final BookingService bookings;
    private final RazorpayClient razorpay;
    private final int windowMinutes;
    // Lets the clean-up job skip the database when nothing is unpaid, so Neon can pause.
    private volatile boolean paymentsExpected = true;

    public PaymentService(OrderService orders, BookingService bookings, RazorpayClient razorpay,
                          @Value("${app.payment-window-minutes}") int windowMinutes) {
        this.orders = orders;
        this.bookings = bookings;
        this.razorpay = razorpay;
        this.windowMinutes = windowMinutes;
    }

    public void expectPayment() {
        paymentsExpected = true;
    }

    /** Everything the Razorpay window needs. Can be called again if the customer closed it. */
    public Map<String, Object> start(String reference, long userId) {
        razorpay.requireEnabled();
        boolean tour = reference.startsWith("HT");
        Map<String, Object> due = tour ? bookings.payable(reference, userId, windowMinutes)
                : orders.payable(reference, userId, windowMinutes);
        int secondsLeft = Db.intOf(due, "secondsLeft");
        if (!"PENDING_PAYMENT".equals(due.get("status")) || secondsLeft < 120) {
            throw ApiException.conflict("The time to pay for this has ended, or it is already paid. Refresh the page to check.");
        }
        String razorpayOrderId = Db.text(due, "razorpayOrderId");
        if (razorpayOrderId == null) {
            razorpayOrderId = razorpay.createOrder(Db.intOf(due, "total"), reference);
            if (tour) {
                bookings.saveRazorpayOrder(reference, razorpayOrderId);
            } else {
                orders.saveRazorpayOrder(reference, razorpayOrderId);
            }
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("keyId", razorpay.keyId());
        out.put("razorpayOrderId", razorpayOrderId);
        out.put("amount", Db.intOf(due, "total") * 100L);
        out.put("name", due.get("name"));
        out.put("phone", due.get("phone"));
        // The window closes a little before the stock is released.
        out.put("timeout", Math.min(900, secondsLeft - 60));
        return out;
    }

    public String verify(String razorpayOrderId, String paymentId, String signature) {
        razorpay.requireEnabled();
        if (!razorpay.signatureIsValid(razorpayOrderId, paymentId, signature)) {
            throw ApiException.badRequest("This payment could not be confirmed. If money was taken, contact support.");
        }
        return markPaid(razorpayOrderId, paymentId);
    }

    private String markPaid(String razorpayOrderId, String paymentId) {
        String reference = orders.markPaid(razorpayOrderId, paymentId);
        if (reference == null) {
            reference = bookings.markPaid(razorpayOrderId, paymentId);
        }
        if (reference == null) {
            throw ApiException.notFound("No order matches this payment. Contact support.");
        }
        return reference;
    }

    /**
     * Cancels unpaid orders and gives the stock or seats back. Asks Razorpay first, in case the
     * customer paid but closed the browser before we heard about it.
     */
    @Scheduled(fixedDelay = 5 * 60 * 1000L, initialDelay = 60 * 1000L)
    public void releaseUnpaid() {
        if (!paymentsExpected) {
            return;
        }
        paymentsExpected = false;
        String note = "Payment was not completed in time";
        settle(orders.unpaidOlderThan(windowMinutes), orders::cancelIfUnpaid, note);
        settle(bookings.unpaidOlderThan(windowMinutes), bookings::cancelIfUnpaid, note);
        if (orders.unpaidCount() + bookings.unpaidCount() > 0) {
            paymentsExpected = true;
        }
    }

    private void settle(List<Map<String, Object>> unpaid, BiConsumer<String, String> cancel, String note) {
        for (var row : unpaid) {
            String reference = Db.text(row, "reference");
            String razorpayOrderId = Db.text(row, "razorpayOrderId");
            try {
                var payment = razorpayOrderId == null || !razorpay.enabled()
                        ? java.util.Optional.<String>empty() : razorpay.completedPayment(razorpayOrderId);
                if (payment.isPresent()) {
                    markPaid(razorpayOrderId, payment.get());
                } else {
                    cancel.accept(reference, note);
                }
            } catch (RuntimeException e) {
                log.warn("Could not settle {}, will try again: {}", reference, e.getMessage());
            }
        }
    }
}
