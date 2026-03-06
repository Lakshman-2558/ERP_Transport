package com.university.transport.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "fleet_oil_consumption")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FleetOilConsumption {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fleet_id", nullable = false)
    private Fleet fleet;

    @Column(name = "consumption_date", nullable = false)
    private LocalDate consumptionDate;

    @Column(name = "liters_consumed", nullable = false, precision = 8, scale = 2)
    private BigDecimal litersConsumed;

    @Column(name = "cost_per_liter", nullable = false, precision = 8, scale = 2)
    private BigDecimal costPerLiter;

    @Column(name = "total_cost", insertable = false, updatable = false, precision = 10, scale = 2)
    private BigDecimal totalCost;

    @Column(name = "odometer_reading", precision = 10, scale = 2)
    private BigDecimal odometerReading;

    @Column(length = 500)
    private String remarks;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recorded_by")
    private User recordedBy;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() { createdAt = LocalDateTime.now(); }
}
