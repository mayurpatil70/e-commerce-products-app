package in.mizaat.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * When the built React site is packed into this app (see the Dockerfile), opening or refreshing
 * any page address must return index.html. Keep this list in step with src/App.jsx.
 */
@Controller
public class PageController {
    @GetMapping({
            "/shop", "/product/{a}", "/cart", "/checkout", "/wishlist", "/track",
            "/tours", "/tours/{a}", "/tours/{a}/book", "/plan-a-trip",
            "/login", "/register", "/forgot-password", "/reset-password",
            "/account", "/account/{a}", "/account/{a}/{b}",
            "/about", "/help", "/offers", "/bestsellers", "/size-guide", "/care-guide", "/gift-finder",
            "/compare", "/travel-guide", "/bulk-orders", "/browse",
            "/contact", "/policies/{a}", "/admin", "/admin/{a}", "/admin/{a}/{b}"
    })
    public String page() {
        return "forward:/index.html";
    }
}
