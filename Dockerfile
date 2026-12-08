# syntax=docker/dockerfile:1

# ---- Stage 1: build the Angular frontend ----
FROM node:20-alpine AS web
WORKDIR /web
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# ---- Stage 2: build the Spring Boot backend, bundling the SPA into the jar ----
FROM maven:3.9-eclipse-temurin-17 AS api
WORKDIR /api
COPY backend/pom.xml ./
RUN mvn -q -B -DskipTests dependency:go-offline || true
COPY backend/src ./src
COPY --from=web /web/dist/cali-results-frontend/browser/ ./src/main/resources/static/
RUN mvn -q -B -DskipTests package

# ---- Stage 3: runtime ----
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=api /api/target/results-backend-0.0.1-SNAPSHOT.jar app.jar
ENV SPRING_PROFILES_ACTIVE=prod
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
