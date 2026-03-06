package com.university.transport.service;

import com.university.transport.dto.RouteDTO;
import com.university.transport.entity.*;
import com.university.transport.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RouteService {

    private final RouteRepository routeRepository;
    private final UserRepository userRepository;

    public List<RouteDTO> getAllRoutes() {
        return routeRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<RouteDTO> getActiveRoutes() {
        return routeRepository.findByIsActiveTrue().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public RouteDTO getRouteById(Long id) {
        Route route = routeRepository.findByIdWithStops(id)
                .orElseThrow(() -> new RuntimeException("Route not found: " + id));
        return toDTO(route);
    }

    @Transactional
    public RouteDTO createRoute(RouteDTO dto, Long userId) {
        if (routeRepository.existsByRouteCode(dto.getRouteCode())) {
            throw new RuntimeException("Route code already exists: " + dto.getRouteCode());
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Route route = Route.builder()
                .routeName(dto.getRouteName())
                .routeCode(dto.getRouteCode())
                .startLocation(dto.getStartLocation())
                .endLocation(dto.getEndLocation())
                .totalDistanceKm(dto.getTotalDistanceKm())
                .estimatedTimeMinutes(dto.getEstimatedTimeMinutes())
                .isActive(true)
                .createdBy(user)
                .build();

        if (dto.getStops() != null) {
            List<RouteStop> stops = dto.getStops().stream().map(s -> RouteStop.builder()
                    .route(route)
                    .stopName(s.getStopName())
                    .stopOrder(s.getStopOrder())
                    .latitude(s.getLatitude())
                    .longitude(s.getLongitude())
                    .estimatedArrivalOffsetMin(s.getEstimatedArrivalOffsetMin())
                    .build()).collect(Collectors.toList());
            route.setStops(stops);
        }

        return toDTO(routeRepository.save(route));
    }

    @Transactional
    public RouteDTO updateRoute(Long id, RouteDTO dto) {
        Route route = routeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Route not found: " + id));

        route.setRouteName(dto.getRouteName());
        route.setStartLocation(dto.getStartLocation());
        route.setEndLocation(dto.getEndLocation());
        route.setTotalDistanceKm(dto.getTotalDistanceKm());
        route.setEstimatedTimeMinutes(dto.getEstimatedTimeMinutes());
        route.setIsActive(dto.getIsActive());

        return toDTO(routeRepository.save(route));
    }

    @Transactional
    public void deleteRoute(Long id) {
        Route route = routeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Route not found: " + id));
        route.setIsActive(false);
        routeRepository.save(route);
    }

    private RouteDTO toDTO(Route route) {
        RouteDTO dto = RouteDTO.builder()
                .id(route.getId())
                .routeName(route.getRouteName())
                .routeCode(route.getRouteCode())
                .startLocation(route.getStartLocation())
                .endLocation(route.getEndLocation())
                .totalDistanceKm(route.getTotalDistanceKm())
                .estimatedTimeMinutes(route.getEstimatedTimeMinutes())
                .isActive(route.getIsActive())
                .build();

        if (route.getStops() != null) {
            dto.setStops(route.getStops().stream().map(s -> RouteDTO.RouteStopDTO.builder()
                    .id(s.getId())
                    .stopName(s.getStopName())
                    .stopOrder(s.getStopOrder())
                    .latitude(s.getLatitude())
                    .longitude(s.getLongitude())
                    .estimatedArrivalOffsetMin(s.getEstimatedArrivalOffsetMin())
                    .build()).collect(Collectors.toList()));
        }

        return dto;
    }
}
