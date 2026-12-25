package in.haatway.tour;

import static in.haatway.catalog.CatalogService.add;
import static in.haatway.catalog.CatalogService.has;
import static in.haatway.catalog.CatalogService.like;

import in.haatway.common.Db;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class TourService {
    /** "Today" is always the date in India, wherever the server runs. */
    static final String TODAY = "(now() AT TIME ZONE 'Asia/Kolkata')::date";

    private static final String CARD = """
            SELECT t.id, t.slug, t.title, t.destination, t.theme, t.start_city, t.days, t.price, t.mrp, t.child_price, t.image_url,
                   (SELECT min(d.depart_on) FROM departures d
                    WHERE d.tour_id = t.id AND d.depart_on > %s AND d.seats_booked < d.seats_total) AS next_departure
            FROM tours t
            """.formatted(TODAY);

    private final Db db;

    public TourService(Db db) {
        this.db = db;
    }

    public List<Map<String, Object>> search(String q, String theme, Integer maxDays, Integer maxPrice, String sort) {
        List<Object> params = new ArrayList<>();
        StringBuilder where = new StringBuilder(" WHERE t.active");
        if (has(q)) {
            where.append(" AND (t.title || ' ' || t.destination || ' ' || t.start_city || ' ' || t.summary) ILIKE :q");
            add(params, "q", like(q.trim()));
        }
        if (has(theme)) {
            where.append(" AND t.theme = :theme");
            add(params, "theme", theme);
        }
        if (maxDays != null) {
            where.append(" AND t.days <= :days");
            add(params, "days", maxDays);
        }
        if (maxPrice != null) {
            where.append(" AND t.price <= :price");
            add(params, "price", maxPrice);
        }
        String order = switch (sort == null ? "" : sort) {
            case "price-low" -> " ORDER BY t.price, t.id";
            case "price-high" -> " ORDER BY t.price DESC, t.id";
            case "short" -> " ORDER BY t.days, t.id";
            default -> " ORDER BY next_departure NULLS LAST, t.id";
        };
        return db.list(CARD + where + order, params.toArray());
    }

    public Map<String, Object> tour(String slug) {
        var tour = db.one("This tour is no longer available.",
                CARD.replace("t.image_url,", "t.image_url, t.summary, t.inclusions, t.exclusions,")
                        + " WHERE t.slug = :slug AND t.active", "slug", slug);
        long id = Db.longOf(tour, "id");
        tour.put("itinerary", db.list("SELECT day_no, title, description FROM tour_days WHERE tour_id = :id ORDER BY day_no", "id", id));
        tour.put("departures", db.list("SELECT id, depart_on, seats_total - seats_booked AS seats_left FROM departures"
                + " WHERE tour_id = :id AND depart_on > " + TODAY + " ORDER BY depart_on", "id", id));
        return tour;
    }
}
