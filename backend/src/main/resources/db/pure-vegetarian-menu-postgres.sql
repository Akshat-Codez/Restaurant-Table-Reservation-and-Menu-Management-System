-- Back up the database first. Apply once to an existing MySQL database.
ALTER TABLE menu_item ALTER COLUMN price DROP NOT NULL;
ALTER TABLE menu_item ADD COLUMN description TEXT NULL;
ALTER TABLE menu_item ADD COLUMN archived BOOLEAN NOT NULL DEFAULT FALSE;
BEGIN;
UPDATE menu_item SET archived = TRUE, availability_status = 'UNAVAILABLE';
UPDATE menu_category SET active = FALSE WHERE category_name NOT IN ('Chinese Starters', 'Noodles', 'Rice and Combos', 'Special Fusion Dishes', 'Desserts');
INSERT INTO menu_category (category_name, description, active) SELECT 'Chinese Starters', 'Pure vegetarian chinese starters', TRUE WHERE NOT EXISTS (SELECT 1 FROM menu_category WHERE category_name = 'Chinese Starters');
UPDATE menu_category SET active = TRUE WHERE category_name = 'Chinese Starters';
INSERT INTO menu_category (category_name, description, active) SELECT 'Noodles', 'Pure vegetarian noodles', TRUE WHERE NOT EXISTS (SELECT 1 FROM menu_category WHERE category_name = 'Noodles');
UPDATE menu_category SET active = TRUE WHERE category_name = 'Noodles';
INSERT INTO menu_category (category_name, description, active) SELECT 'Rice and Combos', 'Pure vegetarian rice and combos', TRUE WHERE NOT EXISTS (SELECT 1 FROM menu_category WHERE category_name = 'Rice and Combos');
UPDATE menu_category SET active = TRUE WHERE category_name = 'Rice and Combos';
INSERT INTO menu_category (category_name, description, active) SELECT 'Special Fusion Dishes', 'Pure vegetarian special fusion dishes', TRUE WHERE NOT EXISTS (SELECT 1 FROM menu_category WHERE category_name = 'Special Fusion Dishes');
UPDATE menu_category SET active = TRUE WHERE category_name = 'Special Fusion Dishes';
INSERT INTO menu_category (category_name, description, active) SELECT 'Desserts', 'Pure vegetarian desserts', TRUE WHERE NOT EXISTS (SELECT 1 FROM menu_category WHERE category_name = 'Desserts');
UPDATE menu_category SET active = TRUE WHERE category_name = 'Desserts';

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

COMMIT;
