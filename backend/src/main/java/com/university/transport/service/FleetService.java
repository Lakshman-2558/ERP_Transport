package com.university.transport.service;

import com.university.transport.dto.FleetDTO;
import com.university.transport.entity.*;
import com.university.transport.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FleetService {

    private final FleetRepository fleetRepository;
    private final FleetOilConsumptionRepository oilRepo;
    private final FleetMaintenanceRepository maintenanceRepo;
    private final UserRepository userRepository;

    public List<FleetDTO> getAllFleets() {
        return fleetRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public FleetDTO getFleetById(Long id) {
        return toDTO(fleetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Fleet not found: " + id)));
    }

    @Transactional
    public FleetDTO createFleet(FleetDTO dto, Long userId) {
        if (fleetRepository.existsByFleetNumber(dto.getFleetNumber())) {
            throw new RuntimeException("Fleet number already exists");
        }
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));

        Fleet fleet = Fleet.builder()
                .fleetNumber(dto.getFleetNumber())
                .vehicleRegistrationNo(dto.getVehicleRegistrationNo())
                .vehicleType(Fleet.VehicleType.valueOf(dto.getVehicleType()))
                .make(dto.getMake())
                .model(dto.getModel())
                .yearOfManufacture(dto.getYearOfManufacture())
                .seatingCapacity(dto.getSeatingCapacity())
                .fuelType(Fleet.FuelType.valueOf(dto.getFuelType()))
                .insuranceExpiryDate(dto.getInsuranceExpiryDate())
                .pollutionCertificateExpiry(dto.getPollutionCertificateExpiry())
                .roadTaxExpiryDate(dto.getRoadTaxExpiryDate())
                .fitnessCertificateExpiry(dto.getFitnessCertificateExpiry())
                .status(Fleet.FleetStatus.ACTIVE)
                .createdBy(user)
                .build();

        return toDTO(fleetRepository.save(fleet));
    }

    @Transactional
    public FleetDTO updateFleet(Long id, FleetDTO dto) {
        Fleet fleet = fleetRepository.findById(id).orElseThrow(() -> new RuntimeException("Fleet not found"));
        fleet.setMake(dto.getMake());
        fleet.setModel(dto.getModel());
        fleet.setSeatingCapacity(dto.getSeatingCapacity());
        fleet.setInsuranceExpiryDate(dto.getInsuranceExpiryDate());
        fleet.setPollutionCertificateExpiry(dto.getPollutionCertificateExpiry());
        fleet.setRoadTaxExpiryDate(dto.getRoadTaxExpiryDate());
        fleet.setFitnessCertificateExpiry(dto.getFitnessCertificateExpiry());
        if (dto.getStatus() != null) fleet.setStatus(Fleet.FleetStatus.valueOf(dto.getStatus()));
        return toDTO(fleetRepository.save(fleet));
    }

    // Oil Consumption
    public List<FleetDTO.OilConsumptionDTO> getOilConsumption(Long fleetId) {
        return oilRepo.findByFleetIdOrderByConsumptionDateDesc(fleetId).stream()
                .map(this::toOilDTO).collect(Collectors.toList());
    }

    @Transactional
    public FleetDTO.OilConsumptionDTO addOilConsumption(FleetDTO.OilConsumptionDTO dto, Long userId) {
        Fleet fleet = fleetRepository.findById(dto.getFleetId()).orElseThrow(() -> new RuntimeException("Fleet not found"));
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));

        FleetOilConsumption record = FleetOilConsumption.builder()
                .fleet(fleet)
                .consumptionDate(dto.getConsumptionDate())
                .litersConsumed(dto.getLitersConsumed())
                .costPerLiter(dto.getCostPerLiter())
                .odometerReading(dto.getOdometerReading())
                .remarks(dto.getRemarks())
                .recordedBy(user)
                .build();

        return toOilDTO(oilRepo.save(record));
    }

    // Maintenance
    public List<FleetDTO.MaintenanceDTO> getMaintenance(Long fleetId) {
        return maintenanceRepo.findByFleetIdOrderByMaintenanceDateDesc(fleetId).stream()
                .map(this::toMaintenanceDTO).collect(Collectors.toList());
    }

    @Transactional
    public FleetDTO.MaintenanceDTO addMaintenance(FleetDTO.MaintenanceDTO dto, Long userId) {
        Fleet fleet = fleetRepository.findById(dto.getFleetId()).orElseThrow(() -> new RuntimeException("Fleet not found"));
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));

        FleetMaintenance record = FleetMaintenance.builder()
                .fleet(fleet)
                .maintenanceType(FleetMaintenance.MaintenanceType.valueOf(dto.getMaintenanceType()))
                .description(dto.getDescription())
                .maintenanceDate(dto.getMaintenanceDate())
                .cost(dto.getCost())
                .vendorName(dto.getVendorName())
                .nextServiceDate(dto.getNextServiceDate())
                .recordedBy(user)
                .build();

        return toMaintenanceDTO(maintenanceRepo.save(record));
    }

    // Renewal Reminders
    public List<FleetDTO.RenewalReminderDTO> getRenewalReminders() {
        LocalDate today = LocalDate.now();
        LocalDate in15Days = today.plusDays(15);
        List<Fleet> fleets = fleetRepository.findFleetsWithUpcomingRenewals(today, in15Days);
        List<FleetDTO.RenewalReminderDTO> reminders = new ArrayList<>();

        for (Fleet f : fleets) {
            if (f.getInsuranceExpiryDate() != null && !f.getInsuranceExpiryDate().isBefore(today) && !f.getInsuranceExpiryDate().isAfter(in15Days)) {
                reminders.add(FleetDTO.RenewalReminderDTO.builder().fleetId(f.getId()).fleetNumber(f.getFleetNumber())
                        .vehicleRegistrationNo(f.getVehicleRegistrationNo()).renewalType("INSURANCE")
                        .expiryDate(f.getInsuranceExpiryDate()).daysRemaining(ChronoUnit.DAYS.between(today, f.getInsuranceExpiryDate())).build());
            }
            if (f.getPollutionCertificateExpiry() != null && !f.getPollutionCertificateExpiry().isBefore(today) && !f.getPollutionCertificateExpiry().isAfter(in15Days)) {
                reminders.add(FleetDTO.RenewalReminderDTO.builder().fleetId(f.getId()).fleetNumber(f.getFleetNumber())
                        .vehicleRegistrationNo(f.getVehicleRegistrationNo()).renewalType("POLLUTION_CERTIFICATE")
                        .expiryDate(f.getPollutionCertificateExpiry()).daysRemaining(ChronoUnit.DAYS.between(today, f.getPollutionCertificateExpiry())).build());
            }
            if (f.getRoadTaxExpiryDate() != null && !f.getRoadTaxExpiryDate().isBefore(today) && !f.getRoadTaxExpiryDate().isAfter(in15Days)) {
                reminders.add(FleetDTO.RenewalReminderDTO.builder().fleetId(f.getId()).fleetNumber(f.getFleetNumber())
                        .vehicleRegistrationNo(f.getVehicleRegistrationNo()).renewalType("ROAD_TAX")
                        .expiryDate(f.getRoadTaxExpiryDate()).daysRemaining(ChronoUnit.DAYS.between(today, f.getRoadTaxExpiryDate())).build());
            }
        }
        return reminders;
    }

    private FleetDTO toDTO(Fleet f) {
        return FleetDTO.builder()
                .id(f.getId()).fleetNumber(f.getFleetNumber()).vehicleRegistrationNo(f.getVehicleRegistrationNo())
                .vehicleType(f.getVehicleType().name()).make(f.getMake()).model(f.getModel())
                .yearOfManufacture(f.getYearOfManufacture()).seatingCapacity(f.getSeatingCapacity())
                .fuelType(f.getFuelType().name()).insuranceExpiryDate(f.getInsuranceExpiryDate())
                .pollutionCertificateExpiry(f.getPollutionCertificateExpiry()).roadTaxExpiryDate(f.getRoadTaxExpiryDate())
                .fitnessCertificateExpiry(f.getFitnessCertificateExpiry()).status(f.getStatus().name()).build();
    }

    private FleetDTO.OilConsumptionDTO toOilDTO(FleetOilConsumption o) {
        return FleetDTO.OilConsumptionDTO.builder()
                .id(o.getId()).fleetId(o.getFleet().getId()).fleetNumber(o.getFleet().getFleetNumber())
                .consumptionDate(o.getConsumptionDate()).litersConsumed(o.getLitersConsumed())
                .costPerLiter(o.getCostPerLiter()).totalCost(o.getTotalCost())
                .odometerReading(o.getOdometerReading()).remarks(o.getRemarks()).build();
    }

    private FleetDTO.MaintenanceDTO toMaintenanceDTO(FleetMaintenance m) {
        return FleetDTO.MaintenanceDTO.builder()
                .id(m.getId()).fleetId(m.getFleet().getId()).fleetNumber(m.getFleet().getFleetNumber())
                .maintenanceType(m.getMaintenanceType().name()).description(m.getDescription())
                .maintenanceDate(m.getMaintenanceDate()).cost(m.getCost())
                .vendorName(m.getVendorName()).nextServiceDate(m.getNextServiceDate()).build();
    }
}
