# Restaurant Table Reservation and Menu Management System

> **Enterprise-grade restaurant operations platform** — built for reception staff, floor managers, and restaurant administrators to manage dining reservations, menu information, table configurations, and customer profiles through a modern Angular frontend and a Spring Boot REST API backed by MySQL.

---

## Table of Contents

- [Overview](#overview)
- [Screenshots & UI Preview](#screenshots--ui-preview)
- [Target Users](#target-users)
- [Core Features](#core-features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Quick Start — Dev Mode (one command)](#quick-start--dev-mode-one-command)
  - [Manual Start — Two Terminals](#manual-start--two-terminals)
  - [Run on Your System (for coworkers)](#run-on-your-system-for-coworkers)
  - [Production Mode (MySQL)](#production-mode-mysql)
  - [Troubleshooting](#troubleshooting)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Testing](#testing)
- [Project Rules](#project-rules)
- [Development Phases](#development-phases)
- [Design System](#design-system)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

The Restaurant Table Reservation and Menu Management System is a full-stack application that replaces paper-based booking diaries and phone coordination with a single digital view of table capacity, booking times, guest details, and reservation status. Staff can register guests, check table availability for a date/time, reserve a table, and update arrival/cancellation status.

**Scope:** One restaurant location. Excludes online ordering, payment processing, delivery integration, POS billing, and kitchen operations.

**Expected outcome:** A working Angular application that persists valid data in MySQL through Spring Boot REST APIs, verified end-to-end via Postman and the UI.

---

## Screenshots & UI Preview

> **Note:** Screenshots are captured from a live running instance of the app (Phases.md requires 8 evidence screenshots). Once you've started the app per [Getting Started](#getting-started), take screenshots at these URLs and save them into `docs/screenshots/`:

| # | Evidence item | What to capture | Page / URL |
|---|---------------|-----------------|------------|
| 1 | Project setup | Backend + Spring Boot structure, config files | `backend/pom.xml`, `frontend/package.json` |
| 2 | Home / Dashboard | Main dashboard + navigation | `http://localhost:4200/` |
| 3 | Create | Valid create form + newly saved record | Any Add/Create page |
| 4 | Read / List | Searchable records + detail page | `http://localhost:4200/menu-items` |
| 5 | Update | Edited record + updated persisted value | Edit any record |
| 6 | Delete / Status | Permitted delete or cancellation/deactivation + resulting list | Reservations page |
| 7 | API / Backend | Postman GET, POST, PUT, DELETE/status | `http://localhost:8080/api/menu-categories` |
| 8 | Database | MySQL tables, sample rows, FK evidence | MySQL Workbench / H2 Console |

After capturing, reference them here, e.g.:

```markdown
![Dashboard](docs/screenshots/02-home-dashboard.png)
![Create](docs/screenshots/03-create.png)
![Read & Details](docs/screenshots/04-read-list.png)
![Update](docs/screenshots/05-update.png)
![Delete / Status](docs/screenshots/06-delete-status.png)
![ER Diagram](docs/screenshots/08-er-diagram.png)
```

---

## Target Users

| User Role | Responsibilities |
|---|---|
| Reception Staff | Register guests, book tables, check availability, check-in/check-out |
| Floor Managers | Monitor table occupancy, manage daily reservation list, oversee table status |
| Restaurant Administrators | Maintain menu categories/items, configure dining tables, manage customer profiles |

---

## Core Features

- **Menu Management** — Full CRUD for menu categories and menu items (item code, name, price, dietary label, availability)
- **Table Management** — Configure dining tables with table number, seating capacity, section, and status
- **Customer Management** — Register and maintain customer profiles (name, phone, email, notes)
- **Reservation Booking** — Create, read, update, and cancel reservations with time-slot conflict checking
- **Availability Check** — Query table availability for a specific date/time interval
- **Daily Overview** — Dashboard with today's reservations and table occupancy summary
- **Business Rule Enforcement** — Overlap detection, capacity validation, protected delete/deactivation rules

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular (components, router, reactive forms, HttpClient, Bootstrap / Angular Material) |
| Backend | Spring Boot (REST controllers, service layer, Spring Data JPA repositories) |
| Database | MySQL (InnoDB, auto-generated PKs, foreign keys, unique/NOT NULL constraints) |
| API | JSON REST over HTTP |
| Build Tools | Maven (`pom.xml`), npm (`package.json`) |
| Testing | Postman, browser DevTools, MySQL Workbench, IDE terminal |
| Version Control | Git / GitHub |

---

## System Architecture

The application follows a clean layered architecture:

```
┌─────────────────────────────────────┐
│         Angular Frontend            │
│  Components • Services • Router     │
└──────────────┬──────────────────────┘
               │ HTTP / JSON
┌──────────────▼──────────────────────┐
│       Spring Boot Backend           │
│  Controllers → Services → Repos     │
└──────────────┬──────────────────────┘
               │ JDBC / JPA
┌──────────────▼──────────────────────┐
│          MySQL Database             │
│  InnoDB • PK/FK • Constraints       │
└─────────────────────────────────────┘
```

For detailed architecture, folder/file structure, and technology decisions, see [`Architecture.md`](Architecture.md).

---

## Project Structure

```
restaurant-system/
├── backend/                    # Spring Boot application
│   ├── src/main/java/
│   │   └── com/restaurant/
│   │       ├── controller/     # REST controllers
│   │       ├── service/        # Business logic & validation layer
│   │       ├── repository/     # Spring Data JPA repositories
│   │       ├── entity/         # JPA entities
│   │       ├── dto/            # Data transfer objects
│   │       └── exception/      # Global exception handling
│   ├── src/main/resources/
│   │   ├── application.properties          # Production MySQL config
│   │   ├── application-dev.properties      # Dev H2 in-memory config
│   │   ├── schema.sql                      # Production MySQL schema & sample data
│   │   ├── schema-dev.sql                  # H2-compatible dev schema
│   │   └── seed-data.sql                   # Seed data for dev mode
│   ├── src/test/java/
│   │   └── com/restaurant/
│   │       └── RestaurantWorkflowTests.java # Integration tests (H2 dev profile)
│   └── pom.xml
├── frontend/                   # Angular standalone application
│   ├── src/app/
│   │   ├── components/         # Reusable UI components (nav-bar, data-table, status-badge, etc.)
│   │   ├── pages/              # Dashboard, master data & reservation workflow pages
│   │   ├── services/           # HttpClient API services & error handler
│   │   ├── models/             # TypeScript interfaces matching backend DTOs
│   │   └── app.routes.ts       # Angular Router routes
│   ├── proxy.conf.json         # Dev proxy (/api -> http://localhost:8080)
│   ├── package.json
│   └── angular.json
├── docs/
│   ├── API-Endpoint-Summary.md # Endpoint & error format reference
│   ├── ER_DIAGRAM.md           # Mermaid ER diagram & schema rules
│   ├── er-diagram.html         # Interactive visual ER diagram
│   ├── Postman-Collection.json # Ready-to-import Postman requests
│   └── screenshots/            # Evidence screenshots
├── PRD.md                      # Product requirements
├── Architecture.md             # System architecture
├── rules.md                    # Project rules & boundaries
├── Phases.md                   # Development phases
├── design.md                   # Design system & theming
├── MEMORY.md                   # Project progress tracker
└── README.md
```

---

## Getting Started

### Prerequisites

Install these on **each machine** that will run the project:

| Tool | Version | Purpose | Install check |
|------|---------|---------|---------------|
| JDK | 17+ (tested on JDK 25) | Run the Spring Boot backend | `java -version` |
| Maven | 3.10+ | Build & test the backend | `mvn -v` |
| Node.js | 18+ / npm | Run the Angular frontend | `node -v && npm -v` |
| MySQL Server | 8.0+ | Production database | `mysql --version` |
| MySQL Workbench | optional | Inspect the database | GUI |
| Postman | optional | Test API endpoints | GUI |

> **Dev mode uses H2 (in-memory)** — you can run and test locally with `--spring.profiles.active=dev` without MySQL, or run the default profile against MySQL 8.0+.

### Manual Start — Two Terminals

**Terminal 1 — Backend (MySQL mode)**
```powershell
cd backend
$env:SPRING_DATASOURCE_USERNAME = "root"
$env:SPRING_DATASOURCE_PASSWORD = "<your_mysql_password>"
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.2"
mvn spring-boot:run
```

*(Or for H2 in-memory dev mode without MySQL: `mvn spring-boot:run "-Dspring-boot.run.profiles=dev"`)*

**Terminal 2 — Frontend**
```powershell
cd frontend
npm install      # first time only
npm start
```

Open **http://localhost:4200** in your browser. Angular's dev proxy ([`frontend/proxy.conf.json`](frontend/proxy.conf.json)) forwards `/api/*` requests to `http://localhost:8080`.

### Production Mode (MySQL Initialization)

1. Ensure the `MySQL80` service is running.
2. Load the schema and sample data:
```powershell
Get-Content -Raw backend\src\main\resources\schema.sql | mysql -u root -p
```
3. Set `SPRING_DATASOURCE_USERNAME` and `SPRING_DATASOURCE_PASSWORD` environment variables (see [`backend/src/main/resources/application.properties`](backend/src/main/resources/application.properties)) and start Spring Boot.

### Troubleshooting

| Problem | Fix |
|---------|-----|
| `mvn` not found | Add Maven to PATH or use your IDE/bundled `mvn.cmd` |
| `JAVA_HOME` not set | Point `$env:JAVA_HOME` to your JDK installation (e.g., `C:\Program Files\Java\jdk-25.0.2`) |
| Backend fails to start | Ensure port 8080 is free and MySQL credentials/service are active (or use `dev` profile) |
| Frontend fails | Run `npm install` in `frontend/`, then `npm start` |
| CORS errors | Backend allows `http://localhost:4200` only; run frontend on that port |

---

## API Endpoints

| Resource | GET List | GET by ID | POST | PUT | DELETE |
|---|---|---|---|---|---|
| Menu Categories | `/api/menu-categories` | `/api/menu-categories/{id}` | `/api/menu-categories` | `/api/menu-categories/{id}` | `/api/menu-categories/{id}` |
| Menu Items | `/api/menu-items` | `/api/menu-items/{id}` | `/api/menu-items` | `/api/menu-items/{id}` | `/api/menu-items/{id}` |
| Dining Tables | `/api/dining-tables` | `/api/dining-tables/{id}` | `/api/dining-tables` | `/api/dining-tables/{id}` | `/api/dining-tables/{id}` |
| Customers | `/api/customers` | `/api/customers/{id}` | `/api/customers` | `/api/customers/{id}` | `/api/customers/{id}` |
| Reservations | `/api/reservations` | `/api/reservations/{id}` | `/api/reservations` | `/api/reservations/{id}` | `/api/reservations/{id}` (409; cancel via status) |
| Reservation By Date | `/api/reservations/by-date?date=YYYY-MM-DD` | — | — | — | — |
| Reservation Status | — | — | — | `/api/reservations/{id}/status` | — |
| Availability | `/api/reservations/availability?tableId=&date=&startTime=&endTime=` | — | — | — | — |

See [`docs/API-Endpoint-Summary.md`](docs/API-Endpoint-Summary.md) and [`docs/Postman-Collection.json`](docs/Postman-Collection.json) for full details and ready-to-import requests.

---

## Database Schema

Five main entities with InnoDB tables, foreign keys, and constraints:

- **MenuCategory** (categoryId PK, categoryName, description, active)
- **MenuItem** (menuItemId PK, itemCode unique, categoryId FK, itemName, price DECIMAL, dietaryLabel, availabilityStatus)
- **DiningTable** (tableId PK, tableNumber unique, seatingCapacity, sectionName, tableStatus)
- **Customer** (customerId PK, customerName, phone, email, notes)
- **Reservation** (reservationId PK, reservationCode unique, customerId FK, tableId FK, reservationDate DATE, startTime, endTime, guestCount, status, specialRequest)

See [`backend/src/main/resources/schema.sql`](backend/src/main/resources/schema.sql) for the full DDL.

---

## Testing

* **Backend automated tests:** Run `mvn test` in `backend/` to execute [`RestaurantWorkflowTests.java`](backend/src/test/java/com/restaurant/RestaurantWorkflowTests.java) against the H2 `dev` profile (verifies protected deletes, duplicate table rejection, overlap/capacity rejection, and reservation status transitions).
* **Frontend build:** Run `npm run build` in `frontend/`.
* **Manual end-to-end scenarios (Postman + Angular UI + MySQL):**
  1. Create menu categories/items and dining tables
  2. Register a customer and book a table
  3. Attempt overlapping reservation → verify `409 Conflict` rejection
  4. Attempt guest count above table capacity → verify `409 Conflict` rejection
  5. Check in, complete, or cancel a reservation → verify table availability and MySQL persistence across restarts

---

## Project Rules

See [`rules.md`](rules.md) for what to build, what to avoid (libraries, errors), and AI boundaries.

---

## Development Phases

See [`Phases.md`](Phases.md) for the multi-phase development plan.

---

## Design System

See [`design.md`](design.md) for colors, theme, typography, and UI design guidelines.

---

## Project Memory

See [`MEMORY.md`](MEMORY.md) for progress tracking — updated after each completed task.

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m "Add your feature"`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## License

Internal Use — LNT Construction

---

**Restaurant Table Reservation and Menu Management System**  
Built with Angular + Spring Boot + MySQL