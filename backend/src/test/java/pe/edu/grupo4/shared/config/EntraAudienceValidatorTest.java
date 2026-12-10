package pe.edu.grupo4.shared.config;

import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class EntraAudienceValidatorTest {
    private final EntraAudienceValidator validator = new EntraAudienceValidator("api-client-id");

    @Test
    void acceptsTokensIssuedForThisApi() {
        Jwt token = Jwt.withTokenValue("token")
                .header("alg", "none")
                .claim("aud", List.of("api-client-id"))
                .build();

        assertFalse(validator.validate(token).hasErrors());
    }

    @Test
    void rejectsTokensIssuedForAnotherAudience() {
        Jwt token = Jwt.withTokenValue("token")
                .header("alg", "none")
                .claim("aud", List.of("another-client-id"))
                .build();

        assertTrue(validator.validate(token).hasErrors());
    }
}
