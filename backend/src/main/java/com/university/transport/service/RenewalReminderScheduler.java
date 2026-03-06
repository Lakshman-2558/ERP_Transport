package com.university.transport.service;

import com.university.transport.entity.*;
import com.university.transport.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class RenewalReminderScheduler {

    private final FleetRepository fleetRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    // Run daily at 8 AM
    @Scheduled(cron = "0 0 8 * * *")
    public void checkRenewals() {
        log.info("Checking fleet renewal reminders...");
        LocalDate today = LocalDate.now();
        LocalDate in15Days = today.plusDays(15);

        List<Fleet> fleets = fleetRepository.findFleetsWithUpcomingRenewals(today, in15Days);
        List<User> managers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == User.Role.TRANSPORT_MANAGER || u.getRole() == User.Role.ADMIN)
                .toList();

        for (Fleet fleet : fleets) {
            for (User manager : managers) {
                if (fleet.getInsuranceExpiryDate() != null && !fleet.getInsuranceExpiryDate().isBefore(today) && !fleet.getInsuranceExpiryDate().isAfter(in15Days)) {
                    createRenewalNotification(manager, fleet, "Insurance", fleet.getInsuranceExpiryDate());
                }
                if (fleet.getPollutionCertificateExpiry() != null && !fleet.getPollutionCertificateExpiry().isBefore(today) && !fleet.getPollutionCertificateExpiry().isAfter(in15Days)) {
                    createRenewalNotification(manager, fleet, "Pollution Certificate", fleet.getPollutionCertificateExpiry());
                }
                if (fleet.getRoadTaxExpiryDate() != null && !fleet.getRoadTaxExpiryDate().isBefore(today) && !fleet.getRoadTaxExpiryDate().isAfter(in15Days)) {
                    createRenewalNotification(manager, fleet, "Road Tax", fleet.getRoadTaxExpiryDate());
                }
            }
        }
        log.info("Renewal check completed. Found {} fleets with upcoming renewals.", fleets.size());
    }

    private void createRenewalNotification(User user, Fleet fleet, String type, LocalDate expiryDate) {
        Notification notification = Notification.builder()
                .user(user)
                .title(fleet.getFleetNumber() + " " + type + " Expiring")
                .message(String.format("%s (%s) %s expires on %s. Please renew.",
                        fleet.getFleetNumber(), fleet.getVehicleRegistrationNo(), type, expiryDate))
                .notificationType(Notification.NotificationType.RENEWAL_REMINDER)
                .referenceType("FLEET")
                .referenceId(fleet.getId())
                .build();
        notificationRepository.save(notification);
    }
}
