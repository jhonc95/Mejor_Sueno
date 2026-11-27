# 01. Planteamiento del Problema, Objetivos y Alcance

## 1. Información general del proyecto

| Campo | Descripción |
| :--- | :--- |
| **Nombre del proyecto** | Mejor Sueño |
| **Naturaleza** | Proyecto Formativo — Desarrollo de Aplicativo Web de Bienestar Personal |
| **Enfoque temático** | Registro, control, análisis y mejora de la calidad del sueño |
| **Usuarios objetivo** | Personas interesadas en monitorear y mejorar sus hábitos de descanso, y administradores de contenido |
| **Licencia / Uso** | Uso académico y personal (no sustituye diagnóstico ni tratamiento médico) |

---

## 2. Planteamiento del problema

Los trastornos leves del sueño, los horarios irregulares y la falta de conciencia sobre la duración y calidad real del descanso afectan directamente el rendimiento académico, laboral y la salud física y mental de las personas.

En el día a día, la mayoría de los usuarios presentan tres dificultades principales:
1. **Falta de registro sistemático:** No llevan un historial estructurado de a qué hora se acuestan, a qué hora despiertan ni cómo perciben la calidad de su descanso.
2. **Dificultad para identificar patrones:** Sin visualizaciones claras (promedios semanales, mejores registros, cumplimiento de metas), es difícil detectar qué hábitos perjudican el descanso.
3. **Dependencia o complejidad de herramientas existentes:** Muchas aplicaciones comerciales exigen suscripciones pagas, obligan a poseer un reloj inteligente o saturan al usuario con interfaces complejas.

### Pregunta orientadora
> ¿Cómo diseñar y construir un aplicativo web accesible, claro y escalable que permita a cualquier persona registrar, controlar y mejorar sus hábitos de sueño —con o sin reloj inteligente—, integrando metas personales, alarmas, estadísticas y recomendaciones curadas?

---

## 3. Justificación

El desarrollo de **Mejor Sueño** se justifica desde tres dimensiones:

- **Dimensión personal y de bienestar:** Promueve la higiene del sueño mediante el autocontrol diario, el cumplimiento de metas de descanso y la consulta de recomendaciones basadas en buenos hábitos.
- **Dimensión técnica y formativa:** Permite al aprendiz aplicar todo el ciclo de vida del desarrollo de software (análisis, diseño UML, modelado relacional, frontend responsivo, API REST, autenticación segura, integración con APIs externas y pruebas) con una pila tecnológica limpia y comprensible línea por línea.
- **Dimensión de accesibilidad e inclusión:** Al funcionar desde cualquier navegador móvil o de escritorio y permitir tanto el registro manual como la sincronización opcional con wearables, elimina barreras económicas y técnicas.

---

## 4. Objetivos

### 4.1 Objetivo general
Desarrollar un aplicativo web responsivo llamado **Mejor Sueño** que permita a los usuarios registrar, monitorear y analizar sus sesiones de sueño, configurar metas y alarmas, recibir recomendaciones y notificaciones, y sincronizar métricas biométricas desde dispositivos wearables, apoyado por un módulo administrativo de gestión de contenidos y usuarios.

### 4.2 Objetivos específicos
1. **Analizar y especificar** los requisitos funcionales, no funcionales y reglas de negocio del sistema mediante estándares IEEE 830, UML y Scrum.
2. **Diseñar el modelo de datos relacional** en PostgreSQL (3FN) gestionado con Prisma, capaz de almacenar usuarios, roles, metas, registros de sueño, alarmas, notificaciones, recomendaciones, novedades y conexiones con wearables.
3. **Construir una interfaz web responsiva y accesible (WCAG 2.1 AA)** en Angular moderno (Standalone + Signals) enfocada en claridad visual (*mobile-first*) y facilidad de uso diario.
4. **Implementar una API REST segura** con Node.js 24, Express 5 (TypeScript), Zod y Prisma, autenticación JWT en cookies `HttpOnly`, cifrado de contraseñas y control de acceso por roles (`Usuario` y `Administrador`).
5. **Integrar módulos de valor agregado:** cálculo de estadísticas semanales, seguimiento de metas personales, gestión administrativa CRUD y sincronización modular con APIs de wearables (Google Fit / Fitbit).
6. **Validar la calidad del aplicativo** mediante un plan de pruebas funcionales, de integración y de seguridad trazable a los requisitos.

---

## 5. Actores e interesados (Stakeholders)

| Actor / Rol | Descripción | Responsabilidades principales |
| :--- | :--- | :--- |
| **Usuario final (`usuario`)** | Persona que utiliza el aplicativo para su bienestar personal. | Registrarse, iniciar sesión, registrar sesiones de sueño, definir metas, ver estadísticas, gestionar alarmas, vincular wearables, leer recomendaciones/novedades y administrar su perfil. |
| **Administrador (`admin`)** | Encargado de mantener actualizado el contenido y supervisar la plataforma. | Gestionar usuarios (listar, activar/desactivar, cambiar rol), crear/editar/publicar/eliminar Recomendaciones y Novedades, y emitir notificaciones informativas. |
| **Servicio Wearable Externo** | Plataforma externa (Google Fit / Fitbit). | Proveer mediante OAuth 2.0 y API REST sesiones de sueño y frecuencia cardíaca promedio del usuario autorizado. |
| **Servidor SMTP** | Servicio de correo electrónico externo. | Enviar correos de recuperación de contraseña con enlaces o tokens temporales de restablecimiento. |

---

## 6. Alcance del proyecto

### 6.1 Dentro del alcance

| Módulo | Funcionalidades incluidas |
| :--- | :--- |
| **Autenticación y seguridad** | Bienvenida, registro de cuenta, inicio de sesión (JWT), cierre de sesión y recuperación de contraseña por correo SMTP. |
| **Panel principal (Dashboard)** | Saludo personalizado, resumen de la última noche, promedio semanal, avance frente a la meta diaria, sesiones recientes y accesos rápidos. |
| **Registro de sueño** | Registro manual (fecha, hora de dormir, hora de despertar, cálculo automático de duración, frecuencia cardíaca opcional, calidad del sueño y observaciones), edición y eliminación del historial. |
| **Metas personales de sueño** | Configuración de meta de horas diarias (ej. 8h), hora objetivo para acostarse/despertar y seguimiento porcentual de cumplimiento. |
| **Estadísticas** | Promedio de horas dormidas, mejor registro, calidad promedio (%), gráfico de barras semanal y filtros por rango (7 días / 30 días). |
| **Alarmas** | Creación, edición, activación/desactivación y eliminación de alarmas (despertar, siesta, hora de dormir) con selección de días. |
| **Recomendaciones y Novedades** | Consulta de artículos categorizados (`Hábito`, `Rutina`, `Entorno`) y anuncios generales publicados por el administrador. |
| **Notificaciones** | Bandeja de alertas (metas, nuevas recomendaciones, novedades, recordatorios de alarma) con estado leída / no leída. |
| **Integración con Wearables** | Vinculación/desvinculación vía OAuth 2.0 con Google Fit o Fitbit, sincronización manual bajo demanda de sesiones y frecuencia cardíaca, con tolerancia a fallos (el usuario siempre puede registrar manualmente). |
| **Panel Administrativo (CRUD)** | Dashboard de administración protegido por rol `admin` para CRUD de Recomendaciones, CRUD de Novedades y gestión de Usuarios. |
| **Perfil de usuario** | Consulta y actualización de datos personales (nombre, correo, fecha de nacimiento) y cambio de contraseña. |

### 6.2 Fuera del alcance (exclusiones explícitas)
- Diagnóstico clínico de trastornos del sueño (apnea, insomnio crónico) ni prescripción médica.
- Aplicación móvil nativa (Android/iOS en Kotlin/Swift); el sistema es un **aplicativo web responsivo**.
- Alarmas sonoras en segundo plano cuando el navegador o dispositivo está completamente apagado (las alarmas web funcionan como recordatorios/notificaciones cuando la sesión está activa o mediante notificaciones del navegador).
- Pasarelas de pago o planes de suscripción (el aplicativo es 100% gratuito para uso personal).

### 6.3 Fases de entrega sugeridas
- **Fase 1 (Completada):** Documentación técnica integral y prototipo visual responsivo (12 vistas HTML5/CSS3/JS) con validaciones básicas en cliente.
- **Fase 2 (Núcleo Full-Stack TypeScript):** API REST modular en Express 5 (TS) + Prisma + PostgreSQL, autenticación JWT con cookies `HttpOnly`, migración del prototipo a Angular moderno (Standalone + Signals) y núcleo personal (registros, metas, alarmas, perfil y estadísticas dinámicas).
- **Fase 3 (Contenido y Administración):** Módulo administrativo en Angular (`/admin/*`) para CRUD de Recomendaciones, Novedades y Usuarios, motor de notificaciones y recuperación SMTP.
- **Fase 4 (Integración Wearables y QA):** Conector OAuth 2.0 con Google Fit / Fitbit, importación de métricas biométricas y ejecución completa del plan de pruebas.

---

## 7. Glosario de términos

| Término | Definición |
| :--- | :--- |
| **Higiene del sueño** | Conjunto de hábitos y condiciones ambientales que favorecen un descanso reparador y constante. |
| **Sesión de sueño** | Registro individual correspondiente a un periodo de descanso (fecha, hora inicio, hora fin, duración, calidad y lpm). |
| **LPM (Latidos Por Minuto)** | Unidad de medida de la frecuencia cardíaca en reposo o durante el sueño. |
| **Wearable** | Dispositivo electrónico vestible (reloj inteligente o banda deportiva) capaz de capturar horas de sueño y pulso. |
| **Meta de sueño** | Objetivo diario personalizado de horas de descanso definido por el usuario (por defecto 8 horas). |
| **JWT (JSON Web Token)** | Estándar abierto basado en JSON para transmitir credenciales firmadas de forma segura entre cliente y servidor. |
| **CRUD** | Acrónimo de las cuatro operaciones básicas sobre datos: Crear, Leer, Actualizar y Eliminar (*Create, Read, Update, Delete*). |
| **3FN** | Tercera Forma Normal; estándar de normalización de bases de datos relacionales para evitar redundancia e inconsistencias. |
