package com.university.transport.controller;

import com.university.transport.dto.TripDTO;
import com.university.transport.entity.User;
import com.university.transport.repository.UserRepository;
import com.university.transport.service.TripService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/trips")
@RequiredArgsConstructor
public class TripController {

    private final TripService tripService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<TripDTO>> getAllTrips() {
        return ResponseEntity.ok(tripService.getAllTrips());
    }

    @GetMapping("/date/{date}")
    public ResponseEntity<List<TripDTO>> getTripsByDate(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(tripService.getTripsByDate(date));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TripDTO> getTripById(@PathVariable Long id) {
        return ResponseEntity.ok(tripService.getTripById(id));
    }

    @GetMapping("/active")
    public ResponseEntity<List<TripDTO>> getActiveTrips() {
        return ResponseEntity.ok(tripService.getActiveTrips());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TRANSPORT_MANAGER')")
    public ResponseEntity<TripDTO> createTrip(@RequestBody TripDTO dto, Authentication auth) {
        User user = userRepository.findByUsername(auth.getName()).orElseThrow();
        return ResponseEntity.ok(tripService.createTrip(dto, user.getId()));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRANSPORT_MANAGER')")
    public ResponseEntity<TripDTO> updateTripStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(tripService.updateTripStatus(id, body.get("status")));
    }

    @PutMapping("/{id}/location")
    public ResponseEntity<TripDTO> updateLocation(@PathVariable Long id, @RequestBody Map<String, BigDecimal> body) {
        return ResponseEntity.ok(tripService.updateLocation(id,
                body.get("latitude"), body.get("longitude"), body.get("speed")));
    }
}
