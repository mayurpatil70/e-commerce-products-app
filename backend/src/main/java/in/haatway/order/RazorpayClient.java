package in.haatway.order;

import in.haatway.common.ApiException;
import in.haatway.common.Tokens;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** The three Razorpay calls the shop needs. Does nothing until both keys are set. */
@Component
public class RazorpayClient {
    private static final Logger log = LoggerFactory.getLogger(RazorpayClient.class);
    private static final Pattern ORDER_ID = Pattern.compile("\"id\"\\s*:\\s*\"(order_\\w+)\"");
    private static final Pattern GOOD_PAYMENT =
            Pattern.compile("\"id\"\\s*:\\s*\"(pay_\\w+)\"[^{}]*?\"status\"\\s*:\\s*\"captured\"");

    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    private final String keyId;
    private final String keySecret;
    private final String baseUrl;

    public RazorpayClient(@Value("${app.razorpay.key-id}") String keyId,
                          @Value("${app.razorpay.key-secret}") String keySecret,
                          @Value("${app.razorpay.base-url}") String baseUrl) {
        this.keyId = keyId.trim();
        this.keySecret = keySecret.trim();
        this.baseUrl = baseUrl;
    }

    public boolean enabled() {
        return !keyId.isEmpty() && !keySecret.isEmpty();
    }

    public String keyId() {
        return keyId;
    }

    public void requireEnabled() {
        if (!enabled()) {
            throw ApiException.badRequest("Online payment is not available yet. Choose another way to pay.");
        }
    }

    public String createOrder(int rupees, String receipt) {
        String json = "{\"amount\":" + (long) rupees * 100 + ",\"currency\":\"INR\",\"receipt\":\"" + receipt + "\"}";
        String body = send(request("/v1/orders").header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json)).build());
        Matcher m = ORDER_ID.matcher(body);
        if (!m.find()) {
            throw new ApiException(502, "The payment service gave an unexpected answer. Try again.");
        }
        return m.group(1);
    }

    /** The id of a completed payment for this Razorpay order, if there is one. */
    public Optional<String> completedPayment(String razorpayOrderId) {
        Matcher m = GOOD_PAYMENT.matcher(send(request("/v1/orders/" + razorpayOrderId + "/payments").GET().build()));
        return m.find() ? Optional.of(m.group(1)) : Optional.empty();
    }

    public boolean signatureIsValid(String razorpayOrderId, String paymentId, String signature) {
        return Tokens.same(Tokens.hmacSha256(razorpayOrderId + "|" + paymentId, keySecret), signature);
    }

    private HttpRequest.Builder request(String path) {
        String login = Base64.getEncoder().encodeToString((keyId + ":" + keySecret).getBytes(StandardCharsets.UTF_8));
        return HttpRequest.newBuilder(URI.create(baseUrl + path)).timeout(Duration.ofSeconds(20))
                .header("Authorization", "Basic " + login);
    }

    private String send(HttpRequest request) {
        try {
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() / 100 != 2) {
                log.error("Razorpay answered {}: {}", response.statusCode(), response.body());
                throw new ApiException(502, "The payment service refused the request. Try again or choose another way to pay.");
            }
            return response.body();
        } catch (IOException e) {
            log.error("Could not reach Razorpay", e);
            throw new ApiException(502, "The payment service could not be reached. Try again in a minute.");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ApiException(502, "The payment was interrupted. Try again.");
        }
    }
}
