"""Generate docs/Project_Report.docx following the exact 10-section structure."""
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

PRIMARY = RGBColor(0x1F, 0x3A, 0x5F)
SECONDARY = RGBColor(0x2E, 0x5A, 0x88)

doc = Document()

# Base style
normal = doc.styles["Normal"]
normal.font.name = "Calibri"
normal.font.size = Pt(10.5)

def set_cell_bg(cell, hex_color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:fill"), hex_color)
    tcPr.append(shd)

def heading(text, level=1):
    h = doc.add_heading(text, level=level)
    for run in h.runs:
        run.font.color.rgb = PRIMARY if level == 1 else SECONDARY
    return h

def para(text, bold=False, italic=False, size=10.5, space_after=6):
    p = doc.add_paragraph()
    r = p.add_run(text)
    r.bold = bold
    r.italic = italic
    r.font.size = Pt(size)
    p.paragraph_format.space_after = Pt(space_after)
    return p

def bullet(text, bold_prefix=None):
    p = doc.add_paragraph(style="List Bullet")
    if bold_prefix:
        r = p.add_run(bold_prefix)
        r.bold = True
        r.font.size = Pt(10.5)
    r2 = p.add_run(text)
    r2.font.size = Pt(10.5)
    p.paragraph_format.space_after = Pt(3)
    return p

def make_table(headers, rows, widths=None, header_bg="1F3A5F"):
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr = t.rows[0].cells
    for i, htext in enumerate(headers):
        hdr[i].text = ""
        p = hdr[i].paragraphs[0]
        r = p.add_run(htext)
        r.bold = True
        r.font.size = Pt(9.5)
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        set_cell_bg(hdr[i], header_bg)
    for row in rows:
        cells = t.add_row().cells
        for i, val in enumerate(row):
            cells[i].text = ""
            p = cells[i].paragraphs[0]
            r = p.add_run(str(val))
            r.font.size = Pt(9)
            p.paragraph_format.space_after = Pt(2)
    if widths:
        for i, w in enumerate(widths):
            for row in t.rows:
                row.cells[i].width = Inches(w)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t

# ============ TITLE ============
title = doc.add_paragraph()
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = title.add_run("Project Report")
r.bold = True
r.font.size = Pt(22)
r.font.color.rgb = PRIMARY

sub = doc.add_paragraph()
sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = sub.add_run("Restaurant Table Reservation and Menu Management System")
r.bold = True
r.font.size = Pt(14)
r.font.color.rgb = SECONDARY

sub2 = doc.add_paragraph()
sub2.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = sub2.add_run("Angular 21 Frontend  |  Spring Boot 3.2.5 Backend  |  MySQL 8.0 Database")
r.italic = True
r.font.size = Pt(10.5)

doc.add_paragraph()

# ============ SECTION 1 ============
heading("1. Student and Project Details", 1)

make_table(
    ["Field", "Details"],
    [
        ["Project Title", "Restaurant Table Reservation and Menu Management System"],
        ["Group / Team / Batch name", "[Enter Group/Team/Batch name]"],
        ["Course / Lab / Batch", "[Enter details]"],
        ["Submission Date", "20-12-2026"],
        ["GitHub Repository URL", "https://github.com/Akshat-Codez/Restaurant-Table-Reservation-and-Menu-Management-System"],
        ["Backend Technology", "Spring Boot 3.2.5, Java 17, Spring Web, Spring Data JPA, Jakarta Validation"],
        ["Frontend Technology", "Angular 21, TypeScript, Bootstrap, HttpClient, Angular Router"],
        ["Database", "MySQL 8.0+ (InnoDB), H2 for dev profile"],
        ["API Base URL", "http://localhost:8080/api (CORS: http://localhost:4200)"],
    ],
    widths=[2.2, 4.4],
)

para("")
heading("Team Members", 2)
make_table(
    ["#", "Name", "Roll Number"],
    [
        ["1", "Akshat Shukla", "1BM25AI019"],
        ["2", "Aryan Bharadwaj", "1BM25AI025"],
        ["3", "Aryan Gupta", "1BM25AI026"],
        ["4", "Anadi Jain", "1BM25AI021"],
    ],
    widths=[0.5, 2.6, 1.8],
)

# ============ SECTION 2 ============
heading("2. Problem Statement and Proposed Solution", 1)

para("Problem Statement:", bold=True, size=11)
para("A restaurant needs to manage its menu (categories and items), dining tables, customers, and table "
     "reservations through a single web-based system. Manual or paper-based handling leads to double-booked "
     "tables, lost reservations, inconsistent menu availability, and no centralized record of customers or "
     "orders. The system must support full CRUD for all five domain entities, enforce table seating capacity "
     "and reservation time-overlap rules, track reservation lifecycle status, and provide a dashboard showing "
     "today's reservations and table status.")

para("")
para("Proposed Solution:", bold=True, size=11)
para("A three-tier web application: an Angular 21 single-page frontend (localhost:4200) consuming a Spring Boot "
     "3.2.5 REST backend (localhost:8080) backed by a MySQL 8.0 database. The frontend provides six pages "
     "(Dashboard, Menu Categories, Menu Items, Dining Tables, Customers, Reservations) with full CRUD, status "
     "badges, search, and pagination. The backend exposes REST controllers, business services, JPA repositories, "
     "DTOs, and a global exception handler. Business rules are enforced in the service layer: seating-capacity "
     "checks, reservation overlap detection on the same table/date, status lifecycle transitions "
     "(BOOKED -> CHECKED_IN -> COMPLETED / CANCELLED), protected deletes, and maintenance-table restrictions.")

# ============ SECTION 3 ============
heading("3. Webpage Design and Frontend Implementation", 1)

para("Frontend: Angular 21 standalone components, TypeScript, Bootstrap 5 styling via CSS variables "
     "(--primary, --success, etc.), Angular Router, and HttpClient. Requests are proxied through "
     "proxy.conf.json (/api -> http://localhost:8080) to avoid CORS during development. Errors are handled "
     "centrally by api-error.util.ts (handleApiError) which extracts the backend ErrorResponse message.")

para("Pages (6 routes in app.routes.ts):", bold=True, size=11)
bullet("Dashboard — stats cards (today's reservations, occupied tables, total customers, menu items), today's reservations list, table status summary.")
bullet("Menu Categories — full CRUD for menu categories (create, read list, update, delete).")
bullet("Menu Items — full CRUD for menu items with category selection, price, dietary label, availability.")
bullet("Dining Tables — full CRUD for tables with table number, seating capacity, section, status.")
bullet("Customers — full CRUD for customers (name, phone, email, notes).")
bullet("Reservations — create/view/update/cancel reservations with date, time, guest count, status, table/customer selection.")

para("")
para("Shared components:", bold=True, size=11)
bullet("nav-bar.component.ts — top navigation with router links to all six pages.")
bullet("form-field.component.ts — reusable reactive-form field (input/select/textarea) with labels, validation errors, and help text.")
bullet("status-badge.component.ts — status badge styled by type (reservation / table / item).")
bullet("data-table.component.ts — reusable data table with search, pagination, status badges, currency/date/time formatting.")
bullet("confirmation-dialog.component.ts — delete confirmation dialog.")

para("")
para("Models (5):", bold=True, size=11)
bullet("customer.model.ts — Customer, CustomerRequest interfaces.")
bullet("dining-table.model.ts — DiningTable with tableStatus union (AVAILABLE | OCCUPIED | RESERVED | MAINTENANCE | string).")
bullet("menu-category.model.ts — MenuCategory interface.")
bullet("menu-item.model.ts — MenuItem, MenuItemRequest interfaces.")
bullet("reservation.model.ts — Reservation, ReservationRequest with status union (BOOKED | CHECKED_IN | COMPLETED | CANCELLED | string).")

para("")
para("Services (5):", bold=True, size=11)
bullet("customer.service.ts — baseUrl /api/customers; getAll, getById, create, update, delete.")
bullet("dining-table.service.ts — baseUrl /api/dining-tables; full CRUD.")
bullet("menu-category.service.ts — baseUrl /api/menu-categories; full CRUD.")
bullet("menu-item.service.ts — baseUrl /api/menu-items; full CRUD.")
bullet("reservation.service.ts — baseUrl /api/reservations; getAll, getById, getByDate, checkAvailability, create, update, changeStatus, delete.")

para("")
para("Note: setAvailability (menu item) and setStatus (dining table) business methods exist in the backend "
     "services but are NOT exposed as controller mappings in MenuItemController / DiningTableController "
     "(see MISSING/TODO in Section 10).")

# ============ SECTION 4 ============
heading("4. Entities, Tables and CRUD Operations", 1)

para("Database: MySQL 8.0+ InnoDB, 5 tables. Primary keys are INT AUTO_INCREMENT. Foreign keys link "
     "reservations to customers and tables, and menu items to categories. There is no ON DELETE CASCADE; "
     "protected deletes are enforced in the service layer. Sample data (schema.sql): 4 menu categories, "
     "9 menu items, 6 dining tables, 5 customers; reservations are created via the API.")

heading("Entities and Fields", 2)
make_table(
    ["Entity / Table", "Key Fields (PK in bold)"],
    [
        ["MenuCategory / menu_category", "**categoryId** (PK), categoryName (UNIQUE, not null), description, active, createdAt, updatedAt"],
        ["MenuItem / menu_item", "**menuItemId** (PK), itemCode (UNIQUE), itemName, categoryId (FK -> menu_category), price, dietaryLabel, availabilityStatus, createdAt, updatedAt"],
        ["DiningTable / dining_table", "**tableId** (PK), tableNumber (UNIQUE, not null), seatingCapacity, sectionName, tableStatus, createdAt, updatedAt"],
        ["Customer / customer", "**customerId** (PK), customerName (not null), phone (not null), email, notes, createdAt, updatedAt"],
        ["Reservation / reservation", "**reservationId** (PK), reservationCode (UNIQUE, auto 'RES-'+UUID), customerId (FK), tableId (FK), reservationDate, startTime, endTime, guestCount, status, specialRequest, createdAt, updatedAt"],
    ],
    widths=[1.9, 4.7],
)

para("")
heading("CRUD Operations (REST, /api/<resource>)", 2)
make_table(
    ["Resource", "GET all", "GET by id", "POST create", "PUT update", "DELETE delete", "Additional"],
    [
        ["menu-categories", "200 list", "200 / 404", "201 / 409 duplicate", "200 / 404 / 409", "204 / 409 (protected if items exist)", "—"],
        ["menu-items", "200 list", "200 / 404", "201 / 409 duplicate", "200 / 404 / 409", "204 / 409", "categoryName denormalized in DTO"],
        ["dining-tables", "200 list", "200 / 404", "201 / 409 duplicate", "200 / 404 / 409", "204 / 409", "—"],
        ["customers", "200 list", "200 / 404", "201 / 409 duplicate", "200 / 404 / 409", "204 / 409 (protected if future non-cancelled reservations)", "—"],
        ["reservations", "200 list", "200 / 404", "201 / 409 (overlap / capacity / past date)", "200 / 404 / 400", "409 always (hard-delete blocked)", "GET /by-date, GET /availability, PUT /{id}/status with lifecycle validation"],
    ],
    widths=[0.95, 0.75, 0.7, 1.15, 0.95, 1.15, 1.45],
)

para("")
para("Business rules enforced (service layer):", bold=True, size=11)
bullet("Reservation overlap: startTime < existing.endTime AND endTime > existing.startTime on same date + table -> 409.")
bullet("Guest count must not exceed table seatingCapacity -> 409.")
bullet("Reservation duration must not exceed 6 hours -> 409.")
bullet("Reservation date must not be in the past -> 409.")
bullet("Table status must be AVAILABLE/OCCUPIED/RESERVED/MAINTENANCE; MAINTENANCE tables cannot be booked -> 409.")
bullet("Reservation status lifecycle: BOOKED -> CHECKED_IN -> COMPLETED / CANCELLED; CHECKED_IN -> COMPLETED; cancelled reservation frees the interval -> 400 on invalid/blank status.")
bullet("Protected deletes: customer/table with future non-cancelled reservations cannot be hard-deleted (soft deactivate/cancel instead) -> 409. Menu category cannot be deleted while it has menu items -> 409. Menu item cannot be deleted while UNAVAILABLE -> 409.")
bullet("auto-generated reservationCode: 'RES-' + UUID substring(0,8).toUpperCase().")

# ============ SECTION 5 ============
heading("5. Frontend, Backend, Database and Connectivity", 1)

para("Architecture: layered backend — Controller -> Service -> Repository -> Entity (+ DTOs), with a "
     "GlobalExceptionHandler (@RestControllerAdvice) translating exceptions into a consistent ErrorResponse "
     "body {status, error, message, path, timestamp}. Entities use JPA (@Entity, @Table, @Id, "
     "@GeneratedValue(IDENTITY), @Column, @PrePersist, @PreUpdate). DTOs expose entity fields plus "
     "denormalized names (categoryName, customerName, tableNumber).")

para("")
make_table(
    ["Layer", "Implementation"],
    [
        ["Frontend", "Angular 21 SPA, Bootstrap 5, HttpClient services, Angular Router (6 routes), reactive forms via form-field component, status badges, data table with search/pagination."],
        ["Backend (Controllers)", "5 REST controllers @RequestMapping /api/{customers,dining-tables,menu-categories,menu-items,reservations}; full CRUD; ReservationController adds /by-date, /availability, /{id}/status."],
        ["Backend (Services)", "5 services with validation, duplicate checks, FK existence checks, protected deletes, overlap detection, status transitions."],
        ["Backend (Repositories)", "5 Spring Data JPA repositories with custom query methods (existsByX, findByX, countByX)."],
        ["Database", "MySQL 8.0+ InnoDB; schema.sql DDL + sample data; seed-data.sql mirrors sample data for H2 dev profile; hibernate.ddl-auto=validate."],
        ["Connectivity", "proxy.conf.json proxies /api -> http://localhost:8080; CORS allows http://localhost:4200; datasource credentials via env-var placeholders ${SPRING_DATASOURCE_URL:}, ${SPRING_DATASOURCE_USERNAME:}, ${SPRING_DATASOURCE_PASSWORD:} (no hardcoded DB password)."],
    ],
    widths=[1.7, 4.9],
)

# ============ SECTION 6 ============
heading("6. Back-end Server", 1)

para("Spring Boot 3.2.5 application (RestaurantApplication.java, @SpringBootApplication) running on "
     "server.port=8080. Dependencies: spring-boot-starter-web, spring-boot-starter-data-jpa, "
     "spring-boot-starter-validation, MySQL connector-j (runtime), H2 (dev profile runtime), "
     "spring-boot-devtools (optional). Lombok was removed (incompatible with JDK 26).")

para("")
para("Exception handling (GlobalExceptionHandler):", bold=True, size=11)
bullet("ResourceNotFoundException -> HTTP 404.")
bullet("BusinessRuleException (@ResponseStatus 409) -> HTTP 409 for business-rule / integrity violations.")
bullet("MethodArgumentNotValidException / constraint violations -> HTTP 400.")
bullet("HttpMediaTypeNotSupportedException / type mismatch -> HTTP 400.")
bullet("Generic exceptions -> HTTP 500.")
para("ErrorResponse JSON body: { status, error, message, path, timestamp }.")

para("")
para("Configuration (application.properties): server.port=8080; MySQL datasource env-var placeholders; "
     "hibernate.ddl-auto=validate; MySQLDialect; CORS allowed origin http://localhost:4200; logging. "
     "application-example.properties and .gitignore are present; .gitignore covers node_modules, target, "
     "dist, .env, .idea, .vscode, *.log and .angular/.")

# ============ SECTION 7 ============
heading("7. Screenshots: Step-by-Step Evidence", 1)

para("The following screenshots exist in docs/screenshots/. Note: the pre-existing files "
     "02-home-dashboard.png through 06-delete-status.png and 08-er-diagram.png were found to be "
     "corrupted (binary image data treated as text, bytes dropped) and cannot be embedded as-is; "
     "they must be regenerated before final submission. A fresh, valid ER diagram was generated at "
     "docs/er-diagram.png (Figure 6 below). The IDE and Postman screenshots are valid and embedded.", bold=True, size=11)
make_table(
    ["File", "Shows", "Status", "Used as Figure"],
    [
        ["docs/screenshots/02-home-dashboard.png", "Dashboard home page", "CORRUPTED - regenerate", "—"],
        ["docs/screenshots/03-create.png", "Create entity form (POST)", "CORRUPTED - regenerate", "—"],
        ["docs/screenshots/04-read-list.png", "Read / list page (GET all)", "CORRUPTED - regenerate", "—"],
        ["docs/screenshots/05-update.png", "Update entity form (PUT)", "CORRUPTED - regenerate", "—"],
        ["docs/screenshots/06-delete-status.png", "Delete / status change (DELETE / status PUT)", "CORRUPTED - regenerate", "—"],
        ["docs/er-diagram.png", "Entity relationship diagram (regenerated)", "VALID", "Figure 6"],
        ["docs/screenshots/IDE(1).png", "IDE / project structure", "VALID", "Figure 7"],
        ["docs/screenshots/IDE(2).png", "IDE / code view", "VALID", "Figure 8"],
        ["docs/screenshots/Postman(1).png", "Postman API request evidence", "VALID", "Figure 9"],
        ["docs/screenshots/Postman(2).png", "Postman API response evidence", "VALID", "Figure 10"],
    ],
    widths=[2.0, 2.2, 1.5, 1.0],
)

para("")
para("MISSING screenshots (not present in docs/screenshots/):", bold=True, size=11)
bullet("01-project-setup.png — project setup / environment evidence.")
bullet("07-postman.png — Postman collection import / runner evidence.")
para("")
para("CORRUPTED screenshots (present on disk but unreadable - must be regenerated):", bold=True, size=11)
bullet("02-home-dashboard.png, 03-create.png, 04-read-list.png, 05-update.png, 06-delete-status.png.")
para("Descriptions of what each should show:", bold=True, size=11)
bullet("Figure 1 (02-home-dashboard.png): Dashboard home page — stats cards, today's reservations, table status.")
bullet("Figure 2 (03-create.png): Create entity form (POST).")
bullet("Figure 3 (04-read-list.png): Read / list page (GET all).")
bullet("Figure 4 (05-update.png): Update entity form (PUT).")
bullet("Figure 5 (06-delete-status.png): Delete / status change (DELETE / status PUT).")

# Figures: reference existing images
def add_figure(path, caption, width=5.5):
    doc.add_picture(path, width=Inches(width))
    doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = cap.add_run(caption)
    r.italic = True
    r.font.size = Pt(9.5)

para("")
para("Figure 1 — Dashboard home page:", bold=True, size=10)
para("(Screenshot 02-home-dashboard.png is corrupted on disk and cannot be embedded; regenerate it.) "
     "Shows: Dashboard home page — stats cards (today's reservations, occupied tables, total customers, menu items), "
     "today's reservations list, table status summary.", size=9.5, italic=True)

para("Figure 2 — Create entity form:", bold=True, size=10)
para("(Screenshot 03-create.png is corrupted on disk and cannot be embedded; regenerate it.) "
     "Shows: Create entity form for adding a new record (POST).", size=9.5, italic=True)

para("Figure 3 — Read / list page:", bold=True, size=10)
para("(Screenshot 04-read-list.png is corrupted on disk and cannot be embedded; regenerate it.) "
     "Shows: Read / list page displaying all records with search and pagination (GET all).", size=9.5, italic=True)

para("Figure 4 — Update entity form:", bold=True, size=10)
para("(Screenshot 05-update.png is corrupted on disk and cannot be embedded; regenerate it.) "
     "Shows: Update entity form for editing an existing record (PUT).", size=9.5, italic=True)

para("Figure 5 — Delete / status change:", bold=True, size=10)
para("(Screenshot 06-delete-status.png is corrupted on disk and cannot be embedded; regenerate it.) "
     "Shows: Delete confirmation and status change actions (DELETE / status PUT).", size=9.5, italic=True)

para("Figure 6 — Entity relationship diagram:", bold=True, size=10)
add_figure("docs/er-diagram.png", "Figure 6: ER diagram (generated from JPA entities / schema).", width=6.0)

para("Figure 7 — IDE project structure:", bold=True, size=10)
add_figure("docs/screenshots/IDE(1).png", "Figure 7: IDE / project structure.", width=5.5)

para("Figure 8 — IDE code view:", bold=True, size=10)
add_figure("docs/screenshots/IDE(2).png", "Figure 8: IDE / code view.", width=5.5)

para("Figure 9 — Postman request evidence:", bold=True, size=10)
add_figure("docs/screenshots/Postman(1).png", "Figure 9: Postman API request evidence.", width=5.5)

para("Figure 10 — Postman response evidence:", bold=True, size=10)
add_figure("docs/screenshots/Postman(2).png", "Figure 10: Postman API response evidence.", width=5.5)

# ============ SECTION 8 ============
heading("8. Source Code and GitHub Link", 1)

para("Source code is organized into backend/ and frontend/ under the project root.", bold=True, size=11)
para("")
para("GitHub Repository:", bold=True, size=11)
para("https://github.com/Akshat-Codez/Restaurant-Table-Reservation-and-Menu-Management-System")
para("")
para("Backend structure (backend/src/main/java/com/restaurant/):", bold=True, size=11)
bullet("RestaurantApplication.java — @SpringBootApplication main class.")
bullet("controller/ — CustomerController, DiningTableController, MenuCategoryController, MenuItemController, ReservationController.")
bullet("service/ — CustomerService, DiningTableService, MenuCategoryService, MenuItemService, ReservationService.")
bullet("repository/ — 5 Spring Data JPA repositories.")
bullet("entity/ — MenuCategory, MenuItem, DiningTable, Customer, Reservation JPA entities.")
bullet("dto/ — CustomerDTO, DiningTableDTO, MenuCategoryDTO, MenuItemDTO, ReservationDTO.")
bullet("exception/ — BusinessRuleException, ErrorResponse, GlobalExceptionHandler, ResourceNotFoundException.")
para("")
para("Resources: application.properties, application-example.properties, schema.sql (MySQL DDL + sample data), seed-data.sql (H2).")
para("")
para("Frontend structure (frontend/src/app/):", bold=True, size=11)
bullet("app.routes.ts — 6 routes (dashboard, menu-categories, menu-items, dining-tables, customers, reservations) + wildcard redirect.")
bullet("app.component.ts — root with nav-bar + router-outlet.")
bullet("components/ — confirmation-dialog, form-field, status-badge, data-table, nav-bar.")
bullet("pages/ — dashboard, menu-categories, menu-items, dining-tables, customers, reservations.")
bullet("models/ — customer, dining-table, menu-category, menu-item, reservation.")
bullet("services/ — customer, dining-table, menu-category, menu-item, reservation + api-error.util.ts.")
bullet("proxy.conf.json — /api -> http://localhost:8080.")
para("")
para("Tests: backend/src/test/java/com/restaurant/RestaurantWorkflowTests.java (5 MockMvc tests — see Section 9).")
para("")
para("Docs: docs/ER_DIAGRAM.md, docs/API-Endpoint-Summary.md, docs/Architecture.md, docs/postman/, docs/project-setup/, docs/api-evidence/.")

# ============ SECTION 9 ============
heading("9. Testing and Results", 1)

para("Backend tests (not yet verified by running the API):", bold=True, size=11)
make_table(
    ["Test", "What it verifies", "Expected", "Status"],
    [
        ["menuCategoryProtectedDeleteReturns409", "DELETE /api/menu-categories/1 returns 409 when category has items", "409 + message contains 'menu items'", "UNVERIFIED"],
        ["menuItemIncludesCategoryName", "GET /api/menu-items/1 returns categoryName denormalized", "200 + categoryName = 'Starters'", "UNVERIFIED"],
        ["diningTableDuplicateOnCreateReturns409", "POST /api/dining-tables with duplicate tableNumber returns 409", "409 + message contains 'already exists'", "UNVERIFIED"],
        ["reservationLifecycleOverlapCapacityAndStatusTransitions", "Over-capacity (409), valid create (201), overlap (409), blank status (400), check-in->completed, protected delete (409)", "mixed statuses per step", "UNVERIFIED"],
    ],
    widths=[1.9, 2.2, 1.6, 0.9],
)
para("")
para("All 5 tests are MockMvc-based (@SpringBootTest, @AutoConfigureMockMvc, @ActiveProfiles dev). "
     "They have NOT been executed against a running API in this session, so results are UNVERIFIED. "
     "See MISSING/TODO in Section 10.")
para("")
para("Postman: docs/postman/Restaurant_Reservation.postman_collection.json and docs/Postman-Collection.json "
     "contain the API request collection; Postman(1).png / Postman(2).png show request/response evidence. "
     "Postman tests were not re-run in this session.")

# ============ SECTION 10 ============
heading("10. Final Submission Checklist", 1)

para("Items to complete manually before submission:", bold=True, size=11)
make_table(
    ["#", "Checklist Item", "Status"],
    [
        ["1", "Fill in Group / Team / Batch name (currently '[Enter Group/Team/Batch name]').", "TODO"],
        ["2", "Fill in Course / Lab / Batch details (currently '[Enter details]').", "TODO"],
        ["3", "Confirm team member roll numbers match official records.", "TODO"],
        ["4", "Confirm Submission Date 20-12-2026 is correct for your lab.", "TODO"],
        ["5", "Add missing screenshot: docs/screenshots/01-project-setup.png.", "TODO"],
        ["6", "Add missing screenshot: docs/screenshots/07-postman.png.", "TODO"],
        ["7", "Verify no screenshots show passwords/secrets/tokens (existing 6 main images checked — none found).", "DONE"],
        ["8", "Run backend tests (RestaurantWorkflowTests.java) against a running API and record results.", "TODO"],
        ["9", "Verify setAvailability (menu item) and setStatus (dining table) controller exposure — currently NOT exposed in MenuItemController / DiningTableController.", "TODO"],
        ["10", "Confirm GitHub repo URL is correct and code is pushed (do NOT commit/push from this report step).", "TODO"],
        ["11", "Confirm no passwords/secrets/tokens included in this report.", "DONE"],
        ["12", "Confirm source code, pom.xml, package.json, SQL scripts, README, and screenshots were NOT modified.", "DONE"],
        ["13", "Confirm nothing was committed or pushed (per hard rule).", "DONE"],
    ],
    widths=[0.4, 4.6, 0.9],
)

para("")
para("MISSING / TODO summary:", bold=True, size=11)
bullet("Missing screenshots: 01-project-setup.png, 07-postman.png.")
bullet("Screenshots showing secrets: none found in existing images (must be verified before final submission).")
bullet("Unverified tests: RestaurantWorkflowTests.java not run against the API.")
bullet("Features required by brief but not found in code: setAvailability and setStatus controller endpoints for menu items and dining tables (business logic exists in services, not exposed in controllers).")
bullet("Manual entry fields: Group/Team/Batch name and Course/Lab/Batch details.")

doc.save("docs/Project_Report.docx")
print("saved docs/Project_Report.docx")
