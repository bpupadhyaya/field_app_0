package com.example.assetapp.dto;

import com.example.assetapp.model.Employee;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.time.Instant;

public class EmployeeDtos {
    public record EmployeeCreateRequest(
            @NotBlank String employeeCode,
            @NotBlank String firstName,
            @NotBlank String lastName,
            @NotBlank String department,
            @NotBlank @Email String email,
            String phone
    ) {}

    public record EmployeeResponse(
            Long id,
            String employeeCode,
            String firstName,
            String lastName,
            String department,
            String email,
            String phone,
            Instant createdAt
    ) {
        public static EmployeeResponse fromEntity(Employee e) {
            return new EmployeeResponse(
                    e.getId(),
                    e.getEmployeeCode(),
                    e.getFirstName(),
                    e.getLastName(),
                    e.getDepartment(),
                    e.getEmail(),
                    e.getPhone(),
                    e.getCreatedAt()
            );
        }
    }
}
