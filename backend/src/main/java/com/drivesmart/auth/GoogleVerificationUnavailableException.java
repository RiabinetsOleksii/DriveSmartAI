package com.drivesmart.auth;

public class GoogleVerificationUnavailableException extends RuntimeException {
    public GoogleVerificationUnavailableException() {
        super("Google identity verification is temporarily unavailable");
    }
}
