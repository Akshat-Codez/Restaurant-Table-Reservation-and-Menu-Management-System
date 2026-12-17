# Entity Relationship Diagram (ERD)

## Restaurant Table Reservation and Menu Management System

---

### 1. Overview

Five main persistent entities with **one-to-many (1:N)** relationships. All tables use **MySQL InnoDB** with auto-generated primary keys, foreign keys, unique constraints, and NOT NULL constraints.

---

### 2. Entity Relationship Diagram (Mermaid)

```mermaid
erDiagram
    MENU_CATEGORY ||--o{ MENU_ITEM : "contains"
    CUSTOMER ||--o{ RESERVATION : "makes"
    DINING_TABLE ||--o{ RESERVATION : "hosts"

    MENU_CATEGORY {
        int categoryId PK "Auto-generated"
        varchar categoryName UK "Not null"
        text description
        boolean active "Default: true"
        datetime createdAt
        datetime updatedAt
    }

    MENU_ITEM {
        int menuItemId PK "Auto-generated"
        varchar itemCode UK "Not null, unique"
        varchar itemName "Not null"
        int categoryId FK "Not null, references MENU_CATEGORY"
        decimal price "Not null"
        varchar dietaryLabel
        varchar availabilityStatus "Default: AVAILABLE"
        datetime createdAt
        datetime updatedAt
    }

    DINING_TABLE {
        int tableId PK "Auto-generated"
        varchar tableNumber UK "Not null, unique"
        int seatingCapacity "Not null"
        varchar sectionName "Not null"
        varchar tableStatus "Default: AVAILABLE"
        datetime createdAt
        datetime updatedAt
    }

    CUSTOMER {
        int customerId PK "Auto-generated"
        varchar customerName "Not null"
        varchar phone "Not null"
        varchar email
        text notes
        datetime createdAt
        datetime updatedAt
    }

    RESERVATION {
        int reservationId PK "Auto-generated"
        varchar reservationCode UK "Not null, unique"
        int customerId FK "Not null, references CUSTOMER"
        int tableId FK "Not null, references DINING_TABLE"
        date reservationDate "Not null"
        time startTime "Not null"
        time endTime "Not null"
        int guestCount "Not null"
        varchar status "Default: BOOKED"
        text specialRequest
        datetime createdAt
        datetime updatedAt
    }
```

---

### 3. Relationship Summary

| Relationship | Type | Cardinality | Optionality | FK Column | References |
|---|---|---|---|---|---|
| MenuCategory → MenuItem | One-to-Many | 1 : N | Mandatory (item must belong to a category) | `categoryId` | `MENU_CATEGORY.categoryId` |
| Customer → Reservation | One-to-Many | 1 : N | Mandatory (reservation must have a customer) | `customerId` | `CUSTOMER.customerId` |
| DiningTable → Reservation | One-to-Many | 1 : N | Mandatory (reservation must have a table) | `tableId` | `DINING_TABLE.tableId` |

- **1:N** = One-to-many (one category can have many items; one customer can have many reservations; one table can have many reservations at different times)
- All relationships are **optional** on the "many" side being deleted (a category/table/customer can exist without child records), but child records require the parent to exist.
- Foreign keys enforce **referential integrity** via InnoDB.

---

### 4. Business Rules Enforced at Schema Level

| Rule | Implementation |
|---|---|
| Unique business identifiers | `UNIQUE` on `itemCode`, `tableNumber`, `reservationCode` |
| Mandatory fields | `NOT NULL` on all required columns |
| Price precision | `DECIMAL(10,2)` for monetary values |
| Date/Time types | `DATE` for reservation date, `TIME` for start/end times |
| Cascade protection | No `ON DELETE CASCADE` — protected deletes handled in service layer |

---

### 5. ER Diagram Visual

Below is the rendered visual diagram:

[View ER Diagram Artifact](https://claude.ai/artifact/placeholder)

*(The interactive artifact is published separately — see the Artifact tool output.)*

---

### 6. Database Tables (DDL Reference)

See [`backend/src/main/resources/schema.sql`](backend/src/main/resources/schema.sql) for the full MySQL DDL with all CREATE TABLE statements, constraints, and sample data.
