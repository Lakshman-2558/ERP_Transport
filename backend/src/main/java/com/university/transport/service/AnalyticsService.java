package com.university.transport.service;

import com.university.transport.dto.AnalyticsDTO;
import com.university.transport.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final RouteRepository routeRepository;
    private final FleetRepository fleetRepository;
    private final TripRepository tripRepository;
    private final StudentRepository studentRepository;
    private final BusPassRepository busPassRepository;
    private final FleetOilConsumptionRepository oilRepo;
    private final FleetMaintenanceRepository maintenanceRepo;
    private final NotificationRepository notificationRepository;

    public AnalyticsDTO.DashboardSummary getDashboardSummary(Long userId) {
        return AnalyticsDTO.DashboardSummary.builder()
                .totalRoutes(routeRepository.count())
                .activeRoutes(routeRepository.findByIsActiveTrue().size())
                .totalFleets(fleetRepository.count())
                .activeFleets(fleetRepository.findByStatus(com.university.transport.entity.Fleet.FleetStatus.ACTIVE).size())
                .totalTrips(tripRepository.count())
                .activeTrips(tripRepository.findActiveTrips().size())
                .totalStudents(studentRepository.count())
                .activeBusPasses(busPassRepository.findByStatus(com.university.transport.entity.BusPass.PassStatus.ACTIVE).size())
                .unreadNotifications(notificationRepository.countByUserIdAndIsReadFalse(userId))
                .routeWiseStudents(getRouteWiseStudentAnalytics())
                .fleetOilSummary(getFleetOilDailySummary(LocalDate.now()))
                .build();
    }

    public List<AnalyticsDTO.RouteStudentAnalytics> getRouteWiseStudentAnalytics() {
        return busPassRepository.getRouteWiseStudentCount().stream()
                .map(row -> AnalyticsDTO.RouteStudentAnalytics.builder()
                        .routeName((String) row[0])
                        .studentCount((Long) row[1])
                        .build())
                .collect(Collectors.toList());
    }

    public List<AnalyticsDTO.FleetOilAnalytics> getFleetOilDailySummary(LocalDate date) {
        return oilRepo.getDailyConsumptionSummary(date).stream()
                .map(row -> AnalyticsDTO.FleetOilAnalytics.builder()
                        .fleetNumber((String) row[0])
                        .totalLiters((BigDecimal) row[1])
                        .totalCost((BigDecimal) row[2])
                        .build())
                .collect(Collectors.toList());
    }

    public List<AnalyticsDTO.FleetOilAnalytics> getFleetOilSummaryByRange(LocalDate start, LocalDate end) {
        return oilRepo.getConsumptionSummaryByDateRange(start, end).stream()
                .map(row -> AnalyticsDTO.FleetOilAnalytics.builder()
                        .fleetNumber((String) row[0])
                        .totalLiters((BigDecimal) row[1])
                        .totalCost((BigDecimal) row[2])
                        .build())
                .collect(Collectors.toList());
    }

    public List<AnalyticsDTO.BranchTravelReport> getBranchWiseTravelReport() {
        return busPassRepository.getBranchWiseTravelReport().stream()
                .map(row -> AnalyticsDTO.BranchTravelReport.builder()
                        .branch((String) row[0])
                        .routeName((String) row[1])
                        .studentCount((Long) row[2])
                        .build())
                .collect(Collectors.toList());
    }

    public List<AnalyticsDTO.MaintenanceReport> getMaintenanceReport() {
        return maintenanceRepo.getMaintenanceSummary().stream()
                .map(row -> AnalyticsDTO.MaintenanceReport.builder()
                        .fleetNumber((String) row[0])
                        .maintenanceType(row[1].toString())
                        .count((Long) row[2])
                        .totalCost((BigDecimal) row[3])
                        .build())
                .collect(Collectors.toList());
    }

    public List<java.util.Map<String, Object>> getStudentsWithoutActiveBusPass() {
        return busPassRepository.getStudentsWithoutActiveBusPass().stream()
                .map(s -> {
                    java.util.Map<String, Object> map = new java.util.LinkedHashMap<>();
                    map.put("id", s.getId());
                    map.put("studentRollNo", s.getStudentRollNo());
                    map.put("name", s.getUser().getFullName());
                    map.put("branch", s.getBranch());
                    map.put("academicYear", s.getAcademicYear());
                    map.put("phone", s.getUser().getPhone());
                    map.put("email", s.getUser().getEmail());
                    return map;
                })
                .collect(Collectors.toList());
    }
}
