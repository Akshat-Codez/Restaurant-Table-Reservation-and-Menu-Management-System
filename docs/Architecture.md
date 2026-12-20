# System Architecture

## Restaurant Table Reservation and Menu Management System

---

### 1. Application Flow

```
User (Browser)
     │
     ▼
┌─────────────────┐
│  Angular UI     │  Components, Router, Reactive Forms
│  (port 4200)    │  HttpClient services → REST API
└────────┬────────┘
         │ HTTP / JSON
         ▼
┌─────────────────┐
│ Spring Boot     │  REST Controllers
│ Backend         │  Service Layer (business rules/validation)
│  (port 8080)    │  Spring Data JPA Repositories
└────────┬────────┘
         │ JDBC / JPA (SQL)
         ▼
┌─────────────────┐
│   MySQL 8.0+    │  InnoDB tables, PK/FK, constraints
│   Database      │  Persists across restarts
└─────────────────┘
```

**Request lifecycle:**
1. User interacts with Angular component → calls Angular service method
2. Angular service sends HTTP request (GET/POST/PUT/DELETE) to Spring Boot controller
3. Controller delegates to service class
4. Service applies validations and business rules (overlap, capacity, protected delete)
5. Service calls Spring Data JPA repository to persist/read from MySQL
6. Response flows back: JSON → Angular service → component updates the view

---

### 2. Tech Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Frontend | Angular | 17+ | SPA UI, components, router, forms |
| Frontend Styling | Bootstrap / Angular Material | Latest | Responsive layout, theming |
| HTTP Client | Angular HttpClient | Built-in | REST API communication |
| Backend | Spring Boot | 3.x | REST API server |
| Backend Web | Spring MVC | Built-in | Controller layer |
| Data Access | Spring Data JPA | Built-in | Repository layer |
| Database | MySQL | 8.0+ | Persistent storage (InnoDB) |
| Build (Backend) | Maven | 3.8+ | Dependency management, `pom.xml` |
| Build (Frontend) | npm / Angular CLI | Latest | `package.json`, dev/build server |
| API Format | JSON | — | Request/Response payload |
| Testing | Postman | Latest | API request/response verification |
| DB Tooling | MySQL Workbench | Latest | Schema inspection, sample data |

---

### 3. Layered Architecture (Backend)

```
┌─────────────────────────────────────┐
│  Controller Layer                   │
│  REST endpoints (@RestController)   │
│  • Input validation                 │
│  • HTTP status codes & responses    │
└─────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────┐
│  Service Layer                      │
│  Business rules & validations       │
│  • Overlap checking                 │
│  • Capacity validation              │
│  • Protected delete rules           │
└─────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────┐
│  Repository Layer                   │
│  Spring Data JPA (@Repository)      │
│  • CRUD operations                  │
│  • Custom queries                   │
└─────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────┐
│  Entity Layer                       │
│  JPA Entities (@Entity)             │
│  • MenuCategory, MenuItem,          │
│    DiningTable, Customer, Reservation│
└─────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────┐
│  MySQL Database (InnoDB)            │
└─────────────────────────────────────┘
```

---

### 4. Folder & File Architecture

#### Backend (`backend/`)

```
backend/
├── pom.xml
├── src/
│   └── main/
│       ├── java/com/restaurant/
│       │   ├── config/           # App config (CORS, DB, etc.)
│       │   ├── controller/       # REST controllers
│       │   │   ├── MenuCategoryController.java
│       │   │   ├── MenuItemController.java
│       │   │   ├── DiningTableController.java
│       │   │   ├── CustomerController.java
│       │   │   └── ReservationController.java
│       │   ├── service/          # Business logic
│       │   │   ├── MenuCategoryService.java
│       │   │   ├── MenuItemService.java
│       │   │   ├── DiningTableService.java
│       │   │   ├── CustomerService.java
│       │   │   └── ReservationService.java
│       │   ├── repository/       # JPA repositories
│       │   │   ├── MenuCategoryRepository.java
│       │   │   ├── MenuItemRepository.java
│       │   │   ├── DiningTableRepository.java
│       │   │   ├── CustomerRepository.java
│       │   │   └── ReservationRepository.java
│       │   ├── entity/           # JPA entities
│       │   │   ├── MenuCategory.java
│       │   │   ├── MenuItem.java
│       │   │   ├── DiningTable.java
│       │   │   ├── Customer.java
│       │   │   └── Reservation.java
│       │   ├── dto/              # Request/Response DTOs
│       │   │   ├── MenuCategoryDTO.java
│       │   │   ├── MenuItemDTO.java
│       │   │   ├── DiningTableDTO.java
│       │   │   ├── CustomerDTO.java
│       │   │   └── ReservationDTO.java
│       │   ├── exception/        # Global exception handling
│       │   │   ├── GlobalExceptionHandler.java
│       │   │   ├── ResourceNotFoundException.java
│       │   │   └── BusinessRuleException.java
│       │   └── RestaurantApplication.java
│       └── resources/
│           ├── application.properties
│           └── schema.sql        # MySQL DDL + sample data
```

#### Frontend (`frontend/`)

```
frontend/
├── package.json
├── angular.json
├── tsconfig.json
└── src/
    ├── index.html
    ├── styles.css
    └── app/
        ├── app.component.ts/html/css
        ├── app-routing.module.ts
        ├── app.module.ts
        ├── components/           # Reusable UI components
        │   ├── nav-bar/
        │   ├── data-table/
        │   ├── status-badge/
        │   ├── confirmation-dialog/
        │   └── form-field/
        ├── pages/                # Page-level components
        │   ├── dashboard/
        │   ├── menu-categories/
        │   ├── menu-items/
        │   ├── dining-tables/
        │   ├── customers/
        │   └── reservations/
        ├── services/             # HttpClient API services
        │   ├── menu-category.service.ts
        │   ├── menu-item.service.ts
        │   ├── dining-table.service.ts
        │   ├── customer.service.ts
        │   └── reservation.service.ts
        ├── models/               # TypeScript interfaces
        │   ├── menu-category.model.ts
        │   ├── menu-item.model.ts
        │   ├── dining-table.model.ts
        │   ├── customer.model.ts
        │   └── reservation.model.ts
        └── guards/               # Route guards (if needed)
```

---

### 5. Entity Relationships (ER Summary)

```
MenuCategory 1 : N MenuItem
Customer      1 : N Reservation
DiningTable   1 : N Reservation
```

- One-to-many relationships are clearly marked
- Reservation has optional relationships to Customer and Table (both required for a valid booking)
- Foreign keys enforce referential integrity via InnoDB

---

### 6. API Design

RESTful resource-oriented endpoints:

```
/api/menu-categories        GET, POST, PUT, DELETE
/api/menu-items             GET, POST, PUT, DELETE
/api/dining-tables          GET, POST, PUT, DELETE
/api/customers              GET, POST, PUT, DELETE
/api/reservations           GET, POST, PUT, DELETE
/api/reservations/availability  GET (check table availability)
```

- Meaningful HTTP status codes: 200, 201, 204, 400, 404, 409
- JSON error responses with error code and message

---

### 7. Connectivity

- Angular frontend → Spring Boot backend: JSON over HTTP (CORS enabled)
- Spring Boot backend → MySQL: JDBC via Spring Data JPA
- Environment-specific configuration via `application.properties` (backend) and `environment.ts` (frontend)
