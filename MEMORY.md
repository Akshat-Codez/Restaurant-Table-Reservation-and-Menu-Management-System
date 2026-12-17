# Project Memory

## Restaurant Table Reservation and Menu Management System

### Status
**Current phase:** Phase 2 — Spring Boot Backend (in progress, ~25% complete)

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
- [x] andrej-karpathy-skills — reviewed CLAUDE.md / CURSOR.md / EXAMPLES.md / README.zh.md; applied four principles (Think Before Coding, Simplicity First, Surgical Changes, Goal-Driven Execution)
- [x] backend/src/main/resources/schema.sql — MySQL DDL for all five entities + sample data (categories 4, menu items 9, dining tables 6, customers 5). Matches docs/ER_DIAGRAM.md field-for-field.

### Phase 2 — Spring Boot Backend (PARTIAL — ~25% complete)

**Done (on disk):**
- backend/pom.xml — Spring Boot 3.2.5, Java 17, Spring Web, Spring Data JPA, MySQL connector, devtools, test
- backend/src/main/java/com/restaurant/RestaurantApplication.java — @SpringBootApplication main class
- backend/src/main/resources/application.properties — MySQL via env var placeholders, hibernate.ddl-auto=validate, CORS for localhost:4200
- All 5 entity files exist with correct names matching class names: MenuCategory, MenuItem, DiningTable, Customer, Reservation (currently use Lombok @Data/@NoArgsConstructor/@AllArgsConstructor/@Builder)
- backend/src/main/java/com/restaurant/repository/MenuCategoryRepository.java — JpaRepository<MenuCategory, Integer>

**Not yet done (Phase 2 remaining):**
- Remove/resolve Lombok dependency (still present in pom.xml and all 5 entities)
- Create 4 missing repositories: MenuItemRepository, DiningTableRepository, CustomerRepository, ReservationRepository (ReservationRepository needs @Query findByTableIdAndReservationDate)
- Create 5 DTOs: MenuCategoryDTO, MenuItemDTO, DiningTableDTO, CustomerDTO, ReservationDTO
- Create exception classes: ResourceNotFoundException, BusinessRuleException, ErrorResponse, GlobalExceptionHandler
- Create 5 services with business rules: overlap validation, capacity validation, protected delete, status transitions (Booked→Checked-in→Completed or Booked→Cancelled)
- Create 5 REST controllers + GET /api/reservations/availability endpoint
- Run mvn clean compile and verify app starts on localhost:8080

**Note:** The prior summary overstated Phase 2 progress (claimed entities/DTOs were plain POJOs with Lombok removed, and that all controllers/services/repositories existed). That is NOT the current disk state. Entities still use Lombok; only MenuCategoryRepository exists; no controllers, services, DTOs, or exception classes exist yet.

### Phase 3 — Angular Frontend (NOT STARTED)
- No frontend/ directory exists. No routing, TypeScript models, HttpClient services, components, or pages.

### Phase 4 — Integration & Testing (NOT STARTED)
- MySQL persistence not verified. No Postman collection, no API endpoint summary, no screenshots.

### Phase 5 — Documentation & Submission (PARTIAL)
- Docs exist (README, PRD, Architecture, rules, Phases, design, MEMORY.md).
- Push to GitHub not done; ZIP not prepared. andrej-karpathy-skills/ is gitignored so it won't be pushed.

### Blocked
- (none)

### Key Decisions
- Five entities maximum: MenuCategory, MenuItem, DiningTable, Customer, Reservation
- Tech stack: Angular + Spring Boot + MySQL
- No React, no JSON Server, no auth/payments/ordering/delivery
- .gitignore excludes everything EXCEPT MEMORY.md and Architecture.md (those are tracked)
- Lombok decision pending: either keep Lombok + add annotation processor, or remove Lombok and rewrite entities/DTOs as plain POJOs

### Notes
- Update this file after every completed task so new chats/agents know progress
- Do not commit secrets (passwords, tokens, personal data)
- Commit messages must end with: Co-Authored-By: Claude Code <noreply@anthropic.com>
