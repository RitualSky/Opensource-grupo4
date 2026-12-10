package pe.edu.grupo4.shared.config;

import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class EntraScopeValidatorTest {
    private final EntraScopeValidator validator = new EntraScopeValidator("access_as_user");

    @Test
    void acceptsDelegatedTokensWithTheRequiredScope() {
        Jwt token = Jwt.withTokenValue("token")
                .header("alg", "none")
                .claim("scp", "openid access_as_user")
                .build();

        assertFalse(validator.validate(token).hasErrors());
    }

    @Test
    void rejectsTokensWithoutTheRequiredScope() {
        Jwt token = Jwt.withTokenValue("token")
                .header("alg", "none")
                .claim("scp", "openid profile")
                .build();

        assertTrue(validator.validate(token).hasErrors());
    }

    @Test
    void rejectsTokensWithoutScopeClaim() {
        Jwt token = Jwt.withTokenValue("token")
                .header("alg", "none")
                .subject("user")
                .build();

        assertTrue(validator.validate(token).hasErrors());
    }
}
