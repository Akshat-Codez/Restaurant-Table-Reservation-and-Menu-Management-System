# Restaurant Table Reservation and Menu Management System

> **Enterprise-grade restaurant operations platform** — built for reception staff, floor managers, and restaurant administrators to manage dining reservations, menu information, table configurations, and customer profiles through a modern Angular frontend and a Spring Boot REST API backed by MySQL.

---

## Table of Contents

- [Overview](#overview)
- [Target Users](#target-users)
- [Core Features](#core-features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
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
│   │   ├── controller/         # REST controllers
│   │   ├── service/            # Business logic layer
│   │   ├── repository/         # Spring Data JPA repositories
│   │   ├── entity/             # JPA entities
│   │   ├── dto/                # Data transfer objects
│   │   ├── exception/          # Global exception handling
│   │   └── config/             # App configuration
│   ├── src/main/resources/
│   │   ├── application.properties          # Production MySQL config
│   │   ├── application-dev.properties      # Dev H2 in-memory config
│   │   ├── schema.sql                      # Production MySQL schema
│   │   ├── schema-dev.sql                  # H2-compatible dev schema
│   │   └── seed-data.sql                   # Seed data for dev mode
│   └── pom.xml
├── frontend/                   # Angular application
│   ├── src/app/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Page-level components
│   │   ├── services/           # HttpClient API services
│   │   ├── models/             # TypeScript interfaces
│   │   └── app-routing.module.ts
│   ├── package.json
│   └── angular.json
├── run-dev.ps1                 # Dev launcher script (repo root)
├── docs/
│   ├── PRD.md                  # Product requirements
│   ├── Architecture.md         # System architecture
│   ├── rules.md                # Project rules & boundaries
│   ├── Phases.md               # Development phases
│   └── design.md               # Design system & theming
├── MEMORY.md                   # Project progress tracker
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- JDK 26 (at `C:\Program Files\Java\jdk-26.0.2`)
- Maven (wrapper provided via `~\.m2\wrapper\dists\apache-maven-3.10.2\`)
- Node.js 18+ and npm
- MySQL Server 8.0+ (production only — not needed for dev mode)
- MySQL Workbench (optional, for DB inspection)
- Postman (for API testing)

### Quick Start — Dev Mode (H2 in-memory, no MySQL required)

From the repo root (`C:\Users\aksha\freellmapi\`):

```powershell
.\run-dev.ps1
```

This starts:
- **Backend:** Spring Boot on `http://localhost:8080` (H2 in-memory, MySQL compatibility mode)
- **Frontend:** Angular on `http://localhost:4200`
- **H2 Console:** `http://localhost:8080/h2-console`

Seed data loads automatically. Schema + data are in `backend/src/main/resources/schema-dev.sql` and `seed-data.sql`.

### Manual Start — Two Terminals

**Terminal 1 — Backend:**
```powershell
cd C:\Users\aksha\freellmapi\restaurant-system\backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-26.0.2"
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

**Terminal 2 — Frontend:**
```powershell
cd C:\Users\aksha\freellmapi\restaurant-system\frontend
npm start
```

Open **http://localhost:4200** in your browser.

### Production Mode (MySQL)

```bash
cd backend
# Configure MySQL credentials in src/main/resources/application.properties
./mvnw spring-boot:run
```

### Frontend Setup

```bash
cd frontend
npm install
ng serve
```

The UI will be available at `http://localhost:4200`.

### Database Setup

Run the schema script in MySQL:

```bash
mysql -u root -p < backend/src/main/resources/schema.sql
```

---

## API Endpoints

| Resource | GET List | GET by ID | POST | PUT | DELETE |
|---|---|---|---|---|---|
| Menu Categories | `/api/menu-categories` | `/api/menu-categories/{id}` | `/api/menu-categories` | `/api/menu-categories/{id}` | `/api/menu-categories/{id}` |
| Menu Items | `/api/menu-items` | `/api/menu-items/{id}` | `/api/menu-items` | `/api/menu-items/{id}` | `/api/menu-items/{id}` |
| Dining Tables | `/api/dining-tables` | `/api/dining-tables/{id}` | `/api/dining-tables` | `/api/dining-tables/{id}` | `/api/dining-tables/{id}` |
| Customers | `/api/customers` | `/api/customers/{id}` | `/api/customers` | `/api/customers/{id}` | `/api/customers/{id}` |
| Reservations | `/api/reservations` | `/api/reservations/{id}` | `/api/reservations` | `/api/reservations/{id}` | `/api/reservations/{id}` |
| Availability | `/api/reservations/availability` | — | — | — | — |

See the Postman collection in the repository for example requests and responses.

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

Execute the following scenarios:

1. Create menu categories/items and dining tables
2. Register a customer and book a table
3. Attempt overlapping reservation → verify rejection
4. Attempt guest count above table capacity → verify rejection
5. Cancel a reservation → verify table becomes available for that interval

Test with Postman (all GET/POST/PUT/DELETE operations) and the Angular UI. Verify MySQL persistence across application restarts.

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