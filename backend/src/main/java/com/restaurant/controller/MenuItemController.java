package com.restaurant.controller;

import com.restaurant.dto.MenuItemDTO;
import com.restaurant.service.MenuItemService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/menu-items")
public class MenuItemController {

    private final MenuItemService menuItemService;

    public MenuItemController(MenuItemService menuItemService) {
        this.menuItemService = menuItemService;
    }

    @GetMapping
    public List<MenuItemDTO> findAll(@RequestParam(required = false) Integer categoryId,
                                    @RequestParam(required = false) String availabilityStatus) {
        if (categoryId != null) {
            return menuItemService.findByCategory(categoryId);
        }
        if (availabilityStatus != null) {
            return menuItemService.findByAvailabilityStatus(availabilityStatus);
        }
        return menuItemService.findAll();
    }

    @GetMapping("/{id}")
    public MenuItemDTO findById(@PathVariable Integer id) {
        return menuItemService.findById(id);
    }

    @PostMapping
    public ResponseEntity<MenuItemDTO> create(@Valid @RequestBody MenuItemDTO request) {
        MenuItemDTO created = menuItemService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public MenuItemDTO update(@PathVariable Integer id, @Valid @RequestBody MenuItemDTO request) {
        return menuItemService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        menuItemService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/availability")
    public ResponseEntity<MenuItemDTO> setAvailability(@PathVariable Integer id, @RequestParam boolean available) {
        MenuItemDTO updated = menuItemService.setAvailability(id, available);
        return ResponseEntity.ok(updated);
    }
}