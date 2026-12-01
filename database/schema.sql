-- ============================================================================
-- TicketFast — Esquema Relacional PostgreSQL 16
-- Sistema Web de Reserva de Asientos para Salas de Cine
-- ============================================================================

CREATE TABLE IF NOT EXISTS usuario (
    id              BIGSERIAL PRIMARY KEY,
    nombre_completo VARCHAR(120) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    rol             VARCHAR(30)  NOT NULL CHECK (rol IN ('ROLE_ADMIN', 'ROLE_CLIENTE')),
    activo          BOOLEAN      NOT NULL DEFAULT TRUE,
    creado_en       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pelicula (
    id              BIGSERIAL PRIMARY KEY,
    titulo          VARCHAR(160) NOT NULL,
    sinopsis        TEXT         NOT NULL,
    genero          VARCHAR(60)  NOT NULL,
    duracion_min    INTEGER      NOT NULL CHECK (duracion_min > 0),
    clasificacion   VARCHAR(15)  NOT NULL,
    director        VARCHAR(120) NOT NULL,
    poster_url      VARCHAR(500) NOT NULL,
    fecha_estreno   DATE         NOT NULL,
    destacada       BOOLEAN      NOT NULL DEFAULT FALSE,
    activa          BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS sala (
    id              BIGSERIAL PRIMARY KEY,
    nombre          VARCHAR(80)  NOT NULL UNIQUE,
    tipo            VARCHAR(30)  NOT NULL CHECK (tipo IN ('ESTANDAR', 'VIP', 'IMAX')),
    filas           INTEGER      NOT NULL CHECK (filas BETWEEN 1 AND 26),
    columnas        INTEGER      NOT NULL CHECK (columnas BETWEEN 1 AND 30),
    activa          BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS asiento (
    id              BIGSERIAL PRIMARY KEY,
    id_sala         BIGINT       NOT NULL REFERENCES sala(id) ON DELETE CASCADE,
    fila            VARCHAR(2)   NOT NULL,
    numero          INTEGER      NOT NULL CHECK (numero > 0),
    codigo          VARCHAR(10)  NOT NULL,
    tipo_asiento    VARCHAR(20)  NOT NULL DEFAULT 'NORMAL' CHECK (tipo_asiento IN ('NORMAL', 'PREFERENTE', 'VIP')),
    CONSTRAINT uq_asiento_sala_codigo UNIQUE (id_sala, codigo),
    CONSTRAINT uq_asiento_sala_fila_num UNIQUE (id_sala, fila, numero)
);

CREATE TABLE IF NOT EXISTS funcion (
    id              BIGSERIAL PRIMARY KEY,
    id_pelicula     BIGINT         NOT NULL REFERENCES pelicula(id) ON DELETE RESTRICT,
    id_sala         BIGINT         NOT NULL REFERENCES sala(id) ON DELETE RESTRICT,
    fecha_hora      TIMESTAMP      NOT NULL,
    precio          NUMERIC(10, 2) NOT NULL CHECK (precio > 0),
    idioma          VARCHAR(40)    NOT NULL DEFAULT 'Subtitulada',
    formato         VARCHAR(20)    NOT NULL DEFAULT '2D',
    activa          BOOLEAN        NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS reserva (
    id              BIGSERIAL PRIMARY KEY,
    codigo_reserva  VARCHAR(32)    NOT NULL UNIQUE,
    id_usuario      BIGINT         NOT NULL REFERENCES usuario(id) ON DELETE RESTRICT,
    id_funcion      BIGINT         NOT NULL REFERENCES funcion(id) ON DELETE RESTRICT,
    total           NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
    metodo_pago     VARCHAR(40)    NOT NULL,
    estado          VARCHAR(20)    NOT NULL CHECK (estado IN ('CONFIRMADA', 'CANCELADA')),
    fecha_reserva   TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_cancelacion TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reserva_asiento (
    id              BIGSERIAL PRIMARY KEY,
    id_reserva      BIGINT         NOT NULL REFERENCES reserva(id) ON DELETE CASCADE,
    id_funcion      BIGINT         NOT NULL REFERENCES funcion(id) ON DELETE RESTRICT,
    id_asiento      BIGINT         NOT NULL REFERENCES asiento(id) ON DELETE RESTRICT,
    precio_unitario NUMERIC(10, 2) NOT NULL CHECK (precio_unitario >= 0),
    estado          VARCHAR(20)    NOT NULL CHECK (estado IN ('CONFIRMADA', 'CANCELADA')),
    slot_activo     VARCHAR(80)    UNIQUE
);

-- Índice único parcial en PostgreSQL: doble garantía contra doble reserva confirmada
-- mientras permite liberar inmediatamente el asiento cuando una reserva se cancela.
CREATE UNIQUE INDEX IF NOT EXISTS uq_reserva_funcion_asiento_confirmada
    ON reserva_asiento (id_funcion, id_asiento)
    WHERE estado = 'CONFIRMADA';

CREATE TABLE IF NOT EXISTS calificacion_funcion (
    id              BIGSERIAL PRIMARY KEY,
    id_funcion      BIGINT           NOT NULL REFERENCES funcion(id) ON DELETE CASCADE,
    id_usuario      BIGINT           NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    nota_audio      DOUBLE PRECISION NOT NULL CHECK (nota_audio >= 0 AND nota_audio <= 20),
    nota_proyeccion DOUBLE PRECISION NOT NULL CHECK (nota_proyeccion >= 0 AND nota_proyeccion <= 20),
    nota_atencion   DOUBLE PRECISION NOT NULL CHECK (nota_atencion >= 0 AND nota_atencion <= 20),
    promedio        DOUBLE PRECISION NOT NULL CHECK (promedio >= 0 AND promedio <= 20),
    comentario      VARCHAR(500),
    fecha_registro  TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_calificacion_usuario_funcion UNIQUE (id_funcion, id_usuario)
);

CREATE INDEX IF NOT EXISTS idx_funcion_pelicula ON funcion (id_pelicula);
CREATE INDEX IF NOT EXISTS idx_funcion_fecha ON funcion (fecha_hora);
CREATE INDEX IF NOT EXISTS idx_reserva_usuario ON reserva (id_usuario);
CREATE INDEX IF NOT EXISTS idx_reserva_asiento_funcion ON reserva_asiento (id_funcion, estado);
CREATE INDEX IF NOT EXISTS idx_calificacion_funcion ON calificacion_funcion (id_funcion);
