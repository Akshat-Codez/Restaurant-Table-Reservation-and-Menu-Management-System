package com.restaurant.controller;

import com.restaurant.dto.DiningTableDTO;
import com.restaurant.service.DiningTableService;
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
@RequestMapping("/api/dining-tables")
public class DiningTableController {

    private final DiningTableService diningTableService;

    public DiningTableController(DiningTableService diningTableService) {
        this.diningTableService = diningTableService;
    }

    @GetMapping
    public List<DiningTableDTO> findAll(@RequestParam(required = false) String tableStatus) {
        if (tableStatus != null) {
            return diningTableService.findByStatus(tableStatus);
        }
        return diningTableService.findAll();
    }

    @GetMapping("/{id}")
    public DiningTableDTO findById(@PathVariable Integer id) {
        return diningTableService.findById(id);
    }

    @PostMapping
    public ResponseEntity<DiningTableDTO> create(@Valid @RequestBody DiningTableDTO request) {
        DiningTableDTO created = diningTableService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public DiningTableDTO update(@PathVariable Integer id, @Valid @RequestBody DiningTableDTO request) {
        return diningTableService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        diningTableService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<DiningTableDTO> setStatus(@PathVariable Integer id, @RequestParam String tableStatus) {
        DiningTableDTO updated = diningTableService.setStatus(id, tableStatus);
        return ResponseEntity.ok(updated);
    }
}