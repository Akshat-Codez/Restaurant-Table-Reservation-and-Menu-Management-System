package com.restaurant.repository;

import com.restaurant.entity.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Integer> {

    boolean existsByReservationCode(String reservationCode);

    List<Reservation> findByTableIdAndReservationDate(Integer tableId, LocalDate reservationDate);

    List<Reservation> findByTableIdAndReservationDateAndStatusNot(Integer tableId, LocalDate reservationDate,
                                                                 String status);

    boolean existsByTableIdAndStatusNot(Integer tableId, String status);

    boolean existsByCustomerIdAndStatusNot(Integer customerId, String status);

    long countByTableIdAndReservationDateAndStatusNot(Integer tableId, LocalDate reservationDate, String status);

    List<Reservation> findByReservationDateOrderByStartTimeAsc(LocalDate reservationDate);
}