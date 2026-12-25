package in.haatway.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final String PHONE = "[6-9][0-9]{9}";
    private static final String PHONE_HELP = "Enter a 10-digit Indian mobile number.";
    private static final String PASSWORD_HELP = "Use a password of 8 to 100 characters.";

    public record Register(
            @NotBlank(message = "Enter your name.") @Size(max = 100, message = "Name is too long.") String name,
            @NotBlank(message = "Enter your email.") @Email(message = "Enter a valid email.") @Size(max = 160, message = "Email is too long.") String email,
            @NotNull(message = PHONE_HELP) @Pattern(regexp = PHONE, message = PHONE_HELP) String phone,
            @NotNull(message = PASSWORD_HELP) @Size(min = 8, max = 100, message = PASSWORD_HELP) String password) {
    }

    public record Login(
            @NotBlank(message = "Enter your email.") String email,
            @NotBlank(message = "Enter your password.") @Size(max = 100, message = "Email or password is not correct.") String password) {
    }

    public record ChangePassword(
            @NotBlank(message = "Enter your current password.") @Size(max = 100, message = "Your current password is not correct.") String current,
            @NotNull(message = PASSWORD_HELP) @Size(min = 8, max = 100, message = PASSWORD_HELP) String next) {
    }

    public record ResetPassword(
            @NotBlank(message = "This reset link is not complete.") String token,
            @NotNull(message = PASSWORD_HELP) @Size(min = 8, max = 100, message = PASSWORD_HELP) String password) {
    }

    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/register")
    public Map<String, Object> register(@Valid @RequestBody Register body, HttpServletRequest request) {
        return auth.register(body.name(), body.email(), body.phone(), body.password(), request.getRemoteAddr());
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody Login body, HttpServletRequest request) {
        return auth.login(body.email(), body.password(), request.getRemoteAddr());
    }

    @SignedIn
    @GetMapping("/me")
    public Map<String, Object> me(@RequestAttribute("user") AuthUser user) {
        return auth.profile(user.id());
    }

    @PostMapping("/logout")
    public Map<String, Object> logout(HttpServletRequest request) {
        auth.logout(AuthInterceptor.bearerToken(request));
        return Map.of("ok", true);
    }

    @SignedIn
    @PostMapping("/password")
    public Map<String, Object> changePassword(@Valid @RequestBody ChangePassword body,
                                              @RequestAttribute("user") AuthUser user, HttpServletRequest request) {
        auth.changePassword(user.id(), body.current(), body.next(), AuthInterceptor.bearerToken(request));
        return Map.of("ok", true);
    }

    @PostMapping("/reset")
    public Map<String, Object> reset(@Valid @RequestBody ResetPassword body, HttpServletRequest request) {
        auth.resetPassword(body.token(), body.password(), request.getRemoteAddr());
        return Map.of("ok", true);
    }
}
