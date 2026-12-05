package com.drivesmart.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class GoogleIdTokenVerifierAdapterTest {
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void mapsOnlyVerifiedGoogleIdentityClaims() throws Exception {
        GoogleIdTokenVerifier verifier = mock(GoogleIdTokenVerifier.class);
        when(verifier.verify(any(GoogleIdToken.class))).thenReturn(true);

        GoogleIdentity identity = new GoogleIdTokenVerifierAdapter("web-client-id", verifier)
                .verify(credential(Map.of(
                "sub", "google-subject",
                "email", "Driver@example.com",
                "email_verified", true,
                "name", "Driver"
        )));

        assertEquals("google-subject", identity.subject());
        assertEquals("Driver@example.com", identity.email());
        assertEquals("Driver", identity.displayName());
    }

    @Test
    void rejectsVerifierResultsWithMissingOrUnverifiedClaims() throws Exception {
        assertRejectedClaims(Map.of(
                "sub", "google-subject",
                "email", "driver@example.com",
                "email_verified", false
        ));
        assertRejectedClaims(Map.of(
                "email", "driver@example.com",
                "email_verified", true
        ));
        assertRejectedClaims(Map.of(
                "sub", "google-subject",
                "email_verified", true
        ));
    }

    @Test
    void rejectsTokensNotAcceptedByGoogleVerifier() throws Exception {
        assertRejectedByVerifier(Map.of(
                "aud", "wrong-client",
                "iss", "https://accounts.google.com",
                "exp", 2_000_000_000L
        ));
        assertRejectedByVerifier(Map.of(
                "aud", "web-client-id",
                "iss", "wrong-issuer",
                "exp", 2_000_000_000L
        ));
        assertRejectedByVerifier(Map.of(
                "aud", "web-client-id",
                "iss", "https://accounts.google.com",
                "exp", 1L
        ));
        GoogleIdTokenVerifierAdapter adapter = new GoogleIdTokenVerifierAdapter(
                "web-client-id",
                mock(GoogleIdTokenVerifier.class)
        );
        assertThrows(InvalidGoogleCredentialException.class, () -> adapter.verify("malformed-token"));
    }

    @Test
    void reportsMissingConfigurationAndVerifierOutageExplicitly() throws Exception {
        assertThrows(
                GoogleAuthNotConfiguredException.class,
                () -> new GoogleIdTokenVerifierAdapter("").verify("any-credential")
        );

        GoogleIdTokenVerifier verifier = mock(GoogleIdTokenVerifier.class);
        when(verifier.verify(any(GoogleIdToken.class))).thenThrow(new IOException("network unavailable"));
        assertThrows(
                GoogleVerificationUnavailableException.class,
                () -> new GoogleIdTokenVerifierAdapter("web-client-id", verifier)
                        .verify(credential(validIdentityClaims(Map.of())))
        );
    }

    private void assertRejectedClaims(Map<String, Object> claims) throws Exception {
        GoogleIdTokenVerifier verifier = mock(GoogleIdTokenVerifier.class);
        when(verifier.verify(any(GoogleIdToken.class))).thenReturn(true);
        GoogleIdTokenVerifierAdapter adapter = new GoogleIdTokenVerifierAdapter("web-client-id", verifier);

        assertThrows(InvalidGoogleCredentialException.class, () -> adapter.verify(credential(claims)));
    }

    private void assertRejectedByVerifier(Map<String, Object> standardClaims) throws Exception {
        GoogleIdTokenVerifier verifier = mock(GoogleIdTokenVerifier.class);
        when(verifier.verify(any(GoogleIdToken.class))).thenReturn(false);
        GoogleIdTokenVerifierAdapter adapter = new GoogleIdTokenVerifierAdapter("web-client-id", verifier);

        assertThrows(
                InvalidGoogleCredentialException.class,
                () -> adapter.verify(credential(validIdentityClaims(standardClaims)))
        );
    }

    private String credential(Map<String, Object> claims) throws IOException {
        Map<String, Object> header = Map.of("alg", "RS256", "kid", "test");
        String encodedHeader = encode(objectMapper.writeValueAsBytes(header));
        String encodedPayload = encode(objectMapper.writeValueAsBytes(new HashMap<>(claims)));
        return encodedHeader + "." + encodedPayload + ".c2ln";
    }

    private Map<String, Object> validIdentityClaims(Map<String, Object> standardClaims) {
        Map<String, Object> claims = new HashMap<>(standardClaims);
        claims.put("sub", "google-subject");
        claims.put("email", "driver@example.com");
        claims.put("email_verified", true);
        return claims;
    }

    private String encode(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
