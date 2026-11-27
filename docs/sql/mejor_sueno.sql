-- ============================================================================
-- Proyecto Formativo: Mejor Sueño
-- Motor: MySQL 8.0+
-- Descripción: Esquema relacional normalizado (3FN) y datos semilla iniciales
-- ============================================================================

CREATE DATABASE IF NOT EXISTS mejor_sueno
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mejor_sueno;

-- ----------------------------------------------------------------------------
-- 1. Tabla: roles
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE,
  descripcion VARCHAR(150) NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. Tabla: usuarios
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  rol_id INT UNSIGNED NOT NULL DEFAULT 1,
  nombre_completo VARCHAR(120) NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(255) NOT NULL,
  fecha_nacimiento DATE NULL,
  estado ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuarios_rol
    FOREIGN KEY (rol_id) REFERENCES roles(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. Tabla: metas_sueno
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS metas_sueno (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  horas_objetivo DECIMAL(4,2) NOT NULL DEFAULT 8.00,
  hora_dormir_objetivo TIME NULL,
  hora_despertar_objetivo TIME NULL,
  activa TINYINT(1) NOT NULL DEFAULT 1,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_meta_horas CHECK (horas_objetivo >= 4.00 AND horas_objetivo <= 12.00),
  CONSTRAINT fk_metas_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  INDEX idx_metas_usuario_activa (usuario_id, activa)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. Tabla: registros_sueno
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS registros_sueno (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  fecha DATE NOT NULL,
  hora_dormir TIME NOT NULL,
  hora_despertar TIME NOT NULL,
  duracion_minutos SMALLINT UNSIGNED NOT NULL,
  frecuencia_cardiaca SMALLINT UNSIGNED NULL,
  calidad_sueno ENUM('Mala', 'Regular', 'Buena', 'Excelente') NOT NULL,
  origen_datos ENUM('manual', 'google_fit', 'fitbit') NOT NULL DEFAULT 'manual',
  observaciones TEXT NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_duracion_valida CHECK (duracion_minutos >= 1 AND duracion_minutos <= 1440),
  CONSTRAINT chk_frecuencia_valida CHECK (
    frecuencia_cardiaca IS NULL OR (frecuencia_cardiaca >= 30 AND frecuencia_cardiaca <= 220)
  ),
  CONSTRAINT fk_registros_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  INDEX idx_registros_usuario_fecha (usuario_id, fecha DESC)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. Tabla: alarmas
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS alarmas (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  hora TIME NOT NULL,
  etiqueta VARCHAR(80) NOT NULL,
  dias_repeticion VARCHAR(40) NOT NULL DEFAULT 'Todos los días',
  activa TINYINT(1) NOT NULL DEFAULT 1,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_alarmas_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  INDEX idx_alarmas_usuario (usuario_id, activa)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. Tabla: recomendaciones
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS recomendaciones (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  autor_id INT UNSIGNED NULL,
  categoria ENUM('Hábito', 'Rutina', 'Entorno') NOT NULL,
  titulo VARCHAR(150) NOT NULL,
  descripcion TEXT NOT NULL,
  estado ENUM('Borrador', 'Publicado') NOT NULL DEFAULT 'Borrador',
  fecha_publicacion DATETIME NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_recomendaciones_autor
    FOREIGN KEY (autor_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_recomendaciones_estado (estado, fecha_publicacion DESC)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 7. Tabla: novedades
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS novedades (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  autor_id INT UNSIGNED NULL,
  titulo VARCHAR(150) NOT NULL,
  descripcion TEXT NOT NULL,
  estado ENUM('Borrador', 'Publicado') NOT NULL DEFAULT 'Borrador',
  fecha_publicacion DATETIME NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_novedades_autor
    FOREIGN KEY (autor_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_novedades_estado (estado, fecha_publicacion DESC)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 8. Tabla: notificaciones
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notificaciones (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  tipo ENUM('recomendacion', 'alarma', 'registro', 'novedad', 'meta') NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  mensaje VARCHAR(255) NOT NULL,
  leida TINYINT(1) NOT NULL DEFAULT 0,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notificaciones_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  INDEX idx_notif_usuario_leida (usuario_id, leida, creado_en DESC)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 9. Tabla: dispositivos_wearable
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS dispositivos_wearable (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  proveedor ENUM('google_fit', 'fitbit') NOT NULL,
  cuenta_externa_id VARCHAR(120) NULL,
  access_token_cifrado TEXT NOT NULL,
  refresh_token_cifrado TEXT NULL,
  token_expira_en DATETIME NULL,
  estado ENUM('conectado', 'expirado', 'desconectado') NOT NULL DEFAULT 'conectado',
  ultima_sincronizacion DATETIME NULL,
  CONSTRAINT uq_usuario_proveedor UNIQUE (usuario_id, proveedor),
  CONSTRAINT fk_wearables_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 10. Tabla: tokens_recuperacion
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tokens_recuperacion (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  expira_en DATETIME NOT NULL,
  usado TINYINT(1) NOT NULL DEFAULT 0,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tokens_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  INDEX idx_tokens_expira (expira_en, usado)
) ENGINE=InnoDB;

-- ============================================================================
-- Datos semilla iniciales (coherentes con las pantallas de demostración)
-- NOTA: Reemplazar los hashes de ejemplo por hashes generados con bcryptjs
-- ============================================================================

INSERT INTO roles (id, nombre, descripcion) VALUES
  (1, 'usuario', 'Usuario final con acceso a registro personal, metas, alarmas, estadísticas y wearables'),
  (2, 'admin', 'Administrador con gestión CRUD de recomendaciones, novedades y usuarios')
ON DUPLICATE KEY UPDATE descripcion = VALUES(descripcion);

INSERT INTO usuarios (id, rol_id, nombre_completo, correo, contrasena_hash, fecha_nacimiento, estado, fecha_registro) VALUES
  (1, 2, 'Administrador Mejor Sueño', 'admin@mejorsueno.local', '$2a$10$REEMPLAZAR_HASH_BCRYPT_ADMIN', '1990-01-15', 'activo', '2026-01-01 08:00:00'),
  (2, 1, 'Jhon Calderon', 'jhon.calderon@correo.com', '$2a$10$REEMPLAZAR_HASH_BCRYPT_USUARIO', '1995-03-14', 'activo', '2026-01-01 09:00:00')
ON DUPLICATE KEY UPDATE nombre_completo = VALUES(nombre_completo);

INSERT INTO metas_sueno (usuario_id, horas_objetivo, hora_dormir_objetivo, hora_despertar_objetivo, activa) VALUES
  (2, 8.00, '22:30:00', '06:30:00', 1);

-- 7 registros semanales: promedio exacto 450 min (7h 30m), mejor registro 525 min (8h 45m)
INSERT INTO registros_sueno (usuario_id, fecha, hora_dormir, hora_despertar, duracion_minutos, frecuencia_cardiaca, calidad_sueno, origen_datos, observaciones) VALUES
  (2, '2026-09-05', '22:45:00', '07:30:00', 525, 58, 'Excelente', 'manual', 'Descanso profundo de fin de semana.'),
  (2, '2026-09-06', '22:57:00', '07:00:00', 483, 60, 'Excelente', 'manual', 'Dormí sin interrupciones.'),
  (2, '2026-09-07', '23:42:00', '06:30:00', 408, 64, 'Buena', 'manual', 'Me acosté un poco tarde.'),
  (2, '2026-09-08', '23:12:00', '06:30:00', 438, 62, 'Buena', 'manual', 'Rutina estable.'),
  (2, '2026-09-09', '23:50:00', '06:20:00', 390, 66, 'Regular', 'manual', 'Me desperté una vez en la madrugada.'),
  (2, '2026-09-10', '22:42:00', '06:30:00', 468, 61, 'Buena', 'manual', 'Buen descanso tras evitar pantallas.'),
  (2, '2026-09-11', '23:12:00', '06:30:00', 438, 62, 'Buena', 'manual', 'Amanecí con buena energía.');

INSERT INTO alarmas (usuario_id, hora, etiqueta, dias_repeticion, activa) VALUES
  (2, '06:30:00', 'Despertar', 'L M X J V', 1),
  (2, '14:00:00', 'Siesta', 'S D', 0),
  (2, '22:30:00', 'Hora de dormir', 'Todos los días', 1);

INSERT INTO recomendaciones (autor_id, categoria, titulo, descripcion, estado, fecha_publicacion) VALUES
  (1, 'Hábito', 'Reduce la cafeína antes de dormir', 'Evita el consumo de cafeína después de las 4:00 p.m. para mejorar tu descanso.', 'Publicado', '2026-09-10 08:00:00'),
  (1, 'Rutina', 'Mantén un horario regular', 'Acostarte y despertarte a la misma hora ayuda a regular tu ciclo de sueño.', 'Publicado', '2026-09-08 08:00:00'),
  (1, 'Hábito', 'Evita pantallas antes de dormir', 'La luz azul de los dispositivos puede retrasar la producción de melatonina.', 'Publicado', '2026-09-05 08:00:00');

INSERT INTO novedades (autor_id, titulo, descripcion, estado, fecha_publicacion) VALUES
  (1, 'Nueva versión de la aplicación', 'Hemos mejorado el rendimiento y corregido errores menores.', 'Publicado', '2026-09-09 10:00:00'),
  (1, 'Nuevas recomendaciones de descanso', 'Agregamos contenido basado en estudios recientes sobre el sueño.', 'Publicado', '2026-09-03 10:00:00'),
  (1, 'Mantenimiento programado', 'El sistema estará en mantenimiento el próximo fin de semana.', 'Publicado', '2026-08-28 10:00:00');

INSERT INTO notificaciones (usuario_id, tipo, titulo, mensaje, leida, creado_en) VALUES
  (2, 'recomendacion', 'Nueva recomendación disponible', 'Revisa un nuevo consejo para mejorar tu sueño.', 0, '2026-09-12 08:00:00'),
  (2, 'alarma', 'Alarma próxima', 'Tu alarma "Despertar" suena en 30 minutos.', 0, '2026-09-12 06:00:00'),
  (2, 'registro', 'Registro guardado', 'Tu registro de sueño de anoche fue guardado.', 1, '2026-09-11 07:10:00'),
  (2, 'novedad', 'Nueva novedad publicada', 'Hay una actualización disponible en Novedades.', 1, '2026-09-10 11:00:00');
