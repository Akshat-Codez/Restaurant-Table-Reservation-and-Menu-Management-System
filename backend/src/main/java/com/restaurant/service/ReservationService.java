package com.restaurant.service;

import com.restaurant.dto.ReservationDTO;
import com.restaurant.entity.DiningTable;
import com.restaurant.entity.Reservation;
import com.restaurant.exception.BusinessRuleException;
import com.restaurant.exception.ResourceNotFoundException;
import com.restaurant.repository.CustomerRepository;
import com.restaurant.repository.DiningTableRepository;
import com.restaurant.repository.ReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
public class ReservationService {

    private static final String STATUS_BOOKED = "BOOKED";
    private static final String STATUS_CHECKED_IN = "CHECKED_IN";
    private static final String STATUS_COMPLETED = "COMPLETED";
    private static final String STATUS_CANCELLED = "CANCELLED";
    private static final String VALID_STATUSES = "BOOKED, CHECKED_IN, COMPLETED or CANCELLED";

    private final ReservationRepository reservationRepository;
    private final CustomerRepository customerRepository;
    private final DiningTableRepository diningTableRepository;

    public ReservationService(ReservationRepository reservationRepository,
                              CustomerRepository customerRepository,
                              DiningTableRepository diningTableRepository) {
        this.reservationRepository = reservationRepository;
        this.customerRepository = customerRepository;
        this.diningTableRepository = diningTableRepository;
    }

    @Transactional(readOnly = true)
    public List<ReservationDTO> findAll() {
        return reservationRepository.findAll().stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public ReservationDTO findById(Integer reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with id: " + reservationId));
        return toDto(reservation);
    }

    @Transactional(readOnly = true)
    public List<ReservationDTO> findByDate(LocalDate date) {
        return reservationRepository.findByReservationDateOrderByStartTimeAsc(date).stream()
                .map(this::toDto)
                .toList();
    }

    /**
     * Public availability endpoint. Returns the reservations (or a boolean/summary)
     * that would conflict for the requested table/date/time window.
     */
    @Transactional(readOnly = true)
    public List<ReservationDTO> availability(Integer tableId, LocalDate date, LocalTime startTime,
                                             LocalTime endTime) {
        validateWindow(startTime, endTime);
        DiningTable table = diningTableRepository.findById(tableId)
                .orElseThrow(() -> new ResourceNotFoundException("Dining table not found with id: " + tableId));
        validateTableBookable(table, date);
        return reservationRepository
                .findByTableIdAndReservationDateAndStatusNot(tableId, date, STATUS_CANCELLED)
                .stream()
                .filter(reservation -> overlaps(reservation, startTime, endTime))
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public ReservationDTO create(ReservationDTO request) {
        Reservation reservation = new Reservation();
        applyRequest(reservation, request);
        validateAvailability(reservation, null);
        reservationRepository.save(reservation);
        return toDto(reservation);
    }

    @Transactional
    public ReservationDTO update(Integer reservationId, ReservationDTO request) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with id: " + reservationId));
        if (STATUS_CANCELLED.equals(reservation.getStatus())) {
            throw new BusinessRuleException("Cancelled reservations cannot be modified. Create a new reservation instead.");
        }
        applyRequest(reservation, request);
        validateAvailability(reservation, reservationId);
        reservationRepository.save(reservation);
        return toDto(reservation);
    }

    @Transactional
    public ReservationDTO changeStatus(Integer reservationId, String newStatus) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with id: " + reservationId));
        String current = reservation.getStatus();
        if (!isValidTransition(current, newStatus)) {
            throw new BusinessRuleException("Cannot change reservation status from '" + current
                    + "' to '" + newStatus + "'. Valid statuses: " + VALID_STATUSES
                    + ". Allowed transitions: BOOKED -> CHECKED_IN, BOOKED -> COMPLETED, BOOKED -> CANCELLED,"
                    + " CHECKED_IN -> COMPLETED.");
        }
        if (STATUS_CHECKED_IN.equals(newStatus) && !isTodayOrFuture(reservation.getReservationDate())) {
            throw new BusinessRuleException("Cannot check in a reservation for " + reservation.getReservationDate());
        }
        reservation.setStatus(newStatus);
        reservationRepository.save(reservation);
        return toDto(reservation);
    }

    @Transactional
    public void cancel(Integer reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with id: " + reservationId));
        if (STATUS_CANCELLED.equals(reservation.getStatus())) {
            throw new BusinessRuleException("Reservation " + reservation.getReservationCode()
                    + " is already cancelled");
        }
        if (STATUS_COMPLETED.equals(reservation.getStatus())) {
            throw new BusinessRuleException("Cannot cancel a completed reservation");
        }
        reservation.setStatus(STATUS_CANCELLED);
        reservationRepository.save(reservation);
    }

    /**
     * Protected delete: reservations are never hard-deleted. Cancelling is the
     * documented replacement, so an explicit 409 keeps the audit trail intact.
     */
    @Transactional
    public void delete(Integer reservationId) {
        throw new BusinessRuleException("Reservations cannot be deleted; cancel them instead (PUT /api/reservations/" + reservationId
                + "/status with status CANCELLED).");
    }

    @Transactional(readOnly = true)
    public List<ReservationDTO> findByTable(Integer tableId) {
        return reservationRepository.findByTableIdAndReservationDate(tableId, LocalDate.now())
                .stream()
                .map(ReservationDTO::from)
                .toList();
    }

    // ------------------------------------------------------------------
    // Business rules
    // ------------------------------------------------------------------

    private void applyRequest(Reservation reservation, ReservationDTO request) {
        if (request.getCustomerId() == null) {
            throw new BusinessRuleException("Customer is required for a reservation");
        }
        if (!customerRepository.existsById(request.getCustomerId())) {
            throw new BusinessRuleException("Customer not found with id: " + request.getCustomerId());
        }
        reservation.setCustomerId(request.getCustomerId());

        if (request.getTableId() == null) {
            throw new BusinessRuleException("Table is required for a reservation");
        }
        DiningTable table = diningTableRepository.findById(request.getTableId())
                .orElseThrow(() -> new BusinessRuleException("Dining table not found with id: " + request.getTableId()));
        if (request.getReservationDate() == null) {
            throw new BusinessRuleException("Reservation date is required");
        }
        if (request.getReservationDate().isBefore(LocalDate.now())) {
            throw new BusinessRuleException("Reservation date cannot be in the past");
        }
        validateTableBookable(table, request.getReservationDate());
        reservation.setTableId(request.getTableId());
        reservation.setReservationDate(request.getReservationDate());

        validateWindow(request.getStartTime(), request.getEndTime());
        reservation.setStartTime(request.getStartTime());
        reservation.setEndTime(request.getEndTime());

        if (request.getGuestCount() == null || request.getGuestCount() <= 0) {
            throw new BusinessRuleException("Guest count must be greater than zero");
        }
        if (request.getGuestCount() > table.getSeatingCapacity()) {
            throw new BusinessRuleException("Guest count " + request.getGuestCount()
                    + " exceeds the seating capacity (" + table.getSeatingCapacity()
                    + ") of table " + table.getTableNumber());
        }
        reservation.setGuestCount(request.getGuestCount());

        if (request.getStatus() != null && !STATUS_CANCELLED.equals(request.getStatus())) {
            if (!isValidStatus(request.getStatus())) {
                throw new BusinessRuleException("Status must be " + VALID_STATUSES);
            }
        }
        if (reservation.getStatus() == null) {
            reservation.setStatus(STATUS_BOOKED);
        }
        reservation.setSpecialRequest(request.getSpecialRequest());
    }

    private void validateWindow(LocalTime startTime, LocalTime endTime) {
        if (startTime == null || endTime == null) {
            throw new BusinessRuleException("Start time and end time are required");
        }
        if (!endTime.isAfter(startTime)) {
            throw new BusinessRuleException("End time must be after start time");
        }
        if (ChronoUnit.HOURS.between(startTime, endTime) > 6) {
            throw new BusinessRuleException("Reservation duration cannot exceed 6 hours");
        }
    }

    private void validateAvailability(Reservation reservation, Integer excludeReservationId) {
        List<Reservation> conflicts = reservationRepository
                .findByTableIdAndReservationDateAndStatusNot(reservation.getTableId(), reservation.getReservationDate(), STATUS_CANCELLED);
        for (Reservation existing : conflicts) {
            if (existing.getReservationId().equals(excludeReservationId)) {
                continue;
            }
            if (overlaps(reservation.getStartTime(), reservation.getEndTime(),
                    existing.getStartTime(), existing.getEndTime())) {
                throw new BusinessRuleException("Table " + reservation.getTableId() + " is already booked from "
                        + existing.getStartTime() + " to " + existing.getEndTime()
                        + " on " + reservation.getReservationDate()
                        + " by reservation " + existing.getReservationCode() + ". Choose a different time.");
            }
        }
    }

    private boolean overlaps(Reservation other, LocalTime startTime, LocalTime endTime) {
        return overlaps(startTime, endTime, other.getStartTime(), other.getEndTime());
    }

    private boolean overlaps(LocalTime startA, LocalTime endA, LocalTime startB, LocalTime endB) {
        return startA.isBefore(endB) && endA.isAfter(startB);
    }

    private boolean isValidTransition(String current, String next) {
        return switch (current) {
            case STATUS_BOOKED -> STATUS_CHECKED_IN.equals(next) || STATUS_COMPLETED.equals(next)
                    || STATUS_CANCELLED.equals(next);
            case STATUS_CHECKED_IN -> STATUS_COMPLETED.equals(next);
            case STATUS_COMPLETED, STATUS_CANCELLED -> false;
            default -> false;
        };
    }

    private boolean isValidStatus(String status) {
        return STATUS_BOOKED.equals(status) || STATUS_CHECKED_IN.equals(status)
                || STATUS_COMPLETED.equals(status) || STATUS_CANCELLED.equals(status);
    }

    private boolean isTodayOrFuture(LocalDate date) {
        return !date.isBefore(LocalDate.now());
    }

    private void validateTableBookable(DiningTable table, LocalDate date) {
        if ("MAINTENANCE".equals(table.getTableStatus())) {
            throw new BusinessRuleException("Dining table " + table.getTableNumber() + " is under maintenance");
        }
        if ("OCCUPIED".equals(table.getTableStatus()) && LocalDate.now().equals(date)) {
            throw new BusinessRuleException("Dining table " + table.getTableNumber() + " is currently occupied");
        }
    }

    private ReservationDTO toDto(Reservation reservation) {
        ReservationDTO dto = ReservationDTO.from(reservation);
        if (reservation.getCustomerId() != null) {
            customerRepository.findById(reservation.getCustomerId())
                    .ifPresent(c -> dto.setCustomerName(c.getCustomerName()));
        }
        if (reservation.getTableId() != null) {
            diningTableRepository.findById(reservation.getTableId())
                    .ifPresent(t -> dto.setTableNumber(t.getTableNumber()));
        }
        return dto;
    }
}