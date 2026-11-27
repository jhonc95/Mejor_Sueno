# Documentación Técnica — Mejor Sueño

Bienvenido a la documentación técnica integral del proyecto formativo **Mejor Sueño**, una aplicación web de bienestar enfocada en el uso personal para el registro, control y mejora de la calidad del sueño.

Esta documentación sigue un enfoque **híbrido orientado a proyecto formativo SENA (ADSO)**, combinando estándares formales (**IEEE 830 / UML / MER 3FN**) con prácticas ágiles (**Scrum / Historias de Usuario / Criterios Gherkin**), y está diseñada con una arquitectura clara y progresiva para que cualquier aprendiz pueda comprender cada módulo y cada línea de código.

---

## Mapa de documentos

| # | Documento | Contenido principal |
| :-: | :--- | :--- |
| **Maestro** | **[Documento Técnico Consolidado (ADSO)](documento-tecnico-mejor-sueno.md)** | Documento oficial unificado (IEEE 830, Lógica de Negocio, Casos de Uso, HU, Matriz de Roles, Componentes, Despliegue, MER/MR, Diccionario extendido, Prototipo y Validaciones) |
| 01 | [Planteamiento y Alcance](01-planteamiento-y-alcance.md) | Problema, objetivos, justificación, roles, alcance funcional (fases) y glosario |
| 02 | [Especificación de Requisitos (SRS)](02-especificacion-requisitos-srs.md) | Requisitos Funcionales (RF), No Funcionales (RNF) y Reglas de Negocio (RN) bajo IEEE 830 |
| 03 | [Historias de Usuario (Scrum)](03-historias-de-usuario-scrum.md) | Épicas, Product Backlog, Historias de Usuario con criterios Gherkin y planificación de Sprints |
| 04 | [Casos de Uso (UML)](04-casos-de-uso.md) | Diagramas de Casos de Uso por actor y especificaciones extendidas (flujos principales y alternos) |
| 05 | [Diagramas de Flujo y Procesos](05-diagramas-de-flujo-y-procesos.md) | Mapa de navegación y diagramas de flujo de los procesos críticos del negocio |
| 06 | [Modelo Entidad-Relación y Diccionario](06-modelo-entidad-relacion-y-diccionario.md) | Diagrama MER en 3FN, relaciones, índices y diccionario de datos completo |
| 07 | [Arquitectura y Diagramas UML](07-arquitectura-y-diagramas-uml.md) | Pila tecnológica óptima para aprendizaje, capas, diagrama de clases, secuencia y estados |
| 08 | [Diseño de API REST](08-diseno-api-rest.md) | Contrato de endpoints, autenticación JWT, códigos HTTP y ejemplos JSON |
| 09 | [Guía UI/UX y Accesibilidad](09-guia-ui-ux-y-accesibilidad.md) | Sistema de diseño actual, inventario de pantallas, componentes y checklist WCAG 2.1 AA |
| 10 | [Plan de Pruebas y Trazabilidad](10-plan-de-pruebas-y-trazabilidad.md) | Estrategia QA, casos de prueba funcionales/seguridad y matriz de trazabilidad completa |
| SQL | [Script de Base de Datos PostgreSQL](sql/mejor_sueno.sql) | Script DDL/DML de referencia ejecutable en PostgreSQL 16+ (equivalente a `schema.prisma`) |

---

## Resumen ejecutivo del proyecto

- **Nombre del aplicativo:** Mejor Sueño
- **Tipo de sistema:** Aplicación web responsiva (*mobile-first*, SPA en Angular) de bienestar personal
- **Roles del sistema:** `Usuario` (uso personal) y `Administrador` (gestión de contenidos y usuarios)
- **Estado actual del repositorio:** Fase 1 completada (prototipo visual de 12 vistas HTML5/CSS3/JS y documentación técnica completa) lista para iniciar el Sprint 1 en `backend/` y `frontend/`
- **Pila tecnológica óptima definida (TypeScript de punta a punta):**
  - **Frontend:** Angular moderno (Standalone Components + Signals + `@if`/`@for` + `inject()`, reutilizando `estilos.css`)
  - **Backend:** Node.js 24 LTS + Express 5 (TypeScript) con arquitectura modular por funcionalidad (`src/modules/`) y validación con `Zod`
  - **Base de datos:** PostgreSQL 16+ gestionado con **Prisma ORM** (`schema.prisma`, migraciones SQL y `seed.ts`)
  - **Seguridad y soporte:** JWT en cookie `HttpOnly` (`jsonwebtoken` + `cookie-parser`), `bcryptjs`, `nodemailer` (SMTP), `dotenv`, `cors`
  - **Integración Wearables:** Módulo desacoplado vía OAuth 2.0 + `fetch` nativo (Google Fit / Fitbit) con respaldo manual

---

## Convenciones de codificación documental

- `RF-XX`: Requisito Funcional
- `RNF-XX`: Requisito No Funcional
- `RN-XX`: Regla de Negocio
- `EP-XX`: Épica Scrum
- `HU-XX`: Historia de Usuario
- `CU-XX`: Caso de Uso
- `CP-XX`: Caso de Prueba

> **Nota sobre diagramas:** Todos los diagramas están escritos en **Mermaid** para versionarse junto con el código fuente y renderizarse directamente en GitHub, GitLab, VS Code o cualquier visor Markdown compatible.
