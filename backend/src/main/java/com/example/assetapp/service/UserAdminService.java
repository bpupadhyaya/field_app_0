package com.example.assetapp.service;

import com.example.assetapp.dto.UserDtos;
import com.example.assetapp.exception.ApiException;
import com.example.assetapp.model.AppUser;
import com.example.assetapp.repository.AppUserRepository;
import com.example.assetapp.repository.RoleRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class UserAdminService {
    private final AppUserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public UserAdminService(AppUserRepository userRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserDtos.UserResponse createUser(UserDtos.UserCreateRequest req) {
        if (userRepository.existsByUsername(req.username())) throw new ApiException("Username already exists");
        if (userRepository.existsByEmail(req.email())) throw new ApiException("Email already exists");

        AppUser u = new AppUser();
        u.setUsername(req.username());
        u.setEmail(req.email());
        u.setPasswordHash(passwordEncoder.encode(req.password()));
        u.setEnabled(req.enabled());
        u.setRoles(resolveRoles(req.roles()));
        return UserDtos.UserResponse.fromEntity(userRepository.save(u));
    }

    public List<UserDtos.UserResponse> listUsers() {
        return userRepository.findAll().stream().map(UserDtos.UserResponse::fromEntity).toList();
    }

    public UserDtos.UserResponse updateUser(Long id, UserDtos.UserUpdateRequest req) {
        AppUser u = userRepository.findById(id).orElseThrow(() -> new ApiException("User not found"));
        if (req.email() != null && !req.email().isBlank()) u.setEmail(req.email());
        if (req.password() != null && !req.password().isBlank()) u.setPasswordHash(passwordEncoder.encode(req.password()));
        if (req.enabled() != null) u.setEnabled(req.enabled());
        if (req.roles() != null) u.setRoles(resolveRoles(req.roles()));
        return UserDtos.UserResponse.fromEntity(userRepository.save(u));
    }

    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    private Set<com.example.assetapp.model.Role> resolveRoles(List<String> roles) {
        if (roles == null || roles.isEmpty()) throw new ApiException("At least one role is required");
        return roles.stream().map(roleName -> roleRepository.findByName(roleName)
                        .orElseThrow(() -> new ApiException("Role not found: " + roleName)))
                .collect(Collectors.toSet());
    }
}
