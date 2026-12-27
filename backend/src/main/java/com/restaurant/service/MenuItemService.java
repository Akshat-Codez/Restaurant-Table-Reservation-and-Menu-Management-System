package com.restaurant.service;

import com.restaurant.dto.MenuItemDTO;
import com.restaurant.entity.MenuItem;
import com.restaurant.exception.BusinessRuleException;
import com.restaurant.exception.ResourceNotFoundException;
import com.restaurant.repository.MenuCategoryRepository;
import com.restaurant.repository.MenuItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class MenuItemService {

    private final MenuItemRepository menuItemRepository;
    private final MenuCategoryRepository categoryRepository;

    public MenuItemService(MenuItemRepository menuItemRepository, MenuCategoryRepository categoryRepository) {
        this.menuItemRepository = menuItemRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<MenuItemDTO> findAll() {
        return menuItemRepository.findAll()
                .stream()
                .filter(item -> !item.isArchived())
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MenuItemDTO> findByAvailabilityStatus(String availabilityStatus) {
        return menuItemRepository.findByAvailabilityStatus(availabilityStatus).stream()
                .filter(item -> !item.isArchived())
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public MenuItemDTO findById(Integer menuItemId) {
        MenuItem item = menuItemRepository.findById(menuItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found with id: " + menuItemId));
        return toDto(item);
    }

    @Transactional(readOnly = true)
    public List<MenuItemDTO> findByCategory(Integer categoryId) {
        return menuItemRepository.findByCategoryId(categoryId).stream()
                .filter(item -> !item.isArchived())
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public MenuItemDTO create(MenuItemDTO request) {
        MenuItem item = new MenuItem();
        applyRequest(item, request, false);
        menuItemRepository.save(item);
        return toDto(item);
    }

    @Transactional
    public MenuItemDTO update(Integer menuItemId, MenuItemDTO request) {
        MenuItem item = menuItemRepository.findById(menuItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found with id: " + menuItemId));
        applyRequest(item, request, true);
        menuItemRepository.save(item);
        return toDto(item);
    }

    private void applyRequest(MenuItem item, MenuItemDTO request, boolean update) {
        if (request.getItemCode() == null || request.getItemCode().isBlank()) {
            throw new BusinessRuleException("Item code is required");
        }
        String itemCode = request.getItemCode().trim();
        if (!update || !item.getItemCode().equals(itemCode)) {
            if (menuItemRepository.existsByItemCode(itemCode)) {
                throw new BusinessRuleException("A menu item with the code '" + itemCode + "' already exists");
            }
        }
        item.setItemCode(itemCode);

        if (request.getItemName() == null || request.getItemName().isBlank()) {
            throw new BusinessRuleException("Item name is required");
        }
        item.setItemName(request.getItemName().trim());

        if (request.getCategoryId() == null) {
            throw new BusinessRuleException("Category is required for a menu item");
        }
        if (!categoryRepository.existsById(request.getCategoryId())) {
            throw new BusinessRuleException("Category not found with id: " + request.getCategoryId());
        }
        item.setCategoryId(request.getCategoryId());

        if (request.getPrice() == null && !"UNAVAILABLE".equals(request.getAvailabilityStatus())) {
            throw new BusinessRuleException("Price is required for a menu item");
        }
        if (request.getPrice() != null && request.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessRuleException("Price must be greater than zero");
        }
        item.setPrice(request.getPrice());
        item.setDescription(request.getDescription());

        item.setDietaryLabel(request.getDietaryLabel());

        String availability = request.getAvailabilityStatus() == null
                ? "AVAILABLE" : request.getAvailabilityStatus();
        if (!"AVAILABLE".equals(availability) && !"UNAVAILABLE".equals(availability)) {
            throw new BusinessRuleException("Availability status must be AVAILABLE or UNAVAILABLE");
        }
        item.setAvailabilityStatus(availability);
    }

    @Transactional
    public void delete(Integer menuItemId) {
        MenuItem item = menuItemRepository.findById(menuItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found with id: " + menuItemId));
        if (!"AVAILABLE".equals(item.getAvailabilityStatus())) {
            throw new BusinessRuleException("Cannot delete menu item '" + item.getItemCode()
                    + "': it is currently UNAVAILABLE. Deactivate it instead.");
        }
        menuItemRepository.delete(item);
    }

    @Transactional
    public MenuItemDTO setAvailability(Integer menuItemId, boolean available) {
        MenuItem item = menuItemRepository.findById(menuItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found with id: " + menuItemId));
        item.setAvailabilityStatus(available ? "AVAILABLE" : "UNAVAILABLE");
        menuItemRepository.save(item);
        return toDto(item);
    }

    private MenuItemDTO toDto(MenuItem item) {
        MenuItemDTO dto = MenuItemDTO.from(item);
        if (item.getCategoryId() != null) {
            categoryRepository.findById(item.getCategoryId())
                    .ifPresent(cat -> dto.setCategoryName(cat.getCategoryName()));
        }
        return dto;
    }
}
