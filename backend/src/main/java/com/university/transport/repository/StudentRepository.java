package com.university.transport.repository;

import com.university.transport.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByStudentRollNo(String studentRollNo);
    Optional<Student> findByUserId(Long userId);
    List<Student> findByBranch(String branch);
    List<Student> findByAcademicYear(String academicYear);
    boolean existsByStudentRollNo(String studentRollNo);

    @Query("SELECT s.branch, COUNT(s) FROM Student s GROUP BY s.branch")
    List<Object[]> getStudentCountByBranch();
}
