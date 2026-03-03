package com.example.assetapp.controller;

import com.example.assetapp.dto.AccessDtos;
import com.example.assetapp.model.ResourceType;
import com.example.assetapp.service.AccessAdminService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/access")
public class AccessAdminController {
    private final AccessAdminService accessAdminService;

    public AccessAdminController(AccessAdminService accessAdminService) {
        this.accessAdminService = accessAdminService;
    }

    @GetMapping("/roles")
    public List<String> listRoles() {
        return accessAdminService.listRoles();
    }

    @PostMapping("/roles")
    public Map<String, String> createRole(@Valid @RequestBody AccessDtos.CreateRoleRequest req) {
        accessAdminService.createRole(req.roleName());
        return Map.of("message", "Role created");
    }

    @GetMapping("/matrix")
    public List<AccessDtos.RoleAccessResponse> listAccessMatrix() {
        return accessAdminService.listRoleAccess();
    }

    @PutMapping("/roles/{roleName}/permissions/{resourceType}")
    public AccessDtos.PermissionResponse updatePermission(
            @PathVariable String roleName,
            @PathVariable ResourceType resourceType,
            @Valid @RequestBody AccessDtos.UpdatePermissionRequest req
    ) {
        return accessAdminService.updatePermission(roleName, resourceType, req);
    }
}
