package com.drivesmart.auth;

public class GoogleAuthNotConfiguredException extends RuntimeException {
    public GoogleAuthNotConfiguredException() {
        super("Google sign-in is not configured");
    }
}
