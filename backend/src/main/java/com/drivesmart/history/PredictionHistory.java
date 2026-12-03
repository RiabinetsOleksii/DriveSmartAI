package com.drivesmart.history;

import com.drivesmart.user.User;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "prediction_history")
public class PredictionHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "predicted_class_id", nullable = false)
    private int predictedClassId;

    @Column(name = "predicted_label", nullable = false)
    private String predictedLabel;

    @Column(nullable = false)
    private double confidence;

    @Column(name = "top_predictions", nullable = false, columnDefinition = "TEXT")
    private String topPredictions;

    @Column(name = "original_filename", nullable = false)
    private String originalFilename;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected PredictionHistory() {}

    public PredictionHistory(User user, int predictedClassId, String predictedLabel,
                             double confidence, String topPredictions, String originalFilename) {
        this.user = user;
        this.predictedClassId = predictedClassId;
        this.predictedLabel = predictedLabel;
        this.confidence = confidence;
        this.topPredictions = topPredictions;
        this.originalFilename = originalFilename;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public int getPredictedClassId() { return predictedClassId; }
    public String getPredictedLabel() { return predictedLabel; }
    public double getConfidence() { return confidence; }
    public String getTopPredictions() { return topPredictions; }
    public String getOriginalFilename() { return originalFilename; }
    public Instant getCreatedAt() { return createdAt; }
}
