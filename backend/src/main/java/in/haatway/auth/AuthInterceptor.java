package in.haatway.auth;

import in.haatway.common.ApiException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

/** Reads "Authorization: Bearer ..." and enforces @SignedIn and @AdminOnly on the matched controller. */
@Component
public class AuthInterceptor implements HandlerInterceptor {
    private final AuthService auth;

    public AuthInterceptor(AuthService auth) {
        this.auth = auth;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        response.setHeader("X-Content-Type-Options", "nosniff");
        response.setHeader("X-Frame-Options", "DENY");
        response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
        if (!(handler instanceof HandlerMethod method)) {
            return true;
        }
        boolean adminOnly = method.getBeanType().isAnnotationPresent(AdminOnly.class);
        boolean signedIn = adminOnly || method.getBeanType().isAnnotationPresent(SignedIn.class)
                || method.hasMethodAnnotation(SignedIn.class);
        if (!signedIn) {
            return true;
        }
        AuthUser user = auth.userForToken(bearerToken(request))
                .orElseThrow(() -> new ApiException(401, "Sign in to continue."));
        if (adminOnly && !user.admin()) {
            throw new ApiException(403, "This page is only for the shop team.");
        }
        request.setAttribute("user", user);
        return true;
    }

    public static String bearerToken(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        return header != null && header.startsWith("Bearer ") ? header.substring(7).trim() : "";
    }
}
