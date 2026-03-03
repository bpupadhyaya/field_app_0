package com.example.assetapp.controller;

import com.example.assetapp.dto.EmployeeDtos;
import com.example.assetapp.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {
    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @PostMapping
    public EmployeeDtos.EmployeeResponse create(Authentication authentication, @Valid @RequestBody EmployeeDtos.EmployeeCreateRequest req) {
        return employeeService.create(authentication.getName(), req);
    }

    @GetMapping
    public List<EmployeeDtos.EmployeeResponse> list(Authentication authentication) {
        return employeeService.list(authentication.getName());
    }

    @GetMapping("/search")
    public List<EmployeeDtos.EmployeeResponse> search(Authentication authentication, @RequestParam String query) {
        return employeeService.search(authentication.getName(), query);
    }
}
