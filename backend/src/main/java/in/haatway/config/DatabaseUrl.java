package in.haatway.config;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

/**
 * Neon shows its connection string as postgresql://user:password@host/db?sslmode=require,
 * but Java needs jdbc:postgresql://host/db with the user and password passed separately.
 */
public record DatabaseUrl(String jdbcUrl, String user, String password) {

    public static DatabaseUrl parse(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalStateException(
                    "DATABASE_URL is missing. Copy backend/.env.example to backend/.env and paste your Neon connection string.");
        }
        String url = value.trim().replaceAll("^['\"]|['\"]$", "");
        if (url.startsWith("jdbc:")) {
            url = url.substring(5);
        }
        URI uri = URI.create(url);
        String userInfo = uri.getRawUserInfo();
        if (uri.getHost() == null || userInfo == null || !userInfo.contains(":")) {
            throw new IllegalStateException(
                    "DATABASE_URL should look like postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require");
        }
        int colon = userInfo.indexOf(':');
        boolean local = uri.getHost().equals("localhost") || uri.getHost().equals("127.0.0.1");
        String port = uri.getPort() > 0 ? ":" + uri.getPort() : "";
        // prepareThreshold=0 keeps Neon's pooled address working too.
        String jdbc = "jdbc:postgresql://" + uri.getHost() + port + uri.getPath()
                + "?sslmode=" + (local ? "prefer" : "require") + "&prepareThreshold=0";
        return new DatabaseUrl(jdbc, decode(userInfo.substring(0, colon)), decode(userInfo.substring(colon + 1)));
    }

    private static String decode(String value) {
        return URLDecoder.decode(value.replace("+", "%2B"), StandardCharsets.UTF_8);
    }
}
