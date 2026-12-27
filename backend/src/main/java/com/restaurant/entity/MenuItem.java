package com.restaurant.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "menu_item")
public class MenuItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "menu_item_id")
    private Integer menuItemId;

    @Column(name = "item_code", nullable = false, unique = true, length = 50)
    private String itemCode;

    @Column(name = "item_name", nullable = false, length = 150)
    private String itemName;

    @Column(name = "category_id", nullable = false)
    private Integer categoryId;

    @Column(name = "price", precision = 10, scale = 2)
    private BigDecimal price;

    @Column(columnDefinition = "TEXT") private String description;
    @Column(nullable = false) private boolean archived;
    public String getDescription() { return description; }
    public void setDescription(String value) { description = value; }
    public boolean isArchived() { return archived; }

    @Column(name = "dietary_label", length = 50)
    private String dietaryLabel;

    @Column(name = "availability_status", nullable = false, length = 20)
    private String availabilityStatus = "AVAILABLE";

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public MenuItem() {
    }

    public MenuItem(Integer menuItemId, String itemCode, String itemName, Integer categoryId,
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

    @PrePersist
    void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (availabilityStatus == null) {
            availabilityStatus = "AVAILABLE";
        }
        if (createdAt == null) {
            createdAt = now;
        }
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = LocalDateTime.now();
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

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof MenuItem other)) {
            return false;
        }
        return menuItemId != null && menuItemId.equals(other.menuItemId);
    }

    @Override
    public int hashCode() {
        return menuItemId == null ? System.identityHashCode(this) : menuItemId.hashCode();
    }

    @Override
    public String toString() {
        return "MenuItem{menuItemId=" + menuItemId + ", itemCode='" + itemCode + "', itemName='" + itemName
                + "', price=" + price + ", availabilityStatus='" + availabilityStatus + "'}";
    }
}
