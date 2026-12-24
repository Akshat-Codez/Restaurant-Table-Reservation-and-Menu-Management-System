FROM node:22-bookworm-slim AS frontend-build
WORKDIR /work
COPY frontend/package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install --no-package-lock; fi
COPY frontend/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-17 AS backend-build
WORKDIR /work
COPY backend/pom.xml ./
RUN mvn -B dependency:go-offline
COPY backend/src/main/java/ ./src/main/java/
COPY backend/src/main/resources/application-antideploy.properties backend/src/main/resources/schema-antideploy.sql ./src/main/resources/
COPY --from=frontend-build /work/dist/restaurant-frontend/ ./src/main/resources/static/
RUN mvn -B -DskipTests package

FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
COPY --from=backend-build /work/target/restaurant-reservation-system-1.0.0.jar /app/app.jar
COPY docker/antideploy-start.sh /app/start.sh
ENV SPRING_PROFILES_ACTIVE=antideploy
ENTRYPOINT ["bash", "/app/start.sh"]
