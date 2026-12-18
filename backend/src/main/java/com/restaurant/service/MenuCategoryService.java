package com.restaurant.service;

import com.restaurant.dto.MenuCategoryDTO;
import com.restaurant.entity.MenuCategory;
import com.restaurant.exception.BusinessRuleException;
import com.restaurant.exception.ResourceNotFoundException;
import com.restaurant.repository.MenuCategoryRepository;
import com.restaurant.repository.MenuItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MenuCategoryService {

    private final MenuCategoryRepository categoryRepository;
    private final MenuItemRepository menuItemRepository;

    public MenuCategoryService(MenuCategoryRepository categoryRepository, MenuItemRepository menuItemRepository) {
        this.categoryRepository = categoryRepository;
        this.menuItemRepository = menuItemRepository;
    }

    @Transactional(readOnly = true)
    public List<MenuCategoryDTO> findAll() {
        return categoryRepository.findAll()
                .stream()
                .map(MenuCategoryDTO::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public MenuCategoryDTO findById(Integer categoryId) {
        MenuCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu category not found with id: " + categoryId));
        return MenuCategoryDTO.from(category);
    }

    @Transactional
    public MenuCategoryDTO create(MenuCategoryDTO request) {
        if (request.getCategoryName() == null || request.getCategoryName().isBlank()) {
            throw new BusinessRuleException("Category name is required");
        }
        String name = request.getCategoryName().trim();
        if (categoryRepository.existsByCategoryName(name)) {
            throw new BusinessRuleException("A menu category with the name '" + name + "' already exists");
        }
        MenuCategory category = new MenuCategory();
        category.setCategoryName(name);
        category.setDescription(request.getDescription());
        category.setActive(request.getActive() == null ? true : request.getActive());
        categoryRepository.save(category);
        return MenuCategoryDTO.from(category);
    }

    @Transactional
    public MenuCategoryDTO update(Integer categoryId, MenuCategoryDTO request) {
        MenuCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu category not found with id: " + categoryId));
        if (request.getCategoryName() == null || request.getCategoryName().isBlank()) {
            throw new BusinessRuleException("Category name is required");
        }
        String name = request.getCategoryName().trim();
        if (!category.getCategoryName().equals(name) && categoryRepository.existsByCategoryName(name)) {
            throw new BusinessRuleException("A menu category with the name '" + name + "' already exists");
        }
        category.setCategoryName(name);
        category.setDescription(request.getDescription());
        category.setActive(request.getActive() == null ? category.getActive() : request.getActive());
        categoryRepository.save(category);
        return MenuCategoryDTO.from(category);
    }

    @Transactional
    public void delete(Integer categoryId) {
        MenuCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu category not found with id: " + categoryId));
        if (menuItemRepository.existsByCategoryId(categoryId)) {
            throw new BusinessRuleException("Cannot delete menu category '" + category.getCategoryName()
                    + "': it still has menu items assigned to it. Deactivate the category instead.");
        }
        categoryRepository.delete(category);
    }

    @Transactional(readOnly = true)
    public long countActive() {
        return categoryRepository.countByActiveTrue();
    }
}