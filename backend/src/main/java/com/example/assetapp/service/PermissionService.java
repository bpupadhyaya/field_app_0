package com.example.assetapp.service;

import com.example.assetapp.exception.ApiException;
import com.example.assetapp.model.ResourceType;
import com.example.assetapp.repository.AppUserRepository;
import org.springframework.stereotype.Service;

@Service
public class PermissionService {
    private final AppUserRepository userRepository;

    public PermissionService(AppUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public void requireRead(String username, ResourceType resourceType) {
        if (!can(username, resourceType, true)) {
            throw new ApiException("Read access denied for " + resourceType);
        }
    }

    public void requireWrite(String username, ResourceType resourceType) {
        if (!can(username, resourceType, false)) {
            throw new ApiException("Write access denied for " + resourceType);
        }
    }

    public boolean hasRead(String username, ResourceType resourceType) {
        return can(username, resourceType, true);
    }

    public boolean hasWrite(String username, ResourceType resourceType) {
        return can(username, resourceType, false);
    }

    private boolean can(String username, ResourceType resourceType, boolean read) {
        var user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ApiException("User not found"));

        if (user.getRoles().stream().anyMatch(r -> "ADMIN".equals(r.getName()))) return true;

        return user.getRoles().stream()
                .flatMap(role -> role.getPermissions().stream())
                .filter(p -> p.getResourceType() == resourceType)
                .anyMatch(p -> read ? p.isCanRead() : p.isCanWrite());
    }
}
