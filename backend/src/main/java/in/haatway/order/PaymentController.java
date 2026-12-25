package in.haatway.order;

import in.haatway.auth.AuthUser;
import in.haatway.auth.SignedIn;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.Map;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@SignedIn
@RestController
@RequestMapping("/api/payments")
public class PaymentController {
    public record Verify(
            @NotBlank(message = "Payment details are missing.") String razorpayOrderId,
            @NotBlank(message = "Payment details are missing.") String razorpayPaymentId,
            @NotBlank(message = "Payment details are missing.") String razorpaySignature) {
    }

    private final PaymentService payments;

    public PaymentController(PaymentService payments) {
        this.payments = payments;
    }

    @PostMapping("/start/{reference}")
    public Map<String, Object> start(@PathVariable("reference") String reference, @RequestAttribute("user") AuthUser user) {
        return payments.start(reference, user.id());
    }

    @PostMapping("/verify")
    public Map<String, Object> verify(@Valid @RequestBody Verify body) {
        return Map.of("reference",
                payments.verify(body.razorpayOrderId(), body.razorpayPaymentId(), body.razorpaySignature()));
    }
}
