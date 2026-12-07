package com.barangay.drrm.auth;

import com.barangay.drrm.auth.AuthDtos.AdminProfile;
import com.barangay.drrm.auth.AuthDtos.LoginResponse;
import com.barangay.drrm.model.AdminSession;
import com.barangay.drrm.model.AdminUser;
import com.barangay.drrm.repository.AdminSessionRepository;
import com.barangay.drrm.repository.AdminUserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/** Admin sign-in, sign-out and token checks. */
@Service
public class AuthService {

    private static final String BAD_LOGIN = "Incorrect username or password.";
    private static final int MAX_FAILURES = 5;
    private static final Duration LOCKOUT = Duration.ofMinutes(5);

    private final AdminUserRepository users;
    private final AdminSessionRepository sessions;
    private final PasswordEncoder encoder = new BCryptPasswordEncoder();
    private final SecureRandom random = new SecureRandom();
    private final Duration sessionLength;
    /** Compared against when the username doesn't exist, so a wrong username takes as long as a wrong password. */
    private final String dummyHash;
    /**
     * Failed sign-ins per device + lower-cased username, kept in memory (a restart clears it).
     * Keyed by device too, so someone typing wrong passwords locks out only themselves, not the real admin.
     */
    private final Map<String, Failures> failures = new ConcurrentHashMap<>();

    public AuthService(AdminUserRepository users, AdminSessionRepository sessions,
                       @Value("${drrm.auth.session-hours:12}") long sessionHours) {
        this.users = users;
        this.sessions = sessions;
        this.sessionLength = Duration.ofHours(sessionHours);
        this.dummyHash = encoder.encode("not-a-real-password");
    }

    public String hashPassword(String raw) {
        return encoder.encode(raw);
    }

    /**
     * @param client who is signing in (their IP address), so failed attempts lock out only that device.
     */
    @Transactional
    public LoginResponse login(String username, String password, String client) {
        String name = username == null ? "" : username.trim();
        if (name.isEmpty() || password == null || password.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter your username and password.");
        }
        String key = (client == null ? "unknown" : client) + "|" + name.toLowerCase(Locale.ROOT);
        Failures past = failures.get(key);
        if (past != null && past.lockedUntil() != null && Instant.now().isBefore(past.lockedUntil())) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many failed attempts. Try again in a few minutes.");
        }

        Optional<AdminUser> user = users.findByUsernameIgnoreCase(name);
        boolean ok = encoder.matches(password, user.map(AdminUser::getPasswordHash).orElse(dummyHash)) && user.isPresent();
        if (!ok) {
            recordFailure(key);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, BAD_LOGIN);
        }
        failures.remove(key);

        String token = newToken();
        OffsetDateTime now = OffsetDateTime.now();
        AdminSession session = sessions.save(new AdminSession(sha256(token), user.get(), now, now.plus(sessionLength)));
        return new LoginResponse(token, profileOf(user.get()), session.getExpiresAt());
    }

    /** The admin a token belongs to, if the token is known and not expired. */
    @Transactional
    public Optional<AdminUser> authenticate(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        String hash = sha256(token);
        Optional<AdminSession> session = sessions.findByTokenHash(hash);
        if (session.isEmpty()) {
            return Optional.empty();
        }
        if (session.get().getExpiresAt().isBefore(OffsetDateTime.now())) {
            sessions.deleteByTokenHash(hash);
            return Optional.empty();
        }
        return Optional.of(session.get().getAdminUser());
    }

    @Transactional
    public void logout(String token) {
        if (token != null && !token.isBlank()) {
            sessions.deleteByTokenHash(sha256(token));
        }
    }

    public static AdminProfile profileOf(AdminUser user) {
        return new AdminProfile(user.getUsername(), user.getDisplayName());
    }

    /** Removes expired sessions once an hour so the table doesn't grow forever. */
    @Scheduled(fixedDelayString = "PT1H", initialDelayString = "PT5M")
    @Transactional
    public void purgeExpiredSessions() {
        sessions.deleteExpired(OffsetDateTime.now());
        // Forget old failed attempts too, so the map can't grow without limit.
        Instant cutoff = Instant.now().minus(FORGET_FAILURES_AFTER);
        failures.values().removeIf(f -> f.lastFailure().isBefore(cutoff)
                && (f.lockedUntil() == null || f.lockedUntil().isBefore(Instant.now())));
    }

    private static final Duration FORGET_FAILURES_AFTER = Duration.ofMinutes(30);

    private void recordFailure(String key) {
        Instant now = Instant.now();
        failures.compute(key, (k, old) -> {
            int count = (old == null ? 0 : old.count()) + 1;
            Instant lockedUntil = count >= MAX_FAILURES ? now.plus(LOCKOUT) : null;
            return new Failures(lockedUntil != null ? 0 : count, lockedUntil, now);
        });
    }

    private record Failures(int count, Instant lockedUntil, Instant lastFailure) {
    }

    private String newToken() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String sha256(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is not available", e);
        }
    }
}
