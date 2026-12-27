-- Apply once ONLY if restaurant_order was created using the earlier migration.
ALTER TABLE restaurant_order ADD COLUMN tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0;
ALTER TABLE restaurant_order ADD COLUMN discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0;
ALTER TABLE restaurant_order ADD COLUMN paid_at DATETIME NULL;
