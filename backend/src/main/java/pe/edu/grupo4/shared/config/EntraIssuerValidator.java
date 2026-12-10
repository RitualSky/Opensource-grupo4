package pe.edu.grupo4.shared.config;

import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;

public class EntraIssuerValidator implements OAuth2TokenValidator<Jwt> {
    private static final String ISSUER_BASE = "https://login.microsoftonline.com/";
    private static final String PERSONAL_MICROSOFT_TENANT_ID = "9188040d-6c67-4c5b-b112-36a304b66dad";

    private final String institutionalIssuer;
    private final String personalMicrosoftIssuer;

    public EntraIssuerValidator(String institutionalTenantId) {
        this.institutionalIssuer = ISSUER_BASE + institutionalTenantId + "/v2.0";
        this.personalMicrosoftIssuer = ISSUER_BASE + PERSONAL_MICROSOFT_TENANT_ID + "/v2.0";
    }

    @Override
    public OAuth2TokenValidatorResult validate(Jwt token) {
        String issuer = token.getIssuer() == null ? null : token.getIssuer().toString();
        if (institutionalIssuer.equals(issuer) || personalMicrosoftIssuer.equals(issuer)) {
            return OAuth2TokenValidatorResult.success();
        }

        return OAuth2TokenValidatorResult.failure(
                new OAuth2Error("invalid_token", "Access token issuer is not authorized", null));
    }
}
