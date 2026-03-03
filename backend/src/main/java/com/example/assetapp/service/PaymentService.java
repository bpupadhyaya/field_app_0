package com.example.assetapp.service;

import com.example.assetapp.dto.PaymentDtos;
import com.example.assetapp.exception.ApiException;
import com.example.assetapp.model.AppUser;
import com.example.assetapp.model.Equipment;
import com.example.assetapp.model.EquipmentOrder;
import com.example.assetapp.model.ResourceType;
import com.example.assetapp.repository.AppUserRepository;
import com.example.assetapp.repository.EquipmentOrderRepository;
import com.example.assetapp.repository.EquipmentRepository;
import org.springframework.stereotype.Service;

import java.time.YearMonth;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class PaymentService {
    private final EquipmentRepository equipmentRepository;
    private final EquipmentOrderRepository equipmentOrderRepository;
    private final AppUserRepository appUserRepository;
    private final PermissionService permissionService;

    public PaymentService(
            EquipmentRepository equipmentRepository,
            EquipmentOrderRepository equipmentOrderRepository,
            AppUserRepository appUserRepository,
            PermissionService permissionService
    ) {
        this.equipmentRepository = equipmentRepository;
        this.equipmentOrderRepository = equipmentOrderRepository;
        this.appUserRepository = appUserRepository;
        this.permissionService = permissionService;
    }

    public PaymentDtos.PaymentCapabilitiesResponse capabilities(String username) {
        AppUser requester = getUserOrThrow(username);
        Set<String> roles = roleNames(requester);
        return new PaymentDtos.PaymentCapabilitiesResponse(
                requester.getUsername(),
                canPlaceOnBehalf(roles),
                roles.stream().sorted().toList()
        );
    }

    public List<PaymentDtos.UserOption> usersForOnBehalf(String username) {
        AppUser requester = getUserOrThrow(username);
        Set<String> roles = roleNames(requester);
        if (!canPlaceOnBehalf(roles)) {
            throw new ApiException("Only ADMIN or EQUIPMENT_MANAGER can place orders on behalf of users");
        }
        return appUserRepository.findAllByEnabledTrueOrderByUsernameAsc().stream()
                .map(u -> new PaymentDtos.UserOption(u.getId(), u.getUsername(), u.getEmail()))
                .toList();
    }

    public PaymentDtos.EquipmentQuoteResponse quote(String username, Long equipmentId) {
        Equipment equipment = getEquipmentOrThrow(equipmentId);
        return new PaymentDtos.EquipmentQuoteResponse(
                equipment.getId(),
                equipment.getName(),
                equipment.getAssetTag(),
                calculateUnitPriceCents(equipment)
        );
    }

    public PaymentDtos.CheckoutResponse checkout(String username, PaymentDtos.CheckoutRequest req) {
        AppUser requester = getUserOrThrow(username);
        Set<String> requesterRoles = roleNames(requester);
        ensureRequesterCanCheckout(requesterRoles);
        Equipment equipment = getEquipmentOrThrow(req.equipmentId());

        AppUser buyer = requester;
        String onBehalfOfUsername = req.onBehalfOfUsername() == null ? "" : req.onBehalfOfUsername().trim();
        if (!onBehalfOfUsername.isBlank() && !onBehalfOfUsername.equalsIgnoreCase(requester.getUsername())) {
            if (!canPlaceOnBehalf(requesterRoles)) {
                throw new ApiException("Only ADMIN or EQUIPMENT_MANAGER can place orders on behalf of users");
            }
            buyer = appUserRepository.findByUsername(onBehalfOfUsername)
                    .orElseThrow(() -> new ApiException("Target user not found: " + onBehalfOfUsername));
            if (!buyer.isEnabled()) {
                throw new ApiException("Target user is disabled: " + onBehalfOfUsername);
            }
        }

        String cardDigits = digitsOnly(req.cardNumber());
        String normalizedMethod = req.paymentMethod().trim().toUpperCase(Locale.ROOT);
        if (!normalizedMethod.equals("CREDIT") && !normalizedMethod.equals("DEBIT")) {
            throw new ApiException("Payment method must be CREDIT or DEBIT");
        }
        validateCard(cardDigits, req.expiryMonth(), req.expiryYear(), req.cvv());

        long unitPrice = calculateUnitPriceCents(equipment);
        long total = unitPrice * req.quantity();
        String cardLast4 = cardDigits.substring(cardDigits.length() - 4);
        String brand = cardBrand(cardDigits);

        EquipmentOrder order = new EquipmentOrder();
        order.setEquipmentId(equipment.getId());
        order.setEquipmentName(equipment.getName());
        order.setEquipmentAssetTag(equipment.getAssetTag());
        order.setQuantity(req.quantity());
        order.setUnitPriceCents(unitPrice);
        order.setTotalPriceCents(total);
        order.setBuyerUsername(buyer.getUsername());
        order.setBuyerUserId(buyer.getId());
        order.setBuyerName(req.buyerName().trim());
        order.setBuyerEmail(req.buyerEmail().trim().toLowerCase(Locale.ROOT));
        order.setCreatedByUsername(requester.getUsername());
        order.setCreatedByUserId(requester.getId());
        order.setPaymentMethod(normalizedMethod);
        order.setCardBrand(brand);
        order.setCardLast4(cardLast4);
        order.setStatus("APPROVED");
        order.setTransactionRef("TXN-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16).toUpperCase(Locale.ROOT));

        EquipmentOrder saved = equipmentOrderRepository.save(order);
        return PaymentDtos.CheckoutResponse.fromEntity(saved);
    }

    public PaymentDtos.HistoryResponse history(String username, String buyerUsername) {
        AppUser requester = getUserOrThrow(username);
        Set<String> roles = roleNames(requester);

        List<EquipmentOrder> rows;
        String filter = buyerUsername == null ? "" : buyerUsername.trim();
        if (filter.isBlank()) {
            if (canPlaceOnBehalf(roles)) {
                rows = equipmentOrderRepository.findAllByOrderByCreatedAtDesc();
            } else {
                rows = equipmentOrderRepository.findByBuyerUsernameOrderByCreatedAtDesc(requester.getUsername());
            }
        } else {
            if (!canPlaceOnBehalf(roles) && !filter.equalsIgnoreCase(requester.getUsername())) {
                throw new ApiException("You can only view your own purchase/payment history");
            }
            rows = equipmentOrderRepository.findByBuyerUsernameOrderByCreatedAtDesc(filter);
        }

        List<PaymentDtos.HistoryItem> items = rows.stream().map(PaymentDtos.HistoryItem::fromEntity).toList();
        return new PaymentDtos.HistoryResponse(items, items);
    }

    private Equipment getEquipmentOrThrow(Long equipmentId) {
        return equipmentRepository.findById(equipmentId)
                .orElseThrow(() -> new ApiException("Equipment not found: " + equipmentId));
    }

    private AppUser getUserOrThrow(String username) {
        return appUserRepository.findByUsername(username)
                .orElseThrow(() -> new ApiException("User not found: " + username));
    }

    private Set<String> roleNames(AppUser user) {
        return user.getRoles().stream().map(r -> r.getName().toUpperCase(Locale.ROOT)).collect(java.util.stream.Collectors.toSet());
    }

    private boolean canPlaceOnBehalf(Set<String> roles) {
        return roles.contains("ADMIN") || roles.contains("EQUIPMENT_MANAGER");
    }

    private void ensureRequesterCanCheckout(Set<String> roles) {
        if (roles.contains("EMPLOYEE_MANAGER") && !roles.contains("ADMIN") && !roles.contains("EQUIPMENT_MANAGER")) {
            throw new ApiException("EMPLOYEE_MANAGER cannot place buy orders");
        }
    }

    private long calculateUnitPriceCents(Equipment equipment) {
        return equipment.getCurrentPriceCents() == null ? 125_000L : equipment.getCurrentPriceCents();
    }

    private void validateCard(String cardDigits, String monthRaw, String yearRaw, String cvvRaw) {
        if (cardDigits.length() < 13 || cardDigits.length() > 19) {
            throw new ApiException("Card number must be 13-19 digits");
        }
        if (!passesLuhn(cardDigits)) {
            throw new ApiException("Card number is invalid");
        }

        int month;
        int year;
        try {
            month = Integer.parseInt(monthRaw.trim());
            int yr = Integer.parseInt(yearRaw.trim());
            year = yr < 100 ? 2000 + yr : yr;
        } catch (NumberFormatException e) {
            throw new ApiException("Expiry month/year must be numeric");
        }

        if (month < 1 || month > 12) {
            throw new ApiException("Expiry month must be between 1 and 12");
        }

        YearMonth expiry = YearMonth.of(year, month);
        if (expiry.isBefore(YearMonth.now())) {
            throw new ApiException("Card is expired");
        }

        String cvv = digitsOnly(cvvRaw);
        if (cvv.length() < 3 || cvv.length() > 4) {
            throw new ApiException("CVV must be 3 or 4 digits");
        }
    }

    private String digitsOnly(String raw) {
        return raw == null ? "" : raw.replaceAll("\\D", "");
    }

    private boolean passesLuhn(String number) {
        int sum = 0;
        boolean doubleDigit = false;
        for (int i = number.length() - 1; i >= 0; i--) {
            int digit = number.charAt(i) - '0';
            if (doubleDigit) {
                digit *= 2;
                if (digit > 9) digit -= 9;
            }
            sum += digit;
            doubleDigit = !doubleDigit;
        }
        return sum % 10 == 0;
    }

    private String cardBrand(String cardDigits) {
        if (cardDigits.startsWith("4")) return "VISA";
        if (cardDigits.matches("^5[1-5].*")) return "MASTERCARD";
        if (cardDigits.matches("^3[47].*")) return "AMEX";
        if (cardDigits.matches("^6(?:011|5).*")) return "DISCOVER";
        return "CARD";
    }
}
