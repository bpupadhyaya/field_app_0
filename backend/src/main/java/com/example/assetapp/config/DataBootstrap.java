package com.example.assetapp.config;

import com.example.assetapp.model.*;
import com.example.assetapp.repository.AppUserRepository;
import com.example.assetapp.repository.RolePermissionRepository;
import com.example.assetapp.repository.RoleRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Set;

@Component
public class DataBootstrap implements CommandLineRunner {
    private final RoleRepository roleRepository;
    private final RolePermissionRepository permissionRepository;
    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap.admin.username}")
    private String adminUsername;
    @Value("${app.bootstrap.admin.password}")
    private String adminPassword;
    @Value("${app.bootstrap.admin.email}")
    private String adminEmail;

    public DataBootstrap(RoleRepository roleRepository,
                         RolePermissionRepository permissionRepository,
                         AppUserRepository userRepository,
                         PasswordEncoder passwordEncoder) {
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        Role admin = ensureRole("ADMIN");
        Role empManager = ensureRole("EMPLOYEE_MANAGER");
        Role eqManager = ensureRole("EQUIPMENT_MANAGER");
        ensureRole("USER");

        ensurePerm(admin, ResourceType.EMPLOYEE, true, true);
        ensurePerm(admin, ResourceType.EQUIPMENT, true, true);

        ensurePerm(empManager, ResourceType.EMPLOYEE, true, true);
        ensurePerm(empManager, ResourceType.EQUIPMENT, true, false);

        ensurePerm(eqManager, ResourceType.EQUIPMENT, true, true);
        ensurePerm(eqManager, ResourceType.EMPLOYEE, true, false);

        if (userRepository.findByUsername(adminUsername).isEmpty()) {
            AppUser adminUser = new AppUser();
            adminUser.setUsername(adminUsername);
            adminUser.setEmail(adminEmail);
            adminUser.setPasswordHash(passwordEncoder.encode(adminPassword));
            adminUser.setEnabled(true);
            adminUser.setRoles(Set.of(admin));
            userRepository.save(adminUser);
        }
    }

    private Role ensureRole(String name) {
        return roleRepository.findByName(name).orElseGet(() -> {
            Role r = new Role();
            r.setName(name);
            return roleRepository.save(r);
        });
    }

    private void ensurePerm(Role role, ResourceType rt, boolean read, boolean write) {
        RolePermission permission = permissionRepository.findByRole_NameAndResourceType(role.getName(), rt).orElseGet(() -> {
            RolePermission p = new RolePermission();
            p.setRole(role);
            p.setResourceType(rt);
            return p;
        });
        permission.setCanRead(read);
        permission.setCanWrite(write);
        permissionRepository.save(permission);
    }
}
