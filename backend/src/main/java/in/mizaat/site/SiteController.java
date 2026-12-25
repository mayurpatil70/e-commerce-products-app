package in.mizaat.site;

import in.mizaat.common.Db;
import in.mizaat.common.RateLimiter;
import in.mizaat.order.RazorpayClient;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class SiteController {
    public record Enquiry(
            @NotBlank(message = "Enter your name.") @Size(max = 100, message = "Name is too long.") String name,
            @NotNull(message = "Enter a 10-digit Indian mobile number.")
            @Pattern(regexp = "[6-9][0-9]{9}", message = "Enter a 10-digit Indian mobile number.") String phone,
            @Email(message = "Enter a valid email.") @Size(max = 160, message = "Email is too long.") String email,
            @NotBlank(message = "Enter a subject.") @Size(max = 200, message = "Subject is too long.") String subject,
            @NotBlank(message = "Write a message.") @Size(max = 2000, message = "Keep the message under 2,000 characters.") String message) {
    }

    public record Subscribe(
            @NotBlank(message = "Enter your email.") @Email(message = "Enter a valid email.") @Size(max = 160, message = "Email is too long.") String email) {
    }

    private final Db db;
    private final RateLimiter limiter;
    private final RazorpayClient razorpay;
    private final int freeShippingAbove;
    private final int shippingFee;
    private final int returnWindowDays;

    public SiteController(Db db, RateLimiter limiter, RazorpayClient razorpay,
                          @Value("${app.free-shipping-above}") int freeShippingAbove,
                          @Value("${app.shipping-fee}") int shippingFee,
                          @Value("${app.return-window-days}") int returnWindowDays) {
        this.db = db;
        this.limiter = limiter;
        this.razorpay = razorpay;
        this.freeShippingAbove = freeShippingAbove;
        this.shippingFee = shippingFee;
        this.returnWindowDays = returnWindowDays;
    }

    @GetMapping("/config")
    public Map<String, Object> config() {
        return Map.of("onlinePayment", razorpay.enabled(), "freeShippingAbove", freeShippingAbove,
                "shippingFee", shippingFee, "returnWindowDays", returnWindowDays);
    }

    /** Only coupons the shop team marked for the Offers page. Private codes stay private. */
    @GetMapping("/offers")
    public List<Map<String, Object>> offers() {
        return db.list("""
                SELECT code, kind, value, min_order, max_discount, once_per_customer, expires_on FROM coupons
                WHERE active AND show_on_site AND (usage_limit IS NULL OR used_count < usage_limit)
                  AND (expires_on IS NULL OR expires_on >= (now() AT TIME ZONE 'Asia/Kolkata')::date)
                ORDER BY min_order, code""");
    }

    @PostMapping("/enquiries")
    public Map<String, Object> enquire(@Valid @RequestBody Enquiry body, HttpServletRequest request) {
        limiter.check("enquiry:" + request.getRemoteAddr(), 10);
        db.run("INSERT INTO enquiries (name, phone, email, subject, message) VALUES (:name, :phone, :email, :subject, :message)",
                "name", body.name().trim(), "phone", body.phone(), "email", body.email() == null ? "" : body.email().trim(),
                "subject", body.subject().trim(), "message", body.message().trim());
        return Map.of("ok", true);
    }

    @PostMapping("/subscribe")
    public Map<String, Object> subscribe(@Valid @RequestBody Subscribe body, HttpServletRequest request) {
        limiter.check("subscribe:" + request.getRemoteAddr(), 10);
        db.run("INSERT INTO subscribers (email) VALUES (:email) ON CONFLICT DO NOTHING",
                "email", body.email().trim().toLowerCase(Locale.ROOT));
        return Map.of("ok", true);
    }

    /** Pictures uploaded in the admin panel. The address never changes, so browsers may keep them. */
    @GetMapping("/media/{id}")
    public ResponseEntity<byte[]> media(@PathVariable("id") UUID id) {
        var file = db.one("Picture not found.", "SELECT content_type, data FROM media WHERE id = :id", "id", id);
        return ResponseEntity.ok()
                .header("Content-Type", Db.text(file, "contentType"))
                .header("Cache-Control", "public, max-age=31536000, immutable")
                .body((byte[]) file.get("data"));
    }
}
