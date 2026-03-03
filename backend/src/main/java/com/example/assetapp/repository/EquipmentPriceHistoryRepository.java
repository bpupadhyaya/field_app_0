package com.example.assetapp.repository;

import com.example.assetapp.model.EquipmentPriceHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface EquipmentPriceHistoryRepository extends JpaRepository<EquipmentPriceHistory, Long> {
    List<EquipmentPriceHistory> findByEquipmentIdInAndChangedAtGreaterThanEqualOrderByEquipmentIdAscChangedAtAsc(
            Collection<Long> equipmentIds,
            Instant changedAt
    );

    Optional<EquipmentPriceHistory> findTopByEquipmentIdAndChangedAtLessThanOrderByChangedAtDesc(Long equipmentId, Instant changedAt);
}
