package com.restaurant.repository;

import com.restaurant.entity.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MenuItemRepository extends JpaRepository<MenuItem, Integer> {

    boolean existsByItemCode(String itemCode);

    boolean existsByCategoryId(Integer categoryId);

    List<MenuItem> findByCategoryId(Integer categoryId);

    List<MenuItem> findByCategoryIdAndAvailabilityStatus(Integer categoryId, String availabilityStatus);

    List<MenuItem> findByAvailabilityStatus(String availabilityStatus);
}