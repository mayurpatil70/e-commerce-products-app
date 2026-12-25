package in.haatway.config;

import com.zaxxer.hikari.HikariDataSource;
import javax.sql.DataSource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSourceConfig {

    @Bean
    public DataSource dataSource(@Value("${app.database-url}") String databaseUrl) {
        DatabaseUrl url = DatabaseUrl.parse(databaseUrl);
        HikariDataSource ds = new HikariDataSource();
        ds.setJdbcUrl(url.jdbcUrl());
        ds.setUsername(url.user());
        ds.setPassword(url.password());
        ds.setMaximumPoolSize(8);
        // Let idle connections close, so Neon can pause the database when nobody is visiting.
        ds.setMinimumIdle(0);
        ds.setIdleTimeout(60_000);
        // A paused Neon database takes a moment to wake up.
        ds.setConnectionTimeout(30_000);
        return ds;
    }
}
