# Manual de Usuario — TicketFast

Bienvenido a **TicketFast**, la plataforma web para consultar funciones de cine, planificar tu salida, pedir dulcería online y reservar tus butacas con **e-Ticket QR**.

---

## 1. Inicio (`/`)
- Presenta la propuesta de valor de TicketFast, cartelera destacada, formatos disponibles (`2D`, `3D`, `IMAX`, `VIP`), sedes, días especiales y acceso a **Confitería** y **Club TicketFast** (`Free`, `Plus` con 15% en dulcería y `Black` con 25% en dulcería).
- Desde aquí puedes acceder rápidamente a Cartelera, Dulcería o Planificador.

## 2. Cartelera (`/cartelera`)
- **Carrusel de estrenos destacados** en la parte superior con rotación automática y controles manuales.
- **Filtros combinables** por texto (título, director, género), género, formato y fecha.
- Cada película muestra sus horarios disponibles agrupados por fecha; al elegir un horario, ingresas al flujo de reserva (`/reservar/:funcionId`).

## 3. Dulcería (`/dulceria`)
- Catálogo de **15 opciones** organizadas en 5 categorías: `Combos`, `Popcorn`, `Bebidas`, `Snacks Calientes` y `Dulces y Café`.
- Permite buscar, ordenar por precio y agregar/ajustar cantidades en tiempo real en el panel lateral **Tu Pedido de Dulcería** (con descuento automático si eres socio `Plus` o `Black`).

## 4. Planificador (`/planificador`)
- **Arma tu Salida y Presupuesto:** elige ocasión (`Cita en Pareja`, `Con Amigos`, `En Familia`, `Modo Cinéfilo`), cantidad de entradas (`1–6`), presupuesto máximo (`S/ 40–400`), formato y selección libre de dulcería por categorías.
- **Modo Sorpresa:** gira la ruleta para descubrir una película al azar con su próxima función.
- **Comparador Rápido:** compara dos películas lado a lado antes de reservar.
- Al pulsar **Llevar este plan a reserva →**, tu selección de dulcería se sincroniza automáticamente con el checkout.

## 5. Checkout Guiado en 4 Pasos (`/reservar/:funcionId`)
*(Requiere iniciar sesión o crear una cuenta; tu pedido de dulcería previo se conserva al autenticarte).*
1. **1. Butacas:** selecciona hasta 6 asientos disponibles en el mapa de sala. Un temporizador de `05:00` resguarda tu selección temporal.
2. **2. Dulcería:** agrega, modifica u omite combos y snacks antes de pagar.
3. **3. Pago:** paga de forma simulada con **Tarjeta** (con vista 3D interactiva) o **Yape / Plin** (código de aprobación de 6 dígitos).
4. **4. e-Ticket QR:** muestra tu código de reserva copiable, código QR, número de operación y **Vale de Dulcería incluido**, además de opción para imprimir o guardar en PDF.

## 6. Mis Reservas (`/mis-reservas`)
- Consulta todas tus reservas confirmadas o canceladas, visualiza el total combinado (entradas + dulcería), reimprime tu **e-Ticket QR**, califica la función (`0–20` en Audio, Proyección y Atención) o cancela una reserva liberando inmediatamente los asientos.

## 7. Panel Administrador (`/admin`)
*(Exclusivo para cuentas con rol `ROLE_ADMIN`, por ejemplo `admin@ticketfast.com`).*
- **Dashboard:** métricas operativas, ocupación por función y resumen por formato.
- **Películas, Salas / Butacas, Funciones y Usuarios:** gestión CRUD completa de cartelera, programación de horarios, habilitación/desactivación de funciones y administración de roles/estado de cuentas.
