# Manual de Uso de GitHub y Flujo GitFlow — TicketFast

Este documento describe las buenas prácticas de control de versiones, seguimiento de tareas y revisión de código en GitHub para el proyecto **TicketFast**.

---

## 1. Modelo de Ramas (GitFlow)

| Rama | Propósito | Regla de protección recomendada |
| :--- | :--- | :--- |
| `main` | Código estable listo para producción y entrega final. | Solo recibe cambios vía **Pull Request** desde `develop` o `hotfix/*`, con checks CI aprobados. |
| `develop` | Rama de integración continua donde convergen las funcionalidades terminadas. | Recibe Pull Requests desde `feature/*`; ejecuta `CI Backend` y `CI Frontend`. |
| `feature/<nombre>` | Desarrollo aislado de una historia de usuario, módulo o mejora (ej. `feature/dulceria-checkout`). | Se crea siempre desde `develop` y se elimina tras aprobarse el PR. |
| `fix/<nombre>` o `hotfix/<nombre>` | Corrección puntual de errores en `develop` o emergencia en `main`. | Requiere PR revisado antes de fusionar. |

### Flujo de trabajo diario en Git
```bash
# 1. Actualizar develop
git checkout develop
git pull origin develop

# 2. Crear rama de funcionalidad
git checkout -b feature/planificador-salidas

# 3. Confirmar cambios con mensajes descriptivos (Conventional Commits)
git add .
git commit -m "feat(frontend): agregar planificador de salidas y modo sorpresa"

# 4. Subir rama al remoto
git push -u origin feature/planificador-salidas
```

---

## 2. Gestión de Issues (Labels, Milestones y Checklists)

Cada tarea del proyecto debe registrarse como un **Issue** en GitHub antes de iniciar el desarrollo:

1. **Título claro:** breve y accionable (ej. `[Frontend] Flujo de checkout en 4 pasos con paso de Dulcería`).
2. **Labels recomendados:**
   - `frontend`, `backend`, `ci-cd`, `docs`, `bug`, `enhancement`, `security`.
3. **Milestones:** agrupar los Issues por hito o sprint (ej. `Sprint 1 - Base y Seguridad`, `Sprint 2 - Reservas y Concurrencia`, `Sprint 3 - UX y CI/CD`).
4. **Checklist de criterios de aceptación:** dentro de la descripción del Issue:
   ```markdown
   ### Criterios de aceptación
   - [ ] Stepper superior de 4 pasos (`1. Butacas`, `2. Dulcería`, `3. Pago`, `4. e-Ticket QR`).
   - [ ] Temporizador de retención visible durante los pasos 1 a 3.
   - [ ] Sin modificaciones al contrato REST de `/api/reservas`.
   ```

---

## 3. Tablero Kanban en GitHub Projects

Organiza los Issues y Pull Requests en **GitHub Projects** con al menos 4 columnas:

| Columna | Criterio de movimiento |
| :--- | :--- |
| **Backlog / Por hacer** | Issues priorizados asignados al Milestone activo. |
| **En progreso** | Issues con rama `feature/*` creada y responsable asignado. |
| **En revisión (PR)** | Pull Request abierto hacia `develop` o `main` con pipelines CI en ejecución o aprobados. |
| **Hecho (Done)** | PR fusionado, checks verdes e Issue cerrado automáticamente (`Closes #12`). |

---

## 4. Revisión mediante Pull Requests (PR)

1. Abrir el Pull Request desde `feature/*` hacia `develop` (o `develop` → `main` para liberación).
2. Enlazar el Issue correspondiente en la descripción (`Closes #<numero>`).
3. Verificar que los workflows automáticos **CI Backend** y **CI Frontend** finalicen en estado verde (`Passed`).
4. Solicitar revisión de al menos un integrante del equipo para validar:
   - Legibilidad y tipado estricto (Java 17 / TypeScript).
   - Ausencia de credenciales o archivos temporales en el diff.
   - Coherencia entre frontend y backend.
5. Aplicar **Squash and merge** o **Merge commit** y eliminar la rama `feature/*`.
