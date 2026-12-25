package in.haatway.common;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/** Slows down password guessing and form spam. Counts are kept in memory, per server. */
@Component
public class RateLimiter {
    private static final long WINDOW_MS = 15 * 60 * 1000L;

    private record Window(long startedAt, int count) {
    }

    private final Map<String, Window> windows = new ConcurrentHashMap<>();

    public void check(String key, int maxPerWindow) {
        long now = System.currentTimeMillis();
        if (windows.size() > 10_000) {
            windows.values().removeIf(w -> now - w.startedAt > WINDOW_MS);
        }
        Window w = windows.merge(key, new Window(now, 1), (old, fresh) ->
                now - old.startedAt > WINDOW_MS ? fresh : new Window(old.startedAt, old.count + 1));
        if (w.count > maxPerWindow) {
            throw new ApiException(429, "Too many tries. Wait 15 minutes and try again.");
        }
    }

    public void clear(String key) {
        windows.remove(key);
    }
}
