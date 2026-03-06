package com.university.transport.repository;

import com.university.transport.entity.TripLocationHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TripLocationHistoryRepository extends JpaRepository<TripLocationHistory, Long> {
    List<TripLocationHistory> findByTripIdOrderByRecordedAtDesc(Long tripId);
}
