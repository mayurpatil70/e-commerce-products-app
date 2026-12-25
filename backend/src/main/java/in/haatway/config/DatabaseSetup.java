package in.haatway.config;

import in.haatway.auth.Passwords;
import in.haatway.common.Db;
import java.util.Locale;
import javax.sql.DataSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.InitializingBean;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.stereotype.Component;

/** Creates missing tables, adds the sample catalogue to an empty shop and creates the first admin. */
@Component
public class DatabaseSetup implements InitializingBean {
    private static final Logger log = LoggerFactory.getLogger(DatabaseSetup.class);

    private final DataSource dataSource;
    private final Db db;
    private final boolean seedSampleData;
    private final String adminEmail;
    private final String adminPassword;

    public DatabaseSetup(DataSource dataSource, Db db,
                         @Value("${app.seed-sample-data}") boolean seedSampleData,
                         @Value("${app.admin-email}") String adminEmail,
                         @Value("${app.admin-password}") String adminPassword) {
        this.dataSource = dataSource;
        this.db = db;
        this.seedSampleData = seedSampleData;
        this.adminEmail = adminEmail.trim().toLowerCase(Locale.ROOT);
        this.adminPassword = adminPassword;
    }

    @Override
    public void afterPropertiesSet() {
        runScript("db/schema.sql");
        if (seedSampleData && db.number("SELECT count(*) FROM categories") == 0
                && db.number("SELECT count(*) FROM tours") == 0) {
            runScript("db/sample-data.sql");
            log.info("Added the sample products and tours");
        }
        createFirstAdmin();
    }

    private void createFirstAdmin() {
        if (db.number("SELECT count(*) FROM users WHERE role = 'ADMIN'") > 0) {
            return;
        }
        if (adminEmail.isEmpty() || adminPassword.length() < 10) {
            log.warn("No admin login yet. Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) and restart.");
            return;
        }
        int added = db.run("""
                INSERT INTO users (name, email, phone, password_hash, role)
                VALUES ('Shop admin', :email, '', :hash, 'ADMIN') ON CONFLICT (email) DO NOTHING""",
                "email", adminEmail, "hash", Passwords.hash(adminPassword));
        if (added == 1) {
            log.info("Created the admin login for {}", adminEmail);
        } else {
            log.warn("ADMIN_EMAIL already belongs to a customer account. Use a different email for the admin.");
        }
    }

    private void runScript(String path) {
        ResourceDatabasePopulator script = new ResourceDatabasePopulator(new ClassPathResource(path));
        script.setSqlScriptEncoding("UTF-8");
        script.execute(dataSource);
    }
}
