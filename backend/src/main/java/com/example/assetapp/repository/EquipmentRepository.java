package com.example.assetapp.repository;

import com.example.assetapp.model.Equipment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {
    List<Equipment> findByAssetTagContainingIgnoreCaseOrNameContainingIgnoreCaseOrTypeContainingIgnoreCaseOrStatusContainingIgnoreCase(
            String assetTag,
            String name,
            String type,
            String status
    );
}
