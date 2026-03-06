package com.university.transport.controller;

import com.university.transport.dto.BusPassDTO;
import com.university.transport.entity.User;
import com.university.transport.repository.UserRepository;
import com.university.transport.service.BusPassService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/bus-passes")
@RequiredArgsConstructor
public class BusPassController {

    private final BusPassService busPassService;
    private final UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TRANSPORT_MANAGER')")
    public ResponseEntity<List<BusPassDTO>> getAllBusPasses() {
        return ResponseEntity.ok(busPassService.getAllBusPasses());
    }

    @GetMapping("/{id}")
    public ResponseEntity<BusPassDTO> getBusPassById(@PathVariable Long id) {
        return ResponseEntity.ok(busPassService.getBusPassById(id));
    }

    @GetMapping("/my-pass")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<BusPassDTO> getMyBusPass(Authentication auth) {
        User user = userRepository.findByUsername(auth.getName()).orElseThrow();
        return ResponseEntity.ok(busPassService.getPassByStudentUserId(user.getId()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TRANSPORT_MANAGER')")
    public ResponseEntity<BusPassDTO> createBusPass(@RequestBody BusPassDTO dto, Authentication auth) {
        User user = userRepository.findByUsername(auth.getName()).orElseThrow();
        return ResponseEntity.ok(busPassService.createBusPass(dto, user.getId()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRANSPORT_MANAGER')")
    public ResponseEntity<BusPassDTO> updateBusPass(@PathVariable Long id, @RequestBody BusPassDTO dto) {
        return ResponseEntity.ok(busPassService.updateBusPass(id, dto));
    }
}
