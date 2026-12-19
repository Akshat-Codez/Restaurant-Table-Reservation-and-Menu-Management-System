# API Endpoint Summary — Restaurant Table Reservation & Menu Management System

Base URL: `http://localhost:8080/api`  
Format: JSON request/response. All error responses return `ErrorResponse` JSON (status, error, message, path, timestamp).

---

## 1. Menu Categories — `/api/menu-categories`

Full CRUD. A category with assigned menu items cannot be hard-deleted (409).

| Method | Endpoint | Description | Success | Error |
|--------|----------|-------------|---------|-------|
| GET | `/api/menu-categories` | List all categories | 200 + `List<MenuCategoryDTO>` | — |
| GET | `/api/menu-categories/{id}` | Get category by ID | 200 + `MenuCategoryDTO` | 404 |
| POST | `/api/menu-categories` | Create category (`@Valid`) | 201 + `MenuCategoryDTO` | 400 |
| PUT | `/api/menu-categories/{id}` | Update category (`@Valid`) | 200 + `MenuCategoryDTO` | 400 / 404 |
| DELETE | `/api/menu-categories/{id}` | Delete category | 204 No Content | 409 (items assigned) |

---

## 2. Menu Items — `/api/menu-items`

Full CRUD. Supports optional filters `categoryId` and `availabilityStatus`. `MenuItemDTO` includes `categoryName`.

| Method | Endpoint | Description | Success | Error |
|--------|----------|-------------|---------|-------|
| GET | `/api/menu-items` | List all items (optional `categoryId`, `availabilityStatus` query params) | 200 + `List<MenuItemDTO>` | — |
| GET | `/api/menu-items/{id}` | Get item by ID | 200 + `MenuItemDTO` | 404 |
| POST | `/api/menu-items` | Create item | 201 + `MenuItemDTO` | 400 |
| PUT | `/api/menu-items/{id}` | Update item | 200 + `MenuItemDTO` | 400 / 404 |
| DELETE | `/api/menu-items/{id}` | Delete item | 204 No Content | 409 (UNAVAILABLE item) |

---

## 3. Dining Tables — `/api/dining-tables`

Full CRUD. Supports optional `tableStatus` filter. Cannot be hard-deleted if active reservations exist (409).

| Method | Endpoint | Description | Success | Error |
|--------|----------|-------------|---------|-------|
| GET | `/api/dining-tables` | List all tables (optional `tableStatus` query param) | 200 + `List<DiningTableDTO>` | — |
| GET | `/api/dining-tables/{id}` | Get table by ID | 200 + `DiningTableDTO` | 404 |
| POST | `/api/dining-tables` | Create table | 201 + `DiningTableDTO` | 400 |
| PUT | `/api/dining-tables/{id}` | Update table | 200 + `DiningTableDTO` | 400 / 404 |
| DELETE | `/api/dining-tables/{id}` | Delete table | 204 No Content | 409 (active reservations) |

---

## 4. Customers — `/api/customers`

Full CRUD. Cannot be hard-deleted if non-cancelled reservations exist (409).

| Method | Endpoint | Description | Success | Error |
|--------|----------|-------------|---------|-------|
| GET | `/api/customers` | List all customers | 200 + `List<CustomerDTO>` | — |
| GET | `/api/customers/{id}` | Get customer by ID | 200 + `CustomerDTO` | 404 |
| POST | `/api/customers` | Create customer | 201 + `CustomerDTO` | 400 |
| PUT | `/api/customers/{id}` | Update customer | 200 + `CustomerDTO` | 400 / 404 |
| DELETE | `/api/customers/{id}` | Delete customer | 204 No Content | 409 (non-cancelled reservations) |

---

## 5. Reservations — `/api/reservations`

Full lifecycle. Reservations are cancelled (status change) rather than hard-deleted. `ReservationDTO` includes `customerName` and `tableNumber`.

| Method | Endpoint | Description | Success | Error |
|--------|----------|-------------|---------|-------|
| GET | `/api/reservations` | List all reservations | 200 + `List<ReservationDTO>` | — |
| GET | `/api/reservations/{id}` | Get reservation by ID | 200 + `ReservationDTO` | 404 |
| GET | `/api/reservations/by-date?date=YYYY-MM-DD` | Reservations for a date | 200 + `List<ReservationDTO>` | — |
| GET | `/api/reservations/availability?tableId=&date=&startTime=&endTime=` | Overlapping reservations for a table/slot | 200 + `List<ReservationDTO>` (empty = available) | — |
| POST | `/api/reservations` | Create reservation | 201 + `ReservationDTO` | 400 / 409 (overlap / capacity) |
| PUT | `/api/reservations/{id}` | Update reservation | 200 + `ReservationDTO` | 400 / 404 / 409 (overlap / capacity) |
| PUT | `/api/reservations/{id}/status` | Change status (`{"status":"..."}`) | 200 + `ReservationDTO` | 400 / 404 / 409 (invalid transition) |
| DELETE | `/api/reservations/{id}` | Delete reservation | 409 (cancel instead) | 409 |

### Status transitions
- `BOOKED → CHECKED_IN`, `BOOKED → COMPLETED`, `BOOKED → CANCELLED`
- `CHECKED_IN → COMPLETED`
- All other transitions → 409

### Business rules
- **Overlap:** no two reservations for the same table where `startTime < existing.endTime AND endTime > existing.startTime` on the same date.
- **Capacity:** `guestCount` must be ≤ table's `seatingCapacity`.

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Successful GET/PUT |
| 201 | Successful POST (resource created) |
| 204 | Successful DELETE (no content) |
| 400 | Validation error (invalid input) |
| 404 | Resource not found |
| 409 | Business rule violation (overlap, capacity, protected delete, invalid status transition) |
| 500 | Unexpected server error |

---

## Error Response Format (all errors)

```json
{
  "status": 409,
  "error": "Conflict",
  "message": "Human-readable explanation",
  "path": "/api/reservations",
  "timestamp": "2026-12-19T12:26:16.1350263"
}
```

---

## CORS

Allowed origin: `http://localhost:4200` (Angular dev server).

---

## Postman Collection

See [`docs/Postman-Collection.json`](docs/Postman-Collection.json) for ready-to-import example requests covering GET/POST/PUT/DELETE for all five resources plus availability and by-date queries.
