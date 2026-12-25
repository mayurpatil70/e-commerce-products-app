package in.haatway.order;

import in.haatway.auth.AuthInterceptor;
import in.haatway.auth.AuthService;
import in.haatway.auth.AuthUser;
import in.haatway.auth.SignedIn;
import in.haatway.common.RateLimiter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class OrderController {
    public record QuoteBody(
            @NotNull(message = "Your cart is empty.") @Size(max = 50, message = "A cart can hold up to 50 items.") @Valid List<CartItem> items,
            @Size(max = 20, message = "This coupon is not valid.") String couponCode) {
    }

    public record Checkout(
            @NotBlank(message = "Refresh the page and try again.") @Size(max = 60, message = "Refresh the page and try again.") String requestId,
            @NotNull(message = "Your cart is empty.") @Size(min = 1, max = 50, message = "Your cart is empty.") @Valid List<CartItem> items,
            @NotNull(message = "Choose a delivery address.") Long addressId,
            @NotNull(message = "Choose how to pay.") @Pattern(regexp = "COD|ONLINE", message = "Choose how to pay.") String paymentMethod,
            @Size(max = 20, message = "This coupon is not valid.") String couponCode,
            @NotNull(message = "Refresh the page and try again.") Integer expectedTotal) {
    }

    public record ReturnBody(
            @NotNull(message = "Choose return or exchange.") @Pattern(regexp = "RETURN|EXCHANGE", message = "Choose return or exchange.") String kind,
            @NotBlank(message = "Tell us the reason.") @Size(max = 500, message = "Keep the reason under 500 characters.") String reason,
            @NotNull(message = "Choose a quantity.") @Min(value = 1, message = "Choose a quantity.") Integer qty,
            Long exchangeVariantId) {
    }

    public record Track(
            @NotBlank(message = "Enter your order number.") String orderNo,
            @NotBlank(message = "Enter the phone number on the order.") String phone) {
    }

    private final OrderService orders;
    private final PricingService pricing;
    private final PaymentService payments;
    private final RazorpayClient razorpay;
    private final AuthService auth;
    private final RateLimiter limiter;

    public OrderController(OrderService orders, PricingService pricing, PaymentService payments, RazorpayClient razorpay,
                           AuthService auth, RateLimiter limiter) {
        this.orders = orders;
        this.pricing = pricing;
        this.payments = payments;
        this.razorpay = razorpay;
        this.auth = auth;
        this.limiter = limiter;
    }

    /** Works for visitors too, so the cart page can show live prices before sign-in. */
    @PostMapping("/cart/quote")
    public PricingService.Quote quote(@Valid @RequestBody QuoteBody body, HttpServletRequest request) {
        Long userId = auth.userForToken(AuthInterceptor.bearerToken(request)).map(AuthUser::id).orElse(null);
        return pricing.quote(body.items(), body.couponCode(), userId);
    }

    @SignedIn
    @PostMapping("/orders")
    public Map<String, Object> place(@Valid @RequestBody Checkout body, @RequestAttribute("user") AuthUser user) {
        boolean online = "ONLINE".equals(body.paymentMethod());
        if (online) {
            razorpay.requireEnabled();
        }
        String orderNo = orders.place(user.id(), body);
        if (online) {
            payments.expectPayment();
        }
        return Map.of("orderNo", orderNo);
    }

    @SignedIn
    @GetMapping("/orders")
    public List<Map<String, Object>> list(@RequestAttribute("user") AuthUser user) {
        return orders.listFor(user.id());
    }

    @SignedIn
    @GetMapping("/orders/{no}")
    public Map<String, Object> detail(@PathVariable("no") String no, @RequestAttribute("user") AuthUser user) {
        return orders.detailFor(user.id(), no);
    }

    @SignedIn
    @PostMapping("/orders/{no}/cancel")
    public Map<String, Object> cancel(@PathVariable("no") String no, @RequestAttribute("user") AuthUser user) {
        orders.cancelByCustomer(user.id(), no);
        return Map.of("ok", true);
    }

    @SignedIn
    @PostMapping("/order-items/{id}/return")
    public Map<String, Object> requestReturn(@PathVariable("id") long id, @Valid @RequestBody ReturnBody body,
                                             @RequestAttribute("user") AuthUser user) {
        orders.requestReturn(user.id(), id, body);
        return Map.of("ok", true);
    }

    @PostMapping("/track")
    public Map<String, Object> track(@Valid @RequestBody Track body, HttpServletRequest request) {
        limiter.check("track:" + request.getRemoteAddr(), 30);
        return orders.track(body.orderNo().trim().toUpperCase(Locale.ROOT), body.phone().trim());
    }
}
