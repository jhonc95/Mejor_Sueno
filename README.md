# Mejor Sueño

**Mejor Sueño** es una aplicación web responsiva (*mobile-first*) para el registro, seguimiento y mejora de hábitos de descanso. Desarrollada como proyecto formativo del **Tecnólogo en Análisis y Desarrollo de Software (ADSO — SENA)**.

> **Estado actual:** Fase 1 completada (documentación técnica integral + prototipo visual en HTML5/CSS3/JS + esquema relacional en 3FN). Stack definitivo cerrado en **TypeScript de punta a punta (Angular + Express 5 + Prisma + PostgreSQL)**, listo para iniciar el **Sprint 1**.

---

## Stack tecnológico definido (optimizado y claro para aprendices)

Elegido para lograr **un solo lenguaje tipado (TypeScript) de punta a punta**, máxima claridad línea por línea, cero sobreingeniería y alta pertinencia laboral:

| Capa | Tecnología | Por qué se eligió |
| :--- | :--- | :--- |
| **Frontend** | **Angular moderno** (Standalone Components + Signals + `@if`/`@for` + `inject()`, sin `NgModules` ni `NgRx`) | Trae todo integrado de fábrica (Router, Formularios Reactivos, `HttpClient`, Guards e Interceptores), reutiliza al 100% `css/estilos.css` y elimina la duplicación del menú mediante un único `LayoutComponent`. |
| **Backend** | **Node.js 24 LTS + Express 5 (TypeScript)** | Directo, explícito y sin capas ocultas; Express 5 maneja errores `async` automáticamente y Node 24 aporta `node --test`, `fetch()` y `node:crypto` de forma nativa. |
| **Validación** | **Zod** | Esquemas declarativos de pocas líneas que validan tipos, correos, rangos y enums con mensajes claros y tipos inferidos automáticamente. |
| **Base de datos** | **PostgreSQL 16+ + Prisma ORM** | `schema.prisma` documenta el modelo 3FN en un solo archivo legible, genera migraciones SQL reales (`prisma/migrations/`) y brinda autocompletado seguro desde la BD hasta el frontend. |
| **Seguridad y soporte** | **JWT en cookie `HttpOnly`** (`jsonwebtoken` + `cookie-parser`), `bcryptjs`, `nodemailer`, `dotenv`, `cors` | Las cookies `HttpOnly` protegen el token frente a XSS y simplifican las peticiones HTTP desde Angular (envío automático de sesión). |
| **Pruebas** | **`node --test`** (nativo de Node.js) + pruebas API + Lighthouse | Pruebas unitarias rápidas de las reglas de negocio puras sin dependencias pesadas. |

---

## Estructura objetivo del proyecto (arquitectura modular simétrica)

Los módulos de `backend/src/modules/` y `frontend/src/app/features/` comparten exactamente los mismos nombres, de modo que un aprendiz ubica al instante todo el código de una funcionalidad:

```text
Mejor_Sueno/
├── docs/                        # Documentación técnica ADSO (IEEE 830, Scrum, UML, API, QA) y SQL
│   ├── README.md
│   └── sql/mejor_sueno.sql      # Script DDL/DML PostgreSQL de referencia (3FN)
├── backend/                     # API REST — Node.js 24 + Express 5 (TypeScript) + Prisma + Zod
│   ├── prisma/
│   │   ├── schema.prisma        # Fuente de verdad de las 10 tablas en 3FN
│   │   ├── migrations/          # Migraciones SQL generadas automáticamente
│   │   └── seed.ts              # Datos semilla con hashes reales (bcryptjs)
│   ├── src/
│   │   ├── server.ts            # Punto de entrada (escucha en PORT)
│   │   ├── app.ts               # Configuración Express, CORS, cookies HttpOnly y rutas
│   │   ├── lib/                 # prisma.ts, jwt.ts, correo.ts, crypto.ts
│   │   ├── middlewares/         # auth.middleware.ts (cookie/JWT + roles), error.middleware.ts
│   │   └── modules/             # 1 carpeta por funcionalidad (routes, service, schema)
│   │       ├── auth/
│   │       ├── perfil/          # Perfil de usuario + metas de sueño
│   │       ├── sueno/           # Registros + cálculo de duración + evaluación de meta
│   │       ├── estadisticas/
│   │       ├── alarmas/
│   │       ├── notificaciones/
│   │       ├── contenido/       # Recomendaciones y novedades públicas
│   │       ├── wearables/
│   │       └── admin/           # CRUD recomendaciones, novedades y usuarios
│   ├── tests/                   # Pruebas unitarias con `node --test`
│   ├── .env.example
│   └── package.json
└── frontend/                    # SPA — Angular moderno (Standalone + Signals + TypeScript)
    ├── src/
    │   ├── styles.css           # Reutiliza css/estilos.css íntegro
    │   └── app/
    │       ├── core/            # api.service.ts, auth.service.ts, auth.guard.ts, admin.guard.ts
    │       ├── shared/          # nav-layout (1 solo menú), tarjetas, alertas
    │       └── features/        # Espejo 1:1 del backend
    │           ├── auth/        # bienvenida, login, signup, forgot-password, reset-password
    │           ├── dashboard/
    │           ├── registro/
    │           ├── estadisticas/
    │           ├── alarmas/
    │           ├── perfil/      # perfil + metas + wearables
    │           ├── notificaciones/
    │           ├── recomendaciones/
    │           ├── novedades/
    │           └── admin/       # panel, recomendaciones, novedades, usuarios
    └── package.json
```

---

## Cómo ejecutar el proyecto (Sprint 1)

### 1. Backend (`backend/`)
```powershell
cd backend
copy .env.example .env   # Configura DATABASE_URL de PostgreSQL y JWT_SECRET
npm install
npm run db:migrate       # Crea las 10 tablas en PostgreSQL
npm run db:seed          # Carga roles, usuarios y datos iniciales
npm run dev              # Levanta la API en http://localhost:3000
```

### 2. Frontend (`frontend/`)
```powershell
cd frontend
npm install
npm start                # Levanta Angular en http://localhost:4200 (proxy hacia /api)
```

> El prototipo estático original de Fase 1 queda archivado como referencia visual en [prototype/index.html](prototype/index.html).

---

## Documentación técnica

Consulta el índice completo en [docs/README.md](docs/README.md) o lee el documento maestro unificado listo para entrega ADSO:

- **[Documento Técnico Consolidado — Mejor Sueño (ADSO)](docs/documento-tecnico-mejor-sueno.md)**
- [01. Planteamiento y Alcance](docs/01-planteamiento-y-alcance.md)
- [02. Especificación de Requisitos (SRS — IEEE 830)](docs/02-especificacion-requisitos-srs.md)
- [03. Historias de Usuario y Sprints (Scrum)](docs/03-historias-de-usuario-scrum.md)
- [04. Casos de Uso (UML)](docs/04-casos-de-uso.md)
- [05. Diagramas de Flujo y Mapa de Navegación](docs/05-diagramas-de-flujo-y-procesos.md)
- [06. Modelo Entidad-Relación (3FN) y Diccionario de Datos](docs/06-modelo-entidad-relacion-y-diccionario.md)
- [07. Arquitectura Técnica y Diagramas UML](docs/07-arquitectura-y-diagramas-uml.md)
- [08. Diseño de API REST](docs/08-diseno-api-rest.md)
- [09. Guía UI/UX y Accesibilidad](docs/09-guia-ui-ux-y-accesibilidad.md)
- [10. Plan de Pruebas y Matriz de Trazabilidad](docs/10-plan-de-pruebas-y-trazabilidad.md)
