# Project Rules

## Restaurant Table Reservation and Menu Management System

---

### 1. What to Build

| Category | Requirement |
|---|---|
| Entities | Exactly five main persistent entities: MenuCategory, MenuItem, DiningTable, Customer, Reservation |
| Backend | Spring Boot REST API with Controller → Service → Repository layers |
| Frontend | Angular application (components, router, reactive/template-driven forms, HttpClient services) |
| Database | MySQL with InnoDB tables, auto-generated PKs, FKs, unique constraints, NOT NULL constraints |
| API Resources | `/api/menu-categories`, `/api/menu-items`, `/api/dining-tables`, `/api/customers`, `/api/reservations`, `/api/reservations/availability` |
| Testing | Postman for API testing, browser DevTools, MySQL Workbench for DB verification |
| Submission | Source code ZIP or GitHub repo, README, `pom.xml`, `package.json`, schema.sql, API summary, Postman collection |

---

### 2. What to Avoid

| Category | Prohibited / Restricted |
|---|---|
| Frontend Framework | Do **not** build a React UI. Frontend must be Angular. |
| Mock Backend | Do **not** use JSON Server. The frontend must call the real Spring Boot backend. |
| Out-of-Scope Features | No online ordering, no payment processing, no delivery integration, no POS billing, no kitchen operations, no authentication/security. |
| Libraries | Avoid unverified third-party libraries not approved in `design.md`. Stick to Angular, Bootstrap/Angular Material, Spring Boot, Spring Data JPA, MySQL connector. |
| Delete Behavior | Do **not** hard-delete a `DiningTable` or `Customer` with future reservations. Deactivate or cancel related records instead. |
| Data Integrity | Do not save invalid records. All validation errors must be returned as JSON error responses; no invalid row persisted. |
| Time Overlaps | Do not allow overlapping reservations for the same table at overlapping times. |
| Capacity | Do not allow guest count above table seating capacity. |

---

### 3. Business Rule Boundaries

1. **Reservation overlap:** A new or updated reservation must not overlap an existing reservation for the same `tableId` where `startTime < existing.endTime AND endTime > existing.startTime` on the same `reservationDate`.
2. **Guest capacity:** `guestCount` must be ≤ `DiningTable.seatingCapacity` for the assigned table.
3. **Protected deletes:** A table or customer with future (non-cancelled) reservations cannot be hard-deleted. Deactivate the table/customer or cancel the reservation first.
4. **Status transitions:** Reservation status must follow documented lifecycle (e.g., Booked → Checked-in → Completed, or Booked → Cancelled).

---

### 4. AI Boundaries (for agents working on this project)

| Area | Boundary |
|---|---|
| Code generation | Generate code only for the five entities and their CRUD operations. Do not add unrelated features (auth, payments, ordering, delivery). |
| Dependencies | Do not suggest or install libraries outside the approved tech stack without explicit user approval. |
| Database | Do not modify production schema without a migration script in `schema.sql`. |
| Secrets | Never commit passwords, tokens, API keys, or personal data. Use `application.properties` placeholders or environment variables. |
| Frontend | Do not generate React, Vue, or other frontend code. Angular only. |
| Mocking | Do not use JSON Server or hardcoded mock data as a substitute for the Spring Boot backend. |
| Architecture | Do not deviate from Controller → Service → Repository layering. |

---

### 5. Error Handling Standards

- All backend exceptions must return JSON error responses (never raw stack traces to the client).
- Use meaningful HTTP status codes:
  - `200 OK` — successful GET/PUT
  - `201 Created` — successful POST
  - `204 No Content` — successful DELETE
  - `400 Bad Request` — validation error
  - `404 Not Found` — resource not found
  - `409 Conflict` — business rule violation (overlap, capacity, protected delete)
- Frontend must display field-level validation messages from API errors.

---

### 6. Commit Standards

- End commit messages with:
  ```
  Co-Authored-By: Claude Code <noreply@anthropic.com>
  ```
- Do not commit `.env`, `credentials.json`, `.claude/settings.local.json`, or any file containing secrets.
- Update `MEMORY.md` after each completed task.
