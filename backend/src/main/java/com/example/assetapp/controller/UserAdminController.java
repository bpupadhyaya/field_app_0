package com.example.assetapp.controller;

import com.example.assetapp.dto.UserDtos;
import com.example.assetapp.service.UserAdminService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserAdminController {
    private final UserAdminService userAdminService;

    public UserAdminController(UserAdminService userAdminService) {
        this.userAdminService = userAdminService;
    }

    @GetMapping
    public List<UserDtos.UserResponse> list() {
        return userAdminService.listUsers();
    }

    @PostMapping
    public UserDtos.UserResponse create(@Valid @RequestBody UserDtos.UserCreateRequest req) {
        return userAdminService.createUser(req);
    }

    @PutMapping("/{id}")
    public UserDtos.UserResponse update(@PathVariable Long id, @RequestBody UserDtos.UserUpdateRequest req) {
        return userAdminService.updateUser(id, req);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        userAdminService.deleteUser(id);
    }
}
