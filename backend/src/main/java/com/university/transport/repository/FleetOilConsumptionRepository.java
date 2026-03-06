package com.university.transport.repository;

import com.university.transport.entity.FleetOilConsumption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface FleetOilConsumptionRepository extends JpaRepository<FleetOilConsumption, Long> {
    List<FleetOilConsumption> findByFleetIdOrderByConsumptionDateDesc(Long fleetId);
    List<FleetOilConsumption> findByConsumptionDateBetween(LocalDate start, LocalDate end);

    @Query("SELECT foc FROM FleetOilConsumption foc WHERE foc.fleet.id = :fleetId AND foc.consumptionDate BETWEEN :start AND :end ORDER BY foc.consumptionDate DESC")
    List<FleetOilConsumption> findByFleetAndDateRange(@Param("fleetId") Long fleetId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    @Query("SELECT foc.fleet.fleetNumber, SUM(foc.litersConsumed), SUM(foc.litersConsumed * foc.costPerLiter) " +
           "FROM FleetOilConsumption foc WHERE foc.consumptionDate = :date GROUP BY foc.fleet.fleetNumber")
    List<Object[]> getDailyConsumptionSummary(@Param("date") LocalDate date);

    @Query("SELECT foc.fleet.fleetNumber, SUM(foc.litersConsumed), SUM(foc.litersConsumed * foc.costPerLiter) " +
           "FROM FleetOilConsumption foc WHERE foc.consumptionDate BETWEEN :start AND :end GROUP BY foc.fleet.fleetNumber")
    List<Object[]> getConsumptionSummaryByDateRange(@Param("start") LocalDate start, @Param("end") LocalDate end);
}
