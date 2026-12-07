package com.barangay.drrm.auth;

import com.barangay.drrm.model.AdminUser;
import com.barangay.drrm.repository.AdminUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * Creates the first admin account from ADMIN_USERNAME / ADMIN_PASSWORD in .env, but only while
 * there are no admin accounts at all. It never changes an account that already exists.
 */
@Component
public class AdminBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);
    private static final int MIN_PASSWORD_LENGTH = 8;

    private final AdminUserRepository users;
    private final AuthService auth;
    private final String username;
    private final String password;
    private final String displayName;

    public AdminBootstrap(AdminUserRepository users, AuthService auth,
                          @Value("${drrm.auth.bootstrap.username:admin}") String username,
                          @Value("${drrm.auth.bootstrap.password:}") String password,
                          @Value("${drrm.auth.bootstrap.display-name:Barangay Admin}") String displayName) {
        this.users = users;
        this.auth = auth;
        this.username = username.trim();
        this.password = password;
        this.displayName = displayName.trim();
    }

    @Override
    public void run(ApplicationArguments args) {
        if (users.count() > 0) {
            return;
        }
        if (password.isBlank()) {
            log.warn("No admin accounts exist. Set ADMIN_USERNAME and ADMIN_PASSWORD in backend/.env and restart to create one.");
            return;
        }
        if (password.length() < MIN_PASSWORD_LENGTH) {
            log.warn("ADMIN_PASSWORD must be at least {} characters; no admin account was created.", MIN_PASSWORD_LENGTH);
            return;
        }
        users.save(new AdminUser(username, auth.hashPassword(password), displayName.isEmpty() ? username : displayName));
        log.info("Created the first admin account \"{}\" from ADMIN_USERNAME / ADMIN_PASSWORD.", username);
    }
}
