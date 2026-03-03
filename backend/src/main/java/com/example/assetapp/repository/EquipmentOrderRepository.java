package com.example.assetapp.repository;

import com.example.assetapp.model.EquipmentOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EquipmentOrderRepository extends JpaRepository<EquipmentOrder, Long> {
    List<EquipmentOrder> findByBuyerUsernameOrderByCreatedAtDesc(String buyerUsername);
    List<EquipmentOrder> findAllByOrderByCreatedAtDesc();
}
