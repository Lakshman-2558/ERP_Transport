package com.university.transport.service;

import com.university.transport.dto.BusPassDTO;
import com.university.transport.entity.*;
import com.university.transport.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BusPassService {

    private final BusPassRepository busPassRepository;
    private final StudentRepository studentRepository;
    private final RouteRepository routeRepository;
    private final TripRepository tripRepository;
    private final RouteStopRepository routeStopRepository;
    private final UserRepository userRepository;

    public List<BusPassDTO> getAllBusPasses() {
        return busPassRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public BusPassDTO getBusPassById(Long id) {
        return toDTO(busPassRepository.findById(id).orElseThrow(() -> new RuntimeException("Bus pass not found")));
    }

    public BusPassDTO getActivePassByStudent(Long studentId) {
        return busPassRepository.findActivePassByStudent(studentId)
                .map(this::toDTO)
                .orElseThrow(() -> new RuntimeException("No active bus pass found for student"));
    }

    public BusPassDTO getPassByStudentUserId(Long userId) {
        Student student = studentRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        return getActivePassByStudent(student.getId());
    }

    @Transactional
    public BusPassDTO createBusPass(BusPassDTO dto, Long userId) {
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Route route = routeRepository.findById(dto.getRouteId())
                .orElseThrow(() -> new RuntimeException("Route not found"));
        User issuedBy = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        BusPass pass = BusPass.builder()
                .passNumber(dto.getPassNumber())
                .student(student)
                .route(route)
                .issueDate(dto.getIssueDate())
                .expiryDate(dto.getExpiryDate())
                .status(BusPass.PassStatus.ACTIVE)
                .academicYear(dto.getAcademicYear())
                .feeAmount(dto.getFeeAmount())
                .feePaid(dto.getFeePaid())
                .qrCodeData(dto.getPassNumber() + "-" + student.getStudentRollNo() + "-" + route.getRouteCode())
                .issuedBy(issuedBy)
                .build();

        if (dto.getTripId() != null) {
            Trip trip = tripRepository.findById(dto.getTripId()).orElse(null);
            pass.setTrip(trip);
        }
        if (dto.getBoardingStopId() != null) {
            RouteStop stop = routeStopRepository.findById(dto.getBoardingStopId()).orElse(null);
            pass.setBoardingStop(stop);
        }

        return toDTO(busPassRepository.save(pass));
    }

    @Transactional
    public BusPassDTO updateBusPass(Long id, BusPassDTO dto) {
        BusPass pass = busPassRepository.findById(id).orElseThrow(() -> new RuntimeException("Bus pass not found"));

        if (dto.getRouteId() != null) {
            Route route = routeRepository.findById(dto.getRouteId()).orElseThrow(() -> new RuntimeException("Route not found"));
            pass.setRoute(route);
        }
        if (dto.getTripId() != null) {
            Trip trip = tripRepository.findById(dto.getTripId()).orElse(null);
            pass.setTrip(trip);
        }
        if (dto.getBoardingStopId() != null) {
            RouteStop stop = routeStopRepository.findById(dto.getBoardingStopId()).orElse(null);
            pass.setBoardingStop(stop);
        }
        if (dto.getStatus() != null) pass.setStatus(BusPass.PassStatus.valueOf(dto.getStatus()));
        if (dto.getFeePaid() != null) pass.setFeePaid(dto.getFeePaid());

        return toDTO(busPassRepository.save(pass));
    }

    private BusPassDTO toDTO(BusPass bp) {
        return BusPassDTO.builder()
                .id(bp.getId())
                .passNumber(bp.getPassNumber())
                .studentId(bp.getStudent().getId())
                .studentName(bp.getStudent().getUser().getFullName())
                .studentRollNo(bp.getStudent().getStudentRollNo())
                .branch(bp.getStudent().getBranch())
                .routeId(bp.getRoute().getId())
                .routeName(bp.getRoute().getRouteName())
                .tripId(bp.getTrip() != null ? bp.getTrip().getId() : null)
                .tripCode(bp.getTrip() != null ? bp.getTrip().getTripCode() : null)
                .boardingStopId(bp.getBoardingStop() != null ? bp.getBoardingStop().getId() : null)
                .boardingStopName(bp.getBoardingStop() != null ? bp.getBoardingStop().getStopName() : null)
                .issueDate(bp.getIssueDate())
                .expiryDate(bp.getExpiryDate())
                .status(bp.getStatus().name())
                .academicYear(bp.getAcademicYear())
                .feeAmount(bp.getFeeAmount())
                .feePaid(bp.getFeePaid())
                .qrCodeData(bp.getQrCodeData())
                .build();
    }
}
