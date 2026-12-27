package com.restaurant.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "restaurant_order")
public class RestaurantOrder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "order_id")
    private Integer id;
    @Column(name = "table_id", nullable = false)
    private Integer tableId;
    @Column(name = "lines_json", nullable = false, columnDefinition = "TEXT")
    private String linesJson;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal total;
    @Column(name = "tax_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal taxAmount = BigDecimal.ZERO;
    @Column(name = "discount_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal discountAmount = BigDecimal.ZERO;
    @Column(name = "paid_at") private LocalDateTime paidAt;
    @Column(nullable = false, length = 20)
    private String status;
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    @Version private long version;

    public Integer getId() { return id; }
    public Integer getTableId() { return tableId; }
    public void setTableId(Integer value) { tableId = value; }
    public String getLinesJson() { return linesJson; }
    public void setLinesJson(String value) { linesJson = value; }
    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal value) { total = value; }
    public BigDecimal getTaxAmount() { return taxAmount; }
    public void setTaxAmount(BigDecimal value) { taxAmount = value; }
    public BigDecimal getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(BigDecimal value) { discountAmount = value; }
    public void markPaid() { paidAt = LocalDateTime.now(); status = "PAID"; }
    public LocalDateTime getPaidAt() { return paidAt; }
    public String getStatus() { return status; }
    public void setStatus(String value) { status = value; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    @PrePersist void initialize() { if (createdAt == null) createdAt = LocalDateTime.now(); }
}
