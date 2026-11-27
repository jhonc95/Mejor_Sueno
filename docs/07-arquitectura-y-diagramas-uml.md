# 07. Arquitectura Técnica Óptima y Diagramas UML

## 1. Selección de la pila tecnológica óptima (TypeScript Full-Stack + Claridad para Aprendices)

Para lograr un equilibrio real entre **eficiencia, empleabilidad y comprensión línea por línea sin sobreingeniería**, la arquitectura definitiva de **Mejor Sueño** utiliza **TypeScript de punta a punta** con piezas modernas, simples y bien estructuradas:

| Capa | Tecnología elegida | Por qué es la opción óptima |
| :--- | :--- | :--- |
| **Frontend** | **Angular moderno (Standalone + Signals + `@if`/`@for` + `inject()`)** | Incluye Router, Formularios Reactivos, `HttpClient`, Interceptores y Guards de fábrica sin `NgModules` ni `NgRx`. Reutiliza al 100% `estilos.css` y elimina la duplicación del menú mediante un único `NavLayoutComponent`. |
| **Backend** | **Node.js 24 LTS + Express 5 (TypeScript)** | Explícito y directo: cero decoradores ocultos. Express 5 captura errores `async` automáticamente y Node 24 aporta `node --test`, `fetch()` y `node:crypto` de forma nativa. |
| **Validación** | **Zod** | Valida correos, contraseñas, rangos (`30–220 lpm`) y enums en esquemas declarativos de pocas líneas con mensajes claros y tipos inferidos automáticamente. |
| **Base de datos** | **PostgreSQL 16+ + Prisma ORM** | `schema.prisma` actúa como documentación viva del MER en 3FN, genera migraciones SQL reales (`prisma/migrations/`), previene inyección SQL y entrega tipos exactos en todo el backend. |
| **Autenticación** | **JWT en cookie `HttpOnly` (`jsonwebtoken` + `cookie-parser`) + `bcryptjs`** | Más seguro que `localStorage` frente a XSS y más simple en el frontend: Angular envía la cookie automáticamente (`withCredentials: true`) sin manipular tokens manualmente. |
| **Correo SMTP** | **`nodemailer`** | Librería estándar y sencilla para correos de recuperación de contraseña (Mailtrap, Brevo o Gmail). |
| **Wearables** | **Módulo desacoplado (`modules/wearables/`)** | Encapsula OAuth 2.0 + `fetch()` nativo de Node.js + cifrado AES-256-GCM con `node:crypto`. |

### Comparativa rápida frente a otras alternativas

| Criterio | **Opción elegida (Angular moderno + Express 5 TS + Prisma + PostgreSQL)** | HTML Vanilla + Express + MySQL | NestJS + Angular + PostgreSQL | Python FastAPI + React |
| :--- | :---: | :---: | :---: | :---: |
| Lenguaje único y tipado de extremo a extremo | **Sí (100% TypeScript)** | No (JS sin tipos) | Sí (TypeScript) | No (Python + TS) |
| Claridad línea por línea en backend | **Muy alta (Express directo)** | Muy alta | Media (mucha abstracción/DI) | Alta |
| Mantenibilidad del frontend y Panel Admin | **Muy alta (componentes + Guards)** | Baja (HTML duplicado y DOM manual) | Muy alta | Muy alta |
| Pertinencia laboral (LATAM / SENA ADSO) | **Muy alta** | Media | Muy alta | Muy alta |

---

## 2. Arquitectura Modular Simétrica (Vertical Slices)

En lugar de dispersar una misma funcionalidad por múltiples carpetas globales, tanto el backend (`backend/src/modules/`) como el frontend (`frontend/src/app/features/`) se organizan **por módulo funcional con nombres espejo**:

1. **En cada módulo del backend (`modules/<nombre>/`):**
   - `*.schema.ts` — Reglas de validación de entrada con **Zod**.
   - `*.service.ts` — Reglas de negocio puras + acceso a datos vía **Prisma** (fácil de leer y probar).
   - `*.routes.ts` — Definición de endpoints HTTP, middlewares de rol y respuestas JSON.
2. **En cada módulo del frontend (`features/<nombre>/`):**
   - Componentes Standalone de Angular con **Signals**, conectados a `core/api.service.ts` y protegidos por `authGuard` / `adminGuard`.

```mermaid
flowchart TB
    subgraph Cliente["Frontend SPA (Angular moderno — Standalone + Signals)"]
        UI["Features (auth, dashboard, registro, estadisticas, alarmas, perfil, admin)"]
        Core["Core (api.service, auth.service, authGuard, adminGuard)"]
        Shared["Shared (NavLayout unico + estilos.css)"]
    end

    subgraph Servidor["Backend API REST (Node.js 24 + Express 5 + TypeScript)"]
        MW["Middlewares (CORS, cookie-parser, verificarSesion, verificarRol, errorHandler)"]
        Mods["Modulos (src/modules/*: routes -> Zod schema -> service)"]
        Lib["Lib (prisma.ts, jwt.ts, correo.ts, crypto.ts)"]
    end

    subgraph Datos["Persistencia y Servicios Externos"]
        DB[("PostgreSQL 16+ (mejor_sueno)")]
        SMTP["Servidor SMTP (Nodemailer)"]
        Wear["API Wearable (Google Fit / Fitbit)"]
    end

    UI --> Shared
    UI --> Core
    Core -->|HTTP JSON + Cookie HttpOnly| MW
    MW --> Mods
    Mods --> Lib
    Lib -->|Prisma ORM| DB
    Lib -->|Recuperacion clave| SMTP
    Mods -->|OAuth 2.0 + fetch nativo| Wear
```

---

## 3. Estructura de carpetas recomendada (Proyecto completo)

```text
Mejor_Sueno/
├── docs/                           # Documentación técnica ADSO y script PostgreSQL de referencia
│   ├── README.md
│   ├── 01-planteamiento-y-alcance.md ... 10-plan-de-pruebas-y-trazabilidad.md
│   └── sql/mejor_sueno.sql
├── backend/                        # API REST — Node.js 24 + Express 5 (TS) + Prisma + Zod
│   ├── prisma/
│   │   ├── schema.prisma           # Fuente de verdad de las 10 tablas en 3FN
│   │   ├── migrations/             # Migraciones SQL generadas por Prisma
│   │   └── seed.ts                 # Datos semilla con hashes reales (bcryptjs)
│   ├── src/
│   │   ├── server.ts               # Punto de entrada (escucha en PORT)
│   │   ├── app.ts                  # Configuración Express, CORS, cookies y montaje de módulos
│   │   ├── lib/
│   │   │   ├── prisma.ts           # Instancia única de PrismaClient
│   │   │   ├── jwt.ts              # Firma y verificación JWT + opciones de cookie HttpOnly
│   │   │   ├── correo.ts           # Transporter Nodemailer
│   │   │   └── crypto.ts           # Cifrado AES-256-GCM y hashes SHA-256 (node:crypto)
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.ts  # verificarSesion (cookie JWT) y verificarRol('admin')
│   │   │   └── error.middleware.ts # Manejo centralizado de errores (Zod, Prisma y negocio)
│   │   └── modules/                # 1 carpeta por funcionalidad (routes + service + schema)
│   │       ├── auth/
│   │       ├── perfil/             # Perfil personal + metas de sueño
│   │       ├── sueno/              # Registros + cálculo duración + cumplimiento de meta
│   │       ├── estadisticas/
│   │       ├── alarmas/
│   │       ├── notificaciones/
│   │       ├── contenido/          # Recomendaciones y novedades públicas
│   │       ├── wearables/
│   │       └── admin/              # CRUD recomendaciones, novedades y usuarios
│   ├── tests/                      # Pruebas unitarias nativas con `node --test`
│   ├── .env.example                # Plantilla de variables de entorno (sin secretos)
│   ├── tsconfig.json
│   └── package.json
├── frontend/                       # SPA — Angular moderno (Standalone + Signals + TypeScript)
│   ├── src/
│   │   ├── styles.css              # Reutiliza css/estilos.css íntegro
│   │   └── app/
│   │       ├── app.routes.ts       # Rutas SPA con lazy loading y Guards
│   │       ├── core/               # api.service.ts, auth.service.ts, auth.guard.ts, admin.guard.ts
│   │       ├── shared/             # nav-layout.component.ts (1 solo menú), alertas, tarjetas
│   │       └── features/           # Espejo 1:1 del backend
│   │           ├── auth/           # bienvenida, login, signup, forgot-password, reset-password
│   │           ├── dashboard/
│   │           ├── registro/
│   │           ├── estadisticas/
│   │           ├── alarmas/
│   │           ├── perfil/         # perfil + metas + wearables
│   │           ├── notificaciones/
│   │           ├── recomendaciones/
│   │           ├── novedades/
│   │           └── admin/          # panel, recomendaciones, novedades, usuarios
│   ├── angular.json
│   └── package.json
├── .gitignore
└── README.md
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

### 5.1 Secuencia: Inicio de Sesión con JWT en Cookie `HttpOnly`

```mermaid
sequenceDiagram
    actor U as Usuario
    participant FE as Angular (/login)
    participant API as Express AuthModule (Zod + Service)
    participant DB as PostgreSQL (via Prisma)

    U->>FE: Ingresa correo y contrasena y envia
    FE->>FE: Valida ReactiveForm
    FE->>API: POST /api/auth/login (correo, contrasena)
    API->>API: Valida payload con Zod
    API->>DB: prisma.usuario.findUnique({ where: { correo }, include: { rol } })
    DB-->>API: Registro del usuario
    API->>API: Verifica estado activo y bcrypt.compare()
    alt Credenciales validas
        API->>API: Firma JWT (id, rol, exp 24h) y asigna Set-Cookie HttpOnly
        API-->>FE: 200 OK (perfil usuario)
        FE->>FE: Actualiza AuthService (Signal) y redirige segun rol
        FE-->>U: Muestra /dashboard o /admin
    else Credenciales invalidas
        API-->>FE: 401 Unauthorized
        FE-->>U: Muestra mensaje de error
    end
```

### 5.2 Secuencia: Registro de Sueño y Evaluación de Meta

```mermaid
sequenceDiagram
    actor U as Usuario
    participant FE as Angular (/registro)
    participant API as SuenoModule (Zod + Service)
    participant DB as PostgreSQL (via Prisma)

    U->>FE: Completa formulario y pulsa Guardar
    FE->>API: POST /api/sueno (Cookie HttpOnly + datos)
    API->>API: Valida con Zod y calcula duracion_minutos
    API->>DB: prisma.registroSueno.create(...)
    DB-->>API: registro creado
    API->>DB: prisma.metaSueno.findFirst({ where: { usuarioId, activa: true } })
    DB-->>API: horas_objetivo (ej. 8.0h)
    API->>API: Calcula porcentaje de cumplimiento
    opt Meta alcanzada
        API->>DB: prisma.notificacion.create({ tipo: 'meta' })
    end
    API-->>FE: 201 Created (registro + resumenMeta)
    FE-->>U: Muestra confirmacion y actualiza lista
```

### 5.3 Secuencia: Sincronización con Wearable (Google Fit / Fitbit)

```mermaid
sequenceDiagram
    actor U as Usuario
    participant FE as Angular (/perfil)
    participant API as WearablesService
    participant EXT as API Google Fit / Fitbit
    participant DB as PostgreSQL (via Prisma)

    U->>FE: Pulsa Sincronizar ahora
    FE->>API: POST /api/wearables/google_fit/sincronizar (Cookie HttpOnly)
    API->>DB: prisma.dispositivoWearable.findUnique(...)
    DB-->>API: access_token y refresh_token cifrados
    API->>EXT: GET sesiones de sueno y frecuencia cardiaca (fetch nativo)
    alt Respuesta exitosa
        EXT-->>API: JSON sesiones y lpm
        API->>DB: Upsert en registros_sueno (sin tocar manuales)
        API->>DB: Actualiza ultima_sincronizacion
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
