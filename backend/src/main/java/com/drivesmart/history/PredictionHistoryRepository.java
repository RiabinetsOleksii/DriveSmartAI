package com.drivesmart.history;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PredictionHistoryRepository extends JpaRepository<PredictionHistory, Long> {
    Page<PredictionHistory> findByUserIdOrderByCreatedAtDescIdDesc(Long userId, Pageable pageable);
    Optional<PredictionHistory> findByIdAndUserId(Long id, Long userId);
    long countByUserId(Long userId);
}
