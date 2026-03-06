package com.university.transport.repository;

import com.university.transport.entity.BusPass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface BusPassRepository extends JpaRepository<BusPass, Long> {
    Optional<BusPass> findByPassNumber(String passNumber);
    List<BusPass> findByStudentId(Long studentId);
    List<BusPass> findByStatus(BusPass.PassStatus status);
    List<BusPass> findByRouteId(Long routeId);

    @Query("SELECT bp FROM BusPass bp JOIN FETCH bp.student s JOIN FETCH s.user JOIN FETCH bp.route WHERE bp.student.id = :studentId AND bp.status = 'ACTIVE'")
    Optional<BusPass> findActivePassByStudent(@Param("studentId") Long studentId);

    @Query("SELECT bp.route.routeName, COUNT(bp) FROM BusPass bp WHERE bp.status = 'ACTIVE' GROUP BY bp.route.routeName")
    List<Object[]> getRouteWiseStudentCount();

    @Query("SELECT s.branch, bp.route.routeName, COUNT(bp) FROM BusPass bp JOIN bp.student s WHERE bp.status = 'ACTIVE' GROUP BY s.branch, bp.route.routeName")
    List<Object[]> getBranchWiseTravelReport();

    @Query("SELECT s.branch, s.academicYear, COUNT(bp) FROM BusPass bp JOIN bp.student s WHERE bp.status = 'ACTIVE' GROUP BY s.branch, s.academicYear")
    List<Object[]> getAcademicYearWiseReport();

    @Query("SELECT s FROM com.university.transport.entity.Student s LEFT JOIN BusPass bp ON s.id = bp.student.id AND bp.status = 'ACTIVE' WHERE bp.id IS NULL")
    List<com.university.transport.entity.Student> getStudentsWithoutActiveBusPass();
}
