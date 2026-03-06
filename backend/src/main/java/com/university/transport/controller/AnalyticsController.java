package com.university.transport.controller;

import com.university.transport.dto.AnalyticsDTO;
import com.university.transport.entity.User;
import com.university.transport.repository.UserRepository;
import com.university.transport.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/analytics")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'TRANSPORT_MANAGER')")
public class AnalyticsController {

    private final AnalyticsService analyticsService;
    private final UserRepository userRepository;

    @GetMapping("/dashboard")
    public ResponseEntity<AnalyticsDTO.DashboardSummary> getDashboard(Authentication auth) {
        User user = userRepository.findByUsername(auth.getName()).orElseThrow();
        return ResponseEntity.ok(analyticsService.getDashboardSummary(user.getId()));
    }

    @GetMapping("/route-students")
    public ResponseEntity<List<AnalyticsDTO.RouteStudentAnalytics>> getRouteWiseStudents() {
        return ResponseEntity.ok(analyticsService.getRouteWiseStudentAnalytics());
    }

    @GetMapping("/fleet-oil/daily")
    public ResponseEntity<List<AnalyticsDTO.FleetOilAnalytics>> getDailyOilSummary(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(analyticsService.getFleetOilDailySummary(date));
    }

    @GetMapping("/fleet-oil/range")
    public ResponseEntity<List<AnalyticsDTO.FleetOilAnalytics>> getOilSummaryByRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(analyticsService.getFleetOilSummaryByRange(start, end));
    }

    @GetMapping("/branch-travel")
    public ResponseEntity<List<AnalyticsDTO.BranchTravelReport>> getBranchWiseTravel() {
        return ResponseEntity.ok(analyticsService.getBranchWiseTravelReport());
    }

    @GetMapping("/fleet-maintenance")
    public ResponseEntity<List<AnalyticsDTO.MaintenanceReport>> getMaintenanceReport() {
        return ResponseEntity.ok(analyticsService.getMaintenanceReport());
    }

    @GetMapping("/students-without-pass")
    public ResponseEntity<List<java.util.Map<String, Object>>> getStudentsWithoutPass() {
        return ResponseEntity.ok(analyticsService.getStudentsWithoutActiveBusPass());
    }
}
