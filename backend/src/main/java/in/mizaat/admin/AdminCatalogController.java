package in.mizaat.admin;

import in.mizaat.auth.AdminOnly;
import in.mizaat.common.Db;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Products, categories, tours, coupons and pictures. */
@AdminOnly
@RestController
@RequestMapping("/api/admin")
public class AdminCatalogController {
    static final String IMAGE = "|/[^\\s]*|https://[^\\s]+";
    static final String IMAGE_HELP = "A picture address must start with https:// or /.";
    static final int MAX_PRICE = 10_000_000;

    public record Variant(
            @NotBlank(message = "Every size needs a name.") @Size(max = 40, message = "Size name is too long.") String label,
            @NotNull(message = "Enter the stock.") @Min(value = 0, message = "Stock cannot be negative.")
            @Max(value = 1_000_000, message = "Stock is too high.") Integer stock,
            Integer stockWas) {
    }

    public record Product(
            @NotBlank(message = "Enter a product name.") @Size(max = 160, message = "Product name is too long.") String name,
            @Size(max = 80, message = "Brand is too long.") String brand,
            @NotNull(message = "Choose a category.") Long categoryId,
            @Pattern(regexp = "|wedding|festive|everyday|gifting|travel", message = "Choose an occasion from the list.") String moment,
            @Size(max = 5000, message = "Description is too long.") String description,
            @Size(max = 3000, message = "Details are too long.") String details,
            @NotNull(message = "Enter the MRP.") @Min(value = 1, message = "Enter the MRP.") @Max(value = MAX_PRICE, message = "MRP is too high.") Integer mrp,
            @NotNull(message = "Enter the selling price.") @Min(value = 1, message = "Enter the selling price.") Integer price,
            @Size(max = 500, message = IMAGE_HELP) @Pattern(regexp = IMAGE, message = IMAGE_HELP) String imageUrl,
            @Size(max = 8, message = "Add up to 8 extra pictures.") List<String> images,
            @NotNull(message = "Choose if the product is visible.") Boolean active,
            @NotNull(message = "Add at least one size or option.") @Size(min = 1, max = 30, message = "Add 1 to 30 sizes or options.") @Valid List<Variant> variants) {
    }

    public record Category(
            @NotBlank(message = "Enter a category name.") @Size(max = 80, message = "Category name is too long.") String name,
            @Size(max = 500, message = IMAGE_HELP) @Pattern(regexp = IMAGE, message = IMAGE_HELP) String imageUrl,
            @NotNull(message = "Enter a position number.") Integer sortOrder) {
    }

    public record TourDay(
            @NotBlank(message = "Every day needs a title.") @Size(max = 160, message = "Day title is too long.") String title,
            @Size(max = 2000, message = "Day description is too long.") String description) {
    }

    public record Departure(
            @NotNull(message = "Every departure needs a date.") LocalDate departOn,
            @NotNull(message = "Every departure needs seats.") @Min(value = 1, message = "Seats must be at least 1.")
            @Max(value = 1000, message = "Seats are too high.") Integer seatsTotal) {
    }

    public record Tour(
            @NotBlank(message = "Enter a tour title.") @Size(max = 160, message = "Tour title is too long.") String title,
            @NotBlank(message = "Enter the destination.") @Size(max = 80, message = "Destination is too long.") String destination,
            @NotNull(message = "Choose a theme.") @Pattern(regexp = "hills|beach|heritage|wildlife|pilgrimage|backwaters", message = "Choose a theme.") String theme,
            @NotBlank(message = "Enter the starting city.") @Size(max = 80, message = "Starting city is too long.") String startCity,
            @NotNull(message = "Enter the full price.") @Min(value = 1, message = "Enter the full price.") @Max(value = MAX_PRICE, message = "Price is too high.") Integer mrp,
            @NotNull(message = "Enter the adult price.") @Min(value = 1, message = "Enter the adult price.") Integer price,
            @NotNull(message = "Enter the child price.") @Min(value = 0, message = "Child price cannot be negative.") @Max(value = MAX_PRICE, message = "Price is too high.") Integer childPrice,
            @Size(max = 500, message = IMAGE_HELP) @Pattern(regexp = IMAGE, message = IMAGE_HELP) String imageUrl,
            @Size(max = 5000, message = "Summary is too long.") String summary,
            @Size(max = 3000, message = "Inclusions are too long.") String inclusions,
            @Size(max = 3000, message = "Exclusions are too long.") String exclusions,
            @NotNull(message = "Choose if the tour is visible.") Boolean active,
            @NotNull(message = "Add the day plan.") @Size(min = 1, max = 60, message = "Add 1 to 60 days.") @Valid List<TourDay> days,
            @NotNull(message = "Add departures.") @Size(max = 200, message = "Too many departures.") @Valid List<Departure> departures) {
    }

    public record Coupon(
            @NotNull(message = "Enter a code.") @Pattern(regexp = "[A-Z0-9]{3,20}", message = "Use 3 to 20 capital letters or numbers for the code.") String code,
            @NotNull(message = "Choose the discount type.") @Pattern(regexp = "PERCENT|FLAT", message = "Choose the discount type.") String kind,
            @NotNull(message = "Enter the discount.") @Min(value = 1, message = "Enter the discount.") @Max(value = MAX_PRICE, message = "Discount is too high.") Integer value,
            @NotNull(message = "Enter the minimum order.") @Min(value = 0, message = "Minimum order cannot be negative.") Integer minOrder,
            @Min(value = 1, message = "Maximum discount must be at least 1.") Integer maxDiscount,
            @Min(value = 1, message = "Usage limit must be at least 1.") Integer usageLimit,
            @NotNull(message = "Choose if customers can reuse it.") Boolean oncePerCustomer,
            @NotNull(message = "Choose if the coupon is on.") Boolean active,
            @NotNull(message = "Choose if the coupon is shown on the Offers page.") Boolean showOnSite,
            LocalDate expiresOn) {
    }

    private final AdminCatalogService service;
    private final Db db;

    public AdminCatalogController(AdminCatalogService service, Db db) {
        this.service = service;
        this.db = db;
    }

    @GetMapping("/products")
    public List<Map<String, Object>> products() {
        return service.products();
    }

    @GetMapping("/products/{id}")
    public Map<String, Object> product(@PathVariable("id") long id) {
        return service.product(id);
    }

    @PostMapping("/products")
    public Map<String, Object> addProduct(@Valid @RequestBody Product body) {
        return Map.of("id", service.saveProduct(null, body));
    }

    @PutMapping("/products/{id}")
    public Map<String, Object> updateProduct(@PathVariable("id") long id, @Valid @RequestBody Product body) {
        return Map.of("id", service.saveProduct(id, body));
    }

    @DeleteMapping("/products/{id}")
    public Map<String, Object> deleteProduct(@PathVariable("id") long id) {
        service.deleteProduct(id);
        return Map.of("ok", true);
    }

    @PostMapping("/categories")
    public Map<String, Object> addCategory(@Valid @RequestBody Category body) {
        return Map.of("id", service.saveCategory(null, body));
    }

    @PutMapping("/categories/{id}")
    public Map<String, Object> updateCategory(@PathVariable("id") long id, @Valid @RequestBody Category body) {
        return Map.of("id", service.saveCategory(id, body));
    }

    @DeleteMapping("/categories/{id}")
    public Map<String, Object> deleteCategory(@PathVariable("id") long id) {
        service.deleteCategory(id);
        return Map.of("ok", true);
    }

    @GetMapping("/tours")
    public List<Map<String, Object>> tours() {
        return service.tours();
    }

    @GetMapping("/tours/{id}")
    public Map<String, Object> tour(@PathVariable("id") long id) {
        return service.tour(id);
    }

    @PostMapping("/tours")
    public Map<String, Object> addTour(@Valid @RequestBody Tour body) {
        return Map.of("id", service.saveTour(null, body));
    }

    @PutMapping("/tours/{id}")
    public Map<String, Object> updateTour(@PathVariable("id") long id, @Valid @RequestBody Tour body) {
        return Map.of("id", service.saveTour(id, body));
    }

    @DeleteMapping("/tours/{id}")
    public Map<String, Object> deleteTour(@PathVariable("id") long id) {
        service.deleteTour(id);
        return Map.of("ok", true);
    }

    @GetMapping("/coupons")
    public List<Map<String, Object>> coupons() {
        return db.list("SELECT * FROM coupons ORDER BY active DESC, code");
    }

    @PutMapping("/coupons")
    public Map<String, Object> saveCoupon(@Valid @RequestBody Coupon body) {
        service.saveCoupon(body);
        return Map.of("ok", true);
    }

    @DeleteMapping("/coupons/{code}")
    public Map<String, Object> deleteCoupon(@PathVariable("code") String code) {
        db.run("DELETE FROM coupons WHERE code = :code", "code", code);
        return Map.of("ok", true);
    }

    /** The picture is sent as the raw request body. */
    @PostMapping("/media")
    public Map<String, Object> upload(@RequestBody byte[] data) {
        return Map.of("url", service.savePicture(data));
    }
}
