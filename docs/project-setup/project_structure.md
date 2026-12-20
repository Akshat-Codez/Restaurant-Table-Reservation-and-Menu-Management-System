# Generated project structure

Actual files under `backend/` and `frontend/`. Excludes `node_modules`, `target`, `dist`, `.angular`, and `.git`. The password value is masked.

```text
restaurant-system/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/
│   │   │   │       └── restaurant/
│   │   │   │           ├── controller/
│   │   │   │           │   ├── CustomerController.java
│   │   │   │           │   ├── DiningTableController.java
│   │   │   │           │   ├── MenuCategoryController.java
│   │   │   │           │   ├── MenuItemController.java
│   │   │   │           │   └── ReservationController.java
│   │   │   │           ├── dto/
│   │   │   │           │   ├── CustomerDTO.java
│   │   │   │           │   ├── DiningTableDTO.java
│   │   │   │           │   ├── MenuCategoryDTO.java
│   │   │   │           │   ├── MenuItemDTO.java
│   │   │   │           │   └── ReservationDTO.java
│   │   │   │           ├── entity/
│   │   │   │           │   ├── Customer.java
│   │   │   │           │   ├── DiningTable.java
│   │   │   │           │   ├── MenuCategory.java
│   │   │   │           │   ├── MenuItem.java
│   │   │   │           │   └── Reservation.java
│   │   │   │           ├── exception/
│   │   │   │           │   ├── BusinessRuleException.java
│   │   │   │           │   ├── ErrorResponse.java
│   │   │   │           │   ├── GlobalExceptionHandler.java
│   │   │   │           │   └── ResourceNotFoundException.java
│   │   │   │           ├── repository/
│   │   │   │           │   ├── CustomerRepository.java
│   │   │   │           │   ├── DiningTableRepository.java
│   │   │   │           │   ├── MenuCategoryRepository.java
│   │   │   │           │   ├── MenuItemRepository.java
│   │   │   │           │   └── ReservationRepository.java
│   │   │   │           ├── service/
│   │   │   │           │   ├── CustomerService.java
│   │   │   │           │   ├── DiningTableService.java
│   │   │   │           │   ├── MenuCategoryService.java
│   │   │   │           │   ├── MenuItemService.java
│   │   │   │           │   └── ReservationService.java
│   │   │   │           └── RestaurantApplication.java
│   │   │   └── resources/
│   │   │       ├── application-dev.properties
│   │   │       ├── application-example.properties
│   │   │       ├── application.properties (password=****)
│   │   │       ├── schema-dev.sql
│   │   │       ├── schema.sql
│   │   │       └── seed-data.sql
│   │   └── test/
│   │       └── java/
│   │           └── com/
│   │               └── restaurant/
│   │                   └── RestaurantWorkflowTests.java
│   └── pom.xml
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── components/
    │   │   │   ├── confirmation-dialog/
    │   │   │   │   └── confirmation-dialog.component.ts
    │   │   │   ├── data-table/
    │   │   │   │   └── data-table.component.ts
    │   │   │   ├── form-field/
    │   │   │   │   └── form-field.component.ts
    │   │   │   ├── nav-bar/
    │   │   │   │   └── nav-bar.component.ts
    │   │   │   └── status-badge/
    │   │   │       └── status-badge.component.ts
    │   │   ├── models/
    │   │   │   ├── customer.model.ts
    │   │   │   ├── dining-table.model.ts
    │   │   │   ├── menu-category.model.ts
    │   │   │   ├── menu-item.model.ts
    │   │   │   └── reservation.model.ts
    │   │   ├── pages/
    │   │   │   ├── customers/
    │   │   │   │   └── customers.component.ts
    │   │   │   ├── dashboard/
    │   │   │   │   └── dashboard.component.ts
    │   │   │   ├── dining-tables/
    │   │   │   │   └── dining-tables.component.ts
    │   │   │   ├── menu-categories/
    │   │   │   │   └── menu-categories.component.ts
    │   │   │   ├── menu-items/
    │   │   │   │   └── menu-items.component.ts
    │   │   │   └── reservations/
    │   │   │       └── reservations.component.ts
    │   │   ├── services/
    │   │   │   ├── api-error.util.ts
    │   │   │   ├── customer.service.ts
    │   │   │   ├── dining-table.service.ts
    │   │   │   ├── menu-category.service.ts
    │   │   │   ├── menu-item.service.ts
    │   │   │   └── reservation.service.ts
    │   │   ├── app.component.ts
    │   │   └── app.routes.ts
    │   ├── index.html
    │   ├── main.ts
    │   └── styles.css
    ├── angular.json
    ├── package-lock.json
    ├── package.json
    ├── proxy.conf.json
    ├── tsconfig.app.json
    └── tsconfig.json
```
