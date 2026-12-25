package in.haatway.common;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import javax.sql.DataSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * A thin layer over Spring's JDBC template. Queries are plain SQL with :named parameters,
 * passed as name, value pairs. Each row comes back as a map with camelCase keys, which is
 * also the JSON the website receives.
 */
@Component
public class Db {
    private final NamedParameterJdbcTemplate jdbc;

    public Db(DataSource dataSource) {
        this.jdbc = new NamedParameterJdbcTemplate(dataSource);
    }

    public List<Map<String, Object>> list(String sql, Object... params) {
        return jdbc.query(sql, toMap(params), (rs, n) -> row(rs));
    }

    public Optional<Map<String, Object>> first(String sql, Object... params) {
        return list(sql, params).stream().findFirst();
    }

    public Map<String, Object> one(String notFoundMessage, String sql, Object... params) {
        return first(sql, params).orElseThrow(() -> ApiException.notFound(notFoundMessage));
    }

    /** Runs an insert, update or delete and returns how many rows changed. */
    public int run(String sql, Object... params) {
        return jdbc.update(sql, toMap(params));
    }

    /** For "INSERT ... RETURNING id" and "SELECT count(*)". */
    public long number(String sql, Object... params) {
        Number value = jdbc.queryForObject(sql, toMap(params), Number.class);
        return value == null ? 0 : value.longValue();
    }

    public <T> List<T> column(Class<T> type, String sql, Object... params) {
        return jdbc.queryForList(sql, toMap(params), type);
    }

    private static Map<String, Object> toMap(Object... params) {
        if (params.length % 2 != 0) {
            throw new IllegalArgumentException("Parameters must be name, value pairs");
        }
        Map<String, Object> map = new HashMap<>();
        for (int i = 0; i < params.length; i += 2) {
            map.put((String) params[i], params[i + 1]);
        }
        return map;
    }

    private static Map<String, Object> row(ResultSet rs) throws SQLException {
        var meta = rs.getMetaData();
        Map<String, Object> row = new LinkedHashMap<>();
        for (int i = 1; i <= meta.getColumnCount(); i++) {
            Object value = rs.getObject(i);
            if (value instanceof Timestamp t) {
                value = t.toInstant().toString();
            } else if (value instanceof java.sql.Date d) {
                value = d.toLocalDate().toString();
            }
            row.put(camel(meta.getColumnLabel(i)), value);
        }
        return row;
    }

    private static String camel(String column) {
        StringBuilder out = new StringBuilder();
        boolean upper = false;
        for (char c : column.toCharArray()) {
            if (c == '_') {
                upper = true;
            } else {
                out.append(upper ? Character.toUpperCase(c) : c);
                upper = false;
            }
        }
        return out.toString();
    }

    public static int intOf(Map<String, Object> row, String key) {
        return ((Number) row.get(key)).intValue();
    }

    public static long longOf(Map<String, Object> row, String key) {
        return ((Number) row.get(key)).longValue();
    }

    public static String text(Map<String, Object> row, String key) {
        return (String) row.get(key);
    }
}
