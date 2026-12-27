package com.restaurant.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.restaurant.entity.RestaurantOrder;
import com.restaurant.repository.RestaurantOrderRepository;
import com.restaurant.exception.BusinessRuleException;
import com.restaurant.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class RestaurantOrderService {
    public record Line(Integer menuItemId, String name, int quantity, BigDecimal unitPrice, BigDecimal amount) {}
    public record OrderView(Integer id, Integer tableId, List<Line> lines, BigDecimal total,
                            BigDecimal taxAmount, BigDecimal discountAmount, String status) {}
    public record SalesSummary(java.time.LocalDate date, long paidOrders, BigDecimal subtotal,
                               BigDecimal discounts, BigDecimal tax, BigDecimal revenue) {}
    private final RestaurantOrderRepository repository;
    private final MenuItemService menu;
    private final DiningTableService tables;
    private final ObjectMapper json;

    public RestaurantOrderService(RestaurantOrderRepository repository, MenuItemService menu,
                                  DiningTableService tables, ObjectMapper json) {
        this.repository = repository;
        this.menu = menu;
        this.tables = tables;
        this.json = json;
    }

    @Transactional
    public OrderView create(JsonNode data) {
        int tableId = positive(data.path("tableId"), "tableId");
        tables.findById(tableId);
        JsonNode requested = data.path("lines");
        if (!requested.isArray() || requested.isEmpty() || requested.size() > 100)
            throw new BusinessRuleException("Provide 1 to 100 order lines with menuItemId and quantity.");
        List<Line> lines = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;
        for (JsonNode entry : requested) {
            int id = positive(entry.path("menuItemId"), "menuItemId");
            int quantity = positive(entry.path("quantity"), "quantity");
            if (quantity > 100) throw new BusinessRuleException("Quantity cannot exceed 100 per line.");
            var item = menu.findById(id);
            if (!"AVAILABLE".equals(item.getAvailabilityStatus()))
                throw new BusinessRuleException(item.getItemName() + " is unavailable.");
            BigDecimal amount = item.getPrice().multiply(BigDecimal.valueOf(quantity));
            total = total.add(amount);
            lines.add(new Line(id, item.getItemName(), quantity, item.getPrice(), amount));
        }
        RestaurantOrder order = new RestaurantOrder();
        order.setTableId(tableId);
        try { order.setLinesJson(json.writeValueAsString(lines)); }
        catch (com.fasterxml.jackson.core.JsonProcessingException e) { throw new IllegalStateException(e); }
        order.setTotal(total);
        order.setStatus("OPEN");
        return view(repository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderView> findAll() { return repository.findAll().stream().map(this::view).toList(); }

    @Transactional(readOnly = true)
    public SalesSummary sales(java.time.LocalDate date) {
        var paid = repository.findAll().stream().filter(o -> "PAID".equals(o.getStatus())
                && o.getPaidAt() != null && date.equals(o.getPaidAt().toLocalDate())).toList();
        BigDecimal total = BigDecimal.ZERO, tax = BigDecimal.ZERO, discounts = BigDecimal.ZERO;
        for (var order : paid) {
            total = total.add(order.getTotal());
            tax = tax.add(order.getTaxAmount());
            discounts = discounts.add(order.getDiscountAmount());
        }
        return new SalesSummary(date, paid.size(), total.subtract(tax).add(discounts), discounts, tax, total);
    }

    @Transactional(readOnly = true)
    public OrderView billDetails(int id) {
        var order = repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
        if (!"BILLED".equals(order.getStatus()) && !"PAID".equals(order.getStatus()))
            throw new BusinessRuleException("Bill the order before printing its bill.");
        return view(order);
    }

    @Transactional
    public OrderView finish(int id, boolean bill) {
        var order = repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
        if (!"OPEN".equals(order.getStatus())) throw new BusinessRuleException("Only open orders can be billed or cancelled.");
        order.setStatus(bill ? "BILLED" : "CANCELLED");
        return view(repository.save(order));
    }

    @Transactional
    public OrderView bill(int id, BigDecimal taxPercent, BigDecimal discountPercent) {
        var order = repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
        if (!"OPEN".equals(order.getStatus())) throw new BusinessRuleException("Only open orders can be billed.");
        checkPercent(taxPercent);
        checkPercent(discountPercent);
        var subtotal = order.getTotal();
        var discount = subtotal.multiply(discountPercent).movePointLeft(2).setScale(2, java.math.RoundingMode.HALF_UP);
        var taxable = subtotal.subtract(discount);
        var tax = taxable.multiply(taxPercent).movePointLeft(2).setScale(2, java.math.RoundingMode.HALF_UP);
        order.setDiscountAmount(discount);
        order.setTaxAmount(tax);
        order.setTotal(taxable.add(tax));
        order.setStatus("BILLED");
        return view(repository.save(order));
    }

    @Transactional
    public OrderView recordPayment(int id) {
        var order = repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
        if (!"BILLED".equals(order.getStatus())) throw new BusinessRuleException("Only billed orders can be marked paid.");
        order.markPaid();
        return view(repository.save(order));
    }

    private void checkPercent(BigDecimal value) {
        if (value == null || value.signum() < 0 || value.compareTo(BigDecimal.valueOf(100)) > 0)
            throw new BusinessRuleException("Tax and discount percentages must be between 0 and 100.");
    }

    private int positive(JsonNode node, String field) {
        if (!node.isIntegralNumber() || !node.canConvertToInt() || node.asInt() <= 0)
            throw new BusinessRuleException("Provide a positive integer for " + field + ".");
        return node.asInt();
    }

    private OrderView view(RestaurantOrder order) {
        try {
            var lines = json.readerForListOf(Line.class).<List<Line>>readValue(order.getLinesJson());
            return new OrderView(order.getId(), order.getTableId(), lines, order.getTotal(), order.getTaxAmount(), order.getDiscountAmount(), order.getStatus());
        } catch (com.fasterxml.jackson.core.JsonProcessingException e) { throw new IllegalStateException(e); }
    }
}
