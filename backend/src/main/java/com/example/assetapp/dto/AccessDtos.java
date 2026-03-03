package com.example.assetapp.dto;

import com.example.assetapp.model.ResourceType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class AccessDtos {
    public record CreateRoleRequest(@NotBlank String roleName) {}

    public record UpdatePermissionRequest(
            @NotNull Boolean canRead,
            @NotNull Boolean canWrite
    ) {}

    public record PermissionResponse(
            String roleName,
            ResourceType resourceType,
            boolean canRead,
            boolean canWrite
    ) {}

    public record RoleAccessResponse(
            String roleName,
            List<PermissionResponse> permissions
    ) {}
}
