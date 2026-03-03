package com.example.assetapp.service;

import com.example.assetapp.dto.AccessDtos;
import com.example.assetapp.exception.ApiException;
import com.example.assetapp.model.ResourceType;
import com.example.assetapp.model.Role;
import com.example.assetapp.model.RolePermission;
import com.example.assetapp.repository.RolePermissionRepository;
import com.example.assetapp.repository.RoleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;

@Service
public class AccessAdminService {
    private final RoleRepository roleRepository;
    private final RolePermissionRepository permissionRepository;

    public AccessAdminService(RoleRepository roleRepository, RolePermissionRepository permissionRepository) {
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
    }

    @Transactional
    public void createRole(String roleName) {
        if (roleRepository.findByName(roleName).isPresent()) throw new ApiException("Role already exists");
        Role role = new Role();
        role.setName(roleName);
        role = roleRepository.save(role);

        for (ResourceType resourceType : ResourceType.values()) {
            RolePermission p = new RolePermission();
            p.setRole(role);
            p.setResourceType(resourceType);
            p.setCanRead(false);
            p.setCanWrite(false);
            permissionRepository.save(p);
        }
    }

    public List<AccessDtos.RoleAccessResponse> listRoleAccess() {
        return roleRepository.findAll().stream()
                .map(role -> new AccessDtos.RoleAccessResponse(
                        role.getName(),
                        role.getPermissions().stream().map(p -> new AccessDtos.PermissionResponse(
                                role.getName(), p.getResourceType(), p.isCanRead(), p.isCanWrite()
                        )).toList()
                )).toList();
    }

    @Transactional
    public AccessDtos.PermissionResponse updatePermission(String roleName, ResourceType resourceType, AccessDtos.UpdatePermissionRequest req) {
        roleRepository.findByName(roleName).orElseThrow(() -> new ApiException("Role not found"));
        RolePermission p = permissionRepository.findByRole_NameAndResourceType(roleName, resourceType)
                .orElseThrow(() -> new ApiException("Permission record not found"));

        p.setCanRead(req.canRead());
        p.setCanWrite(req.canWrite());
        p = permissionRepository.save(p);
        return new AccessDtos.PermissionResponse(roleName, resourceType, p.isCanRead(), p.isCanWrite());
    }

    public List<String> listRoles() {
        return roleRepository.findAll().stream().map(Role::getName).sorted().toList();
    }

    public List<ResourceType> listResourceTypes() {
        return Arrays.asList(ResourceType.values());
    }
}
