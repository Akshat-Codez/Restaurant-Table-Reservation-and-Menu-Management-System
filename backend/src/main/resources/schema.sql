-- Restaurant Table Reservation and Menu Management System
-- MySQL 8.0+ schema (Phase 1)
-- Matches docs/ER_DIAGRAM.md entity definitions field-for-field.
-- No ON DELETE CASCADE: protected deletes enforced in the service layer.

CREATE DATABASE IF NOT EXISTS restaurant_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE restaurant_db;

-- --------------------------------------------------------
-- 1. MENU_CATEGORY
-- --------------------------------------------------------
CREATE TABLE menu_category (
    category_id   INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    description   TEXT,
    active        BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- 2. MENU_ITEM
-- --------------------------------------------------------
CREATE TABLE menu_item (
    menu_item_id   INT AUTO_INCREMENT PRIMARY KEY,
    item_code      VARCHAR(50) NOT NULL UNIQUE,
    item_name      VARCHAR(150) NOT NULL,
    category_id    INT NOT NULL,
    price          DECIMAL(10,2) NOT NULL,
    dietary_label  VARCHAR(50),
    availability_status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_menu_item_category FOREIGN KEY (category_id) REFERENCES menu_category(category_id)
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- 3. DINING_TABLE
-- --------------------------------------------------------
CREATE TABLE dining_table (
    table_id        INT AUTO_INCREMENT PRIMARY KEY,
    table_number    VARCHAR(20) NOT NULL UNIQUE,
    seating_capacity INT NOT NULL,
    section_name    VARCHAR(50) NOT NULL,
    table_status    VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- 4. CUSTOMER
-- --------------------------------------------------------
CREATE TABLE customer (
    customer_id   INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(150) NOT NULL,
    phone         VARCHAR(30) NOT NULL,
    email         VARCHAR(150),
    notes         TEXT,
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- 5. RESERVATION
-- --------------------------------------------------------
CREATE TABLE reservation (
    reservation_id    INT AUTO_INCREMENT PRIMARY KEY,
    reservation_code  VARCHAR(50) NOT NULL UNIQUE,
    customer_id       INT NOT NULL,
    table_id          INT NOT NULL,
    reservation_date  DATE NOT NULL,
    start_time        TIME NOT NULL,
    end_time          TIME NOT NULL,
    guest_count       INT NOT NULL,
    status            VARCHAR(20) NOT NULL DEFAULT 'BOOKED',
    special_request   TEXT,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_reservation_customer FOREIGN KEY (customer_id) REFERENCES customer(customer_id),
    CONSTRAINT fk_reservation_table    FOREIGN KEY (table_id)    REFERENCES dining_table(table_id)
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- Sample data
-- --------------------------------------------------------

INSERT INTO menu_category (category_name, description, active) VALUES
('Starters', 'Appetizers and small plates to begin your meal', TRUE),
('Main Course', 'Hearty entrees and signature dishes', TRUE),
('Desserts', 'Sweet treats to finish your meal', TRUE),
('Beverages', 'Hot and cold drinks', TRUE);

INSERT INTO menu_item (item_code, item_name, category_id, price, dietary_label, availability_status) VALUES
('STR-001', 'Caesar Salad', 1, 8.50, 'Vegetarian', 'AVAILABLE'),
('STR-002', 'Bruschetta', 1, 6.00, 'Vegetarian', 'AVAILABLE'),
('MCR-001', 'Grilled Salmon', 2, 22.00, 'Gluten-Free', 'AVAILABLE'),
('MCR-002', 'Margherita Pizza', 2, 14.00, 'Vegetarian', 'AVAILABLE'),
('MCR-003', 'Beef Burger', 2, 16.00, NULL, 'AVAILABLE'),
('DES-001', 'Tiramisu', 3, 7.50, 'Vegetarian', 'AVAILABLE'),
('DES-002', 'Cheesecake', 3, 6.50, 'Vegetarian', 'AVAILABLE'),
('BEV-001', 'Espresso', 4, 3.00, NULL, 'AVAILABLE'),
('BEV-002', 'Fresh Orange Juice', 4, 4.00, NULL, 'AVAILABLE');

INSERT INTO dining_table (table_number, seating_capacity, section_name, table_status) VALUES
('T1', 2, 'Window', 'AVAILABLE'),
('T2', 4, 'Main Hall', 'AVAILABLE'),
('T3', 4, 'Main Hall', 'AVAILABLE'),
('T4', 6, 'Window', 'AVAILABLE'),
('T5', 8, 'Private Room', 'AVAILABLE'),
('T6', 2, 'Patio', 'AVAILABLE');

INSERT INTO customer (customer_name, phone, email, notes) VALUES
('Alice Johnson', '+1-555-0101', 'alice@example.com', 'Prefers window seating'),
('Bob Smith', '+1-555-0102', 'bob@example.com', NULL),
('Carol Davis', '+1-555-0103', 'carol@example.com', 'Allergic to nuts'),
('David Wilson', '+1-555-0104', 'david@example.com', NULL),
('Eve Martinez', '+1-555-0105', 'eve@example.com', 'Regular customer');

-- Reservations reference customer and table IDs that exist above.
-- (Reservation sample data intentionally omitted; created via the API in Phase 2.)
