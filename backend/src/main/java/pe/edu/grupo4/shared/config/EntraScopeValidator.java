package pe.edu.grupo4.shared.config;

import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.Arrays;

public class EntraScopeValidator implements OAuth2TokenValidator<Jwt> {
    private final String requiredScope;

    public EntraScopeValidator(String requiredScope) {
        this.requiredScope = requiredScope;
    }

    @Override
    public OAuth2TokenValidatorResult validate(Jwt token) {
        String scopes = token.getClaimAsString("scp");
        if (scopes != null && Arrays.asList(scopes.split("\\s+")).contains(requiredScope)) {
            return OAuth2TokenValidatorResult.success();
        }

        return OAuth2TokenValidatorResult.failure(
                new OAuth2Error("invalid_token", "Access token does not grant the required delegated scope", null));
    }
}
