package com.example.assetapp.controller;

import com.example.assetapp.dto.EquipmentDtos;
import com.example.assetapp.service.EquipmentService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/equipments")
public class EquipmentController {
    private final EquipmentService equipmentService;

    public EquipmentController(EquipmentService equipmentService) {
        this.equipmentService = equipmentService;
    }

    @PostMapping
    public EquipmentDtos.EquipmentResponse create(Authentication authentication, @Valid @RequestBody EquipmentDtos.EquipmentCreateRequest req) {
        return equipmentService.create(authentication.getName(), req);
    }

    @GetMapping
    public List<EquipmentDtos.EquipmentResponse> list(Authentication authentication) {
        return equipmentService.list(authentication.getName());
    }

    @GetMapping("/{id}")
    public EquipmentDtos.EquipmentResponse getById(Authentication authentication, @PathVariable Long id) {
        return equipmentService.getById(authentication.getName(), id);
    }

    @GetMapping("/prices/capabilities")
    public EquipmentDtos.EquipmentPriceCapabilities priceCapabilities(Authentication authentication) {
        return equipmentService.priceCapabilities(authentication.getName());
    }

    @PatchMapping("/{id}/price")
    public EquipmentDtos.EquipmentResponse updatePrice(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody EquipmentDtos.EquipmentPriceUpdateRequest req
    ) {
        return equipmentService.updatePrice(authentication.getName(), id, req);
    }

    @GetMapping("/prices/series")
    public List<EquipmentDtos.EquipmentPriceSeries> series(Authentication authentication, @RequestParam String range) {
        return equipmentService.priceSeries(authentication.getName(), range);
    }

    @GetMapping("/search")
    public List<EquipmentDtos.EquipmentResponse> search(Authentication authentication, @RequestParam String query) {
        return equipmentService.search(authentication.getName(), query);
    }
}
