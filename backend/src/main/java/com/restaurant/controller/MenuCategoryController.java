package com.restaurant.controller;

import com.restaurant.dto.MenuCategoryDTO;
import com.restaurant.service.MenuCategoryService;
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
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/menu-categories")
public class MenuCategoryController {

    private final MenuCategoryService menuCategoryService;

    public MenuCategoryController(MenuCategoryService menuCategoryService) {
        this.menuCategoryService = menuCategoryService;
    }

    @GetMapping
    public List<MenuCategoryDTO> findAll() {
        return menuCategoryService.findAll();
    }

    @GetMapping("/{id}")
    public MenuCategoryDTO findById(@PathVariable Integer id) {
        return menuCategoryService.findById(id);
    }

    @PostMapping
    public ResponseEntity<MenuCategoryDTO> create(@Valid @RequestBody MenuCategoryDTO request) {
        MenuCategoryDTO created = menuCategoryService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public MenuCategoryDTO update(@PathVariable Integer id, @Valid @RequestBody MenuCategoryDTO request) {
        return menuCategoryService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        menuCategoryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}