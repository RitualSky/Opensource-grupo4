package pe.edu.grupo4.shared.config;

import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class EntraIssuerValidatorTest {
    private final EntraIssuerValidator validator = new EntraIssuerValidator("institution-tenant-id");

    @Test
    void acceptsInstitutionalAndPersonalMicrosoftIssuers() {
        Jwt institutionalToken = Jwt.withTokenValue("institutional-token")
                .header("alg", "none")
                .issuer("https://login.microsoftonline.com/institution-tenant-id/v2.0")
                .build();
        Jwt personalToken = Jwt.withTokenValue("personal-token")
                .header("alg", "none")
                .issuer("https://login.microsoftonline.com/9188040d-6c67-4c5b-b112-36a304b66dad/v2.0")
                .build();

        assertFalse(validator.validate(institutionalToken).hasErrors());
        assertFalse(validator.validate(personalToken).hasErrors());
    }

    @Test
    void rejectsTokensFromOtherOrganizationsAndMissingIssuer() {
        Jwt otherOrganizationToken = Jwt.withTokenValue("other-organization-token")
                .header("alg", "none")
                .issuer("https://login.microsoftonline.com/another-tenant-id/v2.0")
                .build();
        Jwt missingIssuerToken = Jwt.withTokenValue("missing-issuer-token")
                .header("alg", "none")
                .subject("user")
                .build();

        assertTrue(validator.validate(otherOrganizationToken).hasErrors());
        assertTrue(validator.validate(missingIssuerToken).hasErrors());
    }
}
