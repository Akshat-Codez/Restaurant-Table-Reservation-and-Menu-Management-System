# Project Memory

## Restaurant Table Reservation and Menu Management System

### Status
**Current phase:** Phase 5 — Documentation & Submission (in progress)

### Completed
- [x] GitHub repository cloned
- [x] README.md — official project documentation with description, features, tech stack, getting started
- [x] PRD.md — product requirements, target users, features, scope
- [x] Architecture.md — app flow, layered architecture, folder/file structure, tech stack
- [x] rules.md — what to build, what to avoid, business rule boundaries, AI boundaries
- [x] Phases.md — 5-phase development plan with tasks and exit criteria
- [x] design.md — color palette, typography, spacing, components, theme
- [x] .gitignore — configured (MEMORY.md and Architecture.md are NOT ignored; andrej-karpathy-skills/ is ignored)
- [x] docs/ER_DIAGRAM.md — Mermaid ER diagram with 1:N relationships and field details
- [x] docs/er-diagram.html — rendered SVG ER diagram (viewable standalone)
- [x] andrej-karpathy-skills — reviewed and four principles applied
- [x] backend/src/main/resources/schema.sql — MySQL DDL for all five entities + sample data (categories 4, menu items 9, dining tables 6, customers 5). Matches docs/ER_DIAGRAM.md field-for-field.
- [x] **Phase 2 code written (all layers):**
  - Lombok REMOVED from all 5 entities — plain POJOs with manual getters/setters/constructors/toString. (Lombok 1.18.30 is broken on JDK 26 — silent no-op.)
  - 5 repositories: MenuCategory, MenuItem, DiningTable, Customer, Reservation (incl. overlap queries)
  - 5 DTOs: MenuCategoryDTO, MenuItemDTO, DiningTableDTO, CustomerDTO, ReservationDTO
  - Exceptions: ResourceNotFoundException, BusinessRuleException, ErrorResponse, GlobalExceptionHandler (@RestControllerAdvice → 400/404/409/500 JSON)
  - 5 services with rules: overlap (non-cancelled, semi-open interval), capacity, protected delete (409, no hard delete), status transitions, deactivate-on-delete
  - 5 controllers + GET /api/reservations/availability
  - Compiles clean (7→~35 source files, BUILD SUCCESS)
- [x] **Phase 2 runtime verification — PASSED:**
  - Backend running on http://localhost:8080 (JDK 26, Spring Boot 3.2.5, MySQL restaurant_db)
  - GET all 6 resources ✓ (menu-categories 4, menu-items 9, dining-tables 6, customers 5, reservations)
  - POST reservation/customer/table/category/item ✓
  - Overlap rejection 409 ✓, Capacity rejection 409 ✓
  - Status transitions CHECKED_IN/COMPLETED/CANCELLED ✓, invalid transitions 409 ✓
  - Availability endpoint (overlap/non-overlap) ✓
  - Protected deletes customer+table 409 ✓, DELETE reservation 409 (cancel instead) ✓
  - GET by-date ✓, PUT updates ✓, DELETE customer/table/category/item 204 ✓
- [x] **Backend bugfixes, DTO enrichment & automated tests:**
  - `DiningTableService`: duplicate `tableNumber` check fixed for both `create()` and `update()`.
  - `GlobalExceptionHandler`: added `IllegalArgumentException` → `400 Bad Request`.
  - `MenuItemDTO` enriched with `categoryName`; `ReservationDTO` enriched with `customerName` and `tableNumber`.
  - `RestaurantWorkflowTests` added under `backend/src/test/java/com/restaurant/` (`mvn test`: 4/4 passing).
- [x] **Phase 3 — Angular Frontend — ALIGNED & BUILD VERIFIED:**
  - Added `provideZoneChangeDetection({ eventCoalescing: true })` in `frontend/src/main.ts` for Angular 21 change detection.
  - Aligned all 5 models and 5 services with backend DTOs and endpoints; added `api-error.util.ts` for centralized error extraction.
  - Updated `DashboardComponent`, `NavBarComponent` (Angular-controlled mobile collapse toggle), `DataTableComponent` (Details action), `StatusBadgeComponent`, all 4 master data pages (search, pagination, details card, validation, error/success alerts), and `ReservationsComponent` (Check Availability, Check-In, Complete, Cancel).
  - `npm run build` (`ng build`) succeeded.
- [x] **Phase 4 — Integration & Testing:**
  - `docs/Postman-Collection.json` — ready-to-import Postman collection (all 6 resources + availability + by-date)
  - `docs/API-Endpoint-Summary.md` — complete endpoint reference with status codes, business rules, error format
  - `docs/ER_DIAGRAM.md` — updated link to `docs/er-diagram.html`.
  - Full end-to-end CRUD & business-rule verification passed via Angular proxy (`http://localhost:4200/api`) across all 5 entities (Create, Read, Update, Delete, Protected Delete `409`, Duplicate `409`, Over-capacity `409`, Overlap `409`, Check-In/Complete/Cancel transitions, Availability after cancel).
  - Screenshots captured in `docs/screenshots/` via live Chrome CDP: `02-home-dashboard.png`, `03-create.png`, `04-read-list.png`, `05-update.png`, `06-delete-status.png`, `08-er-diagram.png`.
  - Remaining manual screenshots (external desktop tools): `01-project-setup` (IDE/folder tree), `07-postman` (Postman request/response), and `08-mysql-workbench` (MySQL Workbench tables/rows).

### Phase 5 — Documentation & Submission (in progress)
- docs/Postman-Collection.json ✓ created
- docs/API-Endpoint-Summary.md ✓ created
- ZIP submission ✓ prepared — C:\Users\aksha\freellmapi\Restaurant-System-Submission.zip (80 files, 91.6 KB, local only; excludes .git, node_modules, target, dist)
- Push to GitHub NOT done (user said do not push).

### Key Decisions
- Five entities maximum: MenuCategory, MenuItem, DiningTable, Customer, Reservation
- Tech stack: Angular + Spring Boot + MySQL
- No React, no JSON Server, no auth/payments/ordering/delivery
- **Lombok REMOVED** — plain POJOs (Lombok 1.18.30 broken on JDK 26; also avoids annotation-processor fragility)
- Reservation statuses: BOOKED, CHECKED_IN, COMPLETED, CANCELLED. Allowed transitions: BOOKED→CHECKED_IN/COMPLETED/CANCELLED, CHECKED_IN→COMPLETED.
- DELETE = deactivate (soft), never hard-delete tables/customers/items with references; reservations cannot be deleted (cancel instead).
- `.gitignore` excludes everything EXCEPT MEMORY.md and Architecture.md
- MySQL root password: [REDACTED] (NEVER commit). SPRING_DATASOURCE_* env vars configured for runtime.

### Notes
- Update this file after every completed task so new chats/agents know progress
- Do not commit secrets (passwords, tokens, personal data)
- Commit messages must end with: Co-Authored-By: Claude Code <noreply@anthropic.com>
- **User instruction: do NOT push to GitHub** — ask before any push
- Maven: not on PATH. Use `JAVA_HOME="C:/Program Files/Java/jdk-26.0.2" "$HOME/.m2/wrapper/dists/apache-maven-3.10.2/029671b4cede4cdd1ecdf50317a87c5a891b68e78ab1d012b4086b815835387d/bin/mvn"` from backend/
- MySQL: not on PATH; use `C:/Program Files/MySQL/MySQL Server 8.0/bin/mysql.exe`