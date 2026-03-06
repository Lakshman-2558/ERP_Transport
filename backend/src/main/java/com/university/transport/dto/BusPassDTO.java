package com.university.transport.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BusPassDTO {
    private Long id;
    private String passNumber;
    private Long studentId;
    private String studentName;
    private String studentRollNo;
    private String branch;
    private Long routeId;
    private String routeName;
    private Long tripId;
    private String tripCode;
    private Long boardingStopId;
    private String boardingStopName;
    private LocalDate issueDate;
    private LocalDate expiryDate;
    private String status;
    private String academicYear;
    private BigDecimal feeAmount;
    private Boolean feePaid;
    private String qrCodeData;
}
