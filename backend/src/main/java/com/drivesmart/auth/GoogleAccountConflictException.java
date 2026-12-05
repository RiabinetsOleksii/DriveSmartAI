package com.drivesmart.auth;

public class GoogleAccountConflictException extends RuntimeException {
    public GoogleAccountConflictException(String message) {
        super(message);
    }
}
