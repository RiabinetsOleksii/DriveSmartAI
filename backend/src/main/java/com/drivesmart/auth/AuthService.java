package com.drivesmart.auth;

import com.drivesmart.security.JwtService;
import com.drivesmart.user.User;
import com.drivesmart.user.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.Optional;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final GoogleTokenVerifier googleTokenVerifier;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            GoogleTokenVerifier googleTokenVerifier
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.googleTokenVerifier = googleTokenVerifier;
    }

    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException(email);
        }
        User user = new User(email, passwordEncoder.encode(request.password()), request.displayName().trim());
        user = userRepository.save(user);
        return new AuthResponse(jwtService.generateToken(user), UserResponse.from(user));
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));
        if (user.getPasswordHash() == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password");
        }
        return new AuthResponse(jwtService.generateToken(user), UserResponse.from(user));
    }

    public AuthResponse loginWithGoogle(GoogleAuthRequest request) {
        GoogleIdentity identity = googleTokenVerifier.verify(request.credential());
        String email = normalizeEmail(identity.email());

        Optional<User> linkedUser = userRepository.findByGoogleSub(identity.subject());
        if (linkedUser.isPresent()) {
            return createAuthResponse(linkedUser.get());
        }

        if (userRepository.existsByEmail(email)) {
            throw new GoogleAccountConflictException(
                    "An account with this email already exists. Sign in with email/password first, then connect Google from your profile."
            );
        }

        User user = new User(email, null, safeDisplayName(identity.displayName(), email), identity.subject());
        try {
            return createAuthResponse(userRepository.saveAndFlush(user));
        } catch (DataIntegrityViolationException exception) {
            return userRepository.findByGoogleSub(identity.subject())
                    .map(this::createAuthResponse)
                    .orElseThrow(() -> new GoogleAccountConflictException(
                            "An account with this email already exists. Sign in with email/password first, then connect Google from your profile."
                    ));
        }
    }

    public UserResponse linkGoogle(GoogleAuthRequest request, User user) {
        GoogleIdentity identity = googleTokenVerifier.verify(request.credential());
        if (!normalizeEmail(identity.email()).equals(normalizeEmail(user.getEmail()))) {
            throw new GoogleEmailMismatchException();
        }

        if (user.getGoogleSub() != null && !user.getGoogleSub().equals(identity.subject())) {
            throw new GoogleAccountConflictException("A different Google account is already connected to this profile.");
        }

        Optional<User> linkedUser = userRepository.findByGoogleSub(identity.subject());
        if (linkedUser.isPresent()) {
            if (linkedUser.get().getId().equals(user.getId())) {
                return UserResponse.from(linkedUser.get());
            }
            throw new GoogleAccountConflictException("This Google account is already connected to another profile.");
        }

        user.setGoogleSub(identity.subject());
        try {
            return UserResponse.from(userRepository.saveAndFlush(user));
        } catch (DataIntegrityViolationException exception) {
            return userRepository.findByGoogleSub(identity.subject())
                    .filter(existing -> existing.getId().equals(user.getId()))
                    .map(UserResponse::from)
                    .orElseThrow(() -> new GoogleAccountConflictException(
                            "This Google account is already connected to another profile."
                    ));
        }
    }

    private AuthResponse createAuthResponse(User user) {
        return new AuthResponse(jwtService.generateToken(user), UserResponse.from(user));
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String safeDisplayName(String displayName, String email) {
        int separator = email.indexOf('@');
        String fallback = separator > 0 ? email.substring(0, separator) : "Google User";
        String normalized = displayName == null || displayName.isBlank() ? fallback : displayName.trim();
        return normalized.length() > 100 ? normalized.substring(0, 100).trim() : normalized;
    }
}
