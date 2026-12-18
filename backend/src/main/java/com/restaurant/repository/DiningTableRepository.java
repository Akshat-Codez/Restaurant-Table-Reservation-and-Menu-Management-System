package com.restaurant.repository;

import com.restaurant.entity.DiningTable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DiningTableRepository extends JpaRepository<DiningTable, Integer> {

    boolean existsByTableNumber(String tableNumber);

    List<DiningTable> findByTableStatus(String tableStatus);
}