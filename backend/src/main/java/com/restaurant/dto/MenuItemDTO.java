package com.restaurant.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Response DTO for a menu item.
 */
public class MenuItemDTO {

    private Integer menuItemId;

    @NotBlank(message = "Item code is required")
    @Size(max = 50, message = "Item code cannot exceed 50 characters")
    private String itemCode;

    @NotBlank(message = "Item name is required")
    @Size(max = 150, message = "Item name cannot exceed 150 characters")
    private String itemName;

    private String description;
    public String getDescription() { return description; }
    public void setDescription(String value) { description = value; }

    @NotNull(message = "Category is required")
    private Integer categoryId;

    private String categoryName;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.01", message = "Price must be greater than zero")
    private BigDecimal price;

    @Size(max = 50, message = "Dietary label cannot exceed 50 characters")
    private String dietaryLabel;
    private String availabilityStatus;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public MenuItemDTO() {
    }

    public MenuItemDTO(Integer menuItemId, String itemCode, String itemName, Integer categoryId,
                       BigDecimal price, String dietaryLabel, String availabilityStatus,
                       LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.menuItemId = menuItemId;
        this.itemCode = itemCode;
        this.itemName = itemName;
        this.categoryId = categoryId;
        this.price = price;
        this.dietaryLabel = dietaryLabel;
        this.availabilityStatus = availabilityStatus;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public static MenuItemDTO from(com.restaurant.entity.MenuItem entity) {
        var dto = new MenuItemDTO(
                entity.getMenuItemId(),
                entity.getItemCode(),
                entity.getItemName(),
                entity.getCategoryId(),
                entity.getPrice(),
                entity.getDietaryLabel(),
                entity.getAvailabilityStatus(),
                entity.getCreatedAt(),
                entity.getUpdatedAt());
        dto.setDescription(entity.getDescription());
        return dto;
    }

    public Integer getMenuItemId() {
        return menuItemId;
    }

    public void setMenuItemId(Integer menuItemId) {
        this.menuItemId = menuItemId;
    }

    public String getItemCode() {
        return itemCode;
    }

    public void setItemCode(String itemCode) {
        this.itemCode = itemCode;
    }

    public String getItemName() {
        return itemName;
    }

    public void setItemName(String itemName) {
        this.itemName = itemName;
    }

    public Integer getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Integer categoryId) {
        this.categoryId = categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public String getDietaryLabel() {
        return dietaryLabel;
    }

    public void setDietaryLabel(String dietaryLabel) {
        this.dietaryLabel = dietaryLabel;
    }

    public String getAvailabilityStatus() {
        return availabilityStatus;
    }

    public void setAvailabilityStatus(String availabilityStatus) {
        this.availabilityStatus = availabilityStatus;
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
