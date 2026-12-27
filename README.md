# Restaurant Table Reservation and Menu Management System

A Spring Boot and Angular application for managing restaurant tables, customers, menus and reservations. A floating AI assistant is available throughout the application.

## Features

- Dashboard with daily reservations and table status
- Menu categories and items, including INR (`₹`) pricing, dietary labels and availability
- Dining tables, capacity and status management
- Customer profiles with Indian (`+91`) phone validation and reservation booking, availability checks and status updates
- AI assistant with typed commands and confirmation for selected changes
- Order and bill workflows through the assistant when supported by the configured provider

## Requirements

- Java 17 or later and Maven
- Node.js 22.12 or later and npm
- MySQL 8 for the default database profile, or use the in-memory H2 dev profile

## Run locally

Open two terminals from the project root.

**Backend using the temporary dev database**

```powershell
cd backend
mvn spring-boot:run "-Dspring-boot.run.profiles=dev"
```

The dev database is initialized on startup and is lost when the backend stops.

**Frontend**

```powershell
cd frontend
npm ci
npm start
```

Open the URL printed by Angular, normally http://localhost:4200. The development proxy forwards /api requests to http://localhost:8080. Keep both terminals running.

## Use MySQL

Create the restaurant database and initialize it using [schema.sql](backend/src/main/resources/schema.sql). For an existing database, review the migration instructions in [vegetarian menu](docs/vegetarian-menu.md) and [assistant setup](docs/restaurant-assistant.md) before applying changes.

Set the database connection settings in the backend terminal, then run Maven without the dev profile. Use your own values for the placeholders.

```powershell
$env:SPRING_DATASOURCE_URL = "jdbc:mysql://localhost:3306/restaurant_db"
$env:SPRING_DATASOURCE_USERNAME = "<mysql-user>"
$env:SPRING_DATASOURCE_PASSWORD = "<mysql-password>"
mvn spring-boot:run
```

## AI assistant

Configure the provider in the backend process environment—or in a gitignored `backend/src/main/resources/application-local.properties` file using `-Dspring-boot.run.profiles=local` (or `dev,local`)—before starting it. See [assistant setup](docs/restaurant-assistant.md) for OpenAI, Gemini and FreeLLMAPI settings and supported operations. Provider capabilities differ. Keep credentials out of source files and restart the backend after changing environment variables.

Select the floating assistant button on any page. Type a command and press **Enter** to send, or **Shift + Enter** for a newline.

## API and documentation

The REST API runs on port 8080 by default.

| Resource | Base path |
| --- | --- |
| Menu categories | /api/menu-categories |
| Menu items | /api/menu-items |
| Dining tables | /api/dining-tables |
| Customers | /api/customers |
| Reservations | /api/reservations |
| Assistant messages | /api/assistant/message |

See [API summary](docs/API-Endpoint-Summary.md), [Postman instructions](docs/postman/README.md), [architecture](docs/Architecture.md) and [ER diagram](docs/ER_DIAGRAM.md). Report images are in [docs/screenshots](docs/screenshots).

## Project layout

```text
backend/     Spring Boot controllers, services, repositories and database scripts
frontend/    Angular pages, components and API services
docs/        API, deployment, report and assistant documentation
docker/      Container startup script
```

## Tests and builds

```powershell
cd backend
mvn test
```

```powershell
cd frontend
npm run build
npm test
```

Frontend tests require a supported Chrome installation for the configured Karma launcher. Live AI responses require a configured provider.

## Deployment

Container configuration is in [Dockerfile](Dockerfile) and [Dockerfile.vercel](Dockerfile.vercel). See [Antideploy](docs/antideploy.md) and [Vercel](docs/vercel-deployment.md) for deployment setup. Configure database and AI provider settings in the hosting environment.

## Troubleshooting

- If `mvn` is not recognized, install Maven and add its bin directory to PATH. Ensure JAVA_HOME points to your JDK.
- If port 8080 or 4200 is in use, check the running process before stopping it. Angular can also run on another port.
- If the assistant reports that the provider is unavailable, verify the backend environment settings and restart the backend.
