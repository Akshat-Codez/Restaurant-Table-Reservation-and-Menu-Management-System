# Development Phases

## Restaurant Table Reservation and Menu Management System

The project is divided into **five phases**. Each phase has clear deliverables, exit criteria, and dependencies.

---

## Phase 1 — Database Design & Schema

**Goal:** Define the MySQL schema, relationships, and sample data before writing any application code.

### Tasks
- [ ] Draw ER diagram showing 1:N relationships (MenuCategory→MenuItem, Customer→Reservation, DiningTable→Reservation)
- [ ] Write `schema.sql` with CREATE TABLE statements for all five entities
- [ ] Add PKs (auto-generated), FKs, UNIQUE constraints, NOT NULL constraints, DECIMAL/DATE types
- [ ] Insert sample data for menu categories, items, tables, and customers
- [ ] Verify schema in MySQL Workbench

### Deliverables
- `backend/src/main/resources/schema.sql`
- ER diagram (image or Mermaid definition)

### Exit Criteria
- MySQL database created and accessible
- All five tables created with correct constraints
- Sample data inserted

---

## Phase 2 — Spring Boot Backend

**Goal:** Build the REST API with full CRUD and business rule enforcement.

### Tasks
- [ ] Initialize Spring Boot project (Spring Web, Spring Data JPA, MySQL connector, Lombok)
- [ ] Create JPA entities for all five domain objects
- [ ] Create Spring Data JPA repositories
- [ ] Create service classes with business logic:
  - [ ] Reservation overlap validation
  - [ ] Guest count vs. table capacity validation
  - [ ] Protected delete/deactivation rules
- [ ] Create REST controllers for all six resources
- [ ] Implement global exception handler with JSON error responses
- [ ] Configure `application.properties` for MySQL connection
- [ ] Test all endpoints in Postman (GET, POST, PUT, DELETE for each resource)

### Deliverables
- Running Spring Boot API on `localhost:8080`
- Postman collection with request/response examples
- All six API resources functional

### Exit Criteria
- Postman tests pass for create, read, update, delete on all resources
- Overlap and capacity rejections verified in Postman
- MySQL persistence confirmed

---

## Phase 3 — Angular Frontend

**Goal:** Build the Angular UI that calls the Spring Boot backend.

### Tasks
- [ ] Initialize Angular project with Angular CLI
- [ ] Set up routing for all pages (dashboard, menu categories, items, tables, customers, reservations)
- [ ] Create TypeScript models/interfaces matching backend DTOs
- [ ] Create HttpClient services for all six resources (GET, POST, PUT, DELETE)
- [ ] Build reusable components: navigation, data table, status badge, confirmation dialog, form field
- [ ] Build pages:
  - [ ] Dashboard — today's reservations, table occupancy
  - [ ] Menu Category maintenance (list, search, add, edit, details, deactivate)
  - [ ] Menu Item maintenance (list, search, add, edit, details, deactivate)
  - [ ] Dining Table configuration (list, search, add, edit, deactivate)
  - [ ] Customer registration/search (list, search, add, edit, details, deactivate)
  - [ ] Reservation calendar/list (create, edit, cancel, check-in)
- [ ] Implement reactive forms with validation (required, length, format, numeric, date)
- [ ] Display field-level error messages
- [ ] Style with Bootstrap or Angular Material; responsive layout

### Deliverables
- Angular app running on `localhost:4200`
- All pages calling real Spring Boot API (no mock data)
- Responsive UI with navigation

### Exit Criteria
- UI successfully creates, reads, updates, and deletes records via the backend
- Validation errors display correctly in the UI
- No JSON Server or mock backend in use

---

## Phase 4 — Integration & Testing

**Goal:** Verify end-to-end workflow and document with evidence.

### Tasks
- [ ] Run full CRUD flow through UI → API → MySQL
- [ ] Test business rules via UI and Postman:
  - [ ] Create overlapping reservation → verify rejection
  - [ ] Guest count above capacity → verify rejection
  - [ ] Cancel reservation → verify table becomes available for that interval
- [ ] Verify MySQL persistence across application restart
- [ ] Capture screenshots for all required evidence:
  - [ ] Screenshot 1 — Project setup (Angular + Spring Boot structure, config files)
  - [ ] Screenshot 2 — Home/dashboard (main dashboard and navigation)
  - [ ] Screenshot 3 — Create (valid create form + newly saved record)
  - [ ] Screenshot 4 — Read/list (searchable records + detail page)
  - [ ] Screenshot 5 — Update (edited record + updated persisted value)
  - [ ] Screenshot 6 — Delete/status (permitted delete or cancellation/deactivation + resulting list)
  - [ ] Screenshot 7 — API/backend (Postman GET, POST, PUT, DELETE/status)
  - [ ] Screenshot 8 — Database (MySQL tables, sample rows, FK evidence)
- [ ] Compile Postman collection
- [ ] Write API endpoint summary

### Deliverables
- Passing test scenarios (documented Pass/Fail)
- 8 screenshots as evidence
- Postman collection file

### Exit Criteria
- All project-specific test scenarios pass
- Screenshots captured and organized

---

## Phase 5 — Documentation & Submission

**Goal:** Finalize the repository for submission.

### Tasks
- [ ] Write/update `README.md` with setup instructions, features, tech stack
- [ ] Verify `PRD.md`, `Architecture.md`, `rules.md`, `Phases.md`, `design.md`, `MEMORY.md` are complete
- [ ] Add `.gitignore` (excluding `MEMORY.md` and `Architecture.md`)
- [ ] Add `schema.sql` with sample data
- [ ] Add Postman collection JSON
- [ ] Add API endpoint summary
- [ ] Prepare local submission (do NOT push to GitHub)
- [ ] Prepare ZIP submission

### Deliverables
- Complete local repository (do NOT push to GitHub)
- README with all required sections
- `MEMORY.md` updated with final status

### Exit Criteria
- Repository is submission-ready
- All documentation files present and accurate

---

## Phase Timeline (Suggested)

| Phase | Duration | Dependency |
|---|---|---|
| Phase 1 — Database | 1–2 days | — |
| Phase 2 — Backend | 3–4 days | Phase 1 |
| Phase 3 — Frontend | 4–5 days | Phase 2 |
| Phase 4 — Integration & Testing | 2–3 days | Phase 2, Phase 3 |
| Phase 5 — Documentation & Submission | 1–2 days | Phase 4 |

**Total estimated: 11–16 days**
