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
    price          DECIMAL(10,2) NULL,
    description    TEXT,
    archived       BOOLEAN NOT NULL DEFAULT FALSE,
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
('Chinese Starters', 'Pure vegetarian Chinese starters', TRUE),
('Noodles', 'Egg-free vegetarian noodles', TRUE),
('Rice and Combos', 'Pure vegetarian rice and combos', TRUE),
('Special Fusion Dishes', 'Pure vegetarian fusion dishes', TRUE),
('Desserts', 'Egg-free vegetarian desserts', TRUE);

INSERT INTO menu_item (item_code, item_name, category_id, price, dietary_label, availability_status, description, archived) VALUES
('PV-001', 'Chilli Paneer – Dry', (SELECT category_id FROM menu_category WHERE category_name = 'Chinese Starters'), 215, 'Pure Vegetarian', 'AVAILABLE', 'Soft paneer cubes tossed in a sweet, spicy and tangy vegetarian chilli sauce.', FALSE),
('PV-002', 'Chilli Paneer – Gravy', (SELECT category_id FROM menu_category WHERE category_name = 'Chinese Starters'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Paneer cubes cooked in a rich, spicy and tangy vegetarian Indo-Chinese gravy.', FALSE),
('PV-003', 'Gobi Manchurian – Dry', (SELECT category_id FROM menu_category WHERE category_name = 'Chinese Starters'), 175, 'Pure Vegetarian', 'AVAILABLE', 'Crispy cauliflower florets tossed in vegetarian Manchurian sauce.', FALSE),
('PV-004', 'Gobi Manchurian – Gravy', (SELECT category_id FROM menu_category WHERE category_name = 'Chinese Starters'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Crispy cauliflower in a flavourful vegetarian Manchurian gravy.', FALSE),
('PV-005', 'Chilli Baby Corn – Dry', (SELECT category_id FROM menu_category WHERE category_name = 'Chinese Starters'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Crispy baby corn tossed with capsicum, onions and spicy tangy vegetarian sauce.', FALSE),
('PV-006', 'Chilli Baby Corn – Gravy', (SELECT category_id FROM menu_category WHERE category_name = 'Chinese Starters'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Baby corn cooked in a spicy vegetarian Indo-Chinese gravy.', FALSE),
('PV-007', 'Chinese Style Stir-Fried Vegetables', (SELECT category_id FROM menu_category WHERE category_name = 'Chinese Starters'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Fresh seasonal vegetables stir-fried with vegetarian Chinese sauces and spices.', FALSE),
('PV-008', 'Veg Spring Rolls', (SELECT category_id FROM menu_category WHERE category_name = 'Chinese Starters'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Crispy egg-free vegetable rolls served with vegetarian dipping sauce.', FALSE),
('PV-009', 'Veg Hakka Noodles', (SELECT category_id FROM menu_category WHERE category_name = 'Noodles'), 165, 'Pure Vegetarian', 'AVAILABLE', 'Egg-free noodles stir-fried with fresh vegetables and Indo-Chinese flavours.', FALSE),
('PV-010', 'Veg Schezwan Noodles', (SELECT category_id FROM menu_category WHERE category_name = 'Noodles'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Spicy egg-free noodles tossed with vegetables and vegetarian Schezwan sauce.', FALSE),
('PV-011', 'Mushroom Noodles', (SELECT category_id FROM menu_category WHERE category_name = 'Noodles'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Egg-free noodles stir-fried with mushrooms and rich vegetarian savoury sauce.', FALSE),
('PV-012', 'Veg Singapore Noodles', (SELECT category_id FROM menu_category WHERE category_name = 'Noodles'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Egg-free noodles stir-fried with vegetables and tangy, spicy Singapore-style seasoning.', FALSE),
('PV-013', 'Chilli Garlic Noodles', (SELECT category_id FROM menu_category WHERE category_name = 'Noodles'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Egg-free noodles tossed with fresh garlic, vegetables and vegetarian chilli sauce.', FALSE),
('PV-014', 'Veg Fried Rice', (SELECT category_id FROM menu_category WHERE category_name = 'Rice and Combos'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Egg-free fried rice tossed with vegetables, garlic and Chinese spices.', FALSE),
('PV-015', 'Veg Schezwan Fried Rice', (SELECT category_id FROM menu_category WHERE category_name = 'Rice and Combos'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Spicy egg-free fried rice with vegetables and vegetarian Schezwan sauce.', FALSE),
('PV-016', 'Fried Rice and Veg Manchurian Combo', (SELECT category_id FROM menu_category WHERE category_name = 'Rice and Combos'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Vegetable fried rice served with a side of vegetarian Manchurian, without egg.', FALSE),
('PV-017', 'Veg Paneer Lollipop', (SELECT category_id FROM menu_category WHERE category_name = 'Special Fusion Dishes'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Crispy egg-free paneer bites coated in a sweet and spicy vegetarian sauce.', FALSE),
('PV-018', 'American Veg Chop Suey', (SELECT category_id FROM menu_category WHERE category_name = 'Special Fusion Dishes'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Crispy egg-free noodles served with a rich sweet and tangy vegetable sauce.', FALSE),
('PV-019', 'Chocolate-Topped Strawberry Cheesecake', (SELECT category_id FROM menu_category WHERE category_name = 'Desserts'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Egg-free cheesecake made with vegetarian cheese and no gelatin, topped with chocolate and fresh strawberries.', FALSE),
('PV-020', 'Lemon Blueberry Trifle', (SELECT category_id FROM menu_category WHERE category_name = 'Desserts'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Egg-free sponge layered with egg-free lemon curd and blueberries, without gelatin.', FALSE),
('PV-021', 'Pastel Cupcakes with Fresh Fruit', (SELECT category_id FROM menu_category WHERE category_name = 'Desserts'), NULL, 'Pure Vegetarian', 'UNAVAILABLE', 'Egg-free soft cupcakes decorated with fresh fruits and edible flowers.', FALSE);

INSERT INTO dining_table (table_number, seating_capacity, section_name, table_status) VALUES
('T1', 2, 'Window', 'AVAILABLE'),
('T2', 4, 'Main Hall', 'AVAILABLE'),
('T3', 4, 'Main Hall', 'AVAILABLE'),
('T4', 6, 'Window', 'AVAILABLE'),
('T5', 8, 'Private Room', 'AVAILABLE'),
('T6', 2, 'Patio', 'AVAILABLE');

INSERT INTO customer (customer_name, phone, email, notes) VALUES
('Ayesha Sharma', '+91-9876543210', 'ayesha.sharma@example.in', 'Prefers window seating'),
('Naysh Verma', '+91-9876543211', 'naysh.verma@example.in', NULL),
('Yashi Patel', '+91-9876543212', 'yashi.patel@example.in', 'Vegetarian only'),
('Vivek Nair', '+91-9876543213', 'vivek.nair@example.in', NULL),
('Rammohan Rao', '+91-9876543214', 'rammohan.rao@example.in', 'Regular customer'),
('Virat Malhotra', '+91-9876543215', 'virat.malhotra@example.in', 'Corner table preferred'),
('Mohit Gupta', '+91-9876543216', 'mohit.gupta@example.in', NULL),
('Samarth Joshi', '+91-9876543217', 'samarth.joshi@example.in', 'Allergic to peanuts'),
('Alice Johnson', '+91-9811122233', 'alice.johnson@example.com', 'Prefers quiet section'),
('Bob Smith', '+91-9822233344', 'bob.smith@example.com', NULL);

-- Reservations reference customer and table IDs that exist above.
-- (Reservation sample data intentionally omitted; created via the API in Phase 2.)
