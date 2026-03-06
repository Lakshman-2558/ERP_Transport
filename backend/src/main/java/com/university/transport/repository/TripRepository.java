package com.university.transport.repository;

import com.university.transport.entity.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TripRepository extends JpaRepository<Trip, Long> {
    Optional<Trip> findByTripCode(String tripCode);
    List<Trip> findByTripDate(LocalDate tripDate);
    List<Trip> findByRouteId(Long routeId);
    List<Trip> findByFleetId(Long fleetId);
    List<Trip> findByStatus(Trip.TripStatus status);
    boolean existsByTripCode(String tripCode);

    @Query("SELECT t FROM Trip t JOIN FETCH t.route JOIN FETCH t.fleet WHERE t.tripDate = :date")
    List<Trip> findByTripDateWithDetails(@Param("date") LocalDate date);

    @Query("SELECT t FROM Trip t JOIN FETCH t.route JOIN FETCH t.fleet WHERE t.status = 'IN_PROGRESS'")
    List<Trip> findActiveTrips();
}
