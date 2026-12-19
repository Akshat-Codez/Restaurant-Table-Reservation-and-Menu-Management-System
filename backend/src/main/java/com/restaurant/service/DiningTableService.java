package com.restaurant.service;

import com.restaurant.dto.DiningTableDTO;
import com.restaurant.entity.DiningTable;
import com.restaurant.exception.BusinessRuleException;
import com.restaurant.exception.ResourceNotFoundException;
import com.restaurant.repository.DiningTableRepository;
import com.restaurant.repository.ReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DiningTableService {

    private final DiningTableRepository diningTableRepository;
    private final ReservationRepository reservationRepository;

    public DiningTableService(DiningTableRepository diningTableRepository, ReservationRepository reservationRepository) {
        this.diningTableRepository = diningTableRepository;
        this.reservationRepository = reservationRepository;
    }

    @Transactional(readOnly = true)
    public List<DiningTableDTO> findAll() {
        return diningTableRepository.findAll()
                .stream()
                .map(DiningTableDTO::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public DiningTableDTO findById(Integer tableId) {
        DiningTable table = diningTableRepository.findById(tableId)
                .orElseThrow(() -> new ResourceNotFoundException("Dining table not found with id: " + tableId));
        return DiningTableDTO.from(table);
    }

    @Transactional(readOnly = true)
    public List<DiningTableDTO> findByStatus(String tableStatus) {
        return diningTableRepository.findByTableStatus(tableStatus).stream()
                .map(DiningTableDTO::from)
                .toList();
    }

    @Transactional
    public DiningTableDTO create(DiningTableDTO request) {
        DiningTable table = new DiningTable();
        applyRequest(table, request);
        diningTableRepository.save(table);
        return DiningTableDTO.from(table);
    }

    @Transactional
    public DiningTableDTO update(Integer tableId, DiningTableDTO request) {
        DiningTable table = diningTableRepository.findById(tableId)
                .orElseThrow(() -> new ResourceNotFoundException("Dining table not found with id: " + tableId));
        applyRequest(table, request);
        diningTableRepository.save(table);
        return DiningTableDTO.from(table);
    }

    private void applyRequest(DiningTable table, DiningTableDTO request) {
        if (request.getTableNumber() == null || request.getTableNumber().isBlank()) {
            throw new BusinessRuleException("Table number is required");
        }
        String tableNumber = request.getTableNumber().trim();
        boolean isDuplicate = table.getTableId() == null
                ? diningTableRepository.existsByTableNumber(tableNumber)
                : !table.getTableNumber().equals(tableNumber) && diningTableRepository.existsByTableNumber(tableNumber);
        if (isDuplicate) {
            throw new BusinessRuleException("A dining table with the number '" + tableNumber + "' already exists");
        }
        table.setTableNumber(tableNumber);

        if (request.getSeatingCapacity() == null || request.getSeatingCapacity() <= 0) {
            throw new BusinessRuleException("Seating capacity must be greater than zero");
        }
        table.setSeatingCapacity(request.getSeatingCapacity());

        if (request.getSectionName() == null || request.getSectionName().isBlank()) {
            throw new BusinessRuleException("Section name is required");
        }
        table.setSectionName(request.getSectionName().trim());

        String status = request.getTableStatus() == null ? "AVAILABLE" : request.getTableStatus();
        if (!"AVAILABLE".equals(status) && !"OCCUPIED".equals(status)
                && !"RESERVED".equals(status) && !"MAINTENANCE".equals(status)) {
            throw new BusinessRuleException("Table status must be AVAILABLE, OCCUPIED, RESERVED or MAINTENANCE");
        }
        table.setTableStatus(status);
    }

    @Transactional
    public void delete(Integer tableId) {
        DiningTable table = diningTableRepository.findById(tableId)
                .orElseThrow(() -> new ResourceNotFoundException("Dining table not found with id: " + tableId));
        if (reservationRepository.existsByTableIdAndStatusNot(tableId, "CANCELLED")) {
            throw new BusinessRuleException("Cannot delete dining table " + table.getTableNumber()
                    + ": it has active reservations. Deactivate the table instead, or cancel its reservations first.");
        }
        diningTableRepository.delete(table);
    }

    @Transactional
    public DiningTableDTO setStatus(Integer tableId, String tableStatus) {
        DiningTable table = diningTableRepository.findById(tableId)
                .orElseThrow(() -> new ResourceNotFoundException("Dining table not found with id: " + tableId));
        if (!"AVAILABLE".equals(tableStatus) && !"OCCUPIED".equals(tableStatus)
                && !"RESERVED".equals(tableStatus) && !"MAINTENANCE".equals(tableStatus)) {
            throw new BusinessRuleException("Table status must be AVAILABLE, OCCUPIED, RESERVED or MAINTENANCE");
        }
        table.setTableStatus(tableStatus);
        diningTableRepository.save(table);
        return DiningTableDTO.from(table);
    }
}