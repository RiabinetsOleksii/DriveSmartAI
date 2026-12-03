package com.drivesmart.history;

import com.drivesmart.api.PredictionItem;
import com.drivesmart.api.PredictionResponse;
import com.drivesmart.security.UserPrincipal;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.dao.DataAccessException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class HistoryService {
    private final PredictionHistoryRepository repository;
    private final ObjectMapper objectMapper;

    public HistoryService(PredictionHistoryRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    public HistorySaveResult save(UserPrincipal principal, PredictionResponse prediction, String originalFilename) {
        try {
            String topPredictions = objectMapper.writeValueAsString(prediction.topPredictions());
            String filename = originalFilename == null || originalFilename.isBlank()
                    ? "uploaded-image"
                    : originalFilename;
            repository.save(new PredictionHistory(
                    principal.user(),
                    prediction.classId(),
                    prediction.label(),
                    prediction.confidence(),
                    topPredictions,
                    filename
            ));
            return new HistorySaveResult(true, null);
        } catch (DataAccessException | com.fasterxml.jackson.core.JsonProcessingException exception) {
            return new HistorySaveResult(false, "The prediction succeeded, but history could not be saved.");
        }
    }

    @Transactional(readOnly = true)
    public HistoryDtos.PageResponse getPage(UserPrincipal principal, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Page<PredictionHistory> result = repository.findByUserIdOrderByCreatedAtDescIdDesc(
                principal.user().getId(),
                PageRequest.of(safePage, safeSize)
        );
        List<HistoryDtos.Item> content = result.getContent().stream().map(this::toItem).toList();
        return new HistoryDtos.PageResponse(content, result.getNumber(), result.getSize(),
                result.getTotalElements(), result.getTotalPages());
    }

    @Transactional
    public void delete(UserPrincipal principal, Long id) {
        PredictionHistory item = repository.findByIdAndUserId(id, principal.user().getId())
                .orElseThrow(() -> new HistoryNotFoundException());
        repository.delete(item);
    }

    @Transactional(readOnly = true)
    public HistoryDtos.ProfileResponse profile(UserPrincipal principal) {
        long count = repository.countByUserId(principal.user().getId());
        var user = principal.user();
        return new HistoryDtos.ProfileResponse(
                user.getId(), user.getEmail(), user.getDisplayName(), user.getCreatedAt(), count
        );
    }

    private HistoryDtos.Item toItem(PredictionHistory history) {
        List<PredictionItem> topPredictions;
        try {
            topPredictions = objectMapper.readValue(history.getTopPredictions(),
                    new TypeReference<List<PredictionItem>>() {});
        } catch (com.fasterxml.jackson.core.JsonProcessingException exception) {
            topPredictions = List.of();
        }
        return new HistoryDtos.Item(
                history.getId(),
                history.getPredictedClassId(),
                history.getPredictedLabel(),
                history.getConfidence(),
                topPredictions,
                history.getOriginalFilename(),
                history.getCreatedAt()
        );
    }

    public record HistorySaveResult(boolean saved, String error) {}
}
