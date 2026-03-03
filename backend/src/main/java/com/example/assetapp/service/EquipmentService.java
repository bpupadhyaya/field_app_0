package com.example.assetapp.service;

import com.example.assetapp.dto.EquipmentDtos;
import com.example.assetapp.exception.ApiException;
import com.example.assetapp.model.Equipment;
import com.example.assetapp.model.EquipmentPriceHistory;
import com.example.assetapp.model.ResourceType;
import com.example.assetapp.repository.EquipmentPriceHistoryRepository;
import com.example.assetapp.repository.EquipmentRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class EquipmentService {
    private final EquipmentRepository equipmentRepository;
    private final EquipmentPriceHistoryRepository equipmentPriceHistoryRepository;
    private final PermissionService permissionService;

    public EquipmentService(
            EquipmentRepository equipmentRepository,
            EquipmentPriceHistoryRepository equipmentPriceHistoryRepository,
            PermissionService permissionService
    ) {
        this.equipmentRepository = equipmentRepository;
        this.equipmentPriceHistoryRepository = equipmentPriceHistoryRepository;
        this.permissionService = permissionService;
    }

    public EquipmentDtos.EquipmentResponse create(String username, EquipmentDtos.EquipmentCreateRequest req) {
        permissionService.requireWrite(username, ResourceType.EQUIPMENT);
        Equipment e = new Equipment();
        e.setAssetTag(req.assetTag());
        e.setName(req.name());
        e.setType(req.type());
        e.setSerialNumber(req.serialNumber());
        e.setStatus(req.status());
        e.setAssignedEmployeeId(req.assignedEmployeeId());
        long initialPrice = req.currentPriceCents() != null && req.currentPriceCents() > 0 ? req.currentPriceCents() : 125_000L;
        e.setCurrentPriceCents(initialPrice);
        Equipment saved = equipmentRepository.save(e);
        appendPriceHistory(saved.getId(), initialPrice, username);
        return EquipmentDtos.EquipmentResponse.fromEntity(saved);
    }

    public List<EquipmentDtos.EquipmentResponse> list(String username) {
        permissionService.requireRead(username, ResourceType.EQUIPMENT);
        return equipmentRepository.findAll().stream().map(EquipmentDtos.EquipmentResponse::fromEntity).toList();
    }

    public List<EquipmentDtos.EquipmentResponse> search(String username, String query) {
        permissionService.requireRead(username, ResourceType.EQUIPMENT);
        return equipmentRepository
                .findByAssetTagContainingIgnoreCaseOrNameContainingIgnoreCaseOrTypeContainingIgnoreCaseOrStatusContainingIgnoreCase(query, query, query, query)
                .stream().map(EquipmentDtos.EquipmentResponse::fromEntity).toList();
    }

    public EquipmentDtos.EquipmentResponse getById(String username, Long id) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new ApiException("Equipment not found: " + id));
        return EquipmentDtos.EquipmentResponse.fromEntity(equipment);
    }

    public EquipmentDtos.EquipmentPriceCapabilities priceCapabilities(String username) {
        boolean canEdit = permissionService.hasRead(username, ResourceType.EQUIPMENT)
                && permissionService.hasWrite(username, ResourceType.EQUIPMENT);
        return new EquipmentDtos.EquipmentPriceCapabilities(canEdit);
    }

    public EquipmentDtos.EquipmentResponse updatePrice(String username, Long id, EquipmentDtos.EquipmentPriceUpdateRequest req) {
        permissionService.requireRead(username, ResourceType.EQUIPMENT);
        permissionService.requireWrite(username, ResourceType.EQUIPMENT);
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new ApiException("Equipment not found: " + id));
        equipment.setCurrentPriceCents(req.priceCents());
        Equipment saved = equipmentRepository.save(equipment);
        appendPriceHistory(saved.getId(), req.priceCents(), username);
        return EquipmentDtos.EquipmentResponse.fromEntity(saved);
    }

    public List<EquipmentDtos.EquipmentPriceSeries> priceSeries(String username, String rangeRaw) {
        permissionService.requireRead(username, ResourceType.EQUIPMENT);
        String range = normalizeRange(rangeRaw);
        Instant now = Instant.now();
        Instant cutoff = cutoffForRange(now, range);
        List<Equipment> equipments = equipmentRepository.findAll();
        if (equipments.isEmpty()) return List.of();

        List<Long> equipmentIds = equipments.stream().map(Equipment::getId).toList();
        Map<Long, List<EquipmentPriceHistory>> byEquipment = equipmentPriceHistoryRepository
                .findByEquipmentIdInAndChangedAtGreaterThanEqualOrderByEquipmentIdAscChangedAtAsc(equipmentIds, cutoff)
                .stream()
                .collect(Collectors.groupingBy(EquipmentPriceHistory::getEquipmentId, LinkedHashMap::new, Collectors.toList()));

        List<EquipmentDtos.EquipmentPriceSeries> out = new ArrayList<>();
        for (Equipment equipment : equipments) {
            List<EquipmentDtos.EquipmentPricePoint> points = new ArrayList<>();

            equipmentPriceHistoryRepository.findTopByEquipmentIdAndChangedAtLessThanOrderByChangedAtDesc(equipment.getId(), cutoff)
                    .ifPresent(previous -> points.add(new EquipmentDtos.EquipmentPricePoint(cutoff, previous.getPriceCents())));

            List<EquipmentPriceHistory> rows = byEquipment.getOrDefault(equipment.getId(), List.of());
            for (EquipmentPriceHistory row : rows) {
                points.add(new EquipmentDtos.EquipmentPricePoint(row.getChangedAt(), row.getPriceCents()));
            }

            if (points.isEmpty()) {
                points.add(new EquipmentDtos.EquipmentPricePoint(cutoff, equipment.getCurrentPriceCents()));
            }
            points.add(new EquipmentDtos.EquipmentPricePoint(now, equipment.getCurrentPriceCents()));

            out.add(new EquipmentDtos.EquipmentPriceSeries(equipment.getId(), range, points));
        }

        return out;
    }

    private void appendPriceHistory(Long equipmentId, Long priceCents, String username) {
        EquipmentPriceHistory history = new EquipmentPriceHistory();
        history.setEquipmentId(equipmentId);
        history.setPriceCents(priceCents);
        history.setChangedByUsername(username);
        equipmentPriceHistoryRepository.save(history);
    }

    private String normalizeRange(String rangeRaw) {
        String value = rangeRaw == null ? "24H" : rangeRaw.trim().toUpperCase(Locale.ROOT);
        return switch (value) {
            case "24H", "7D", "30D", "90D" -> value;
            default -> throw new ApiException("Unsupported range. Use 24H, 7D, 30D, or 90D.");
        };
    }

    private Instant cutoffForRange(Instant now, String range) {
        return switch (range) {
            case "24H" -> now.minus(24, ChronoUnit.HOURS);
            case "7D" -> now.minus(7, ChronoUnit.DAYS);
            case "30D" -> now.minus(30, ChronoUnit.DAYS);
            case "90D" -> now.minus(90, ChronoUnit.DAYS);
            default -> now.minus(24, ChronoUnit.HOURS);
        };
    }
}
