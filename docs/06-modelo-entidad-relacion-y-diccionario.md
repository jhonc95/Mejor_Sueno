# 06. Modelo Entidad-Relación (MER) y Diccionario de Datos

## 1. Diseño relacional y normalización (3FN)

El modelo de base de datos de **Mejor Sueño** está diseñado en **MySQL 8** con codificación `utf8mb4_unicode_ci` y normalizado hasta **Tercera Forma Normal (3FN)**:

- **1FN:** Todos los atributos son atómicos (no hay arreglos ni columnas repetitivas; alarmas, notificaciones y dispositivos se separan en tablas independientes).
- **2FN:** Cada tabla posee clave primaria simple (`AUTO_INCREMENT`) y todos los atributos no clave dependen totalmente de ella.
- **3FN:** Se eliminan dependencias transitivas separando `roles` de `usuarios`, `metas_sueno` del perfil del usuario y `dispositivos_wearable` de `registros_sueno`.

El script SQL ejecutable listo para importar en MySQL Workbench o phpMyAdmin se encuentra en [sql/mejor_sueno.sql](sql/mejor_sueno.sql).

---

## 2. Diagrama Entidad-Relación (MER)

```mermaid
erDiagram
    ROLES ||--o{ USUARIOS : asigna
    USUARIOS ||--o{ METAS_SUENO : define
    USUARIOS ||--o{ REGISTROS_SUENO : registra
    USUARIOS ||--o{ ALARMAS : configura
    USUARIOS ||--o{ NOTIFICACIONES : recibe
    USUARIOS ||--o{ DISPOSITIVOS_WEARABLE : vincula
    USUARIOS ||--o{ TOKENS_RECUPERACION : solicita
    USUARIOS ||--o{ RECOMENDACIONES : publica
    USUARIOS ||--o{ NOVEDADES : publica

    ROLES {
        INT id PK
        VARCHAR nombre UK
        VARCHAR descripcion
    }

    USUARIOS {
        INT id PK
        INT rol_id FK
        VARCHAR nombre_completo
        VARCHAR correo UK
        VARCHAR contrasena_hash
        DATE fecha_nacimiento
        ENUM estado
        DATETIME fecha_registro
        DATETIME actualizado_en
    }

    METAS_SUENO {
        INT id PK
        INT usuario_id FK
        DECIMAL horas_objetivo
        TIME hora_dormir_objetivo
        TIME hora_despertar_objetivo
        BOOLEAN activa
        DATETIME actualizado_en
    }

    REGISTROS_SUENO {
        INT id PK
        INT usuario_id FK
        DATE fecha
        TIME hora_dormir
        TIME hora_despertar
        SMALLINT duracion_minutos
        SMALLINT frecuencia_cardiaca
        ENUM calidad_sueno
        ENUM origen_datos
        TEXT observaciones
        DATETIME creado_en
    }

    ALARMAS {
        INT id PK
        INT usuario_id FK
        TIME hora
        VARCHAR etiqueta
        VARCHAR dias_repeticion
        BOOLEAN activa
        DATETIME creado_en
    }

    RECOMENDACIONES {
        INT id PK
        INT autor_id FK
        ENUM categoria
        VARCHAR titulo
        TEXT descripcion
        ENUM estado
        DATETIME fecha_publicacion
        DATETIME creado_en
    }

    NOVEDADES {
        INT id PK
        INT autor_id FK
        VARCHAR titulo
        TEXT descripcion
        ENUM estado
        DATETIME fecha_publicacion
        DATETIME creado_en
    }

    NOTIFICACIONES {
        INT id PK
        INT usuario_id FK
        ENUM tipo
        VARCHAR titulo
        VARCHAR mensaje
        BOOLEAN leida
        DATETIME creado_en
    }

    DISPOSITIVOS_WEARABLE {
        INT id PK
        INT usuario_id FK
        ENUM proveedor
        VARCHAR cuenta_externa_id
        TEXT access_token_cifrado
        TEXT refresh_token_cifrado
        DATETIME token_expira_en
        ENUM estado
        DATETIME ultima_sincronizacion
    }

    TOKENS_RECUPERACION {
        INT id PK
        INT usuario_id FK
        VARCHAR token_hash UK
        DATETIME expira_en
        BOOLEAN usado
        DATETIME creado_en
    }
```

---

## 3. Resumen de cardinalidades

| Relación | Cardinalidad | Regla de integridad |
| :--- | :-: | :--- |
| `roles` → `usuarios` | `1 : N` | `ON DELETE RESTRICT` (no se puede borrar un rol con usuarios asignados). |
| `usuarios` → `metas_sueno` | `1 : N` | `ON DELETE CASCADE` (mantiene historial de metas; solo una activa). |
| `usuarios` → `registros_sueno` | `1 : N` | `ON DELETE CASCADE` (cada usuario administra sus propias sesiones). |
| `usuarios` → `alarmas` | `1 : N` | `ON DELETE CASCADE`. |
| `usuarios` → `notificaciones` | `1 : N` | `ON DELETE CASCADE`. |
| `usuarios` → `dispositivos_wearable` | `1 : N` | `ON DELETE CASCADE`, restricción `UNIQUE (usuario_id, proveedor)`. |
| `usuarios` → `tokens_recuperacion` | `1 : N` | `ON DELETE CASCADE`. |
| `usuarios` (admin) → `recomendaciones` | `1 : N` | `ON DELETE SET NULL` (si se elimina un admin, el contenido persiste). |
| `usuarios` (admin) → `novedades` | `1 : N` | `ON DELETE SET NULL`. |

---

## 4. Diccionario de Datos

### 4.1 Tabla `roles`
Almacena los roles de autorización del sistema (`usuario`, `admin`).

| Columna | Tipo SQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INT UNSIGNED` | `PK, AUTO_INCREMENT` | Identificador único del rol. |
| `nombre` | `VARCHAR(30)` | `NOT NULL, UNIQUE` | Nombre técnico del rol (`usuario`, `admin`). |
| `descripcion` | `VARCHAR(150)` | `NULL` | Descripción funcional de los permisos. |

### 4.2 Tabla `usuarios`
Almacena las cuentas de usuarios finales y administradores.

| Columna | Tipo SQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INT UNSIGNED` | `PK, AUTO_INCREMENT` | Identificador único del usuario. |
| `rol_id` | `INT UNSIGNED` | `NOT NULL, FK -> roles(id)` | Rol asignado (por defecto `1 = usuario`). |
| `nombre_completo` | `VARCHAR(120)` | `NOT NULL` | Nombre completo mostrado en Dashboard y Perfil. |
| `correo` | `VARCHAR(150)` | `NOT NULL, UNIQUE` | Correo electrónico único para autenticación. |
| `contrasena_hash` | `VARCHAR(255)` | `NOT NULL` | Hash `bcryptjs` de la contraseña. |
| `fecha_nacimiento` | `DATE` | `NULL` | Fecha de nacimiento opcional. |
| `estado` | `ENUM('activo','inactivo')` | `NOT NULL, DEFAULT 'activo'` | Permite suspender acceso sin borrar historial. |
| `fecha_registro` | `DATETIME` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha y hora de creación de la cuenta. |
| `actualizado_en` | `DATETIME` | `NOT NULL, ON UPDATE CURRENT_TIMESTAMP` | Última modificación del perfil. |

### 4.3 Tabla `metas_sueno`
Guarda los objetivos personalizados de descanso de cada usuario.

| Columna | Tipo SQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INT UNSIGNED` | `PK, AUTO_INCREMENT` | Identificador de la meta. |
| `usuario_id` | `INT UNSIGNED` | `NOT NULL, FK -> usuarios(id)` | Usuario propietario de la meta. |
| `horas_objetivo` | `DECIMAL(4,2)` | `NOT NULL, DEFAULT 8.00, CHECK (4..12)` | Objetivo diario de descanso en horas. |
| `hora_dormir_objetivo` | `TIME` | `NULL` | Hora ideal para acostarse (ej. `22:30:00`). |
| `hora_despertar_objetivo` | `TIME` | `NULL` | Hora ideal para despertar (ej. `06:30:00`). |
| `activa` | `TINYINT(1)` | `NOT NULL, DEFAULT 1` | Indica si es la meta vigente. |
| `actualizado_en` | `DATETIME` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de última actualización. |

### 4.4 Tabla `registros_sueno`
Entidad central del negocio; almacena cada sesión de sueño manual o sincronizada.

| Columna | Tipo SQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INT UNSIGNED` | `PK, AUTO_INCREMENT` | Identificador del registro. |
| `usuario_id` | `INT UNSIGNED` | `NOT NULL, FK -> usuarios(id)` | Usuario propietario del registro. |
| `fecha` | `DATE` | `NOT NULL` | Fecha correspondiente a la sesión de sueño. |
| `hora_dormir` | `TIME` | `NOT NULL` | Hora en que el usuario se acostó. |
| `hora_despertar` | `TIME` | `NOT NULL` | Hora en que despertó. |
| `duracion_minutos` | `SMALLINT UNSIGNED` | `NOT NULL, CHECK (1..1440)` | Total de minutos dormidos calculado por el backend. |
| `frecuencia_cardiaca` | `SMALLINT UNSIGNED` | `NULL, CHECK (30..220)` | Pulso promedio en lpm (opcional). |
| `calidad_sueno` | `ENUM('Mala','Regular','Buena','Excelente')` | `NOT NULL` | Percepción o clasificación de calidad del sueño. |
| `origen_datos` | `ENUM('manual','google_fit','fitbit')` | `NOT NULL, DEFAULT 'manual'` | Indica si fue digitado o importado de wearable. |
| `observaciones` | `TEXT` | `NULL` | Notas personales sobre la noche. |
| `creado_en` | `DATETIME` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Marca de creación del registro. |

*Índice clave:* `idx_registros_usuario_fecha (usuario_id, fecha DESC)` para acelerar Dashboard y Estadísticas.

### 4.5 Tabla `alarmas`
Almacena las alarmas y recordatorios configurados por el usuario.

| Columna | Tipo SQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INT UNSIGNED` | `PK, AUTO_INCREMENT` | Identificador de la alarma. |
| `usuario_id` | `INT UNSIGNED` | `NOT NULL, FK -> usuarios(id)` | Propietario de la alarma. |
| `hora` | `TIME` | `NOT NULL` | Hora programada (formato 24h en BD). |
| `etiqueta` | `VARCHAR(80)` | `NOT NULL` | Nombre visible (ej. `Despertar`, `Siesta`). |
| `dias_repeticion` | `VARCHAR(40)` | `NOT NULL, DEFAULT 'Todos los días'` | Días activos (ej. `L M X J V`, `S D`). |
| `activa` | `TINYINT(1)` | `NOT NULL, DEFAULT 1` | Estado del interruptor (`1 = activa`, `0 = inactiva`). |
| `creado_en` | `DATETIME` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de creación. |

### 4.6 Tabla `recomendaciones`
Artículos y consejos de higiene del sueño gestionados por el administrador.

| Columna | Tipo SQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INT UNSIGNED` | `PK, AUTO_INCREMENT` | Identificador de la recomendación. |
| `autor_id` | `INT UNSIGNED` | `NULL, FK -> usuarios(id)` | Administrador autor del contenido. |
| `categoria` | `ENUM('Hábito','Rutina','Entorno')` | `NOT NULL` | Etiqueta de clasificación. |
| `titulo` | `VARCHAR(150)` | `NOT NULL` | Título principal de la tarjeta. |
| `descripcion` | `TEXT` | `NOT NULL` | Cuerpo del consejo de descanso. |
| `estado` | `ENUM('Borrador','Publicado')` | `NOT NULL, DEFAULT 'Borrador'` | Controla visibilidad para usuarios. |
| `fecha_publicacion` | `DATETIME` | `NULL` | Fecha en que pasó a estado `Publicado`. |
| `creado_en` | `DATETIME` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de creación del registro. |

### 4.7 Tabla `novedades`
Comunicados generales de actualizaciones y mantenimientos de la plataforma.

| Columna | Tipo SQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INT UNSIGNED` | `PK, AUTO_INCREMENT` | Identificador de la novedad. |
| `autor_id` | `INT UNSIGNED` | `NULL, FK -> usuarios(id)` | Administrador autor. |
| `titulo` | `VARCHAR(150)` | `NOT NULL` | Titular de la novedad. |
| `descripcion` | `TEXT` | `NOT NULL` | Detalle del anuncio. |
| `estado` | `ENUM('Borrador','Publicado')` | `NOT NULL, DEFAULT 'Borrador'` | Visibilidad pública. |
| `fecha_publicacion` | `DATETIME` | `NULL` | Fecha de publicación. |
| `creado_en` | `DATETIME` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de creación. |

### 4.8 Tabla `notificaciones`
Centro de alertas personalizadas por usuario.

| Columna | Tipo SQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INT UNSIGNED` | `PK, AUTO_INCREMENT` | Identificador de la notificación. |
| `usuario_id` | `INT UNSIGNED` | `NOT NULL, FK -> usuarios(id)` | Usuario destinatario. |
| `tipo` | `ENUM('recomendacion','alarma','registro','novedad','meta')` | `NOT NULL` | Tipo de evento que originó la alerta. |
| `titulo` | `VARCHAR(120)` | `NOT NULL` | Encabezado corto de la alerta. |
| `mensaje` | `VARCHAR(255)` | `NOT NULL` | Descripción breve del evento. |
| `leida` | `TINYINT(1)` | `NOT NULL, DEFAULT 0` | `0 = no leída`, `1 = leída`. |
| `creado_en` | `DATETIME` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha y hora de emisión. |

*Índice clave:* `idx_notif_usuario_leida (usuario_id, leida, creado_en DESC)`.

### 4.9 Tabla `dispositivos_wearable`
Almacena la vinculación OAuth 2.0 entre un usuario y proveedores externos de salud.

| Columna | Tipo SQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INT UNSIGNED` | `PK, AUTO_INCREMENT` | Identificador de la vinculación. |
| `usuario_id` | `INT UNSIGNED` | `NOT NULL, FK -> usuarios(id)` | Usuario propietario. |
| `proveedor` | `ENUM('google_fit','fitbit')` | `NOT NULL` | Plataforma externa conectada. |
| `cuenta_externa_id` | `VARCHAR(120)` | `NULL` | Identificador del usuario en el proveedor. |
| `access_token_cifrado` | `TEXT` | `NOT NULL` | Token de acceso OAuth cifrado con AES-256. |
| `refresh_token_cifrado` | `TEXT` | `NULL` | Token de renovación OAuth cifrado. |
| `token_expira_en` | `DATETIME` | `NULL` | Fecha de expiración del token de acceso. |
| `estado` | `ENUM('conectado','expirado','desconectado')` | `NOT NULL, DEFAULT 'conectado'` | Estado operativo del enlace. |
| `ultima_sincronizacion` | `DATETIME` | `NULL` | Última fecha de importación exitosa. |

### 4.10 Tabla `tokens_recuperacion`
Gestiona los enlaces temporales de restablecimiento de contraseña enviados vía SMTP.

| Columna | Tipo SQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INT UNSIGNED` | `PK, AUTO_INCREMENT` | Identificador del token. |
| `usuario_id` | `INT UNSIGNED` | `NOT NULL, FK -> usuarios(id)` | Usuario que solicitó recuperación. |
| `token_hash` | `VARCHAR(255)` | `NOT NULL, UNIQUE` | Hash SHA-256 del token enviado por correo. |
| `expira_en` | `DATETIME` | `NOT NULL` | Fecha límite de validez (+30 minutos). |
| `usado` | `TINYINT(1)` | `NOT NULL, DEFAULT 0` | Impide reutilizar el enlace (`1 = usado`). |
| `creado_en` | `DATETIME` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de solicitud. |
