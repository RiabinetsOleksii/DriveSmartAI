package com.drivesmart.auth;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.drivesmart.history.PredictionHistory;
import com.drivesmart.history.PredictionHistoryRepository;
import com.drivesmart.user.User;
import com.drivesmart.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class GoogleAuthIntegrationTest {
    @Autowired MockMvc mockMvc;
    @Autowired UserRepository userRepository;
    @Autowired PredictionHistoryRepository historyRepository;
    @Autowired ObjectMapper objectMapper;
    @Autowired AuthService authService;
    @MockitoBean GoogleTokenVerifier googleTokenVerifier;

    @BeforeEach
    void clearDatabase() {
        historyRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void createsGoogleOnlyUserAndRepeatLoginUsesSameIdentityAndJwt() throws Exception {
        stubIdentity("valid-new", "sub-new", "new@example.com", "Google Driver");

        String firstResponse = googleLogin("valid-new");
        JsonNode firstJson = objectMapper.readTree(firstResponse);
        long userId = firstJson.path("user").path("id").asLong();
        String token = firstJson.path("accessToken").asText();
        assertFalse(firstJson.path("user").path("passwordLoginEnabled").asBoolean());
        assertTrue(firstJson.path("user").path("googleConnected").asBoolean());
        assertEquals("Google Driver", firstJson.path("user").path("displayName").asText());

        String repeatedResponse = googleLogin("valid-new");
        JsonNode repeatedJson = objectMapper.readTree(repeatedResponse);
        assertEquals(userId, repeatedJson.path("user").path("id").asLong());
        assertEquals(1, userRepository.count());

        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(userId))
                .andExpect(jsonPath("$.googleConnected").value(true));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"new@example.com","password":"password123"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("INVALID_CREDENTIALS"));
    }

    @Test
    void refusesToAutoLinkExistingPasswordAccountByEmail() throws Exception {
        register("existing@example.com", "Existing");
        stubIdentity("same-email", "sub-existing", "existing@example.com", "Different Name");

        mockMvc.perform(post("/api/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"credential":"same-email"}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("GOOGLE_ACCOUNT_CONFLICT"));

        assertEquals(1, userRepository.count());
        assertTrue(userRepository.findByGoogleSub("sub-existing").isEmpty());
    }

    @Test
    void linksOnlyTheAuthenticatedMatchingEmailAndPreservesPasswordAndHistory() throws Exception {
        String localToken = register("linked@example.com", "Local Driver");
        User localUser = userRepository.findByEmail("linked@example.com").orElseThrow();
        historyRepository.save(new PredictionHistory(localUser, 14, "Stop", 0.95,
                "[{\"classId\":14,\"label\":\"Stop\",\"confidence\":0.95}]", "stop.png"));
        stubIdentity("matching-google", "sub-linked", "LINKED@example.com", "Linked Driver");

        mockMvc.perform(post("/api/auth/google/link")
                        .header("Authorization", "Bearer " + localToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"credential":"matching-google"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(localUser.getId()))
                .andExpect(jsonPath("$.googleConnected").value(true))
                .andExpect(jsonPath("$.passwordLoginEnabled").value(true));

        User linkedUser = userRepository.findById(localUser.getId()).orElseThrow();
        assertEquals("sub-linked", linkedUser.getGoogleSub());
        assertNotNull(linkedUser.getPasswordHash());
        assertEquals(1, historyRepository.count());

        JsonNode googleLogin = objectMapper.readTree(googleLogin("matching-google"));
        assertEquals(localUser.getId(), googleLogin.path("user").path("id").asLong());
        mockMvc.perform(get("/api/history").header(
                        "Authorization", "Bearer " + googleLogin.path("accessToken").asText()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(1))
                .andExpect(jsonPath("$.content[0].originalFilename").value("stop.png"));
    }

    @Test
    void linkRequiresJwtAndRejectsMismatchedGoogleEmail() throws Exception {
        mockMvc.perform(post("/api/auth/google/link")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"credential":"matching-google"}
                                """))
                .andExpect(status().isUnauthorized());

        String token = register("local@example.com", "Local Driver");
        stubIdentity("mismatched-google", "sub-other", "other@example.com", "Other");
        mockMvc.perform(post("/api/auth/google/link")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"credential":"mismatched-google"}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error").value("GOOGLE_EMAIL_MISMATCH"));
        assertNull(userRepository.findByEmail("local@example.com").orElseThrow().getGoogleSub());
    }

    @Test
    void concurrentLoginsForSameGoogleSubjectDoNotCreateDuplicates() throws Exception {
        stubIdentity("concurrent", "sub-concurrent", "race@example.com", "Race User");
        CountDownLatch start = new CountDownLatch(1);
        ExecutorService executor = Executors.newFixedThreadPool(2);
        try {
            Future<AuthResponse> first = executor.submit(() -> {
                start.await();
                return authService.loginWithGoogle(new GoogleAuthRequest("concurrent"));
            });
            Future<AuthResponse> second = executor.submit(() -> {
                start.await();
                return authService.loginWithGoogle(new GoogleAuthRequest("concurrent"));
            });
            start.countDown();

            AuthResponse firstResponse = first.get();
            AuthResponse secondResponse = second.get();
            assertEquals(firstResponse.user().id(), secondResponse.user().id());
            assertEquals(1, userRepository.count());
        } finally {
            executor.shutdownNow();
        }
    }

    @Test
    void rejectsInvalidVerifierResponseWithoutCreatingUser() throws Exception {
        when(googleTokenVerifier.verify("invalid-token")).thenThrow(new InvalidGoogleCredentialException());

        mockMvc.perform(post("/api/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"credential":"invalid-token"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("INVALID_GOOGLE_CREDENTIAL"));
        assertEquals(0, userRepository.count());
    }

    private String googleLogin(String credential) throws Exception {
        return mockMvc.perform(post("/api/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new GoogleAuthRequest(credential))))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
    }

    private String register(String email, String displayName) throws Exception {
        String response = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new RegisterRequest(email, "password123", displayName)
                        )))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        return objectMapper.readTree(response).path("accessToken").asText();
    }

    private void stubIdentity(String credential, String subject, String email, String displayName) {
        when(googleTokenVerifier.verify(credential))
                .thenReturn(new GoogleIdentity(subject, email, displayName));
    }
}
