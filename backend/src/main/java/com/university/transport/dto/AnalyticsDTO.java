package com.university.transport.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalyticsDTO {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RouteStudentAnalytics {
        private String routeName;
        private Long studentCount;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FleetOilAnalytics {
        private String fleetNumber;
        private BigDecimal totalLiters;
        private BigDecimal totalCost;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class BranchTravelReport {
        private String branch;
        private String routeName;
        private Long studentCount;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MaintenanceReport {
        private String fleetNumber;
        private String maintenanceType;
        private Long count;
        private BigDecimal totalCost;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DashboardSummary {
        private long totalRoutes;
        private long activeRoutes;
        private long totalFleets;
        private long activeFleets;
        private long totalTrips;
        private long activeTrips;
        private long totalStudents;
        private long activeBusPasses;
        private long unreadNotifications;
        private List<RouteStudentAnalytics> routeWiseStudents;
        private List<FleetOilAnalytics> fleetOilSummary;
    }
}
