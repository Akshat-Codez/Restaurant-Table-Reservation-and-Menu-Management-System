-- Apply once to an existing MySQL database before starting the updated backend.
CREATE TABLE IF NOT EXISTS restaurant_order (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    table_id INT NOT NULL,
    lines_json TEXT NOT NULL,
    total DECIMAL(12,2) NOT NULL,
    tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
    discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
    paid_at DATETIME NULL,
    status VARCHAR(20) NOT NULL,
    created_at DATETIME NOT NULL,
    version BIGINT NOT NULL DEFAULT 0
);
