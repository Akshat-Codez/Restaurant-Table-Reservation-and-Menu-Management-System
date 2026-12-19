-- Restaurant Table Reservation and Menu Management System
-- H2 in-memory schema (dev profile, MySQL compatibility mode)
-- Matches docs/ER_DIAGRAM.md entity definitions field-for-field.
-- MySQL-specific constructs removed for H2 compatibility:
--   - CREATE DATABASE / USE (H2 uses the in-memory DB from the JDBC URL)
--   - ENGINE=InnoDB (H2 has no storage engine clause)
--   - ON UPDATE CURRENT_TIMESTAMP (H2 uses DEFAULT CURRENT_TIMESTAMP)

-- --------------------------------------------------------
-- 1. MENU_CATEGORY
-- --------------------------------------------------------
CREATE TABLE menu_category (
    category_id   INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    description   TEXT,
    active        BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------
-- 2. MENU_ITEM
-- --------------------------------------------------------
CREATE TABLE menu_item (
    menu_item_id      INT AUTO_INCREMENT PRIMARY KEY,
    item_code         VARCHAR(50) NOT NULL UNIQUE,
    item_name         VARCHAR(150) NOT NULL,
    category_id       INT NOT NULL,
    price             DECIMAL(10,2) NOT NULL,
    dietary_label     VARCHAR(50),
    availability_status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_menu_item_category FOREIGN KEY (category_id) REFERENCES menu_category(category_id)
);

-- --------------------------------------------------------
-- 3. DINING_TABLE
-- --------------------------------------------------------
CREATE TABLE dining_table (
    table_id         INT AUTO_INCREMENT PRIMARY KEY,
    table_number     VARCHAR(20) NOT NULL UNIQUE,
    seating_capacity INT NOT NULL,
    section_name     VARCHAR(50) NOT NULL,
    table_status     VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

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
    updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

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
    updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reservation_customer FOREIGN KEY (customer_id) REFERENCES customer(customer_id),
    CONSTRAINT fk_reservation_table    FOREIGN KEY (table_id)    REFERENCES dining_table(table_id)
);
