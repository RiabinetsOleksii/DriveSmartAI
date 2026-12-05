package com.drivesmart.auth;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.List;

@Component
public class GoogleIdTokenVerifierAdapter implements GoogleTokenVerifier {
    private final String clientId;
    private volatile GoogleIdTokenVerifier verifier;

    @Autowired
    public GoogleIdTokenVerifierAdapter(@Value("${drivesmart.google-client-id:}") String clientId) {
        this.clientId = clientId == null ? "" : clientId.trim();
    }

    GoogleIdTokenVerifierAdapter(String clientId, GoogleIdTokenVerifier verifier) {
        this.clientId = clientId == null ? "" : clientId.trim();
        this.verifier = verifier;
    }

    @Override
    public GoogleIdentity verify(String credential) {
        if (clientId.isBlank()) {
            throw new GoogleAuthNotConfiguredException();
        }
        if (credential == null || credential.isBlank()) {
            throw new InvalidGoogleCredentialException();
        }

        GoogleIdToken idToken;
        try {
            idToken = GoogleIdToken.parse(GsonFactory.getDefaultInstance(), credential);
        } catch (IllegalArgumentException exception) {
            throw new InvalidGoogleCredentialException();
        } catch (IOException exception) {
            throw new InvalidGoogleCredentialException();
        }

        boolean valid;
        try {
            valid = verifier().verify(idToken);
        } catch (IOException | GeneralSecurityException exception) {
            throw new GoogleVerificationUnavailableException();
        }
        if (!valid) {
            throw new InvalidGoogleCredentialException();
        }

        GoogleIdToken.Payload payload = idToken.getPayload();
        String subject = payload.getSubject();
        String email = payload.getEmail();
        if (subject == null || subject.isBlank()
                || email == null || email.isBlank()
                || !Boolean.TRUE.equals(payload.getEmailVerified())) {
            throw new InvalidGoogleCredentialException();
        }

        Object nameClaim = payload.get("name");
        String displayName = nameClaim instanceof String name ? name : null;
        return new GoogleIdentity(subject, email, displayName);
    }

    private GoogleIdTokenVerifier verifier() throws GeneralSecurityException, IOException {
        GoogleIdTokenVerifier current = verifier;
        if (current != null) {
            return current;
        }
        synchronized (this) {
            current = verifier;
            if (current == null) {
                current = new GoogleIdTokenVerifier.Builder(
                        GoogleNetHttpTransport.newTrustedTransport(),
                        GsonFactory.getDefaultInstance()
                ).setAudience(List.of(clientId)).build();
                verifier = current;
            }
        }
        return current;
    }
}
