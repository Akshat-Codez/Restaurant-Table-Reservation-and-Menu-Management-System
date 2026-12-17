# Product Requirements Document (PRD)

## Restaurant Table Reservation and Menu Management System

---

### 1. Document Information

| Field | Value |
|---|---|
| Project Title | Restaurant Table Reservation and Menu Management System |
| Version | 1.0 |
| Status | Draft |
| Domain | Food Service / Hospitality |
| Sensitivity | Internal Use |

---

### 2. What to Build

A single-location restaurant operations system that maintains **menu categories, menu items, dining tables, customers, and reservations**. Staff can register guests, check table availability for a date/time, reserve a table, and update arrival/cancellation status.

**Explicitly excluded from scope:**
- Online ordering
- Payment processing
- Delivery integration
- POS billing
- Kitchen operations
- User authentication/authorization (security)

---

### 3. Targeted Users

| User Role | Primary Responsibilities |
|---|---|
| Reception Staff | Register guests, check table availability, book reservations, check-in guests, cancel reservations |
| Floor Managers | View daily reservation list, monitor table occupancy, manage table status |
| Restaurant Administrators | Maintain menu categories/items, configure dining tables and seating, manage customer profiles |

---

### 4. Core Features

#### 4.1 Menu Category and Item Management
- Create, read, update, deactivate menu categories
- Create, read, update, deactivate menu items (item code, name, category, price, dietary label, availability status)
- Each menu item belongs to exactly one category

#### 4.2 Dining Table and Seating Capacity Management
- Create, read, update, deactivate dining tables
- Track table number (unique), seating capacity, section name, table status

#### 4.3 Customer Profile Maintenance
- Create, read, update, deactivate customer profiles
- Track customer name, phone, email, notes
- A customer can have multiple reservations

#### 4.4 Reservation Booking and Time-Slot Conflict Checking
- Create, read, update, cancel reservations
- Each reservation links one customer and one table
- Fields: reservation code, date, start time, end time, guest count, status, special request
- **Conflict rule:** No overlapping reservations for the same table at overlapping times
- **Capacity rule:** Guest count must not exceed table seating capacity

#### 4.5 Daily Reservation List and Table Status Overview
- Dashboard showing today's reservations
- Table occupancy status summary
- Check-in / check-out / cancel actions on reservations

---

### 5. CRUD Expectations

| Entity | Full CRUD | Special Rules |
|---|---|---|
| MenuCategory | Yes | Deactivate instead of hard delete when referenced |
| MenuItem | Yes | Deactivate instead of hard delete when referenced |
| DiningTable | Yes | Do not delete if future reservations exist; deactivate instead |
| Customer | Yes | Do not delete if future reservations exist; deactivate instead |
| Reservation | Yes | Cancel (status change) instead of hard delete; check overlap on update |

---

### 6. Database Design Requirements

- MySQL InnoDB tables
- Auto-generated primary keys
- Foreign keys for listed relationships
- Unique constraints for business identifiers (itemCode, tableNumber, reservationCode)
- NOT NULL constraints for mandatory values
- Suitable DECIMAL/DATE/DATETIME types
- Audit fields only if approved and necessary

---

### 7. Expected Outcome

A working Angular application that persists valid data in MySQL through Spring Boot REST APIs. End-to-end workflow demonstrated and verified via Postman and the UI, covering both successful and rejected operations.

---

### 8. Success Criteria

- [ ] All five entities have full CRUD via REST API
- [ ] Reservation overlap validation works correctly
- [ ] Guest count vs. table capacity validation works correctly
- [ ] Protected delete/deactivation rules enforced
- [ ] Angular UI calls Spring Boot backend (no JSON Server, no mock data in production)
- [ ] MySQL persistence verified across application restarts
- [ ] Postman collection covers GET, POST, PUT, DELETE for all resources
- [ ] Screenshots captured for all required evidence items
