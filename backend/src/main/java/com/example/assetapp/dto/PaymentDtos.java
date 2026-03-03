package com.example.assetapp.dto;

import com.example.assetapp.model.EquipmentOrder;
import jakarta.validation.constraints.*;

import java.time.Instant;

public class PaymentDtos {
    public record UserOption(
            Long userId,
            String username,
            String email
    ) {}

    public record PaymentCapabilitiesResponse(
            String requesterUsername,
            boolean canPlaceOnBehalf,
            java.util.List<String> requesterRoles
    ) {}

    public record EquipmentQuoteResponse(
            Long equipmentId,
            String equipmentName,
            String equipmentAssetTag,
            Long unitPriceCents
    ) {}

    public record CheckoutRequest(
            @NotNull Long equipmentId,
            @NotNull @Min(1) @Max(10) Integer quantity,
            @NotBlank String buyerName,
            @NotBlank @Email String buyerEmail,
            String onBehalfOfUsername,
            @NotBlank String paymentMethod,
            @NotBlank String cardNumber,
            @NotBlank String expiryMonth,
            @NotBlank String expiryYear,
            @NotBlank String cvv
    ) {}

    public record CheckoutResponse(
            Long orderId,
            String status,
            String transactionRef,
            Long equipmentId,
            String equipmentName,
            String equipmentAssetTag,
            Integer quantity,
            Long unitPriceCents,
            Long totalPriceCents,
            String paymentMethod,
            String cardBrand,
            String cardLast4,
            String buyerName,
            String buyerEmail,
            String buyerUsername,
            Long buyerUserId,
            String createdByUsername,
            Long createdByUserId,
            Instant createdAt
    ) {
        public static CheckoutResponse fromEntity(EquipmentOrder order) {
            return new CheckoutResponse(
                    order.getId(),
                    order.getStatus(),
                    order.getTransactionRef(),
                    order.getEquipmentId(),
                    order.getEquipmentName(),
                    order.getEquipmentAssetTag(),
                    order.getQuantity(),
                    order.getUnitPriceCents(),
                    order.getTotalPriceCents(),
                    order.getPaymentMethod(),
                    order.getCardBrand(),
                    order.getCardLast4(),
                    order.getBuyerName(),
                    order.getBuyerEmail(),
                    order.getBuyerUsername(),
                    order.getBuyerUserId(),
                    order.getCreatedByUsername(),
                    order.getCreatedByUserId(),
                    order.getCreatedAt()
            );
        }
    }

    public record HistoryItem(
            Long orderId,
            String transactionRef,
            String status,
            Long equipmentId,
            String equipmentName,
            String equipmentAssetTag,
            Integer quantity,
            Long unitPriceCents,
            Long totalPriceCents,
            String paymentMethod,
            String cardBrand,
            String cardLast4,
            String buyerName,
            String buyerEmail,
            String buyerUsername,
            Long buyerUserId,
            String createdByUsername,
            Long createdByUserId,
            Instant createdAt
    ) {
        public static HistoryItem fromEntity(EquipmentOrder order) {
            return new HistoryItem(
                    order.getId(),
                    order.getTransactionRef(),
                    order.getStatus(),
                    order.getEquipmentId(),
                    order.getEquipmentName(),
                    order.getEquipmentAssetTag(),
                    order.getQuantity(),
                    order.getUnitPriceCents(),
                    order.getTotalPriceCents(),
                    order.getPaymentMethod(),
                    order.getCardBrand(),
                    order.getCardLast4(),
                    order.getBuyerName(),
                    order.getBuyerEmail(),
                    order.getBuyerUsername(),
                    order.getBuyerUserId(),
                    order.getCreatedByUsername(),
                    order.getCreatedByUserId(),
                    order.getCreatedAt()
            );
        }
    }

    public record HistoryResponse(
            java.util.List<HistoryItem> purchaseHistory,
            java.util.List<HistoryItem> paymentHistory
    ) {}
}
