package com.university.transport.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "fleets")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Fleet {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "fleet_number", nullable = false, unique = true, length = 20)
    private String fleetNumber;

    @Column(name = "vehicle_registration_no", nullable = false, unique = true, length = 30)
    private String vehicleRegistrationNo;

    @Enumerated(EnumType.STRING)
    @Column(name = "vehicle_type")
    private VehicleType vehicleType = VehicleType.BUS;

    @Column(length = 50)
    private String make;

    @Column(length = 50)
    private String model;

    @Column(name = "year_of_manufacture")
    private Integer yearOfManufacture;

    @Column(name = "seating_capacity", nullable = false)
    private Integer seatingCapacity;

    @Enumerated(EnumType.STRING)
    @Column(name = "fuel_type")
    private FuelType fuelType = FuelType.DIESEL;

    @Column(name = "insurance_expiry_date")
    private LocalDate insuranceExpiryDate;

    @Column(name = "pollution_certificate_expiry")
    private LocalDate pollutionCertificateExpiry;

    @Column(name = "road_tax_expiry_date")
    private LocalDate roadTaxExpiryDate;

    @Column(name = "fitness_certificate_expiry")
    private LocalDate fitnessCertificateExpiry;

    @Enumerated(EnumType.STRING)
    private FleetStatus status = FleetStatus.ACTIVE;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() { createdAt = LocalDateTime.now(); updatedAt = LocalDateTime.now(); }

    @PreUpdate
    protected void onUpdate() { updatedAt = LocalDateTime.now(); }

    public enum VehicleType { BUS, MINI_BUS, VAN }
    public enum FuelType { DIESEL, PETROL, CNG, ELECTRIC }
    public enum FleetStatus { ACTIVE, UNDER_MAINTENANCE, BREAKDOWN, RETIRED }
}
