package com.university.transport.controller;

import com.university.transport.dto.FleetDTO;
import com.university.transport.entity.User;
import com.university.transport.repository.UserRepository;
import com.university.transport.service.FleetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/fleets")
@RequiredArgsConstructor
public class FleetController {

    private final FleetService fleetService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<FleetDTO>> getAllFleets() {
        return ResponseEntity.ok(fleetService.getAllFleets());
    }

    @GetMapping("/{id}")
    public ResponseEntity<FleetDTO> getFleetById(@PathVariable Long id) {
        return ResponseEntity.ok(fleetService.getFleetById(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TRANSPORT_MANAGER')")
    public ResponseEntity<FleetDTO> createFleet(@RequestBody FleetDTO dto, Authentication auth) {
        User user = userRepository.findByUsername(auth.getName()).orElseThrow();
        return ResponseEntity.ok(fleetService.createFleet(dto, user.getId()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRANSPORT_MANAGER')")
    public ResponseEntity<FleetDTO> updateFleet(@PathVariable Long id, @RequestBody FleetDTO dto) {
        return ResponseEntity.ok(fleetService.updateFleet(id, dto));
    }

    // Oil Consumption
    @GetMapping("/{id}/oil-consumption")
    public ResponseEntity<List<FleetDTO.OilConsumptionDTO>> getOilConsumption(@PathVariable Long id) {
        return ResponseEntity.ok(fleetService.getOilConsumption(id));
    }

    @PostMapping("/oil-consumption")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRANSPORT_MANAGER')")
    public ResponseEntity<FleetDTO.OilConsumptionDTO> addOilConsumption(
            @RequestBody FleetDTO.OilConsumptionDTO dto, Authentication auth) {
        User user = userRepository.findByUsername(auth.getName()).orElseThrow();
        return ResponseEntity.ok(fleetService.addOilConsumption(dto, user.getId()));
    }

    // Maintenance
    @GetMapping("/{id}/maintenance")
    public ResponseEntity<List<FleetDTO.MaintenanceDTO>> getMaintenance(@PathVariable Long id) {
        return ResponseEntity.ok(fleetService.getMaintenance(id));
    }

    @PostMapping("/maintenance")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRANSPORT_MANAGER')")
    public ResponseEntity<FleetDTO.MaintenanceDTO> addMaintenance(
            @RequestBody FleetDTO.MaintenanceDTO dto, Authentication auth) {
        User user = userRepository.findByUsername(auth.getName()).orElseThrow();
        return ResponseEntity.ok(fleetService.addMaintenance(dto, user.getId()));
    }

    // Renewal Reminders
    @GetMapping("/renewal-reminders")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRANSPORT_MANAGER')")
    public ResponseEntity<List<FleetDTO.RenewalReminderDTO>> getRenewalReminders() {
        return ResponseEntity.ok(fleetService.getRenewalReminders());
    }
}
