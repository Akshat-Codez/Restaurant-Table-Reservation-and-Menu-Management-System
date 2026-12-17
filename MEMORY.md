# Project Memory

## Restaurant Table Reservation and Menu Management System

### Status
**Current phase:** Phase 0 — Project setup & documentation (in progress)

### Completed
- [x] GitHub repository cloned
- [x] README.md — official project documentation with description, features, tech stack, getting started
- [x] PRD.md — product requirements, target users, features, scope
- [x] Architecture.md — app flow, layered architecture, folder/file structure, tech stack
- [x] rules.md — what to build, what to avoid, business rule boundaries, AI boundaries
- [x] Phases.md — 5-phase development plan with tasks and exit criteria
- [x] design.md — color palette, typography, spacing, components, theme
- [x] .gitignore — configured (MEMORY.md and Architecture.md are NOT ignored)
- [x] docs/ER_DIAGRAM.md — Mermaid ER diagram with 1:N relationships and field details
- [x] docs/er-diagram.html — rendered SVG ER diagram (viewable standalone)

### In Progress
- [ ] Phase 1 — Database design & schema (schema.sql not yet created)

### Next Steps
- Create `backend/src/main/resources/schema.sql` with MySQL DDL for all five entities
- Create backend Spring Boot project structure
- Create frontend Angular project structure

### Blocked
- (none)

### Key Decisions
- Five entities maximum: MenuCategory, MenuItem, DiningTable, Customer, Reservation
- Tech stack: Angular + Spring Boot + MySQL
- No React, no JSON Server, no auth/payments/ordering/delivery
- .gitignore excludes everything EXCEPT MEMORY.md and Architecture.md (those are tracked)

### Notes
- Update this file after every completed task so new chats/agents know progress
- Do not commit secrets (passwords, tokens, personal data)
- Commit messages must end with: Co-Authored-By: Claude Code <noreply@anthropic.com>
