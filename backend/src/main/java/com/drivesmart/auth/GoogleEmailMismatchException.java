package com.drivesmart.auth;

public class GoogleEmailMismatchException extends RuntimeException {
    public GoogleEmailMismatchException() {
        super("The verified Google email does not match the signed-in account");
    }
}
