<p align="center">
  <img src="frontend/public/logo.svg" alt="Cali Schools" width="360">
</p>

# Cali Schools — Result Management System

A school results-management system for Nursery, Primary and Secondary sections. Admins
configure sessions, classes, subjects and grading scales; teachers enter CA/exam scores and
form-class ratings; results are computed, published and viewed as report cards by parents.

- **Backend** — Spring Boot 3 (Java 17), Spring Security + JWT, JPA/Hibernate, Flyway, PostgreSQL (prod) / H2 (dev & tests), OpenPDF.
- **Frontend** — Angular 20 (standalone components + signals), Angular Material.
- **Packaging** — a single Docker image serving the compiled SPA and the REST API on one origin.

## Repository layout

```
backend/    Spring Boot API (Maven)
frontend/   Angular SPA
Dockerfile  Multi-stage build: Angular → bundled into the Spring Boot jar
render.yaml Render blueprint (web service + managed PostgreSQL)
```

## Local development

Prerequisites: JDK 17, Maven 3.9+, Node 20+.

### Backend

The `dev` profile runs on an in-memory H2 database with sensible development defaults, so no
external services are required.

```bash
cd backend
mvn spring-boot:run
```

API listens on `http://localhost:8080`. A seeded administrator is created on first start
(default `admin@calischools.ng` / `Admin@123` in the `dev` profile only).

### Frontend

```bash
cd frontend
npm install
npm start        # ng serve on http://localhost:4200, proxying /api to :8080
```

## Configuration

All secrets are supplied through environment variables — none ship with defaults outside `dev`.
See [.env.example](.env.example) for the full list. Key variables:

| Variable | Required | Description |
| --- | --- | --- |
| `SPRING_PROFILES_ACTIVE` | prod | `dev` \| `prod` |
| `APP_JWT_SECRET` | yes (non-dev) | JWT signing secret, ≥ 32 bytes |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | yes (non-dev) | Seeded administrator credentials |
| `APP_CORS_ALLOWED_ORIGINS` | yes (prod) | Comma-separated allowed browser origins |
| `DB_HOST` / `DB_PORT` / `DB_NAME` / `DB_USERNAME` / `DB_PASSWORD` | yes (prod) | PostgreSQL connection |

## Build & test

```bash
# Backend: unit + MockMvc integration tests (H2)
cd backend && mvn test

# Frontend: production build
cd frontend && npm run build
```

## Health check

`GET /actuator/health` returns the application health (used by Render's health check).

## Deployment (Docker / Render)

```bash
docker build -t cali-results .
docker run -p 8080:8080 \
  -e SPRING_PROFILES_ACTIVE=prod \
  -e APP_JWT_SECRET=... -e ADMIN_PASSWORD=... \
  -e DB_HOST=... -e DB_USERNAME=... -e DB_PASSWORD=... \
  cali-results
```

On Render, commit the repository and create a Blueprint from `render.yaml`; the database, the
web service and the required environment variables are provisioned automatically.
