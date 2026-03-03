package com.example.assetapp.dto;

import com.example.assetapp.model.AppUser;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.util.List;

public class UserDtos {
    public record UserCreateRequest(
            @NotBlank String username,
            @NotBlank @Email String email,
            @NotBlank String password,
            List<String> roles,
            boolean enabled
    ) {}

    public record UserUpdateRequest(
            String email,
            String password,
            List<String> roles,
            Boolean enabled
    ) {}

    public record UserResponse(
            Long id,
            String username,
            String email,
            boolean enabled,
            List<String> roles
    ) {
        public static UserResponse fromEntity(AppUser u) {
            return new UserResponse(
                    u.getId(),
                    u.getUsername(),
                    u.getEmail(),
                    u.isEnabled(),
                    u.getRoles().stream().map(r -> r.getName()).sorted().toList()
            );
        }
    }
}
