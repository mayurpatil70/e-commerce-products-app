package in.haatway.site;

import in.haatway.auth.AuthUser;
import in.haatway.auth.SignedIn;
import in.haatway.common.ApiException;
import in.haatway.common.Db;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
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
import org.springframework.web.bind.annotation.RestController;

@SignedIn
@RestController
@RequestMapping("/api/addresses")
public class AddressController {
    public record Address(
            @NotBlank(message = "Enter the receiver's name.") @Size(max = 100, message = "Name is too long.") String name,
            @NotNull(message = "Enter a 10-digit Indian mobile number.")
            @Pattern(regexp = "[6-9][0-9]{9}", message = "Enter a 10-digit Indian mobile number.") String phone,
            @NotBlank(message = "Enter the house number and street.") @Size(max = 200, message = "Address is too long.") String line1,
            @Size(max = 200, message = "Address is too long.") String line2,
            @NotBlank(message = "Enter the city.") @Size(max = 80, message = "City is too long.") String city,
            @NotBlank(message = "Choose the state.") @Size(max = 80, message = "State is too long.") String state,
            @NotNull(message = "Enter a 6-digit PIN code.")
            @Pattern(regexp = "[1-9][0-9]{5}", message = "Enter a 6-digit PIN code.") String pincode) {
    }

    private final Db db;

    public AddressController(Db db) {
        this.db = db;
    }

    @GetMapping
    public List<Map<String, Object>> list(@RequestAttribute("user") AuthUser user) {
        return db.list("""
                SELECT id, name, phone, line1, line2, city, state, pincode FROM addresses
                WHERE user_id = :user ORDER BY id DESC""", "user", user.id());
    }

    @PostMapping
    public Map<String, Object> add(@Valid @RequestBody Address a, @RequestAttribute("user") AuthUser user) {
        if (db.number("SELECT count(*) FROM addresses WHERE user_id = :user", "user", user.id()) >= 20) {
            throw ApiException.conflict("You can save up to 20 addresses. Remove one first.");
        }
        return Map.of("id", db.number("""
                INSERT INTO addresses (user_id, name, phone, line1, line2, city, state, pincode)
                VALUES (:user, :name, :phone, :line1, :line2, :city, :state, :pincode) RETURNING id""", params(a, "user", user.id())));
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(@PathVariable("id") long id, @Valid @RequestBody Address a,
                                      @RequestAttribute("user") AuthUser user) {
        if (db.run("""
                UPDATE addresses SET name = :name, phone = :phone, line1 = :line1, line2 = :line2, city = :city,
                       state = :state, pincode = :pincode WHERE id = :id AND user_id = :user""",
                params(a, "user", user.id(), "id", id)) == 0) {
            throw ApiException.notFound("Address not found.");
        }
        return Map.of("id", id);
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable("id") long id, @RequestAttribute("user") AuthUser user) {
        db.run("DELETE FROM addresses WHERE id = :id AND user_id = :user", "id", id, "user", user.id());
        return Map.of("ok", true);
    }

    private static Object[] params(Address a, Object... extra) {
        List<Object> all = new java.util.ArrayList<>(List.of("name", a.name().trim(), "phone", a.phone(),
                "line1", a.line1().trim(), "line2", a.line2() == null ? "" : a.line2().trim(),
                "city", a.city().trim()));
        all.addAll(List.of("state", a.state().trim(), "pincode", a.pincode()));
        all.addAll(List.of(extra));
        return all.toArray();
    }
}
