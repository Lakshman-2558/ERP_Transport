package com.university.transport.repository;

import com.university.transport.entity.Fleet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface FleetRepository extends JpaRepository<Fleet, Long> {
    Optional<Fleet> findByFleetNumber(String fleetNumber);
    List<Fleet> findByStatus(Fleet.FleetStatus status);
    boolean existsByFleetNumber(String fleetNumber);
    boolean existsByVehicleRegistrationNo(String vehicleRegistrationNo);

    @Query("SELECT f FROM Fleet f WHERE f.insuranceExpiryDate BETWEEN :start AND :end " +
           "OR f.pollutionCertificateExpiry BETWEEN :start AND :end " +
           "OR f.roadTaxExpiryDate BETWEEN :start AND :end")
    List<Fleet> findFleetsWithUpcomingRenewals(@Param("start") LocalDate start, @Param("end") LocalDate end);
}
