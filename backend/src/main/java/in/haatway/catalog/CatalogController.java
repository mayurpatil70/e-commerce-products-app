package in.haatway.catalog;

import in.haatway.auth.AuthUser;
import in.haatway.auth.SignedIn;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CatalogController {
    public record Review(
            @NotNull(message = "Choose a star rating.") @Min(value = 1, message = "Choose a star rating.")
            @Max(value = 5, message = "Choose a star rating.") Integer rating,
            @Size(max = 1000, message = "Keep the review under 1,000 characters.") String body) {
    }

    private final CatalogService catalog;

    public CatalogController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/categories")
    public List<Map<String, Object>> categories() {
        return catalog.categories();
    }

    @GetMapping("/products")
    public Map<String, Object> products(@RequestParam(name = "category", required = false) String category,
                                        @RequestParam(name = "moment", required = false) String moment,
                                        @RequestParam(name = "q", required = false) String q,
                                        @RequestParam(name = "size", required = false) String size,
                                        @RequestParam(name = "min", required = false) Integer min,
                                        @RequestParam(name = "max", required = false) Integer max,
                                        @RequestParam(name = "inStock", defaultValue = "false") boolean inStock,
                                        @RequestParam(name = "onSale", defaultValue = "false") boolean onSale,
                                        @RequestParam(name = "sort", required = false) String sort,
                                        @RequestParam(name = "page", defaultValue = "1") int page) {
        return catalog.search(category, moment, q, size, min, max, inStock, onSale, sort, page);
    }

    @GetMapping("/sizes")
    public List<String> sizes(@RequestParam(name = "category", required = false) String category) {
        return catalog.sizes(category);
    }

    @GetMapping("/products/{slug}")
    public Map<String, Object> product(@PathVariable("slug") String slug) {
        return catalog.product(slug);
    }

    @SignedIn
    @PostMapping("/products/{id}/reviews")
    public Map<String, Object> review(@PathVariable("id") long id, @Valid @RequestBody Review body,
                                      @RequestAttribute("user") AuthUser user) {
        catalog.review(user.id(), id, body.rating(), body.body());
        return Map.of("ok", true);
    }

    @SignedIn
    @GetMapping("/wishlist")
    public List<Map<String, Object>> wishlist(@RequestAttribute("user") AuthUser user) {
        return catalog.wishlist(user.id());
    }

    @SignedIn
    @PutMapping("/wishlist/{id}")
    public Map<String, Object> addToWishlist(@PathVariable("id") long id, @RequestAttribute("user") AuthUser user) {
        catalog.addToWishlist(user.id(), id);
        return Map.of("ok", true);
    }

    @SignedIn
    @DeleteMapping("/wishlist/{id}")
    public Map<String, Object> removeFromWishlist(@PathVariable("id") long id, @RequestAttribute("user") AuthUser user) {
        catalog.removeFromWishlist(user.id(), id);
        return Map.of("ok", true);
    }
}
