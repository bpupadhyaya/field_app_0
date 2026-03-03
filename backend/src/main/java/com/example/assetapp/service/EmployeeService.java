package com.example.assetapp.service;

import com.example.assetapp.dto.EmployeeDtos;
import com.example.assetapp.model.Employee;
import com.example.assetapp.model.ResourceType;
import com.example.assetapp.repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EmployeeService {
    private final EmployeeRepository employeeRepository;
    private final PermissionService permissionService;

    public EmployeeService(EmployeeRepository employeeRepository, PermissionService permissionService) {
        this.employeeRepository = employeeRepository;
        this.permissionService = permissionService;
    }

    public EmployeeDtos.EmployeeResponse create(String username, EmployeeDtos.EmployeeCreateRequest req) {
        permissionService.requireWrite(username, ResourceType.EMPLOYEE);
        Employee e = new Employee();
        e.setEmployeeCode(req.employeeCode());
        e.setFirstName(req.firstName());
        e.setLastName(req.lastName());
        e.setDepartment(req.department());
        e.setEmail(req.email());
        e.setPhone(req.phone());
        return EmployeeDtos.EmployeeResponse.fromEntity(employeeRepository.save(e));
    }

    public List<EmployeeDtos.EmployeeResponse> list(String username) {
        permissionService.requireRead(username, ResourceType.EMPLOYEE);
        return employeeRepository.findAll().stream().map(EmployeeDtos.EmployeeResponse::fromEntity).toList();
    }

    public List<EmployeeDtos.EmployeeResponse> search(String username, String query) {
        permissionService.requireRead(username, ResourceType.EMPLOYEE);
        return employeeRepository
                .findByEmployeeCodeContainingIgnoreCaseOrFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrDepartmentContainingIgnoreCase(query, query, query, query)
                .stream().map(EmployeeDtos.EmployeeResponse::fromEntity).toList();
    }
}
