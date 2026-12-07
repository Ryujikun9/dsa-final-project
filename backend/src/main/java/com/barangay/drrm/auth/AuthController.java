package com.barangay.drrm.auth;

import com.barangay.drrm.auth.AuthDtos.AdminProfile;
import com.barangay.drrm.auth.AuthDtos.LoginRequest;
import com.barangay.drrm.auth.AuthDtos.LoginResponse;
import com.barangay.drrm.model.AdminUser;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody(required = false) LoginRequest request) {
        return request == null ? auth.login(null, null) : auth.login(request.username(), request.password());
    }

    /** Ends the session of the token sent; succeeds even if it had already expired. */
    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest request) {
        auth.logout(AdminAuthInterceptor.bearerToken(request));
    }

    /** Who the token belongs to; 401 if it is missing, unknown or expired. */
    @GetMapping("/me")
    @AdminOnly
    public AdminProfile me(@RequestAttribute(AdminAuthInterceptor.ADMIN_ATTRIBUTE) AdminUser admin) {
        return AuthService.profileOf(admin);
    }
}
