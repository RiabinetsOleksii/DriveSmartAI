package com.drivesmart.api;

import com.drivesmart.auth.EmailAlreadyExistsException;
import com.drivesmart.auth.GoogleAccountConflictException;
import com.drivesmart.auth.GoogleAuthNotConfiguredException;
import com.drivesmart.auth.GoogleEmailMismatchException;
import com.drivesmart.auth.GoogleVerificationUnavailableException;
import com.drivesmart.auth.InvalidGoogleCredentialException;
import com.drivesmart.history.HistoryNotFoundException;
import com.drivesmart.inference.InferenceUnavailableException;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.util.Map;

@RestControllerAdvice
public class PredictionExceptionHandler {
    @ExceptionHandler(EmailAlreadyExistsException.class)
    public ResponseEntity<Map<String, Object>> conflict(EmailAlreadyExistsException exception) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                "error", "EMAIL_ALREADY_EXISTS",
                "message", exception.getMessage()
        ));
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<Map<String, Object>> unauthorized(BadCredentialsException exception) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                "error", "INVALID_CREDENTIALS",
                "message", "Invalid email or password"
        ));
    }

    @ExceptionHandler(InvalidGoogleCredentialException.class)
    public ResponseEntity<Map<String, Object>> invalidGoogleCredential(InvalidGoogleCredentialException exception) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                "error", "INVALID_GOOGLE_CREDENTIAL",
                "message", "Google credential is invalid or expired"
        ));
    }

    @ExceptionHandler(GoogleAccountConflictException.class)
    public ResponseEntity<Map<String, Object>> googleAccountConflict(GoogleAccountConflictException exception) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                "error", "GOOGLE_ACCOUNT_CONFLICT",
                "message", exception.getMessage()
        ));
    }

    @ExceptionHandler(GoogleEmailMismatchException.class)
    public ResponseEntity<Map<String, Object>> googleEmailMismatch(GoogleEmailMismatchException exception) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                "error", "GOOGLE_EMAIL_MISMATCH",
                "message", "The verified Google email must match the signed-in account"
        ));
    }

    @ExceptionHandler(GoogleAuthNotConfiguredException.class)
    public ResponseEntity<Map<String, Object>> googleAuthNotConfigured(GoogleAuthNotConfiguredException exception) {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                "error", "GOOGLE_AUTH_NOT_CONFIGURED",
                "message", "Google sign-in is not configured"
        ));
    }

    @ExceptionHandler(GoogleVerificationUnavailableException.class)
    public ResponseEntity<Map<String, Object>> googleVerificationUnavailable(GoogleVerificationUnavailableException exception) {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                "error", "GOOGLE_VERIFICATION_UNAVAILABLE",
                "message", "Google identity verification is temporarily unavailable"
        ));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> validation(MethodArgumentNotValidException exception) {
        String message = exception.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(FieldError::getDefaultMessage)
                .orElse("Invalid request");
        return ResponseEntity.badRequest().body(Map.of(
                "error", "VALIDATION_ERROR",
                "message", message
        ));
    }

    @ExceptionHandler(HistoryNotFoundException.class)
    public ResponseEntity<Map<String, Object>> historyNotFound(HistoryNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                "error", "HISTORY_ENTRY_NOT_FOUND",
                "message", "History entry not found"
        ));
    }
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> badRequest(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(Map.of(
                "error", "INVALID_IMAGE",
                "message", exception.getMessage()
        ));
    }

    @ExceptionHandler(InferenceUnavailableException.class)
    public ResponseEntity<Map<String, Object>> unavailable(InferenceUnavailableException exception) {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                "error", "MODEL_UNAVAILABLE",
                "message", exception.getMessage()
        ));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> tooLarge(MaxUploadSizeExceededException exception) {
        return ResponseEntity.badRequest().body(Map.of(
                "error", "INVALID_IMAGE",
                "message", "Uploaded file exceeds 5 MB"
        ));
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<Map<String, Object>> missingFile(MissingServletRequestParameterException exception) {
        return ResponseEntity.badRequest().body(Map.of(
                "error", "INVALID_IMAGE",
                "message", "Multipart field 'file' is required"
        ));
    }
}
