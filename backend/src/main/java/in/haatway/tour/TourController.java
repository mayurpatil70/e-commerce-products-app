package in.haatway.tour;

import in.haatway.auth.AuthUser;
import in.haatway.auth.SignedIn;
import in.haatway.order.PaymentService;
import in.haatway.order.RazorpayClient;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class TourController {
    public record Traveller(
            @NotBlank(message = "Enter every traveller's name.") @Size(max = 100, message = "Traveller name is too long.") String name,
            @NotNull(message = "Enter every traveller's age.") @Min(value = 0, message = "Enter a valid age.")
            @Max(value = 120, message = "Enter a valid age.") Integer age) {
    }

    public record Booking(
            @NotBlank(message = "Refresh the page and try again.") @Size(max = 60, message = "Refresh the page and try again.") String requestId,
            @NotNull(message = "Choose a departure date.") Long departureId,
            @NotNull(message = "Add at least one traveller.") @Size(min = 1, max = 20, message = "Book for 1 to 20 travellers.") @Valid List<Traveller> travellers,
            @NotBlank(message = "Enter a contact name.") @Size(max = 100, message = "Contact name is too long.") String contactName,
            @NotNull(message = "Enter a 10-digit Indian mobile number.")
            @Pattern(regexp = "[6-9][0-9]{9}", message = "Enter a 10-digit Indian mobile number.") String contactPhone,
            @Size(max = 500, message = "Keep notes under 500 characters.") String notes,
            @NotNull(message = "Choose how to pay.") @Pattern(regexp = "LATER|ONLINE", message = "Choose how to pay.") String paymentMethod,
            @NotNull(message = "Refresh the page and try again.") Integer expectedTotal) {
    }

    private final TourService tours;
    private final BookingService bookings;
    private final PaymentService payments;
    private final RazorpayClient razorpay;

    public TourController(TourService tours, BookingService bookings, PaymentService payments, RazorpayClient razorpay) {
        this.tours = tours;
        this.bookings = bookings;
        this.payments = payments;
        this.razorpay = razorpay;
    }

    @GetMapping("/tours")
    public List<Map<String, Object>> search(@RequestParam(name = "q", required = false) String q,
                                            @RequestParam(name = "theme", required = false) String theme,
                                            @RequestParam(name = "maxDays", required = false) Integer maxDays,
                                            @RequestParam(name = "maxPrice", required = false) Integer maxPrice,
                                            @RequestParam(name = "sort", required = false) String sort) {
        return tours.search(q, theme, maxDays, maxPrice, sort);
    }

    @GetMapping("/tours/{slug}")
    public Map<String, Object> tour(@PathVariable("slug") String slug) {
        return tours.tour(slug);
    }

    @SignedIn
    @PostMapping("/bookings")
    public Map<String, Object> book(@Valid @RequestBody Booking body, @RequestAttribute("user") AuthUser user) {
        boolean online = "ONLINE".equals(body.paymentMethod());
        if (online) {
            razorpay.requireEnabled();
        }
        String no = bookings.book(user.id(), body);
        if (online) {
            payments.expectPayment();
        }
        return Map.of("bookingNo", no);
    }

    @SignedIn
    @GetMapping("/bookings")
    public List<Map<String, Object>> list(@RequestAttribute("user") AuthUser user) {
        return bookings.listFor(user.id());
    }

    @SignedIn
    @GetMapping("/bookings/{no}")
    public Map<String, Object> detail(@PathVariable("no") String no, @RequestAttribute("user") AuthUser user) {
        return bookings.detailFor(user.id(), no);
    }

    @SignedIn
    @PostMapping("/bookings/{no}/cancel")
    public Map<String, Object> cancel(@PathVariable("no") String no, @RequestAttribute("user") AuthUser user) {
        bookings.cancelByCustomer(user.id(), no);
        return Map.of("ok", true);
    }
}
