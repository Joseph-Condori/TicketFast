# TicketFast — Sistema Web de Reserva de Entradas de Cine

**TicketFast** es una plataforma full-stack para la gestión y reserva en línea de entradas de cine, selección interactiva de butacas en tiempo real, confitería digital, planificador de salidas y emisión de **e-Ticket QR**.

---

## Arquitectura del Sistema

- **Frontend:** Angular 21 (Standalone Components, Signals, Tailwind CSS v3, TypeScript estricto) con proxy hacia `/api`.
- **Backend:** Spring Boot 3.4.5 (Java 17), arquitectura en capas (`config`, `security`, `entity`, `repository`, `dto`, `service`, `controller`, `exception`), autenticación stateless mediante **JWT** y contraseñas cifradas con **BCrypt**.
- **Concurrencia y Base de Datos:** Control de doble venta mediante transacciones `@Transactional`, bloqueo pesimista (`PESSIMISTIC_WRITE`) sobre función y asientos ordenados por ID, y restricción única `slot_activo` en base de datos (**PostgreSQL 16** en producción y **H2** en modo PostgreSQL para desarrollo/CI).
- **Documentación API:** Swagger / OpenAPI (`springdoc-openapi-starter-webmvc-ui`).

---

## Estructura del Repositorio

```text
TicketFast/
├── .github/workflows/        # Pipelines CI/CD con GitHub Actions
│   ├── ci-backend.yml        # Pruebas Maven (Java 17)
│   ├── ci-frontend.yml       # Build de producción Angular (Node 20)
│   └── cd-deploy.yml         # Empaquetado JAR + Dist y publicación de artefactos
├── backend/                  # API REST Spring Boot 3.4.5 (Java 17)
├── frontend/                 # Aplicación SPA Angular 21
├── database/                 # Scripts SQL (schema.sql / seed.sql)
├── ci-cd-java/               # Módulo Java independiente para pruebas de evolución v1 -> v2 -> v3
├── docs/                     # Manuales formales del proyecto
│   ├── manual-github.md
│   ├── ci-cd-pipelines.md
│   └── manual-usuario-ticketfast.md
└── README.md
```

---

## Ejecución Local

### 1. Backend (Spring Boot + H2 en perfil `dev`)
```bash
cd backend
./mvnw spring-boot:run
```
En Windows PowerShell:
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
Para ejecutar la suite de pruebas automatizadas:
```bash
cd backend
./mvnw test
```

### 2. Frontend (Angular 21)
```bash
cd frontend
npm ci
npm start
```
Para generar el build de producción:
```bash
cd frontend
npm run build
```

---

## Cuentas Demo

| Rol | Correo electrónico | Contraseña | Acceso principal |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin@ticketfast.com` | `Admin123!` | `/admin` (Dashboard, Películas, Salas, Funciones, Usuarios) |
| **Cliente** | `cliente@ticketfast.com` | `Cliente123!` | `/cartelera`, `/dulceria`, `/planificador`, `/reservar/:id`, `/mis-reservas` |

---

## Resumen de Pipelines CI/CD (GitHub Actions)

| Workflow | Archivo | Disparadores | Objetivo principal |
| :--- | :--- | :--- | :--- |
| **CI Backend** | `.github/workflows/ci-backend.yml` | `push` / `pull_request` a `develop` y `main` (`backend/**`) | Configura Java 17 Temurin con caché Maven y ejecuta `./mvnw test`. |
| **CI Frontend** | `.github/workflows/ci-frontend.yml` | `push` / `pull_request` a `develop` y `main` (`frontend/**`) | Configura Node 20 con caché npm y ejecuta `npm ci` + `npm run build`. |
| **CD Deploy** | `.github/workflows/cd-deploy.yml` | `push` a `main` y `workflow_dispatch` | Empaqueta el JAR del backend (`./mvnw -DskipTests package`), compila el frontend (`npm run build`), sube artefactos (`actions/upload-artifact@v4`) y genera resumen en `$GITHUB_STEP_SUMMARY`. |

---

## Documentación Adicional

- [Manual de Uso de GitHub y GitFlow](docs/manual-github.md)
- [Documentación Técnica de Pipelines CI/CD y Evolución v1 → v2 → v3](docs/ci-cd-pipelines.md)
- [Manual de Usuario de TicketFast](docs/manual-usuario-ticketfast.md)

## Registro de Versiones
- v1.0.1: Validacion de flujo GitFlow (develop -> PR QA -> main) y pipelines CI/CD.
