package com.university.transport.repository;

import com.university.transport.entity.FleetMaintenance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface FleetMaintenanceRepository extends JpaRepository<FleetMaintenance, Long> {
    List<FleetMaintenance> findByFleetIdOrderByMaintenanceDateDesc(Long fleetId);

    @Query("SELECT fm.fleet.fleetNumber, fm.maintenanceType, COUNT(fm), SUM(fm.cost) " +
           "FROM FleetMaintenance fm GROUP BY fm.fleet.fleetNumber, fm.maintenanceType")
    List<Object[]> getMaintenanceSummary();

    @Query("SELECT fm FROM FleetMaintenance fm WHERE fm.fleet.id = :fleetId AND fm.maintenanceDate BETWEEN :start AND :end ORDER BY fm.maintenanceDate DESC")
    List<FleetMaintenance> findByFleetAndDateRange(@Param("fleetId") Long fleetId, @Param("start") LocalDate start, @Param("end") LocalDate end);
}
