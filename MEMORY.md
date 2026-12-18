# Project Memory

## Restaurant Table Reservation and Menu Management System

### Status
**Current phase:** Phase 2 — Spring Boot Backend (code complete, ~95% — runtime verification pending MySQL credentials)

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

### Phase 2 remaining (runtime verification)
- [ ] Remove `lombok` dependency from pom.xml (orphan now)
- [ ] Get MySQL credentials (root has password; set SPRING_DATASOURCE_* env vars) and start app on :8080
- [ ] Smoke test endpoints (create/list/update/cancel, overlap rejection, capacity rejection)
- [ ] Manual Postman test pass

### Phase 3 — Angular Frontend (NOT STARTED)
- No frontend/ directory. No routing, TypeScript models, HttpClient services, components, or pages. Style per design.md + frontend-design-constraints.md memory.

### Phase 4 — Integration & Testing (NOT STARTED)
- No Postman collection, no API endpoint summary, no screenshots (8 required). Persistence across restart unverified.

### Phase 5 — Documentation & Submission (PARTIAL)
- Docs exist and accurate. Push to GitHub NOT done (user said do not push). ZIP not prepared.

### Blocked
- MySQL runtime testing: need DB credentials (root password unknown). Application code compiles; runtime unverified until credentials supplied.

### Key Decisions
- Five entities maximum: MenuCategory, MenuItem, DiningTable, Customer, Reservation
- Tech stack: Angular + Spring Boot + MySQL
- No React, no JSON Server, no auth/payments/ordering/delivery
- **Lombok REMOVED** — plain POJOs (Lombok 1.18.30 broken on JDK 26; also avoids annotation-processor fragility)
- Reservation statuses: BOOKED, SEATED, COMPLETED, CANCELLED
- DELETE = deactivate (soft), never hard-delete tables/customers/items with references
- `.gitignore` excludes everything EXCEPT MEMORY.md and Architecture.md

### Notes
- Update this file after every completed task so new chats/agents know progress
- Do not commit secrets (passwords, tokens, personal data)
- Commit messages must end with: Co-Authored-By: Claude Code <noreply@anthropic.com>
- **User instruction: do NOT push to GitHub** — ask before any push
- Maven: not on PATH. Use `JAVA_HOME="C:/Program Files/Java/jdk-26.0.2" "$HOME/.m2/wrapper/dists/apache-maven-3.10.2/029671b4cede4cdd1ecdf50317a87c5a891b68e78ab1d012b4086b815835387d/bin/mvn"` from backend/