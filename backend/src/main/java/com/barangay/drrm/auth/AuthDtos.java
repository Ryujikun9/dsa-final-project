package com.barangay.drrm.auth;

import java.time.OffsetDateTime;

/** Request and response bodies of /api/auth. */
public final class AuthDtos {

    private AuthDtos() {
    }

    public record LoginRequest(String username, String password) {
    }

    /** The signed-in admin, without the token. */
    public record AdminProfile(String username, String displayName) {
    }

    /** Returned once at sign-in: the browser sends the token back as "Authorization: Bearer <token>". */
    public record LoginResponse(String token, AdminProfile admin, OffsetDateTime expiresAt) {
    }
}
