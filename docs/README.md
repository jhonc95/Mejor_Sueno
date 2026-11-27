# Documentación Técnica — Mejor Sueño

Bienvenido a la documentación técnica integral del proyecto formativo **Mejor Sueño**, una aplicación web de bienestar enfocada en el uso personal para el registro, control y mejora de la calidad del sueño.

Esta documentación sigue un enfoque **híbrido orientado a proyecto formativo SENA (ADSO)**, combinando estándares formales (**IEEE 830 / UML / MER 3FN**) con prácticas ágiles (**Scrum / Historias de Usuario / Criterios Gherkin**), y está diseñada con una arquitectura clara y progresiva para que cualquier aprendiz pueda comprender cada módulo y cada línea de código.

---

## Mapa de documentos

| # | Documento | Contenido principal |
| :-: | :--- | :--- |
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
| SQL | [Script de Base de Datos MySQL](sql/mejor_sueno.sql) | Script DDL/DML ejecutable en MySQL 8 con tablas, restricciones y datos semilla |

---

## Resumen ejecutivo del proyecto

- **Nombre del aplicativo:** Mejor Sueño
- **Tipo de sistema:** Aplicación web responsiva (*mobile-first*) de bienestar personal
- **Roles del sistema:** `Usuario` (uso personal) y `Administrador` (gestión de contenidos y usuarios)
- **Estado actual del repositorio:** Maquetación frontend completa (12 vistas HTML5, CSS3 centralizado y validaciones/interacciones en JavaScript vanilla) lista para conectarse al backend
- **Pila tecnológica óptima definida:**
  - **Frontend:** HTML5 + CSS3 + JavaScript Vanilla (ES6+ modular + `Fetch API`)
  - **Backend:** Node.js + Express.js (arquitectura por capas: Rutas → Controladores → Servicios → Repositorios)
  - **Base de datos:** MySQL 8 con driver oficial `mysql2/promise` (SQL parametrizado transparente sin ORM opaco)
  - **Seguridad y soporte:** `bcryptjs`, `jsonwebtoken` (JWT), `nodemailer` (SMTP), `dotenv`, `cors`
  - **Integración Wearables:** Módulo desacoplado vía OAuth 2.0 + API REST (Google Fit / Fitbit) con respaldo manual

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
