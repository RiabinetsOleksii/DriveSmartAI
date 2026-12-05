package com.drivesmart.auth;

public class InvalidGoogleCredentialException extends RuntimeException {
    public InvalidGoogleCredentialException() {
        super("Google credential is invalid");
    }
}
