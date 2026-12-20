# Antideploy deployment

The root Dockerfile builds the Angular frontend and packages it with Spring Boot. Spring Boot serves the frontend and API on the platform's PORT.

The antideploy profile uses the platform's PostgreSQL connection variables. The schema creates missing tables without inserting or resetting data. Local MySQL and H2 profiles remain available.

Build locally with `docker build -t restaurant-system .`. Running the image requires a PostgreSQL database and the corresponding PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE and PGSSLMODE environment variables. Do not commit their values.

Antideploy application settings are recorded in `.antideploy.json`. The deployed address is managed in the Antideploy dashboard.
