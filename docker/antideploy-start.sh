#!/usr/bin/env bash
set -euo pipefail
: "${PGHOST:?Antideploy must provide PGHOST}"
: "${PGUSER:?Antideploy must provide PGUSER}"
: "${PGPASSWORD:?Antideploy must provide PGPASSWORD}"
: "${PGDATABASE:?Antideploy must provide PGDATABASE}"
export SPRING_DATASOURCE_URL="jdbc:postgresql://${PGHOST}:${PGPORT:-5432}/${PGDATABASE}?sslmode=${PGSSLMODE:-require}"
export SPRING_DATASOURCE_USERNAME="$PGUSER"
export SPRING_DATASOURCE_PASSWORD="$PGPASSWORD"
exec java -jar /app/app.jar
