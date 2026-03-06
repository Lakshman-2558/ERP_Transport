package com.university.transport.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FleetDTO {
    private Long id;
    private String fleetNumber;
    private String vehicleRegistrationNo;
    private String vehicleType;
    private String make;
    private String model;
    private Integer yearOfManufacture;
    private Integer seatingCapacity;
    private String fuelType;
    private LocalDate insuranceExpiryDate;
    private LocalDate pollutionCertificateExpiry;
    private LocalDate roadTaxExpiryDate;
    private LocalDate fitnessCertificateExpiry;
    private String status;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OilConsumptionDTO {
        private Long id;
        private Long fleetId;
        private String fleetNumber;
        private LocalDate consumptionDate;
        private BigDecimal litersConsumed;
        private BigDecimal costPerLiter;
        private BigDecimal totalCost;
        private BigDecimal odometerReading;
        private String remarks;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MaintenanceDTO {
        private Long id;
        private Long fleetId;
        private String fleetNumber;
        private String maintenanceType;
        private String description;
        private LocalDate maintenanceDate;
        private BigDecimal cost;
        private String vendorName;
        private LocalDate nextServiceDate;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RenewalReminderDTO {
        private Long fleetId;
        private String fleetNumber;
        private String vehicleRegistrationNo;
        private String renewalType;
        private LocalDate expiryDate;
        private long daysRemaining;
    }
}
