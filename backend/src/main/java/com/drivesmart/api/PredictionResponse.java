package com.drivesmart.api;

import java.util.List;

public record PredictionResponse(
        int classId,
        String label,
        double confidence,
        List<PredictionItem> topPredictions,
        boolean historySaved,
        String historySaveError
) {
    public PredictionResponse(int classId, String label, double confidence, List<PredictionItem> topPredictions) {
        this(classId, label, confidence, topPredictions, false, null);
    }
}
