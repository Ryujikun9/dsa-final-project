package com.barangay.drrm.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                // Any local port: Vite moves to 5174+ when 5173 is taken.
                .allowedOriginPatterns("http://localhost:*", "http://127.0.0.1:*")
                // PATCH: inventory stock adjustments (PATCH /api/v1/inventory/items/{id}/adjust).
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
