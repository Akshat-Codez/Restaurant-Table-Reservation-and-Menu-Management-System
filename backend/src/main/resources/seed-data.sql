-- Seed data for H2 dev profile (in-memory, MySQL compatibility mode)
-- Mirrors the sample data from schema.sql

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
