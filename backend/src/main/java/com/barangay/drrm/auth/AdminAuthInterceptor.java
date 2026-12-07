package com.barangay.drrm.auth;

import com.barangay.drrm.model.AdminUser;
import org.springframework.http.MediaType;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.Optional;

/** Lets a request into an @AdminOnly method only with a valid "Authorization: Bearer <token>" header. */
@Component
public class AdminAuthInterceptor implements HandlerInterceptor {

    /** Request attribute holding the signed-in AdminUser, for controllers that need it. */
    public static final String ADMIN_ATTRIBUTE = "drrm.admin";

    /** Same shape as ApiErrorHandler's errors, so the frontend reads "message" the same way. */
    private static final String UNAUTHORIZED_BODY =
            "{\"status\":401,\"error\":\"Unauthorized\",\"message\":\"Please sign in as an admin to do this.\"}";

    private final AuthService auth;

    public AdminAuthInterceptor(AuthService auth) {
        this.auth = auth;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if (!(handler instanceof HandlerMethod method) || !requiresAdmin(method)) {
            return true;
        }
        Optional<AdminUser> admin = auth.authenticate(bearerToken(request));
        if (admin.isEmpty()) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setCharacterEncoding("UTF-8");
            response.getWriter().write(UNAUTHORIZED_BODY);
            return false;
        }
        request.setAttribute(ADMIN_ATTRIBUTE, admin.get());
        return true;
    }

    private static boolean requiresAdmin(HandlerMethod method) {
        return method.hasMethodAnnotation(AdminOnly.class)
                || AnnotatedElementUtils.hasAnnotation(method.getBeanType(), AdminOnly.class);
    }

    public static String bearerToken(HttpServletRequest request) {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return null;
        }
        return header.substring(7).trim();
    }
}
