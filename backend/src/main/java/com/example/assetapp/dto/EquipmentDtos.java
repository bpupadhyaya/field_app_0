package com.example.assetapp.dto;

import com.example.assetapp.model.Equipment;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.List;

public class EquipmentDtos {
    public record EquipmentCreateRequest(
            @NotBlank String assetTag,
            @NotBlank String name,
            @NotBlank String type,
            String serialNumber,
            @NotBlank String status,
            Long assignedEmployeeId,
            Long currentPriceCents
    ) {}

    public record EquipmentPriceUpdateRequest(
            @NotNull @Min(1) Long priceCents
    ) {}

    public record EquipmentPricePoint(
            Instant timestamp,
            Long priceCents
    ) {}

    public record EquipmentPriceSeries(
            Long equipmentId,
            String range,
            List<EquipmentPricePoint> points
    ) {}

    public record EquipmentPriceCapabilities(
            boolean canEditPrice
    ) {}

    public record EquipmentResponse(
            Long id,
            String assetTag,
            String name,
            String type,
            String serialNumber,
            String status,
            Long currentPriceCents,
            Long assignedEmployeeId,
            Instant createdAt
    ) {
        public static EquipmentResponse fromEntity(Equipment e) {
            return new EquipmentResponse(
                    e.getId(),
                    e.getAssetTag(),
                    e.getName(),
                    e.getType(),
                    e.getSerialNumber(),
                    e.getStatus(),
                    e.getCurrentPriceCents(),
                    e.getAssignedEmployeeId(),
                    e.getCreatedAt()
            );
        }
    }
}
