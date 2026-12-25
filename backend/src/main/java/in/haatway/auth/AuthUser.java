package in.haatway.auth;

/** The signed-in person. Controllers receive it with @RequestAttribute("user"). */
public record AuthUser(long id, String name, String email, String phone, String role) {
    public boolean admin() {
        return "ADMIN".equals(role);
    }
}
