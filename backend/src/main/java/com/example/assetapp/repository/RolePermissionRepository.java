package com.example.assetapp.repository;

import com.example.assetapp.model.ResourceType;
import com.example.assetapp.model.RolePermission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RolePermissionRepository extends JpaRepository<RolePermission, Long> {
    Optional<RolePermission> findByRole_NameAndResourceType(String roleName, ResourceType resourceType);
}
