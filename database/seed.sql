-- ============================================================================
-- TicketFast — Datos Iniciales (PostgreSQL 16)
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Usuarios demo (contraseñas cifradas con BCrypt)
-- Admin demo:   admin@ticketfast.com   / Admin123!
-- Cliente demo: cliente@ticketfast.com / Cliente123!
INSERT INTO usuario (nombre_completo, email, password_hash, rol, activo)
VALUES
    ('Administrador TicketFast', 'admin@ticketfast.com', crypt('Admin123!', gen_salt('bf', 10)), 'ROLE_ADMIN', TRUE),
    ('Carlos Mendoza', 'cliente@ticketfast.com', crypt('Cliente123!', gen_salt('bf', 10)), 'ROLE_CLIENTE', TRUE),
    ('Lucía Paredes', 'lucia@ticketfast.com', crypt('Cliente123!', gen_salt('bf', 10)), 'ROLE_CLIENTE', TRUE)
ON CONFLICT (email) DO NOTHING;

-- 2. Salas (3 salas con dimensiones reales)
INSERT INTO sala (nombre, tipo, filas, columnas, activa)
VALUES
    ('Sala 1 — IMAX Laser', 'IMAX', 8, 10, TRUE),
    ('Sala 2 — Boutique VIP', 'VIP', 6, 8, TRUE),
    ('Sala 3 — Prime 2D/3D', 'ESTANDAR', 7, 10, TRUE)
ON CONFLICT (nombre) DO NOTHING;

-- 3. Cuadrícula completa de butacas para las 3 salas
INSERT INTO asiento (id_sala, fila, numero, codigo, tipo_asiento)
SELECT s.id,
       CHR(64 + f.idx),
       c.idx,
       CHR(64 + f.idx) || c.idx,
       CASE
           WHEN s.tipo = 'VIP' THEN 'VIP'
           WHEN f.idx >= s.filas - 1 THEN 'PREFERENTE'
           ELSE 'NORMAL'
       END
FROM sala s
CROSS JOIN LATERAL generate_series(1, s.filas) AS f(idx)
CROSS JOIN LATERAL generate_series(1, s.columnas) AS c(idx)
ON CONFLICT (id_sala, codigo) DO NOTHING;

-- 4. 6 Películas en cartelera actual
INSERT INTO pelicula (titulo, sinopsis, genero, duracion_min, clasificacion, director, poster_url, fecha_estreno, destacada, activa)
VALUES
    ('Eclipse en Arrakis',
     'Tras una tormenta solar sin precedentes, un piloto y una cartógrafa desértica descubren una ciudad enterrada que reescribe la historia del cosmos.',
     'Ciencia Ficción', 158, 'PG-13', 'Denis Valdivia', '/posters/pelicula-1.svg', CURRENT_DATE - INTERVAL '5 days', TRUE, TRUE),
    ('El Último Nocturno',
     'Un compositor retirado acepta dirigir una última sinfonía en el Teatro Colón de noche, sin saber que cada movimiento abre un recuerdo oculto.',
     'Drama / Thriller', 126, '+14', 'Sofía Alarcón', '/posters/pelicula-2.svg', CURRENT_DATE - INTERVAL '10 days', FALSE, TRUE),
    ('Horizonte Carmesí',
     'Una tripulación de rescate orbital tiene cuatro horas para reactivar el escudo magnético de una estación espacial antes de su reingreso.',
     'Acción / Aventura', 134, 'PG-13', 'Mateo Benavides', '/posters/pelicula-3.svg', CURRENT_DATE - INTERVAL '3 days', FALSE, TRUE),
    ('Crónicas del Bosque de Niebla',
     'Dos hermanos siguen a un zorro luminiscente más allá del valle prohibido y despiertan a los guardianes ancestrales del bosque.',
     'Animación / Fantasía', 104, 'APT', 'Camila Quiroz', '/posters/pelicula-4.svg', CURRENT_DATE - INTERVAL '14 days', FALSE, TRUE),
    ('Código Sombra 404',
     'Cuando la red financiera de toda una metrópoli se congela durante 60 segundos, una analista forense persigue la pista dentro de un centro de datos subterráneo.',
     'Suspenso / Tech', 119, '+14', 'Andrés Salazar', '/posters/pelicula-5.svg', CURRENT_DATE - INTERVAL '7 days', FALSE, TRUE),
    ('Verano en Valparaíso',
     'Tres amigos se reencuentran en los cerros del puerto para restaurar un antiguo cine de barrio antes del festival de invierno.',
     'Comedia / Romance', 112, 'APT', 'Valentina Ríos', '/posters/pelicula-6.svg', CURRENT_DATE - INTERVAL '2 days', FALSE, TRUE),
    ('Bajo Cero en la Antártida',
     'Tras perder contacto satelital durante una tormenta solar, cinco científicos deben cruzar la meseta helada antes de que falle el reactor de la base.',
     'Thriller / Supervivencia', 128, '+14', 'Sebastián Latorre', '/posters/pelicula-7.svg', CURRENT_DATE - INTERVAL '1 day', FALSE, TRUE),
    ('Cartas desde Lisboa',
     'Una restauradora de libros antiguos encuentra cartas sin enviar de 1974 que la llevan a recorrer los tranvías y miradores de Lisboa.',
     'Drama / Romance', 116, 'PG-13', 'Marina Vasconcelos', '/posters/pelicula-8.svg', CURRENT_DATE - INTERVAL '4 days', FALSE, TRUE),
    ('El Reino de los Relojes',
     'Una joven relojera descubre un mecanismo oculto que detiene el tiempo en la ciudad flotante y debe repararlo antes del eclipse.',
     'Animación / Fantasía', 108, 'APT', 'Gabriel Montes', '/posters/pelicula-9.svg', CURRENT_DATE - INTERVAL '6 days', FALSE, TRUE),
    ('Protocolo Némesis',
     'Un exagente de contrainteligencia tiene una noche bajo la lluvia de Neo-Tokio para desactivar una red autónoma de satélites orbitales.',
     'Acción / Espionaje', 139, '+14', 'Valeria Kurosawa', '/posters/pelicula-10.svg', CURRENT_DATE, FALSE, TRUE);

-- 5. Funciones programadas (hoy, mañana y pasado mañana)
INSERT INTO funcion (id_pelicula, id_sala, fecha_hora, precio, idioma, formato, activa)
SELECT p.id, s.id, (CURRENT_DATE + INTERVAL '14 hours'), 38.00, 'Subtitulada', 'IMAX', TRUE
FROM pelicula p, sala s WHERE p.titulo = 'Eclipse en Arrakis' AND s.nombre = 'Sala 1 — IMAX Laser';

INSERT INTO funcion (id_pelicula, id_sala, fecha_hora, precio, idioma, formato, activa)
SELECT p.id, s.id, (CURRENT_DATE + INTERVAL '19 hours 30 minutes'), 42.00, 'Subtitulada', 'IMAX', TRUE
FROM pelicula p, sala s WHERE p.titulo = 'Eclipse en Arrakis' AND s.nombre = 'Sala 1 — IMAX Laser';

INSERT INTO funcion (id_pelicula, id_sala, fecha_hora, precio, idioma, formato, activa)
SELECT p.id, s.id, (CURRENT_DATE + INTERVAL '1 day 18 hours'), 34.00, 'Subtitulada', 'VIP', TRUE
FROM pelicula p, sala s WHERE p.titulo = 'El Último Nocturno' AND s.nombre = 'Sala 2 — Boutique VIP';

INSERT INTO funcion (id_pelicula, id_sala, fecha_hora, precio, idioma, formato, activa)
SELECT p.id, s.id, (CURRENT_DATE + INTERVAL '21 hours'), 26.00, 'Doblada', '3D', TRUE
FROM pelicula p, sala s WHERE p.titulo = 'Horizonte Carmesí' AND s.nombre = 'Sala 3 — Prime 2D/3D';

INSERT INTO funcion (id_pelicula, id_sala, fecha_hora, precio, idioma, formato, activa)
SELECT p.id, s.id, (CURRENT_DATE + INTERVAL '1 day 15 hours'), 22.00, 'Doblada', '2D', TRUE
FROM pelicula p, sala s WHERE p.titulo = 'Crónicas del Bosque de Niebla' AND s.nombre = 'Sala 3 — Prime 2D/3D';

INSERT INTO funcion (id_pelicula, id_sala, fecha_hora, precio, idioma, formato, activa)
SELECT p.id, s.id, (CURRENT_DATE + INTERVAL '1 day 20 hours 30 minutes'), 36.00, 'Subtitulada', 'VIP', TRUE
FROM pelicula p, sala s WHERE p.titulo = 'Código Sombra 404' AND s.nombre = 'Sala 2 — Boutique VIP';

INSERT INTO funcion (id_pelicula, id_sala, fecha_hora, precio, idioma, formato, activa)
SELECT p.id, s.id, (CURRENT_DATE + INTERVAL '2 days 17 hours'), 24.00, 'Español', '2D', TRUE
FROM pelicula p, sala s WHERE p.titulo = 'Verano en Valparaíso' AND s.nombre = 'Sala 3 — Prime 2D/3D';

INSERT INTO funcion (id_pelicula, id_sala, fecha_hora, precio, idioma, formato, activa)
SELECT p.id, s.id, (CURRENT_DATE + INTERVAL '2 days 20 hours'), 42.00, 'Subtitulada', 'IMAX', TRUE
FROM pelicula p, sala s WHERE p.titulo = 'Horizonte Carmesí' AND s.nombre = 'Sala 1 — IMAX Laser';

INSERT INTO funcion (id_pelicula, id_sala, fecha_hora, precio, idioma, formato, activa)
SELECT p.id, s.id, (CURRENT_DATE + INTERVAL '22 hours 15 minutes'), 40.00, 'Subtitulada', 'IMAX', TRUE
FROM pelicula p, sala s WHERE p.titulo = 'Bajo Cero en la Antártida' AND s.nombre = 'Sala 1 — IMAX Laser';

INSERT INTO funcion (id_pelicula, id_sala, fecha_hora, precio, idioma, formato, activa)
SELECT p.id, s.id, (CURRENT_DATE + INTERVAL '17 hours 45 minutes'), 32.00, 'Subtitulada', 'VIP', TRUE
FROM pelicula p, sala s WHERE p.titulo = 'Cartas desde Lisboa' AND s.nombre = 'Sala 2 — Boutique VIP';

INSERT INTO funcion (id_pelicula, id_sala, fecha_hora, precio, idioma, formato, activa)
SELECT p.id, s.id, (CURRENT_DATE + INTERVAL '16 hours'), 22.00, 'Doblada', '2D', TRUE
FROM pelicula p, sala s WHERE p.titulo = 'El Reino de los Relojes' AND s.nombre = 'Sala 3 — Prime 2D/3D';

INSERT INTO funcion (id_pelicula, id_sala, fecha_hora, precio, idioma, formato, activa)
SELECT p.id, s.id, (CURRENT_DATE + INTERVAL '1 day 22 hours'), 42.00, 'Subtitulada', 'IMAX', TRUE
FROM pelicula p, sala s WHERE p.titulo = 'Protocolo Némesis' AND s.nombre = 'Sala 1 — IMAX Laser';
