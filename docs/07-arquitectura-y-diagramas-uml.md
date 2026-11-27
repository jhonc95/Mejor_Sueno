# 07. Arquitectura Técnica Óptima y Diagramas UML

## 1. Selección de la pila tecnológica óptima (Eficiencia + Claridad para Aprendices)

Para un proyecto formativo donde es fundamental que **un aprendiz pueda leer y comprender cada archivo línea por línea**, sin capas «mágicas» innecesarias pero manteniendo buenas prácticas de la industria, la arquitectura óptima recomendada es **JavaScript Full-Stack limpio + SQL explícito**:

| Capa | Tecnología recomendada | Por qué es la opción óptima |
| :--- | :--- | :--- |
| **Frontend** | **HTML5 + CSS3 + JavaScript Vanilla (ES6+ modular)** | Reutiliza directamente las 12 vistas actuales, elimina compiladores/bundlers complejos (Webpack/Vite) y permite ver exactamente cómo `fetch()` consume la API y manipula el DOM. |
| **Backend** | **Node.js (LTS) + Express.js** | Usa el **mismo lenguaje (JavaScript)** del frontend, tiene sintaxis clara y directa, y es estándar laboral para APIs REST rápidas. |
| **Base de datos** | **MySQL 8 + `mysql2/promise`** | En lugar de un ORM pesado (Sequelize/Prisma) que oculta las consultas, `mysql2` con sentencias parametrizadas (`?`) enseña SQL real, evita SQL Injection y mantiene un rendimiento excelente. |
| **Autenticación** | **`bcryptjs` + `jsonwebtoken` (JWT)** | Solo 2 librerías estándar, fáciles de leer en menos de 40 líneas de middleware para proteger rutas y roles (`usuario` / `admin`). |
| **Correo SMTP** | **`nodemailer`** | Librería sencilla y estándar para enviar correos de recuperación de contraseña (compatible con Gmail, Mailtrap o Brevo). |
| **Wearables** | **Módulo desacoplado (`services/wearables.service.js`)** | Encapsula OAuth 2.0 + llamadas `fetch` nativas de Node.js hacia Google Fit / Fitbit, sin contaminar el resto del backend. |

### Comparativa rápida frente a otras alternativas

| Criterio | **Opción elegida (Vanilla JS + Express + MySQL2)** | React + TypeScript + Prisma | PHP / Laravel | Java / Spring Boot |
| :--- | :---: | :---: | :---: | :---: |
| Curva de aprendizaje para principiantes | **Muy baja (un solo lenguaje)** | Media-Alta (JSX, hooks, tipos, ORM) | Media (dos lenguajes + Artisan/Eloquent) | Alta (anotaciones, Maven, JPA) |
| Transparencia línea por línea | **Excelente** | Media (mucha abstracción) | Media (mucha «magia» del framework) | Baja-Media |
| Eficiencia en proyectos pequeños/medianos | **Alta** | Alta | Alta | Alta (mayor consumo RAM) |
| Compatibilidad con el prototipo actual | **100% directa** | Requiere reescribir todo el frontend | Requiere migrar a Blade o separar API | Requiere proyecto separado |

---

## 2. Arquitectura por Capas (Separación de Responsabilidades)

Para que el código sea limpio y fácil de mantener, el backend se divide en **4 capas simples**, cada una con una única responsabilidad:

1. **Rutas (`routes/`):** Solo definen URLs, método HTTP y middlewares de seguridad (`verificarToken`, `verificarRol`).
2. **Controladores (`controllers/`):** Reciben `req`, validan los datos de entrada, llaman al servicio y envían la respuesta JSON (`res.status().json()`).
3. **Servicios (`services/`):** Contienen las reglas de negocio (ej. calcular minutos cruzando medianoche, evaluar cumplimiento de metas, calcular porcentaje de calidad, sincronizar wearable).
4. **Repositorios (`repositories/`):** Única capa que escribe y ejecuta consultas SQL parametrizadas contra MySQL.

```mermaid
flowchart TB
    subgraph Cliente["Frontend (Navegador Web - Movil y Escritorio)"]
        UI["Vistas HTML5 + estilos.css"]
        JS["Modulos JS (api.js, auth.js, sueno.js, admin.js)"]
    end

    subgraph Servidor["Backend API REST (Node.js + Express)"]
        MW["Middlewares (CORS, JSON, verificarToken, verificarRol)"]
        Rutas["Capa de Rutas (routes/*.routes.js)"]
        Ctrl["Capa de Controladores (controllers/*.controller.js)"]
        Serv["Capa de Servicios (services/*.service.js)"]
        Repo["Capa de Repositorios SQL (repositories/*.repo.js)"]
    end

    subgraph Datos["Persistencia y Servicios Externos"]
        DB[("MySQL 8 (mejor_sueno)")]
        SMTP["Servidor SMTP (Nodemailer)"]
        Wear["API Wearable (Google Fit / Fitbit)"]
    end

    UI --> JS
    JS -->|HTTP JSON + Bearer JWT| MW
    MW --> Rutas
    Rutas --> Ctrl
    Ctrl --> Serv
    Serv --> Repo
    Repo -->|mysql2 SQL parametrizado| DB
    Serv -->|Recuperacion clave| SMTP
    Serv -->|OAuth 2.0 + REST| Wear
```

---

## 3. Estructura de carpetas recomendada (Proyecto completo)

```text
Mejor_Sueno/
├── docs/                           # Documentación técnica y script SQL
│   ├── README.md
│   ├── 01-planteamiento-y-alcance.md ... 10-plan-de-pruebas-y-trazabilidad.md
│   └── sql/mejor_sueno.sql
├── public/                         # Frontend estático (los archivos actuales)
│   ├── index.html, login.html, signup.html, forgot-password.html
│   ├── dashboard.html, registro.html, estadisticas.html, alarmas.html, perfil.html
│   ├── notificaciones.html, recomendaciones.html, novedades.html
│   ├── admin/                      # Vistas del panel administrativo
│   │   ├── panel.html
│   │   ├── recomendaciones.html
│   │   ├── novedades.html
│   │   └── usuarios.html
│   ├── css/estilos.css
│   └── js/
│       ├── app.js                  # Utilidades globales, navegación y validaciones
│       ├── api.js                  # Cliente fetch centralizado con cabecera JWT
│       └── modulos/                # Scripts específicos por vista (sueno, alarmas, etc.)
├── src/                            # Backend Node.js + Express
│   ├── app.js                      # Configuración Express y montaje de rutas
│   ├── server.js                   # Punto de entrada (escucha en PORT)
│   ├── config/
│   │   ├── db.js                   # Pool de conexiones mysql2/promise
│   │   └── correo.js               # Configuración transporter Nodemailer
│   ├── middlewares/
│   │   ├── auth.middleware.js      # Verificación JWT y roles (usuario / admin)
│   │   └── error.middleware.js     # Manejo centralizado de errores
│   ├── routes/                     # auth, sueno, metas, estadisticas, alarmas, admin, wearables
│   ├── controllers/                # Un controlador por módulo
│   ├── services/                   # Lógica de negocio pura (fácil de probar)
│   └── repositories/               # Consultas SQL parametrizadas
├── .env.example                    # Plantilla de variables de entorno (sin secretos)
├── .gitignore
└── package.json
```

---

## 4. Diagrama de Clases del Dominio (UML)

```mermaid
classDiagram
    class Rol {
        +int id
        +string nombre
        +string descripcion
    }

    class Usuario {
        +int id
        +int rolId
        +string nombreCompleto
        +string correo
        -string contrasenaHash
        +date fechaNacimiento
        +string estado
        +datetime fechaRegistro
        +verificarContrasena(plana) bool
    }

    class MetaSueno {
        +int id
        +int usuarioId
        +decimal horasObjetivo
        +time horaDormirObjetivo
        +time horaDespertarObjetivo
        +bool activa
        +evaluarCumplimiento(minutos) float
    }

    class RegistroSueno {
        +int id
        +int usuarioId
        +date fecha
        +time horaDormir
        +time horaDespertar
        +int duracionMinutos
        +int frecuenciaCardiaca
        +string calidadSueno
        +string origenDatos
        +string observaciones
        +calcularDuracion() int
    }

    class Alarma {
        +int id
        +int usuarioId
        +time hora
        +string etiqueta
        +string diasRepeticion
        +bool activa
        +alternarEstado() bool
    }

    class Notificacion {
        +int id
        +int usuarioId
        +string tipo
        +string titulo
        +string mensaje
        +bool leida
        +marcarLeida() void
    }

    class Recomendacion {
        +int id
        +int autorId
        +string categoria
        +string titulo
        +string descripcion
        +string estado
        +datetime fechaPublicacion
    }

    class Novedad {
        +int id
        +int autorId
        +string titulo
        +string descripcion
        +string estado
        +datetime fechaPublicacion
    }

    class DispositivoWearable {
        +int id
        +int usuarioId
        +string proveedor
        +string estado
        +datetime ultimaSincronizacion
        +sincronizarSesiones() list
    }

    Rol "1" --> "0..*" Usuario
    Usuario "1" --> "0..*" MetaSueno
    Usuario "1" --> "0..*" RegistroSueno
    Usuario "1" --> "0..*" Alarma
    Usuario "1" --> "0..*" Notificacion
    Usuario "1" --> "0..*" DispositivoWearable
    Usuario "1" --> "0..*" Recomendacion : administra
    Usuario "1" --> "0..*" Novedad : administra
```

---

## 5. Diagramas de Secuencia (UML)

### 5.1 Secuencia: Inicio de Sesión con JWT

```mermaid
sequenceDiagram
    actor U as Usuario
    participant FE as Frontend (login.html)
    participant API as Express AuthController
    participant DB as MySQL (usuarios)

    U->>FE: Ingresa correo y contrasena y envia
    FE->>FE: Valida formato y campos requeridos
    FE->>API: POST /api/auth/login (correo, contrasena)
    API->>DB: SELECT usuario + rol WHERE correo = ?
    DB-->>API: Registro del usuario
    API->>API: Verifica estado activo y bcrypt.compare()
    alt Credenciales validas
        API->>API: Firma token JWT (id, rol, exp 24h)
        API-->>FE: 200 OK (token, perfil)
        FE->>FE: Guarda token y redirige segun rol
        FE-->>U: Muestra Dashboard o Panel Admin
    else Credenciales invalidas
        API-->>FE: 401 Unauthorized
        FE-->>U: Muestra mensaje de error
    end
```

### 5.2 Secuencia: Registro de Sueño y Evaluación de Meta

```mermaid
sequenceDiagram
    actor U as Usuario
    participant FE as Frontend (registro.html)
    participant API as SuenoController y Service
    participant DB as MySQL

    U->>FE: Completa formulario y pulsa Guardar
    FE->>API: POST /api/sueno (Bearer JWT + datos)
    API->>API: Valida campos y calcula duracion_minutos
    API->>DB: INSERT INTO registros_sueno
    DB-->>API: id_registro creado
    API->>DB: SELECT meta activa FROM metas_sueno
    DB-->>API: horas_objetivo (ej. 8.0h)
    API->>API: Calcula porcentaje de cumplimiento
    opt Meta alcanzada
        API->>DB: INSERT INTO notificaciones (tipo=meta)
    end
    API-->>FE: 201 Created (registro + resumenMeta)
    FE-->>U: Muestra confirmacion y limpia formulario
```

### 5.3 Secuencia: Sincronización con Wearable (Google Fit / Fitbit)

```mermaid
sequenceDiagram
    actor U as Usuario
    participant FE as Frontend (perfil.html)
    participant API as WearablesService
    participant EXT as API Google Fit / Fitbit
    participant DB as MySQL

    U->>FE: Pulsa Sincronizar ahora
    FE->>API: POST /api/wearables/sincronizar (Bearer JWT)
    API->>DB: SELECT tokens cifrados de dispositivos_wearable
    DB-->>API: access_token y refresh_token
    API->>EXT: GET sesiones de sueno y frecuencia cardiaca
    alt Respuesta exitosa
        EXT-->>API: JSON sesiones y lpm
        API->>DB: Upsert en registros_sueno (sin tocar manuales)
        API->>DB: UPDATE ultima_sincronizacion
        API-->>FE: 200 OK (cantidad importada)
        FE-->>U: Muestra resumen de sesiones sincronizadas
    else Error externo
        EXT-->>API: Timeout o 503
        API-->>FE: 502 Bad Gateway (mensaje amigable)
        FE-->>U: Informa fallo externo y sugiere registro manual
    end
```

---

## 6. Diagrama de Estados (UML)

### 6.1 Ciclo de vida de una Publicación (Recomendación / Novedad)

```mermaid
stateDiagram-v2
    [*] --> Borrador : Admin crea contenido
    Borrador --> Borrador : Admin edita texto o categoria
    Borrador --> Publicado : Admin publica contenido
    Publicado --> Borrador : Admin despublica u oculta
    Publicado --> Publicado : Admin actualiza informacion
    Borrador --> [*] : Admin elimina
    Publicado --> [*] : Admin elimina
```
