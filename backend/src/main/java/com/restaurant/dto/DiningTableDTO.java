package com.restaurant.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

/**
 * Response DTO for a dining table.
 */
public class DiningTableDTO {

    private Integer tableId;

    @NotBlank(message = "Table number is required")
    @Size(max = 20, message = "Table number cannot exceed 20 characters")
    private String tableNumber;

    @NotNull(message = "Seating capacity is required")
    @Min(value = 1, message = "Seating capacity must be at least 1")
    @Max(value = 50, message = "Seating capacity cannot exceed 50")
    private Integer seatingCapacity;

    @NotBlank(message = "Section name is required")
    @Size(max = 50, message = "Section name cannot exceed 50 characters")
    private String sectionName;
    private String tableStatus;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public DiningTableDTO() {
    }

    public DiningTableDTO(Integer tableId, String tableNumber, Integer seatingCapacity,
                          String sectionName, String tableStatus,
                          LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.tableId = tableId;
        this.tableNumber = tableNumber;
        this.seatingCapacity = seatingCapacity;
        this.sectionName = sectionName;
        this.tableStatus = tableStatus;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public static DiningTableDTO from(com.restaurant.entity.DiningTable entity) {
        return new DiningTableDTO(
                entity.getTableId(),
                entity.getTableNumber(),
                entity.getSeatingCapacity(),
                entity.getSectionName(),
                entity.getTableStatus(),
                entity.getCreatedAt(),
                entity.getUpdatedAt());
    }

    public Integer getTableId() {
        return tableId;
    }

    public void setTableId(Integer tableId) {
        this.tableId = tableId;
    }

    public String getTableNumber() {
        return tableNumber;
    }

    public void setTableNumber(String tableNumber) {
        this.tableNumber = tableNumber;
    }

    public Integer getSeatingCapacity() {
        return seatingCapacity;
    }

    public void setSeatingCapacity(Integer seatingCapacity) {
        this.seatingCapacity = seatingCapacity;
    }

    public String getSectionName() {
        return sectionName;
    }

    public void setSectionName(String sectionName) {
        this.sectionName = sectionName;
    }

    public String getTableStatus() {
        return tableStatus;
    }

    public void setTableStatus(String tableStatus) {
        this.tableStatus = tableStatus;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}