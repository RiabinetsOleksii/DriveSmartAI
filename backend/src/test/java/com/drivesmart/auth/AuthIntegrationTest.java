package com.drivesmart.auth;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.drivesmart.user.User;
import com.drivesmart.user.UserRepository;
import com.drivesmart.history.PredictionHistory;
import com.drivesmart.history.PredictionHistoryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties = "drivesmart.google-client-id=")
class AuthIntegrationTest {
    @Autowired MockMvc mockMvc;
    @Autowired UserRepository userRepository;
    @Autowired PasswordEncoder passwordEncoder;
    @Autowired ObjectMapper objectMapper;
    @Autowired PredictionHistoryRepository historyRepository;

    @BeforeEach
    void cleanUsers() {
        historyRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void registerLoginMeAndBcryptWork() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"driver@example.com","password":"password123","displayName":"Driver"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isString())
                .andExpect(jsonPath("$.user.email").value("driver@example.com"));

        User user = userRepository.findByEmail("driver@example.com").orElseThrow();
        assertNotEquals("password123", user.getPasswordHash());
        assertTrue(passwordEncoder.matches("password123", user.getPasswordHash()));

        String login = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"driver@example.com","password":"password123"}
                                """))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode loginJson = objectMapper.readTree(login);
        String token = loginJson.get("accessToken").asText();

        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("driver@example.com"));
    }

    @Test
    void duplicateEmailAndWrongPasswordAreRejected() throws Exception {
        String body = """
                {"email":"same@example.com","password":"password123","displayName":"Same"}
                """;
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("EMAIL_ALREADY_EXISTS"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"same@example.com","password":"wrong-password"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("INVALID_CREDENTIALS"));
    }

    @Test
    void protectedEndpointsRejectMissingAndInvalidJwt() throws Exception {
        mockMvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/history").header("Authorization", "Bearer invalid.token"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void googleEndpointReportsMissingConfigurationWithoutBreakingLocalAuth() throws Exception {
        mockMvc.perform(post("/api/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"credential":"google-id-token"}
                                """))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.error").value("GOOGLE_AUTH_NOT_CONFIGURED"));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"local@example.com","password":"password123","displayName":"Local"}
                                """))
                .andExpect(status().isOk());
    }

    @Test
    void validationRejectsShortPasswordAndInvalidEmail() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"not-an-email","password":"short","displayName":"Test"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("VALIDATION_ERROR"));
    }

    @Test
    void historyIsPaginatedAndCannotBeReadOrDeletedAcrossUsers() throws Exception {
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(
                """
                {"email":"one@example.com","password":"password123","displayName":"One"}
                """)).andExpect(status().isOk());
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(
                """
                {"email":"two@example.com","password":"password123","displayName":"Two"}
                """)).andExpect(status().isOk());

        User one = userRepository.findByEmail("one@example.com").orElseThrow();
        User two = userRepository.findByEmail("two@example.com").orElseThrow();
        for (int i = 0; i < 3; i++) {
            historyRepository.save(new PredictionHistory(one, 16, "Speed limit", 0.9,
                    "[{\"classId\":16,\"label\":\"Speed limit\",\"confidence\":0.9}]", "sign-" + i + ".png"));
        }
        PredictionHistory twoRecord = historyRepository.save(new PredictionHistory(two, 14, "Stop", 0.95,
                "[{\"classId\":14,\"label\":\"Stop\",\"confidence\":0.95}]", "stop.png"));

        String tokenOne = loginToken("one@example.com", "password123");
        String tokenTwo = loginToken("two@example.com", "password123");

        mockMvc.perform(get("/api/history?page=0&size=2").header("Authorization", "Bearer " + tokenOne))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(2))
                .andExpect(jsonPath("$.totalElements").value(3));

        mockMvc.perform(get("/api/history").header("Authorization", "Bearer " + tokenTwo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(1))
                .andExpect(jsonPath("$.content[0].originalFilename").value("stop.png"));

        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .delete("/api/history/" + twoRecord.getId())
                        .header("Authorization", "Bearer " + tokenOne))
                .andExpect(status().isNotFound());
    }

    private String loginToken(String email, String password) throws Exception {
        String response = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest(email, password))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(response).get("accessToken").asText();
    }
}
