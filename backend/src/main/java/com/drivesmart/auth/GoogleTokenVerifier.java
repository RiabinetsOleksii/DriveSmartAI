package com.drivesmart.auth;

public interface GoogleTokenVerifier {
    GoogleIdentity verify(String credential);
}
