package com.FermeDirecte.FermeDirecte.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

/**
 * FD-6 : déclare le schéma JWT "bearerAuth" dans Swagger UI.
 * Permet de tester le contrôle d'accès par rôle (ADMIN / SELLER / CUSTOMER)
 * directement depuis /swagger-ui.html avec le bouton "Authorize".
 */
@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "FermeDirecte API",
                version = "2.0.0",
                description = "API de la plateforme e-commerce agricole FermeDirecte"),
        security = @SecurityRequirement(name = "bearerAuth"))
@SecurityScheme(
        name = "bearerAuth",
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",
        bearerFormat = "JWT")
public class OpenApiConfig {
}
