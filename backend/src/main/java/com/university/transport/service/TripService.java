package com.university.transport.service;

import com.university.transport.dto.TripDTO;
import com.university.transport.entity.*;
import com.university.transport.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TripService {

    private final TripRepository tripRepository;
    private final RouteRepository routeRepository;
    private final FleetRepository fleetRepository;
    private final UserRepository userRepository;
    private final TripLocationHistoryRepository locationRepo;
    private final NotificationRepository notificationRepository;
    private final BusPassRepository busPassRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public List<TripDTO> getAllTrips() {
        return tripRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<TripDTO> getTripsByDate(LocalDate date) {
        return tripRepository.findByTripDateWithDetails(date).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public TripDTO getTripById(Long id) {
        return toDTO(tripRepository.findById(id).orElseThrow(() -> new RuntimeException("Trip not found")));
    }

    public List<TripDTO> getActiveTrips() {
        return tripRepository.findActiveTrips().stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Transactional
    public TripDTO createTrip(TripDTO dto, Long userId) {
        Route route = routeRepository.findById(dto.getRouteId()).orElseThrow(() -> new RuntimeException("Route not found"));
        Fleet fleet = fleetRepository.findById(dto.getFleetId()).orElseThrow(() -> new RuntimeException("Fleet not found"));
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));

        Trip trip = Trip.builder()
                .tripCode(dto.getTripCode())
                .route(route).fleet(fleet)
                .driverName(dto.getDriverName()).driverPhone(dto.getDriverPhone())
                .tripType(Trip.TripType.valueOf(dto.getTripType()))
                .departureTime(dto.getDepartureTime()).arrivalTime(dto.getArrivalTime())
                .status(Trip.TripStatus.SCHEDULED)
                .tripDate(dto.getTripDate())
                .createdBy(user)
                .build();

        return toDTO(tripRepository.save(trip));
    }

    @Transactional
    public TripDTO updateTripStatus(Long id, String status) {
        Trip trip = tripRepository.findById(id).orElseThrow(() -> new RuntimeException("Trip not found"));
        Trip.TripStatus newStatus = Trip.TripStatus.valueOf(status);
        trip.setStatus(newStatus);

        // If breakdown or cancelled, notify students on this route
        if (newStatus == Trip.TripStatus.BREAKDOWN || newStatus == Trip.TripStatus.CANCELLED) {
            notifyStudentsOnRoute(trip, newStatus);
        }

        return toDTO(tripRepository.save(trip));
    }

    @Transactional
    public TripDTO updateLocation(Long tripId, BigDecimal latitude, BigDecimal longitude, BigDecimal speed) {
        Trip trip = tripRepository.findById(tripId).orElseThrow(() -> new RuntimeException("Trip not found"));
        trip.setCurrentLatitude(latitude);
        trip.setCurrentLongitude(longitude);
        trip.setLastLocationUpdate(LocalDateTime.now());

        // Save location history
        TripLocationHistory history = TripLocationHistory.builder()
                .trip(trip).latitude(latitude).longitude(longitude).speedKmh(speed).build();
        locationRepo.save(history);

        Trip saved = tripRepository.save(trip);
        TripDTO dto = toDTO(saved);

        // Broadcast via WebSocket
        messagingTemplate.convertAndSend("/topic/trip/" + tripId + "/location", dto);

        return dto;
    }

    private void notifyStudentsOnRoute(Trip trip, Trip.TripStatus status) {
        List<BusPass> passes = busPassRepository.findByRouteId(trip.getRoute().getId());
        String title = status == Trip.TripStatus.BREAKDOWN ? "Bus Breakdown Alert" : "Trip Cancelled";
        String message = String.format("Trip %s on route %s has been %s. Please make alternate arrangements.",
                trip.getTripCode(), trip.getRoute().getRouteName(), status.name().toLowerCase().replace('_', ' '));

        for (BusPass pass : passes) {
            if (pass.getStatus() == BusPass.PassStatus.ACTIVE) {
                Notification notification = Notification.builder()
                        .user(pass.getStudent().getUser())
                        .title(title).message(message)
                        .notificationType(status == Trip.TripStatus.BREAKDOWN ?
                                Notification.NotificationType.BREAKDOWN : Notification.NotificationType.TRIP_CANCEL)
                        .referenceType("TRIP").referenceId(trip.getId())
                        .build();
                notificationRepository.save(notification);
            }
        }
    }

    private TripDTO toDTO(Trip t) {
        return TripDTO.builder()
                .id(t.getId()).tripCode(t.getTripCode())
                .routeId(t.getRoute().getId()).routeName(t.getRoute().getRouteName())
                .fleetId(t.getFleet().getId()).fleetNumber(t.getFleet().getFleetNumber())
                .driverName(t.getDriverName()).driverPhone(t.getDriverPhone())
                .tripType(t.getTripType().name()).departureTime(t.getDepartureTime())
                .arrivalTime(t.getArrivalTime()).status(t.getStatus().name())
                .tripDate(t.getTripDate())
                .currentLatitude(t.getCurrentLatitude()).currentLongitude(t.getCurrentLongitude())
                .build();
    }
}
