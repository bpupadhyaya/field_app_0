package com.example.assetapp.controller;

import com.example.assetapp.dto.PaymentDtos;
import com.example.assetapp.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {
    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping("/quote/{equipmentId}")
    public PaymentDtos.EquipmentQuoteResponse quote(Authentication authentication, @PathVariable Long equipmentId) {
        return paymentService.quote(authentication.getName(), equipmentId);
    }

    @GetMapping("/capabilities")
    public PaymentDtos.PaymentCapabilitiesResponse capabilities(Authentication authentication) {
        return paymentService.capabilities(authentication.getName());
    }

    @GetMapping("/users")
    public List<PaymentDtos.UserOption> users(Authentication authentication) {
        return paymentService.usersForOnBehalf(authentication.getName());
    }

    @GetMapping("/history")
    public PaymentDtos.HistoryResponse history(Authentication authentication, @RequestParam(required = false) String buyerUsername) {
        return paymentService.history(authentication.getName(), buyerUsername);
    }

    @PostMapping("/checkout")
    public PaymentDtos.CheckoutResponse checkout(Authentication authentication, @Valid @RequestBody PaymentDtos.CheckoutRequest req) {
        return paymentService.checkout(authentication.getName(), req);
    }
}
