package com.drivesmart.history;

import com.drivesmart.api.PredictionItem;
import java.time.Instant;
import java.util.List;

public final class HistoryDtos {
    private HistoryDtos() {}

    public record Item(
            Long id,
            int classId,
            String label,
            double confidence,
            List<PredictionItem> topPredictions,
            String originalFilename,
            Instant createdAt
    ) {}

    public record PageResponse(
            List<Item> content,
            int page,
            int size,
            long totalElements,
            int totalPages
    ) {}

    public record ProfileResponse(
            Long id,
            String email,
            String displayName,
            Instant createdAt,
            long predictionCount
    ) {}
}
