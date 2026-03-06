package com.university.transport.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TripDTO {
    private Long id;
    private String tripCode;
    private Long routeId;
    private String routeName;
    private Long fleetId;
    private String fleetNumber;
    private String driverName;
    private String driverPhone;
    private String tripType;
    private LocalTime departureTime;
    private LocalTime arrivalTime;
    private String status;
    private LocalDate tripDate;
    private BigDecimal currentLatitude;
    private BigDecimal currentLongitude;
}
