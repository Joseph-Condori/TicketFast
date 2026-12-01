# Documentación Técnica de Pipelines CI/CD y Evolución de Versiones

Este documento detalla la configuración de los 3 workflows de **GitHub Actions** ubicados en `.github/workflows/` y la guía de pruebas de evolución por versiones (`v1` → `v2` → `v3`) para el módulo de calificación (`0–20`).

---

## 1. Descripción Técnica de los Workflows CI/CD

### 1.1 `ci-backend.yml` — Integración Continua Backend
- **Archivo:** `.github/workflows/ci-backend.yml`
- **Disparadores:** `push` y `pull_request` hacia `develop` y `main` cuando existan cambios en `backend/**` o en el propio workflow.
- **Paso a paso:**
  1. **Checkout (`actions/checkout@v4`):** descarga el código del repositorio en el runner `ubuntu-latest`.
  2. **Java 17 + Caché Maven (`actions/setup-java@v4`):** configura Eclipse Temurin JDK 17 (alineado con `<java.version>17</java.version>` en `backend/pom.xml`) y habilita el caché de dependencias `~/.m2`.
  3. **Permisos Maven Wrapper:** ejecuta `chmod +x mvnw` dentro de `backend/`.
  4. **Pruebas automatizadas:** ejecuta `./mvnw test`, validando compilación, contexto Spring Boot, seguridad JWT y pruebas de concurrencia/reservas con H2.

### 1.2 `ci-frontend.yml` — Integración Continua Frontend
- **Archivo:** `.github/workflows/ci-frontend.yml`
- **Disparadores:** `push` y `pull_request` hacia `develop` y `main` cuando existan cambios en `frontend/**` o en el propio workflow.
- **Paso a paso:**
  1. **Checkout (`actions/checkout@v4`):** obtiene el código fuente en `ubuntu-latest`.
  2. **Node.js 20 + Caché npm (`actions/setup-node@v4`):** configura Node 20 utilizando `frontend/package-lock.json` para cachear módulos.
  3. **Instalación determinística:** ejecuta `npm ci` en `frontend/`.
  4. **Compilación de producción:** ejecuta `npm run build` (`ng build`), verificando compilación TypeScript estricto, plantillas Angular 21 y presupuestos de bundle.

### 1.3 `cd-deploy.yml` — Despliegue Continuo y Publicación de Artefactos
- **Archivo:** `.github/workflows/cd-deploy.yml`
- **Disparadores:** `push` a `main` y ejecución manual (`workflow_dispatch`).
- **Paso a paso:**
  1. **Checkout + Entornos:** configura Java 17 (Temurin + caché Maven) y Node 20 (caché npm).
  2. **Empaquetado Backend:** ejecuta `chmod +x mvnw && ./mvnw -DskipTests package` en `backend/`, generando el `.jar` ejecutable en `backend/target/`.
  3. **Compilación Frontend:** ejecuta `npm ci && npm run build` en `frontend/`, generando los estáticos en `frontend/dist/frontend/browser`.
  4. **Publicación de artefactos (`actions/upload-artifact@v4`):** sube `ticketfast-backend-jar` y `ticketfast-frontend-dist` con retención de 14 días.
  5. **Resumen de despliegue (`$GITHUB_STEP_SUMMARY`):** registra rama, commit SHA, nombres de artefactos y guía para habilitar el job opcional `deploy-pages` (GitHub Pages).

---

## 2. Guía de Pruebas de Evolución por Versiones (`v1` → `v2` → `v3`) — Módulo de Calificación `0–20`

Para demostrar trazabilidad en Gestión de Versiones y CI/CD en `/ci-cd-java` y el sistema principal, la evolución incremental del módulo de calificación en escala vigesimal (`0–20`) se valida en tres versiones progresivas:

| Versión | Alcance funcional | Validación esperada en CI |
| :--- | :--- | :--- |
| **`v1.0.0`** | Cálculo básico del promedio simple de 3 criterios (`Audio`, `Proyección`, `Atención`) en escala `0–20`. | Pruebas unitarias validan que el promedio esté acotado entre `0.00` y `20.00` y que valores negativos o mayores a `20` sean rechazados. |
| **`v2.0.0`** | Incorpora validación estricta de rangos enteros (`0 <= nota <= 20`), redondeo a 2 decimales y clasificación cualitativa (*Excelente*, *Bueno*, *Regular*, *Por mejorar*). | Pruebas de regresión de `v1` siguen pasando + nuevos casos límite (`0`, `20`, decimales exactos). |
| **`v3.0.0`** | Agrega persistencia/resumen acumulado por función (`promedioGeneral`, `totalCalificaciones`) e integración con comentario opcional validado en backend (`CalificacionController`). | Suite completa de pruebas unitarias e integración en verde antes de fusionar a `main` y etiquetar el release (`git tag v3.0.0`). |

### Flujo de demostración en GitHub
1. Crear una rama por versión (`feature/calificacion-v1`, `feature/calificacion-v2`, `feature/calificacion-v3`) desde `develop`.
2. Abrir Pull Request hacia `develop` y comprobar que **CI Backend** / **CI Frontend** validan cada incremento sin regresiones.
3. Fusionar a `main` para disparar `cd-deploy.yml` y generar los artefactos listos para despliegue.
