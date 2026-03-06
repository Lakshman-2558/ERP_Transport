package com.university.transport.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RouteDTO {
    private Long id;
    private String routeName;
    private String routeCode;
    private String startLocation;
    private String endLocation;
    private BigDecimal totalDistanceKm;
    private Integer estimatedTimeMinutes;
    private Boolean isActive;
    private List<RouteStopDTO> stops;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RouteStopDTO {
        private Long id;
        private String stopName;
        private Integer stopOrder;
        private BigDecimal latitude;
        private BigDecimal longitude;
        private Integer estimatedArrivalOffsetMin;
    }
}
