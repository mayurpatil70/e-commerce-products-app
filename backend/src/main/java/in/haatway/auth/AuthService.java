package in.haatway.auth;

import in.haatway.common.ApiException;
import in.haatway.common.Db;
import in.haatway.common.RateLimiter;
import in.haatway.common.Tokens;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    // Compared against when the email is unknown, so both cases take the same time.
    private static final String DUMMY_HASH = Passwords.hash("not-a-real-password");

    private final Db db;
    private final RateLimiter limiter;
    private final int sessionDays;

    public AuthService(Db db, RateLimiter limiter, @Value("${app.session-days}") int sessionDays) {
        this.db = db;
        this.limiter = limiter;
        this.sessionDays = sessionDays;
    }

    public Map<String, Object> register(String name, String email, String phone, String password, String ip) {
        limiter.check("register:" + ip, 20);
        String cleanEmail = clean(email);
        int added = db.run("""
                INSERT INTO users (name, email, phone, password_hash) VALUES (:name, :email, :phone, :hash)
                ON CONFLICT (email) DO NOTHING""",
                "name", name.trim(), "email", cleanEmail, "phone", phone, "hash", Passwords.hash(password));
        if (added == 0) {
            throw ApiException.conflict("An account with this email already exists. Sign in instead.");
        }
        return startSession(db.number("SELECT id FROM users WHERE email = :email", "email", cleanEmail));
    }

    public Map<String, Object> login(String email, String password, String ip) {
        String cleanEmail = clean(email);
        String key = "login:" + ip + ":" + cleanEmail;
        limiter.check(key, 10);
        limiter.check("login:" + ip, 100);
        var user = db.first("SELECT id, password_hash, active FROM users WHERE email = :email", "email", cleanEmail);
        boolean ok = Passwords.matches(password, user.map(u -> Db.text(u, "passwordHash")).orElse(DUMMY_HASH));
        if (user.isEmpty() || !ok) {
            throw new ApiException(401, "Email or password is not correct.");
        }
        if (!(Boolean) user.get().get("active")) {
            throw new ApiException(403, "This account is switched off. Contact support.");
        }
        limiter.clear(key);
        return startSession(Db.longOf(user.get(), "id"));
    }

    private Map<String, Object> startSession(long userId) {
        String token = Tokens.random();
        db.run("DELETE FROM sessions WHERE expires_at < now()");
        db.run("""
                INSERT INTO sessions (token_hash, user_id, expires_at)
                VALUES (:hash, :user, now() + make_interval(days => :days))""",
                "hash", Tokens.sha256(token), "user", userId, "days", sessionDays);
        return Map.of("token", token, "user", profile(userId));
    }

    public Map<String, Object> profile(long userId) {
        return db.one("Account not found.", "SELECT id, name, email, phone, role FROM users WHERE id = :id", "id", userId);
    }

    public Optional<AuthUser> userForToken(String token) {
        if (token.isEmpty()) {
            return Optional.empty();
        }
        return db.first("""
                SELECT u.id, u.name, u.email, u.phone, u.role FROM sessions s JOIN users u ON u.id = s.user_id
                WHERE s.token_hash = :hash AND s.expires_at > now() AND u.active""", "hash", Tokens.sha256(token))
                .map(u -> new AuthUser(Db.longOf(u, "id"), Db.text(u, "name"), Db.text(u, "email"),
                        Db.text(u, "phone"), Db.text(u, "role")));
    }

    public void logout(String token) {
        db.run("DELETE FROM sessions WHERE token_hash = :hash", "hash", Tokens.sha256(token));
    }

    @Transactional
    public void changePassword(long userId, String current, String next, String currentToken) {
        limiter.check("password:" + userId, 10);
        var user = db.one("Account not found.", "SELECT password_hash FROM users WHERE id = :id", "id", userId);
        if (!Passwords.matches(current, Db.text(user, "passwordHash"))) {
            throw ApiException.badRequest("Your current password is not correct.");
        }
        db.run("UPDATE users SET password_hash = :hash WHERE id = :id", "hash", Passwords.hash(next), "id", userId);
        db.run("DELETE FROM sessions WHERE user_id = :id AND token_hash <> :keep",
                "id", userId, "keep", Tokens.sha256(currentToken));
    }

    /** The shop team creates this one-time link for a customer who cannot sign in. */
    @Transactional
    public String createResetToken(long userId) {
        var user = db.one("Customer not found.", "SELECT role FROM users WHERE id = :id", "id", userId);
        if (!"CUSTOMER".equals(user.get("role"))) {
            throw ApiException.badRequest("Reset links are only for customer accounts.");
        }
        String token = Tokens.random();
        db.run("DELETE FROM password_resets WHERE user_id = :id OR expires_at < now()", "id", userId);
        db.run("INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES (:hash, :id, now() + interval '24 hours')",
                "hash", Tokens.sha256(token), "id", userId);
        return token;
    }

    @Transactional
    public void resetPassword(String token, String password, String ip) {
        limiter.check("reset:" + ip, 20);
        var ids = db.column(Long.class,
                "DELETE FROM password_resets WHERE token_hash = :hash AND expires_at > now() RETURNING user_id",
                "hash", Tokens.sha256(token));
        if (ids.isEmpty()) {
            throw ApiException.badRequest("This reset link has expired or was already used. Ask support for a new one.");
        }
        db.run("UPDATE users SET password_hash = :hash WHERE id = :id", "hash", Passwords.hash(password), "id", ids.get(0));
        db.run("DELETE FROM sessions WHERE user_id = :id", "id", ids.get(0));
    }

    private static String clean(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
