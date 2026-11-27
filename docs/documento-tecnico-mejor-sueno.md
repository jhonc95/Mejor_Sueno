# Documento Técnico de Análisis, Diseño y Desarrollo del Software

## Sistema de Información para el Registro y Seguimiento de Hábitos de Sueño — **Mejor Sueño**

> **Programa:** Tecnólogo en Análisis y Desarrollo de Software (ADSO — SENA)  
> **Versión:** 2.0 (Alineada al stack TypeScript Full-Stack: Angular moderno + Node.js 24 / Express 5 + Zod + Prisma + PostgreSQL 16+)  
> **Autor / Responsable:** Jhon Calderon  
> **Fecha de actualización:** Noviembre de 2026

---

## 1. Introducción

### 1.1 Propósito
El propósito de este documento es consolidar y documentar de manera estructurada los avances técnicos y funcionales del sistema **Mejor Sueño**, una aplicación web de bienestar personal diseñada para registrar, analizar y mejorar los hábitos de descanso de los usuarios.

Este documento integra la especificación de requerimientos funcionales y no funcionales (IEEE 830), la lógica de negocio y reportes, el modelado de casos de uso e historias de usuario (Scrum), la vista de componentes y despliegue, el modelado de datos mediante Modelo Entidad–Relación (MER), Modelo Relacional (MR) y Diccionario de Datos en PostgreSQL 16+ / Prisma, así como el prototipo de interfaz gráfica (12 vistas HTML5/CSS3/JS de Fase 1) y la matriz de validaciones.

Su objetivo es servir como documento oficial de referencia para aprendices, desarrolladores, analistas, instructores y evaluadores, garantizando una visión integral del alcance, arquitectura, reglas de negocio y construcción del software.

### 1.2 Ámbito del sistema
**Mejor Sueño** es una aplicación web responsiva (*mobile-first*, SPA en Angular) que permite centralizar el seguimiento personal del descanso. El sistema facilitará:

- El registro, inicio de sesión seguro y recuperación de contraseña por correo electrónico.
- El registro manual diario de sesiones de sueño (fecha, hora de dormir, hora de despertar, duración automática, frecuencia cardíaca opcional, calidad percibida y observaciones) y la gestión de su historial.
- La definición de metas diarias de sueño y la evaluación automática de su cumplimiento.
- La visualización de estadísticas y gráficos de evolución (7 y 30 días).
- La configuración de alarmas/recordatorios y la consulta de un centro de notificaciones.
- La consulta de recomendaciones de higiene del sueño y novedades de la plataforma.
- La vinculación opcional con dispositivos wearables (Google Fit / Fitbit) mediante OAuth 2.0, manteniendo siempre el respaldo del registro manual.
- La administración centralizada de recomendaciones, novedades y usuarios por parte de un administrador.

**No incluye (exclusiones explícitas):** diagnóstico clínico de trastornos del sueño (apnea, insomnio crónico), prescripción médica, aplicación móvil nativa (Android/iOS), alarmas sonoras con el dispositivo apagado ni pasarelas de pago o suscripciones.

El sistema estará disponible para **Visitantes** (acceso público a registro/login), **Usuarios finales** (uso personal) y **Administradores del sistema** (gestión de contenidos y cuentas).

### 1.3 Definiciones, Acrónimos y Abreviaturas

| Término / Acrónimo | Definición |
| :--- | :--- |
| **Mejor Sueño** | Aplicativo web para el registro, seguimiento, análisis y mejora de hábitos de descanso. |
| **ADSO** | Tecnólogo en Análisis y Desarrollo de Software (SENA). |
| **Higiene del sueño** | Conjunto de hábitos y condiciones del entorno que favorecen un descanso reparador y constante. |
| **Sesión de sueño** | Registro individual de un periodo de descanso (fecha, hora inicio/fin, duración, calidad y lpm). |
| **LPM** | Latidos Por Minuto; unidad de medida de la frecuencia cardíaca en reposo o durante el sueño. |
| **Meta de sueño** | Objetivo diario personalizado de horas de descanso definido por el usuario (por defecto 8.0 horas). |
| **Wearable** | Dispositivo electrónico vestible (reloj inteligente o banda deportiva) capaz de capturar sueño y pulso. |
| **SPA** | *Single Page Application*; aplicación web de una sola página construida en Angular. |
| **JWT** | *JSON Web Token*; estándar abierto para transmitir credenciales firmadas de forma segura. |
| **Cookie `HttpOnly`** | Cookie inaccesible desde JavaScript del navegador, usada para proteger el JWT contra XSS. |
| **ORM (Prisma)** | Mapeador Objeto–Relacional tipado para gestionar PostgreSQL mediante `schema.prisma` y migraciones SQL. |
| **Zod** | Librería de validación declarativa de esquemas con inferencia de tipos en TypeScript. |
| **CRUD** | Operaciones básicas sobre datos: Crear, Leer, Actualizar y Eliminar (*Create, Read, Update, Delete*). |
| **3FN** | Tercera Forma Normal; estándar de normalización relacional que elimina redundancias y dependencias transitivas. |
| **SMTP** | *Simple Mail Transfer Protocol*; protocolo de envío de correos electrónicos para recuperación de clave. |

### 1.4 Referencias
- **IEEE Std 830-1998** — *Recommended Practice for Software Requirements Specifications*.
- **Ley 1581 de 2012** — Régimen General de Protección de Datos Personales (Colombia).
- **W3C WCAG 2.1 Nivel AA** — Pautas de Accesibilidad para el Contenido Web.
- Documentación técnica modular del repositorio: [docs/README.md](README.md) (`01` a `10`) y script [docs/sql/mejor_sueno.sql](sql/mejor_sueno.sql).
- Prototipo funcional de interfaz gráfica Fase 1: 12 vistas HTML5, [css/estilos.css](../css/estilos.css) y [js/app.js](../js/app.js).

---

## 2. Descripción general

### 2.1 Perspectiva del producto
**Mejor Sueño** es una aplicación web independiente con arquitectura cliente–servidor en **TypeScript de punta a punta**: un frontend SPA en **Angular moderno** (Standalone + Signals) que consume una API REST modular en **Node.js 24 + Express 5 (TypeScript)** con validación **Zod** y **Prisma ORM** sobre **PostgreSQL 16+**, integrada externamente con un servidor SMTP y APIs de wearables (Google Fit / Fitbit).

**Diagrama de contexto (resumen textual):**
- **Entradas:** datos de registro/autenticación, sesiones de sueño manuales, metas diarias, configuración de alarmas, contenidos editoriales del administrador y métricas biométricas importadas desde wearables.
- **Procesos:** autenticación segura (JWT en cookie `HttpOnly`), validación de esquemas (Zod), cálculo automático de duración cruzando medianoche, evaluación de cumplimiento de metas, agregación estadística (7 y 30 días), emisión de notificaciones y sincronización OAuth 2.0.
- **Salidas:** panel resumen diario (Dashboard), gráficos de horas dormidas y porcentaje de calidad, historial editable de sesiones, alertas en bandeja, catálogo publicado de recomendaciones/novedades y reportes administrativos.

```mermaid
flowchart LR
    U(["Usuario Final"]) -->|"Registros, metas, alarmas, perfil"| SYS["Sistema Mejor Sueno (Angular + Express 5 + PostgreSQL)"]
    A(["Administrador"]) -->|"CRUD recomendaciones, novedades, usuarios"| SYS
    W(["API Wearable (Google Fit / Fitbit)"]) -->|"Sesiones de sueno y LPM (OAuth 2.0)"| SYS
    SYS -->|"Dashboard, estadisticas, alertas, consejos"| U
    SYS -->|"Resumen global y gestion de cuentas"| A
    SYS -->|"Correos de recuperacion de clave"| S(["Servidor SMTP"])
```

### 2.2 Funciones del producto
El sistema ofrecerá las siguientes funcionalidades principales:

- **Autenticación y seguridad:** registro de cuenta, inicio y cierre de sesión con cookie `HttpOnly`, recuperación de contraseña por correo SMTP y control de acceso por rol (`usuario` / `admin`).
- **Panel principal (Dashboard):** saludo personalizado, resumen de la última noche, promedio semanal, avance frente a la meta diaria, sesiones recientes y accesos rápidos.
- **Registro y gestión del sueño:** registro manual (con cálculo automático de duración cruzando medianoche, frecuencia cardíaca opcional y calidad), historial, edición y eliminación.
- **Metas personales de sueño:** configuración de objetivo diario (4 a 12 horas), horario ideal y evaluación porcentual automática tras cada registro.
- **Estadísticas e indicadores:** promedio de duración, mejor registro, calidad promedio (%), gráfico de barras diario y filtro por rango (7 días / 30 días).
- **Alarmas y notificaciones:** CRUD completo de alarmas con interruptor rápido y bandeja de notificaciones leídas/no leídas.
- **Recomendaciones y novedades:** consulta de consejos filtrables por categoría (`Hábito`, `Rutina`, `Entorno`) y avisos publicados.
- **Integración con wearables:** vinculación OAuth 2.0 y sincronización manual bajo demanda con Google Fit o Fitbit, con tolerancia a fallos.
- **Panel administrativo:** CRUD de recomendaciones y novedades (con opción de notificar usuarios activos) y gestión de cuentas y roles.

### 2.3 Características de los usuarios

| Tipo de usuario | Descripción | Nivel técnico |
| :--- | :--- | :---: |
| **Visitante** | Persona no autenticada que accede a la bienvenida, crea una cuenta, inicia sesión o solicita recuperación de contraseña. | Básico |
| **Usuario final (`usuario`)** | Persona interesada en monitorear y mejorar su descanso: registra sueño, configura metas/alarmas, consulta estadísticas, vincula wearables y lee recomendaciones. | Básico – Medio |
| **Administrador del sistema (`admin`)** | Responsable de gestionar usuarios (activar/desactivar, cambiar roles) y administrar el ciclo de vida de Recomendaciones y Novedades. | Alto |

### 2.4 Restricciones
- Cumplimiento de la **Ley 1581 de 2012** (protección de datos personales en Colombia) y principio de privacidad por aislamiento de `usuario_id`.
- Acceso a funcionalidades privadas únicamente mediante sesión autenticada (cookie `HttpOnly` con JWT vigente).
- La aplicación funcionará en entornos con conexión a Internet a través de navegadores web modernos.
- Stack obligatorio definido para el desarrollo: **TypeScript Full-Stack** — Angular moderno (Standalone + Signals), Node.js 24 LTS, Express 5, Zod, Prisma ORM y PostgreSQL 16+.
- Las contraseñas deben almacenarse exclusivamente como hashes `bcryptjs` (mínimo 10 rondas) y los tokens OAuth cifrados con AES-256-GCM.
- El sistema tiene carácter informativo y de bienestar personal; no emite diagnósticos médicos.

### 2.5 Suposiciones y dependencias
- Se asume que los usuarios cuentan con conocimientos básicos de navegación web en móvil o escritorio.
- Se dispondrá de una instancia de **PostgreSQL 16+** (local o en la nube, ej. Neon / Supabase) y un entorno Node.js 24 LTS.
- La recuperación de contraseña depende de la disponibilidad de un servidor SMTP (Mailtrap, Brevo o Gmail).
- La sincronización biométrica depende de las APIs externas de Google Fit / Fitbit y de que el usuario autorice permisos OAuth 2.0; ante cualquier caída externa, el registro manual permanece 100% operativo.

---

## 3. Requerimientos específicos

### 3.1 Interfaz
- **Interfaz de usuario:** diseño responsivo *mobile-first* en Angular (barra inferior fija en `< 900px` y barra lateral fija en `>= 900px`), con paneles diferenciados para rol `usuario` y rol `admin`, reutilizando [css/estilos.css](../css/estilos.css).
- **Interfaz de entrada:** formularios reactivos validados en cliente y servidor (registro, login, recuperación/restablecimiento de contraseña, registro de sueño, metas, alarmas, edición de perfil y formularios CRUD administrativos).
- **Interfaz de salida:** tarjetas de resumen diario, gráficos de barras y anillo SVG de calidad, listados filtrables, alertas en bandeja de notificaciones y tablas administrativas.
- **Interfaz externa:** integración con servidor de correo SMTP (`nodemailer`) y APIs REST OAuth 2.0 de dispositivos wearables (Google Fit / Fitbit).

### 3.2 Requisitos funcionales

| ID | Requerimiento funcional | Descripción |
| :-: | :--- | :--- |
| **RF01** | Registro de usuario | Permitir a un visitante crear cuenta con nombre completo, correo único y contraseña (mínimo 8 caracteres), asignando rol `usuario` y meta por defecto de 8 horas. |
| **RF02** | Inicio de sesión | Autenticar usuarios activos por correo y contraseña, emitiendo un JWT firmado en cookie `HttpOnly`. |
| **RF03** | Cierre de sesión | Limpiar la cookie `HttpOnly` desde el backend (`POST /api/auth/logout`) y redirigir a bienvenida/login. |
| **RF04** | Recuperación de contraseña | Generar un token temporal (30 minutos, uso único) y enviar enlace de restablecimiento vía SMTP. |
| **RF05** | Control de acceso por rol | Proteger vistas (`/admin/*`) con `adminGuard` y endpoints (`/api/admin/*`) con middleware `verificarRol('admin')`. |
| **RF06** | Consulta y edición de perfil | Permitir consultar y actualizar nombre completo, correo y fecha de nacimiento, mostrando fecha de registro. |
| **RF07** | Cambio de contraseña | Permitir al usuario autenticado cambiar su contraseña validando previamente su contraseña actual. |
| **RF08** | Gestión de meta personal | Configurar horas objetivo diarias (`4.0` a `12.0`), hora ideal de dormir y hora ideal de despertar. |
| **RF09** | Evaluación de cumplimiento de meta | Calcular automáticamente al guardar cada sesión si cumplió la meta diaria y el porcentaje alcanzado. |
| **RF10** | Registro manual de sueño | Registrar fecha, hora de dormir, hora de despertar, calidad (`Mala`, `Regular`, `Buena`, `Excelente`), lpm opcional (`30–220`) y observaciones. |
| **RF11** | Cálculo automático de duración | Calcular los minutos totales dormidos manejando sesiones que cruzan la medianoche (`1` a `1440` min). |
| **RF12** | Historial, edición y eliminación | Listar registros propios ordenados por fecha, editar cualquier sesión (recalculando duración) o eliminarla previa confirmación. |
| **RF13** | Panel principal (Dashboard) | Mostrar saludo, última noche, promedio semanal, calidad, avance de meta, sesiones recientes y accesos rápidos. |
| **RF14** | Indicadores consolidados | Calcular promedio de duración, mejor registro y calificación general de calidad en el periodo seleccionado. |
| **RF15** | Gráficos de evolución y calidad | Renderizar gráfico de barras diario de horas dormidas y anillo SVG con el porcentaje de calidad promedio (`RN-05`). |
| **RF16** | Filtrado estadístico por periodo | Alternar las estadísticas entre los últimos 7 días y los últimos 30 días. |
| **RF17** | Gestión CRUD de alarmas | Crear, listar, editar y eliminar alarmas (hora, etiqueta y días de repetición). |
| **RF18** | Activación rápida de alarmas | Activar o desactivar cualquier alarma mediante interruptor (`switch`) con persistencia inmediata. |
| **RF19** | Bandeja de notificaciones | Consultar notificaciones propias ordenadas de la más reciente a la más antigua, diferenciando no leídas y leídas. |
| **RF20** | Marcado de lectura | Marcar una notificación individual (accesible por clic y teclado) o todas como leídas. |
| **RF21** | Consulta de recomendaciones | Visualizar recomendaciones en estado `Publicado`, con filtro por categoría (`Hábito`, `Rutina`, `Entorno`). |
| **RF22** | Consulta de novedades | Visualizar comunicados y actualizaciones en estado `Publicado`. |
| **RF23** | Vinculación de wearable | Conectar y desconectar cuentas de Google Fit o Fitbit mediante flujo OAuth 2.0. |
| **RF24** | Sincronización de datos wearable | Importar sesiones de sueño y frecuencia cardíaca promedio evitando duplicados por fecha y origen sin sobreescribir registros manuales. |
| **RF25** | CRUD de Recomendaciones (Admin) | Crear, consultar, editar, publicar/ocultar y eliminar recomendaciones, con opción de notificar a usuarios activos. |
| **RF26** | CRUD de Novedades (Admin) | Crear, consultar, editar, publicar/ocultar y eliminar novedades del sistema. |
| **RF27** | Gestión de Usuarios (Admin) | Listar y buscar usuarios, activar/desactivar cuentas y cambiar roles (`usuario`/`admin`), bloqueando la auto-desactivación. |

### 3.3 Requerimientos no funcionales

| ID | Tipo | Descripción |
| :-: | :--- | :--- |
| **RNF01** | **Usabilidad y Responsividad** | Interfaz intuitiva *mobile-first* adaptable de `320px` a `1920px`, sin requerir experiencia técnica. |
| **RNF02** | **Rendimiento** | Respuestas de la API inferiores a `500 ms` en operaciones estándar bajo carga normal (< 100 usuarios concurrentes). |
| **RNF03** | **Seguridad** | Contraseñas con hash `bcryptjs` (>= 10 rondas), JWT en cookie `HttpOnly`, validación `Zod`, consultas seguras vía Prisma ORM y tokens OAuth cifrados con AES-256-GCM. |
| **RNF04** | **Disponibilidad y Resiliencia** | Operación continua del núcleo manual aunque fallen los servicios externos (SMTP o APIs wearable), informando el fallo con claridad. |
| **RNF05** | **Compatibilidad** | Funcionamiento correcto en versiones recientes de Google Chrome, Microsoft Edge, Mozilla Firefox y Safari móvil. |
| **RNF06** | **Mantenibilidad** | TypeScript de punta a punta, arquitectura modular simétrica (`backend/src/modules/` ↔ `frontend/src/app/features/`), Angular moderno (Standalone + Signals) y pruebas unitarias con `node --test`. |
| **RNF07** | **Accesibilidad** | Cumplimiento de criterios **WCAG 2.1 Nivel AA** (`skip-link`, `:focus-visible`, contraste >= 4.5:1, navegación 100% por teclado, ARIA y `prefers-reduced-motion`). |
| **RNF08** | **Integridad y Privacidad** | Llaves foráneas, `CHECK`, `ENUM`, migraciones Prisma versionadas y aislamiento estricto por `usuario_id`. |

### 3.4 Otros requisitos
- Registrar eventos de auditoría en logs del servidor (y tabla de auditoría en evolución futura) para acciones administrativas críticas (cambio de rol, activación/inactivación de cuentas, publicación/eliminación de contenidos).
- Entregar documentación técnica integral y manual básico de despliegue/uso en [README.md](../README.md).
- Utilizar base de datos relacional **PostgreSQL 16+** gestionada con **Prisma ORM** y arquitectura modular con separación clara de responsabilidades.
- Cumplir lineamientos de accesibilidad web **WCAG 2.1 Nivel AA**.

### 3.5 Lógica de Negocio
En **Mejor Sueño**, la lógica de negocio gobierna el ciclo completo del seguimiento personal del sueño y la administración de contenidos saludables:

- Un usuario debe estar registrado y en estado `activo` para autenticarse y operar sus módulos.
- El correo electrónico es único en toda la plataforma (normalizado a minúsculas).
- Una sesión de sueño debe durar entre `1` y `1440` minutos; si `hora_despertar <= hora_dormir`, cruza medianoche (`+1440` min).
- La frecuencia cardíaca es opcional, pero si se ingresa debe estar entre `30` y `220` lpm.
- Cada usuario mantiene una única meta activa (`4.0` a `12.0` horas; por defecto `8.0` horas).
- La calidad promedio se calcula con la escala exacta `Mala = 25%`, `Regular = 50%`, `Buena = 75%`, `Excelente = 100%`.
- Solo las recomendaciones y novedades en estado `Publicado` son visibles para el rol `usuario`.
- Un administrador nunca puede desactivar ni degradar su propia cuenta.
- Los tokens de recuperación expiran a los 30 minutos y son de un solo uso.
- La sincronización wearable actualiza por `(usuario_id, fecha, origen_datos)` sin sobrescribir jamás registros manuales.

#### Reglas de negocio por módulo

| Módulo | Reglas de negocio Mejor Sueño |
| :--- | :--- |
| **Usuarios y Roles** | Correo único; rol existente (`usuario` o `admin`); contraseña mínima de 8 caracteres almacenada con hash `bcryptjs`; control de estado `activo`/`inactivo`; prohibido que un admin desactive su propia cuenta. |
| **Autenticación y Recuperación** | Solo cuentas activas inician sesión; respuesta `401` genérica en credenciales erróneas; JWT en cookie `HttpOnly`; token de recuperación con hash SHA-256, vigencia 30 min y marcado como usado tras aplicarse. |
| **Metas de Sueño** | Rango permitido `4.00` a `12.00` horas; máximo una meta `activa = true` por usuario; valor sugerido por defecto `8.00` horas; recalcula cumplimiento en cada registro. |
| **Registros de Sueño** | Usuario autenticado propietario (`usuario_id`); duración calculada automáticamente (`1..1440` min) contemplando medianoche; frecuencia cardíaca opcional (`30..220` lpm); calidad obligatoria dentro del enum permitido. |
| **Estadísticas** | Cálculo sobre rango de 7 o 30 días del usuario autenticado; promedio de minutos, mejor duración y porcentaje de calidad según escala `25/50/75/100`. |
| **Alarmas** | Propietario autenticado; hora y etiqueta obligatorias; días por defecto `'Todos los días'`; cambio de estado (`activa`) persistido al instante. |
| **Notificaciones** | Aislamiento estricto por usuario; estado inicial `leida = false`; marcado individual o masivo; generación automática ante meta cumplida o publicación administrativa con aviso activado. |
| **Recomendaciones y Novedades** | Solo `admin` puede crear, editar, cambiar estado (`Borrador`/`Publicado`) o eliminar; solo elementos `Publicado` son visibles para `usuario`; al publicar puede emitir notificación a usuarios activos. |
| **Wearables** | Un vínculo único por `(usuario_id, proveedor)`; tokens cifrados con AES-256-GCM; renovación con `refresh_token`; tolerancia a fallos HTTP `502` sin afectar registros manuales. |

#### Reportes e indicadores analíticos del sistema
1. Resumen diario de sueño (última noche, promedio 7 días, calidad y avance de meta).
2. Reporte semanal de horas dormidas por día (gráfico de barras de 7 días).
3. Reporte mensual de tendencia de sueño (últimos 30 días).
4. Indicador de calidad promedio del sueño (%) y mejor sesión registrada.
5. Historial filtrable de sesiones por rango de fechas y origen (`manual`, `google_fit`, `fitbit`).
6. Reporte administrativo de resumen global (usuarios activos/inactivos, sesiones del mes, recomendaciones y novedades publicadas).
7. Reporte administrativo de usuarios por rol y estado.

#### Relación entre lógica de negocio y reportes

| Lógica de negocio | Reporte / Indicador asociado |
| :--- | :--- |
| Cálculo automático de duración (cruce de medianoche) | Resumen diario, gráfico de barras 7/30 días y mejor registro |
| Escala numérica de calidad (`RN-05`: 25/50/75/100) | Anillo SVG de calidad promedio (%) y etiqueta general |
| Evaluación de meta personal (`4–12 h`) | Indicador de cumplimiento de meta en Dashboard y alertas de logro |
| Separación de origen (`manual` vs. `google_fit`/`fitbit`) | Historial de sesiones con trazabilidad de fuente biométrica |
| Gestión de estados de usuarios y publicaciones (Admin) | Panel resumen administrativo y listado filtrable de cuentas |

---

## 4. Especificación de Casos de Uso — Mejor Sueño

### 4.1 Diagrama de Casos de Uso

```mermaid
flowchart LR
    Visitante(["Visitante"])
    Usuario(["Usuario"])
    Admin(["Administrador"])
    SMTP(["Servidor SMTP"])
    Wearable(["API Wearable"])

    subgraph Sistema["Sistema Mejor Sueno"]
        UC001["UC-001: Registrarse e Iniciar Sesion"]
        UC001B["UC-001B: Recuperar Contrasena"]
        UC002["UC-002: Registrar Sesion de Sueno"]
        UC002B["Evaluar Meta Personal"]
        UC003["UC-003: Consultar Dashboard y Estadisticas"]
        UC004["UC-004: Gestionar Alarmas y Notificaciones"]
        UC005["UC-005: Administrar Contenidos y Usuarios"]
        UC005B["Notificar Usuarios Activos"]
        UC006["UC-006: Vincular y Sincronizar Wearable"]
    end

    Visitante --> UC001
    Visitante --> UC001B
    UC001B -.->|usa| SMTP

    Usuario --> UC001
    Usuario --> UC002
    UC002 -.->|include| UC002B
    Usuario --> UC003
    Usuario --> UC004
    Usuario --> UC006
    UC006 -.->|consulta| Wearable

    Admin --> UC001
    Admin --> UC005
    UC005 -.->|extend al publicar| UC005B
```

---

### 4.2 Caso de Uso UC-001 — Registro e Inicio de Sesión de Usuario

| Elemento | Detalle |
| :--- | :--- |
| **Nombre del Caso de Uso** | Registro e Inicio de Sesión de Usuario |
| **ID** | UC-001 |
| **Actor Principal** | Visitante / Usuario / Administrador |
| **Actor Secundario** | Sistema (validación Zod, bcrypt y emisión de cookie JWT) |
| **Descripción** | Permite crear una nueva cuenta personal o autenticarse con credenciales existentes para acceder según el rol asignado. |
| **Autor** | Jhon Calderon |
| **Fecha** | Noviembre de 2026 |
| **Objetivo** | Garantizar un acceso seguro y personalizado al aplicativo mediante credenciales cifradas y sesión en cookie `HttpOnly`. |

**Precondiciones:**
1. El sistema debe estar operativo y accesible desde un navegador web.
2. Para inicio de sesión, la cuenta debe existir en PostgreSQL y estar en estado `activo`.

**Postcondiciones:**
1. En registro: se crea el usuario en `usuarios` con rol `usuario` y una meta inicial de `8.00` horas en `metas_sueno`.
2. Se emite un JWT firmado en la cookie `HttpOnly` (`ms_token`) y Angular actualiza `AuthService` (Signals).
3. El usuario es redirigido a `/dashboard` (si `rol = usuario`) o a `/admin` (si `rol = admin`).

**Flujo Básico (Escenario Principal — Registro / Login):**
1. El actor accede a `/signup` o `/login`.
2. El sistema muestra el formulario reactivo correspondiente.
3. El actor ingresa sus datos (nombre, correo, contraseña y confirmación en registro; correo y contraseña en login).
4. Angular valida formato, obligatoriedad y longitud mínima (`>= 8` caracteres).
5. El frontend envía la petición `POST /api/auth/registro` o `POST /api/auth/login` con `withCredentials: true`.
6. El backend valida la estructura con **Zod**, consulta PostgreSQL mediante **Prisma** y verifica/genera el hash con `bcryptjs`.
7. El servidor asigna la cookie `HttpOnly` con el JWT y retorna HTTP `201` o `200` con el perfil básico.
8. Angular redirige al panel correspondiente al rol.

**Flujos Alternativos / Excepciones:**

| Código | Nombre | Descripción |
| :-: | :--- | :--- |
| **EX-001** | Correo duplicado | Al registrarse con un correo existente, el backend responde HTTP `409` y muestra «Este correo ya está registrado». |
| **EX-002** | Credenciales inválidas | Al fallar correo o contraseña en login, el backend responde HTTP `401` con mensaje genérico sin revelar cuál falló. |
| **EX-003** | Cuenta inactiva | Si `estado = 'inactivo'`, el backend responde HTTP `403` impidiendo el acceso. |
| **FA-001** | Recuperar contraseña | Desde `/login`, el visitante accede a `/forgot-password`, recibe un enlace temporal por SMTP (30 min) y cambia su clave en `/reset-password`. |

**Reglas de Negocio:** `RN-01` (correo único), `RN-02` (clave >= 8 caracteres), `RN-06` (meta inicial 8h), `RN-08` (token recuperación 30 min), `RN-09` (cuenta inactiva bloqueada).  
**Requerimientos Especiales:** `RNF02` (< 500 ms), `RNF03` (`bcryptjs` + cookie `HttpOnly`), `RNF07` (foco automático al primer error).

**Datos ingresados en el formulario:** Nombre completo (solo registro), Correo electrónico, Contraseña, Confirmar contraseña (solo registro).

---

### 4.3 Caso de Uso UC-002 — Registrar Sesión de Sueño y Evaluar Meta

| Elemento | Detalle |
| :--- | :--- |
| **Nombre del Caso de Uso** | Registrar Sesión de Sueño y Evaluar Meta |
| **ID** | UC-002 |
| **Actor Principal** | Usuario |
| **Actor Secundario** | Sistema (cálculo de duración y evaluación de meta) |
| **Descripción** | Permite al usuario registrar una sesión manual de descanso, editar registros previos o eliminarlos, calculando duración y cumplimiento de meta. |
| **Autor** | Jhon Calderon |
| **Objetivo** | Mantener un diario confiable de horas dormidas, calidad percibida y pulso opcional para alimentar el Dashboard y las Estadísticas. |

**Precondiciones:**
1. El usuario debe tener sesión activa (`authGuard` + cookie `HttpOnly` válida).
2. El usuario accede a la vista `/registro`.

**Postcondiciones:**
1. La sesión queda guardada en `registros_sueno` con `duracion_minutos` calculada y `origen_datos = 'manual'`.
2. Se evalúa el cumplimiento frente a la meta activa; si alcanza >= 100%, se crea una notificación positiva en `notificaciones`.
3. El historial, Dashboard y Estadísticas reflejan el cambio inmediatamente.

**Flujo Básico (Escenario Principal):**
1. El usuario ingresa a `/registro` y completa fecha, hora de dormir, hora de despertar y calidad (`Mala`, `Regular`, `Buena` o `Excelente`).
2. Opcionalmente ingresa frecuencia cardíaca (`30–220` lpm) y observaciones.
3. El usuario pulsa «Guardar registro».
4. Angular valida los campos y envía `POST /api/sueno`.
5. El backend valida con **Zod**, calcula `duracion_minutos` (sumando `1440` si `hora_despertar <= hora_dormir`) e inserta el registro vía **Prisma**.
6. El servicio consulta la meta activa (`metas_sueno`, o `8.0` horas por defecto) y calcula `meta_cumplida` y `porcentaje_meta`.
7. El backend devuelve HTTP `201 Created` y Angular muestra la confirmación accesible (`role="status"`) y actualiza el historial.

**Flujos Alternativos / Excepciones:**

| Código | Nombre | Descripción |
| :-: | :--- | :--- |
| **EX-001** | Frecuencia cardíaca fuera de rango | Si `lpm < 30` o `lpm > 220`, la validación impide guardar y enfoca el campo. |
| **EX-002** | Calidad no seleccionada | Si no se elige una opción de calidad, se resalta el grupo de pills y se detiene el envío. |
| **FA-001** | Editar registro previo | El usuario selecciona una sesión del historial, modifica horarios y envía `PUT /api/sueno/:id`; el backend recalcula la duración. |
| **FA-002** | Eliminar registro previo | El usuario confirma la eliminación (`DELETE /api/sueno/:id`) y el registro deja de afectar las estadísticas. |

**Reglas de Negocio:** `RN-03` (duración 1–1440 min y cruce medianoche), `RN-04` (frecuencia 30–220 lpm), `RN-05` (escala de calidad), `RN-06` (meta diaria).  
**Requerimientos Especiales:** `RNF01` (formulario responsive), `RNF07` (selector tipo pill navegable por teclado), `RNF08` (aislamiento por `usuario_id`).

**Datos ingresados en el formulario:** Fecha, Hora de dormir, Hora de despertar, Frecuencia cardíaca (lpm, opcional), Calidad del sueño (`Mala`/`Regular`/`Buena`/`Excelente`), Observaciones (opcional).

---

### 4.4 Caso de Uso UC-003 — Consultar Dashboard y Estadísticas de Sueño

| Elemento | Detalle |
| :--- | :--- |
| **Nombre del Caso de Uso** | Consultar Dashboard y Estadísticas de Sueño |
| **ID** | UC-003 |
| **Actor Principal** | Usuario |
| **Actor Secundario** | Sistema (agregación estadística) |
| **Descripción** | Permite visualizar el resumen diario del descanso, sesiones recientes, cumplimiento de meta y análisis gráfico de 7 o 30 días. |
| **Autor** | Jhon Calderon |
| **Objetivo** | Facilitar la identificación visual de patrones, promedios y calidad de sueño para mejorar los hábitos de descanso. |

**Precondiciones:**
1. El usuario debe haber iniciado sesión.

**Postcondiciones:**
1. Se presentan los indicadores actualizados sin alterar los registros almacenados.

**Flujo Básico (Escenario Principal):**
1. El usuario accede a `/dashboard`; Angular solicita `GET /api/dashboard`.
2. El sistema muestra última noche, promedio semanal, indicador de calidad, avance de meta, sesiones recientes y badge de notificaciones sin leer.
3. El usuario navega a `/estadisticas`; Angular solicita `GET /api/estadisticas?dias=7`.
4. El backend agrega los registros del usuario en PostgreSQL y calcula promedio, mejor sesión, calidad promedio (`RN-05`) y serie diaria.
5. Angular renderiza las 3 tarjetas resumen, el gráfico de barras proporcional (destacando el mejor día) y el anillo SVG de calidad.

**Flujos Alternativos / Excepciones:**

| Código | Nombre | Descripción |
| :-: | :--- | :--- |
| **FA-001** | Cambiar filtro a 30 días | El usuario selecciona «Últimos 30 días» (`?dias=30`) y los indicadores y gráficos se recalculan dinámicamente. |
| **EX-001** | Usuario sin registros | Se muestra un estado vacío amigable (`0h 00m` / «Sin datos») con botón directo hacia `/registro`. |

**Reglas de Negocio:** `RN-05` (porcentaje de calidad), `RN-06` (meta activa).  
**Requerimientos Especiales:** `RNF02` (< 500 ms), `RNF07` (`role="img"` + `aria-label` descriptivo en gráfico de barras y anillo SVG).

---

### 4.5 Caso de Uso UC-004 — Gestionar Alarmas y Notificaciones

| Elemento | Detalle |
| :--- | :--- |
| **Nombre del Caso de Uso** | Gestionar Alarmas y Notificaciones |
| **ID** | UC-004 |
| **Actor Principal** | Usuario |
| **Actor Secundario** | Ninguno |
| **Descripción** | Permite crear, editar, activar/desactivar y eliminar alarmas personales, así como revisar y marcar notificaciones como leídas. |
| **Autor** | Jhon Calderon |
| **Objetivo** | Apoyar rutinas regulares de sueño mediante recordatorios configurables y alertas oportunas. |

**Precondiciones:**
1. El usuario está autenticado y accede a `/alarmas` o `/notificaciones`.

**Postcondiciones:**
1. Los cambios en alarmas y el estado `leida` de notificaciones quedan persistidos en PostgreSQL.

**Flujo Básico:**
1. En `/alarmas`, el usuario pulsa `+`, completa hora, etiqueta y días de repetición, y guarda (`POST /api/alarmas`).
2. El usuario puede alternar el interruptor `switch` (`PATCH /api/alarmas/:id/estado`), editar (`PUT`) o eliminar (`DELETE`).
3. En `/notificaciones`, el usuario consulta sus alertas ordenadas por fecha descendente.
4. Al activar una notificación individual (`PATCH /api/notificaciones/:id/leer`) o «Marcar todas como leídas» (`PATCH /api/notificaciones/leer-todas`), desaparece el resaltado `.no-leida` y se actualiza el indicador del Dashboard.

**Flujos Alternativos / Excepciones:**
- **EX-001 — Campos incompletos:** Hora o etiqueta vacía impiden guardar la alarma.
- **EX-002 — Acceso a recurso ajeno:** Intentar modificar una alarma/notificación de otro usuario devuelve HTTP `404`.

---

### 4.6 Caso de Uso UC-005 — Administrar Contenidos y Usuarios (Admin)

| Elemento | Detalle |
| :--- | :--- |
| **Nombre del Caso de Uso** | Administrar Contenidos y Usuarios |
| **ID** | UC-005 |
| **Actor Principal** | Administrador |
| **Actor Secundario** | Sistema (emisión de notificaciones masivas) |
| **Descripción** | Permite al administrador gestionar el CRUD de Recomendaciones y Novedades, así como supervisar cuentas y roles de usuarios. |
| **Autor** | Jhon Calderon |
| **Objetivo** | Mantener actualizado el contenido de higiene del sueño y asegurar el control administrativo de las cuentas. |

**Precondiciones:**
1. Sesión autenticada con rol `admin` verificada por `adminGuard` y middleware `verificarRol('admin')`.

**Postcondiciones:**
1. Contenidos en estado `Publicado` quedan visibles en `/recomendaciones` o `/novedades`.
2. Si se marcó «Notificar usuarios», se insertan alertas en `notificaciones` para todos los usuarios activos.
3. Los cambios de estado o rol de usuarios se reflejan inmediatamente en el control de acceso.

**Flujo Básico:**
1. El administrador ingresa a `/admin` y visualiza el resumen global (`GET /api/admin/resumen`).
2. En `/admin/recomendaciones` o `/admin/novedades`, crea, edita, cambia estado (`Borrador` ↔ `Publicado`) o elimina publicaciones.
3. En `/admin/usuarios`, busca cuentas (`?q=`), activa/desactiva usuarios (`PATCH /api/admin/usuarios/:id/estado`) o cambia roles (`PATCH /api/admin/usuarios/:id/rol`).

**Flujos Alternativos / Excepciones:**
- **EX-001 — Usuario sin rol admin:** `adminGuard` redirige y el backend devuelve HTTP `403 Forbidden`.
- **EX-002 — Auto-desactivación administrativa:** Intentar inactivar o degradar la propia cuenta devuelve HTTP `400`.

---

### 4.7 Caso de Uso UC-006 — Vincular y Sincronizar Dispositivo Wearable

| Elemento | Detalle |
| :--- | :--- |
| **Nombre del Caso de Uso** | Vincular y Sincronizar Dispositivo Wearable |
| **ID** | UC-006 |
| **Actor Principal** | Usuario |
| **Actor Secundario** | API Wearable externa (Google Fit / Fitbit) |
| **Descripción** | Permite autorizar un proveedor externo vía OAuth 2.0 e importar sesiones de sueño y frecuencia cardíaca promedio. |
| **Autor** | Jhon Calderon |
| **Objetivo** | Automatizar la captura de datos de descanso sin obligar a la digitación manual diaria. |

**Precondiciones:**
1. El usuario está autenticado en `/perfil` y cuenta con perfil activo en Google Fit o Fitbit.

**Postcondiciones:**
1. Los tokens OAuth quedan cifrados en `dispositivos_wearable` y las sesiones importadas se almacenan en `registros_sueno` con `origen_datos` igual al proveedor.

**Flujo Básico:**
1. El usuario pulsa «Conectar» junto a Google Fit o Fitbit (`GET /api/wearables/:proveedor/conectar`).
2. Autoriza permisos de lectura en la pantalla OAuth del proveedor y retorna al callback del backend.
3. El backend guarda los tokens cifrados con AES-256-GCM y marca estado `conectado`.
4. Al pulsar «Sincronizar ahora» (`POST /api/wearables/:proveedor/sincronizar`), el backend importa los últimos 7 días mediante upsert evitando duplicados y respetando registros manuales.

**Flujos Alternativos / Excepciones:**
- **EX-001 — Usuario cancela OAuth:** Regresa a `/perfil` con aviso informativo.
- **EX-002 — Fallo o timeout del proveedor externo:** El backend responde HTTP `502 Bad Gateway` con mensaje claro; la app y el registro manual siguen funcionando normalmente.

---

### 4.8 Matriz de Actores

| Actor | Descripción | Casos de Uso Relacionados |
| :--- | :--- | :--- |
| **Visitante** | Persona no autenticada que accede a bienvenida, registro o recuperación de contraseña. | UC-001 (Principal), UC-001B (Principal) |
| **Usuario** | Persona autenticada con rol `usuario` que gestiona su descanso, metas, alarmas y wearables. | UC-001, UC-002, UC-003, UC-004, UC-006 (Principal) |
| **Administrador** | Usuario con rol `admin` que administra contenidos publicados y cuentas de la plataforma. | UC-001, UC-005 (Principal) |
| **Sistema** | Componente automatizado (backend Express/Zod/Prisma) que valida, calcula duración/metas y notifica. | UC-001, UC-002, UC-003, UC-005 (Secundario) |
| **Servidor SMTP** | Servicio externo de correo para envío de enlaces de recuperación de contraseña. | UC-001B (Secundario) |
| **API Wearable** | Proveedor externo (Google Fit / Fitbit) que suministra sesiones de sueño y pulso vía OAuth 2.0. | UC-006 (Secundario) |

### 4.9 Tabla de Dependencias entre Casos de Uso

| Caso de Uso Origen | Relación | Caso de Uso Destino | Descripción de la Dependencia |
| :--- | :---: | :--- | :--- |
| UC-001 — Registro e Inicio de Sesión | Precede a | UC-002, UC-003, UC-004, UC-005, UC-006 | Todas las funciones privadas requieren una sesión autenticada válida. |
| UC-002 — Registrar Sesión de Sueño | Alimenta a | UC-003 — Dashboard y Estadísticas | Los promedios, gráficos y mejor registro se calculan sobre las sesiones registradas. |
| UC-002 — Registrar Sesión de Sueño | Genera eventos en | UC-004 — Notificaciones | Cumplir la meta diaria genera una notificación positiva automática. |
| UC-006 — Sincronizar Wearable | Alimenta a | UC-003 — Dashboard y Estadísticas | Las sesiones importadas enriquecen el mismo historial analítico sin duplicar registros manuales. |
| UC-005 — Administrar Contenidos | Publica y notifica en | UC-004 — Notificaciones | Publicar recomendaciones o novedades puede emitir alertas a todos los usuarios activos. |

### 4.10 Glosario de Estados del Sistema
- **Usuario (`estado_usuario`):** `activo` ↔ `inactivo`
- **Publicación — Recomendación / Novedad (`estado_publicacion`):** `Borrador` ↔ `Publicado`
- **Meta de sueño (`activa`):** `true` (vigente) → `false` (histórica)
- **Alarma (`activa`):** `true` (encendida) ↔ `false` (apagada)
- **Notificación (`leida`):** `false` (no leída) → `true` (leída)
- **Dispositivo Wearable (`estado_wearable`):** `conectado` → `expirado` / `desconectado`
- **Token de recuperación (`usado`):** `false` (vigente 30 min) → `true` (usado / invalidado)

---

## 5. Historias de Usuario — Mejor Sueño

### 5.1 Gestión de Usuarios y Acceso

| ID | Historia de Usuario | Criterios de aceptación principales |
| :--- | :--- | :--- |
| **HU-US-001 Registro** | Como Visitante, quiero registrarme con nombre, correo y contraseña, para disponer de mi espacio personal de descanso. | Correo único; campos obligatorios; clave >= 8 caracteres con confirmación; hash `bcryptjs`; rol `usuario` y meta 8h creados automáticamente. |
| **HU-US-002 Login** | Como Usuario o Administrador, quiero iniciar sesión de forma segura, para acceder a los módulos de mi rol. | Verifica estado `activo` y hash `bcryptjs`; emite JWT en cookie `HttpOnly`; mensaje genérico en fallo `401`. |
| **HU-US-003 Cierre y sesión actual** | Como usuario autenticado, quiero consultar mi sesión y cerrarla cuando desee, para proteger mi cuenta en equipos compartidos. | `GET /api/auth/me` retorna perfil sin contraseña; `POST /api/auth/logout` limpia la cookie `HttpOnly` y bloquea rutas privadas. |
| **HU-US-004 Recuperar clave** | Como Visitante, quiero solicitar un enlace de recuperación a mi correo, para restablecer mi acceso si olvidé la clave. | Token aleatorio con hash SHA-256 válido 30 min; correo vía SMTP; invalidación inmediata tras primer uso. |
| **HU-US-005 Perfil propio** | Como usuario autenticado, quiero consultar y actualizar mis datos personales y contraseña, para mantener mi información al día. | Solo edita su propio registro; valida correo único; cambio de clave requiere contraseña actual. |
| **HU-US-006 Listar y buscar usuarios** | Como Administrador, quiero consultar y buscar usuarios por nombre, correo, rol o estado, para supervisar la plataforma. | No expone hashes de contraseña; filtra por rol/estado; protegido con `adminGuard` y `verificarRol('admin')`. |
| **HU-US-007 Gestionar estado y rol** | Como Administrador, quiero activar/desactivar cuentas y cambiar roles, para controlar la seguridad del sistema. | Impide auto-desactivación (`400`); cuenta `inactivo` no puede iniciar sesión (`403`). |

### 5.2 Matriz de Roles y Permisos

| Funcionalidad / Permiso | Visitante | Usuario (`usuario`) | Administrador (`admin`) |
| :--- | :---: | :---: | :---: |
| Registrarse / Iniciar sesión / Recuperar clave | ✅ | ✅ | ✅ |
| Consultar y editar su propio perfil / cambiar clave | ❌ | ✅ | ✅ |
| Registrar, editar y eliminar sesiones de sueño propias | ❌ | ✅ | ❌ *(opcional)* |
| Configurar meta personal de sueño | ❌ | ✅ | ❌ |
| Consultar Dashboard y Estadísticas propias (7/30 días) | ❌ | ✅ | ❌ |
| Gestionar alarmas propias y notificaciones | ❌ | ✅ | ❌ |
| Consultar Recomendaciones y Novedades publicadas | ❌ | ✅ | ✅ |
| Vincular y sincronizar dispositivo wearable | ❌ | ✅ | ❌ |
| Acceder al Panel Administrativo (`/admin`) | ❌ | ❌ | ✅ |
| CRUD de Recomendaciones y Novedades (`Borrador`/`Publicado`) | ❌ | ❌ | ✅ |
| Emitir notificaciones al publicar contenido | ❌ | ❌ | ✅ |
| Listar usuarios, cambiar estado (`activo`/`inactivo`) y rol | ❌ | ❌ | ✅ |

### 5.3 Catálogo de Historias de Usuario vinculadas a Casos de Uso

| ID | Caso de uso | Historia de Usuario |
| :-: | :-: | :--- |
| **HU-001** | UC-001 | Como Visitante, quiero registrarme con mi nombre, correo y contraseña, para crear mi cuenta personal. |
| **HU-002** | UC-001 | Como Usuario o Administrador, quiero iniciar y cerrar sesión con cookie segura, para proteger mis datos. |
| **HU-003** | UC-001B | Como Visitante, quiero restablecer mi contraseña mediante un enlace temporal enviado a mi correo, para recuperar acceso. |
| **HU-004** | UC-001 | Como Usuario, quiero actualizar mi perfil y cambiar mi contraseña, para mantener mi cuenta segura y vigente. |
| **HU-005** | UC-002 | Como Usuario, quiero configurar mi meta diaria de horas de sueño y horario ideal, para medir mi cumplimiento. |
| **HU-006** | UC-002 | Como Usuario, quiero registrar manualmente cada sesión de sueño con duración automática, calidad y pulso opcional, para llevar mi diario. |
| **HU-007** | UC-002 | Como Usuario, quiero consultar, editar y eliminar mi historial de sesiones, para corregir errores de digitación. |
| **HU-008** | UC-003 | Como Usuario, quiero visualizar un Dashboard con mi última noche, promedio semanal, meta y accesos rápidos, para evaluar mi descanso al instante. |
| **HU-009** | UC-003 | Como Usuario, quiero consultar estadísticas y gráficos de 7 y 30 días, para detectar patrones y días de menor descanso. |
| **HU-010** | UC-004 | Como Usuario, quiero crear, editar, activar/desactivar y eliminar alarmas, para mantener horarios regulares. |
| **HU-011** | UC-004 | Como Usuario, quiero revisar mis notificaciones y marcarlas como leídas, para estar al tanto de metas y novedades. |
| **HU-012** | UC-003 | Como Usuario, quiero leer recomendaciones filtrables por categoría y novedades publicadas, para aplicar mejores hábitos. |
| **HU-013** | UC-006 | Como Usuario con reloj o banda inteligente, quiero vincular Google Fit o Fitbit y sincronizar mis sesiones, para evitar digitación repetitiva. |
| **HU-014** | UC-005 | Como Administrador, quiero gestionar el CRUD de Recomendaciones y publicarlas notificando usuarios, para ofrecer contenido actualizado. |
| **HU-015** | UC-005 | Como Administrador, quiero gestionar el CRUD de Novedades, para comunicar mejoras y mantenimientos. |
| **HU-016** | UC-005 | Como Administrador, quiero buscar usuarios, activar/desactivar cuentas y asignar roles, para administrar la seguridad de la plataforma. |

### 5.4 Ejemplo detallado de Criterios de Aceptación (`HU-006 — Registrar sesión de sueño`)
> **Como** Usuario, **quiero** registrar manualmente cada sesión de sueño con fecha, hora de dormir, hora de despertar, calidad, frecuencia cardíaca opcional y observaciones, **para** llevar un control preciso de mi descanso.

**Criterios de aceptación:**
1. El usuario debe haber iniciado sesión con una cookie `HttpOnly` vigente.
2. Debe ingresar fecha, hora de dormir, hora de despertar y seleccionar una calidad (`Mala`, `Regular`, `Buena` o `Excelente`).
3. Si `hora_despertar <= hora_dormir` (ej. `23:10` a `06:30`), el sistema calcula automáticamente `440` minutos (`7h 20m`).
4. Si se ingresa frecuencia cardíaca, debe estar entre `30` y `220` lpm; fuera de ese rango, Angular y Zod bloquean el guardado.
5. Al guardarse en PostgreSQL con `origen_datos = 'manual'`, se compara con la meta activa y, si se cumple (>= 100%), se crea una notificación de logro.
6. La confirmación se anuncia de forma accesible (`role="status"`) y el registro aparece de inmediato en el historial, Dashboard y Estadísticas.

---

## 6. Arquitectura: Vista de Componentes y Diagrama de Despliegue

### 6.1 Vista de Componentes

```mermaid
flowchart TB
    subgraph Cliente["Cliente — Frontend SPA (Angular moderno: Standalone + Signals)"]
        Features["Features Modulares (auth, dashboard, registro, estadisticas, alarmas, perfil, notificaciones, recomendaciones, novedades, admin)"]
        Shared["Shared UI (NavLayoutComponent unico + estilos.css)"]
        Core["Core (ApiService withCredentials, AuthService Signals, authGuard, adminGuard)"]
    end

    subgraph Backend["Backend — API REST Mejor Sueno (Node.js 24 + Express 5 + TypeScript)"]
        MW["Capa de Middlewares (CORS, cookie-parser, verificarSesion, verificarRol, errorHandler)"]
        Modules["Modulos Funcionales (src/modules/*: routes + Zod schema + service)"]
        Lib["Capa de Infraestructura (prisma.ts, jwt.ts, correo.ts, crypto.ts)"]
    end

    subgraph Datos["Datos — PostgreSQL 16+ (Prisma ORM)"]
        DB[("Base de datos mejor_sueno: roles, usuarios, metas_sueno, registros_sueno, alarmas, recomendaciones, novedades, notificaciones, dispositivos_wearable, tokens_recuperacion")]
    end

    subgraph Externos["Servicios Externos"]
        SMTP["Servidor SMTP (Nodemailer)"]
        Wear["APIs Wearable (Google Fit / Fitbit — OAuth 2.0)"]
    end

    Features --> Shared
    Features --> Core
    Core -->|"HTTPS / JSON + Cookie HttpOnly"| MW
    MW --> Modules
    Modules --> Lib
    Lib -->|"Prisma ORM (SQL parametrizado)"| DB
    Lib -->|"SMTP"| SMTP
    Modules -->|"OAuth 2.0 + fetch nativo"| Wear
```

### 6.2 Diagrama de Despliegue

```mermaid
flowchart TB
    Actor(["Usuario / Administrador"]) -->|"Acceso HTTPS"| Dispositivo

    subgraph Dispositivo["Dispositivo del Usuario (Movil / Escritorio)"]
        Nav["Navegador Web (Chrome / Edge / Firefox / Safari)"]
    end

    Nav -->|"Carga SPA (HTML / CSS / JS compilado)"| WebServer

    subgraph WebServer["Servidor Web Frontend (Hosting Estatico / CDN)"]
        AngularApp["Aplicacion Angular (build produccion + estilos.css)"]
    end

    Nav -->|"Peticiones API REST (HTTPS + Cookie HttpOnly)"| AppServer

    subgraph AppServer["Servidor de Aplicaciones Backend (Node.js 24 LTS)"]
        API["API REST Express 5 + TypeScript + Zod"]
        ModAuth["Modulo Autenticacion (JWT / bcrypt / Cookies)"]
        ModNeg["Modulos de Negocio (Sueno, Metas, Estadisticas, Alarmas, Admin)"]
        ModExt["Modulos de Integracion (Notificaciones, SMTP, Wearables)"]
        API --> ModAuth
        API --> ModNeg
        API --> ModExt
    end

    ModAuth -->|"Prisma ORM (SSL)"| DBServer
    ModNeg -->|"Prisma ORM (SSL)"| DBServer
    ModExt -->|"Prisma ORM (SSL)"| DBServer

    subgraph DBServer["Servidor de Base de Datos (PostgreSQL 16+ / Neon)"]
        PG[("BD mejor_sueno (10 tablas en 3FN + migraciones Prisma)")]
    end

    ModExt -->|"SMTP TLS"| SMTPExt["Servicio SMTP (Mailtrap / Brevo / Gmail)"]
    ModExt -->|"HTTPS OAuth 2.0"| WearExt["APIs Externas (Google Fit / Fitbit)"]
```

---

## 7. Diseño de Datos — Proyecto Mejor Sueño

### 7.1 Modelo Entidad–Relación (MER — 3FN)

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
        TIMESTAMPTZ fecha_registro
        TIMESTAMPTZ actualizado_en
    }

    METAS_SUENO {
        INT id PK
        INT usuario_id FK
        NUMERIC horas_objetivo
        TIME hora_dormir_objetivo
        TIME hora_despertar_objetivo
        BOOLEAN activa
        TIMESTAMPTZ actualizado_en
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
        TIMESTAMPTZ creado_en
    }

    ALARMAS {
        INT id PK
        INT usuario_id FK
        TIME hora
        VARCHAR etiqueta
        VARCHAR dias_repeticion
        BOOLEAN activa
        TIMESTAMPTZ creado_en
    }

    RECOMENDACIONES {
        INT id PK
        INT autor_id FK
        ENUM categoria
        VARCHAR titulo
        TEXT descripcion
        ENUM estado
        TIMESTAMPTZ fecha_publicacion
        TIMESTAMPTZ creado_en
    }

    NOVEDADES {
        INT id PK
        INT autor_id FK
        VARCHAR titulo
        TEXT descripcion
        ENUM estado
        TIMESTAMPTZ fecha_publicacion
        TIMESTAMPTZ creado_en
    }

    NOTIFICACIONES {
        INT id PK
        INT usuario_id FK
        ENUM tipo
        VARCHAR titulo
        VARCHAR mensaje
        BOOLEAN leida
        TIMESTAMPTZ creado_en
    }

    DISPOSITIVOS_WEARABLE {
        INT id PK
        INT usuario_id FK
        ENUM proveedor
        VARCHAR cuenta_externa_id
        TEXT access_token_cifrado
        TEXT refresh_token_cifrado
        TIMESTAMPTZ token_expira_en
        ENUM estado
        TIMESTAMPTZ ultima_sincronizacion
    }

    TOKENS_RECUPERACION {
        INT id PK
        INT usuario_id FK
        VARCHAR token_hash UK
        TIMESTAMPTZ expira_en
        BOOLEAN usado
        TIMESTAMPTZ creado_en
    }
```

### 7.2 Modelo Relacional (MR) y correspondencia con requisitos

| Módulo / Requisitos | Tablas principales en PostgreSQL / Prisma |
| :--- | :--- |
| **RF01–RF07, RF27** — Acceso, perfil y gestión de usuarios | `roles`, `usuarios`, `tokens_recuperacion` |
| **RF08–RF16** — Sueño, metas, dashboard y estadísticas | `metas_sueno`, `registros_sueno` |
| **RF17–RF20** — Alarmas y notificaciones | `alarmas`, `notificaciones` |
| **RF21–RF22, RF25–RF26** — Contenidos editoriales | `recomendaciones`, `novedades` |
| **RF23–RF24** — Integración con wearables | `dispositivos_wearable`, `registros_sueno` |

---

### 7.3 Diccionario de Datos (Formato extendido PostgreSQL 16+ / Prisma)

#### Tabla `roles`
**Propósito:** almacenar los roles de autorización que determinan los permisos de cada usuario en la plataforma.

| Campo | Tipo de dato | Longitud | Clave o índice | Nulo | Valor predeterminado | Restricciones | Relación con otras tablas | Descripción |
| :--- | :--- | :-: | :--- | :-: | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | — | PK, índice primario | No | `IDENTITY` | Único y entero positivo | Referenciado por `usuarios.rol_id` (1:N) | Identificador único del rol |
| `nombre` | `VARCHAR` | 30 | Índice único (`UK`) | No | — | No puede repetirse | Sin relación directa | Código técnico del rol (`usuario`, `admin`) |
| `descripcion` | `VARCHAR` | 150 | — | Sí | `NULL` | — | Sin relación directa | Descripción de permisos del rol |

*Ejemplos de registros:*

| `id` | `nombre` | `descripcion` |
| :-: | :--- | :--- |
| 1 | `usuario` | Usuario final con acceso a registro personal, metas, alarmas, estadísticas y wearables |
| 2 | `admin` | Administrador con gestión CRUD de recomendaciones, novedades y usuarios |

---

#### Tabla `usuarios`
**Propósito:** almacenar las cuentas registradas de usuarios finales y administradores.

| Campo | Tipo de dato | Longitud | Clave o índice | Nulo | Valor predeterminado | Restricciones | Relación con otras tablas | Descripción |
| :--- | :--- | :-: | :--- | :-: | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | — | PK, índice primario | No | `IDENTITY` | Único y entero positivo | Referenciado por 8 tablas (1:N) | Identificador único del usuario |
| `rol_id` | `INTEGER` | — | FK | No | `1` | Debe existir en `roles` | Referencia `roles.id` (N:1, `RESTRICT`) | Rol asignado al usuario |
| `nombre_completo` | `VARCHAR` | 120 | — | No | — | Mínimo 2 caracteres | Sin relación directa | Nombre visible en Dashboard y Perfil |
| `correo` | `VARCHAR` | 150 | Índice único (`UK`) | No | — | Formato email válido y único | Sin relación directa | Correo de inicio de sesión |
| `contrasena_hash` | `VARCHAR` | 255 | — | No | — | Hash `bcryptjs` (>= 10 rondas) | Sin relación directa | Contraseña cifrada (nunca texto plano) |
| `fecha_nacimiento` | `DATE` | — | — | Sí | `NULL` | Fecha válida anterior a hoy | Sin relación directa | Fecha de nacimiento del usuario |
| `estado` | `estado_usuario` | — | — | No | `'activo'` | ENUM: `'activo'`, `'inactivo'` | Sin relación directa | Controla si la cuenta puede iniciar sesión |
| `fecha_registro` | `TIMESTAMPTZ` | — | — | No | `NOW()` | Fecha/hora con zona horaria | Sin relación directa | Fecha de creación de la cuenta |
| `actualizado_en` | `TIMESTAMPTZ` | — | — | No | `NOW()` | Actualizado por Prisma `@updatedAt` | Sin relación directa | Última actualización del perfil |

*Ejemplos de registros (hashes abreviados):*

| `id` | `rol_id` | `nombre_completo` | `correo` | `contrasena_hash` | `fecha_nacimiento` | `estado` |
| :-: | :-: | :--- | :--- | :--- | :-: | :-: |
| 1 | 2 | Administrador Mejor Sueño | `admin@mejorsueno.local` | `$2a$10$hash_admin...` | `1990-01-15` | `activo` |
| 2 | 1 | Jhon Calderon | `jhon.calderon@correo.com` | `$2a$10$hash_usuario...` | `1995-03-14` | `activo` |

---

#### Tabla `metas_sueno`
**Propósito:** almacenar el objetivo diario de descanso y horario ideal configurado por cada usuario.

| Campo | Tipo de dato | Longitud | Clave o índice | Nulo | Valor predeterminado | Restricciones | Relación con otras tablas | Descripción |
| :--- | :--- | :-: | :--- | :-: | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | — | PK | No | `IDENTITY` | Entero positivo | Sin referencia saliente | Identificador de la meta |
| `usuario_id` | `INTEGER` | — | FK, índice compuesto | No | — | Debe existir en `usuarios` | Referencia `usuarios.id` (N:1, `CASCADE`) | Propietario de la meta |
| `horas_objetivo` | `NUMERIC` | 4,2 | — | No | `8.00` | `CHECK (4.00..12.00)` | Sin relación directa | Meta diaria en horas |
| `hora_dormir_objetivo` | `TIME` | — | — | Sí | `NULL` | Hora válida 24h | Sin relación directa | Hora ideal para acostarse |
| `hora_despertar_objetivo` | `TIME` | — | — | Sí | `NULL` | Hora válida 24h | Sin relación directa | Hora ideal para despertar |
| `activa` | `BOOLEAN` | — | Índice compuesto | No | `TRUE` | `TRUE` o `FALSE` | Sin relación directa | Indica si es la meta vigente |
| `actualizado_en` | `TIMESTAMPTZ` | — | — | No | `NOW()` | Fecha válida | Sin relación directa | Última modificación |

*Ejemplo de registro:* `id = 1 | usuario_id = 2 | horas_objetivo = 8.00 | hora_dormir = 22:30:00 | hora_despertar = 06:30:00 | activa = true`

---

#### Tabla `registros_sueno`
**Propósito:** entidad central del sistema; guarda cada sesión de sueño registrada manualmente o importada desde wearable.

| Campo | Tipo de dato | Longitud | Clave o índice | Nulo | Valor predeterminado | Restricciones | Relación con otras tablas | Descripción |
| :--- | :--- | :-: | :--- | :-: | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | — | PK | No | `IDENTITY` | Entero positivo | Sin referencia saliente | Identificador del registro |
| `usuario_id` | `INTEGER` | — | FK, índice `(usuario_id, fecha DESC)` | No | — | Debe existir en `usuarios` | Referencia `usuarios.id` (N:1, `CASCADE`) | Propietario del registro |
| `fecha` | `DATE` | — | Índice compuesto | No | — | Fecha válida | Sin relación directa | Fecha de la sesión |
| `hora_dormir` | `TIME` | — | — | No | — | Hora 24h | Sin relación directa | Hora en que se acostó |
| `hora_despertar` | `TIME` | — | — | No | — | Hora 24h | Sin relación directa | Hora en que despertó |
| `duracion_minutos` | `SMALLINT` | — | — | No | — | `CHECK (1..1440)` | Sin relación directa | Minutos dormidos calculados |
| `frecuencia_cardiaca` | `SMALLINT` | — | — | Sí | `NULL` | `CHECK (30..220)` | Sin relación directa | Pulso promedio en lpm |
| `calidad_sueno` | `calidad_sueno_enum` | — | — | No | — | `Mala`, `Regular`, `Buena`, `Excelente` | Sin relación directa | Calidad percibida/calculada |
| `origen_datos` | `origen_datos_enum` | — | — | No | `'manual'` | `manual`, `google_fit`, `fitbit` | Sin relación directa | Origen del dato |
| `observaciones` | `TEXT` | — | — | Sí | `NULL` | — | Sin relación directa | Notas del usuario |
| `creado_en` | `TIMESTAMPTZ` | — | — | No | `NOW()` | Fecha válida | Sin relación directa | Marca de creación |

*Ejemplos de registros (promedio exacto 7h 30m, mejor registro 8h 45m, calidad RN-05 = 79%):*

| `id` | `usuario_id` | `fecha` | `hora_dormir` | `hora_despertar` | `duracion_minutos` | `frecuencia_cardiaca` | `calidad_sueno` | `origen_datos` |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 1 | 2 | `2026-09-05` | `22:45` | `07:30` | `525` (8h 45m) | `58` | `Excelente` | `manual` |
| 5 | 2 | `2026-09-09` | `23:50` | `06:20` | `390` (6h 30m) | `66` | `Regular` | `manual` |
| 6 | 2 | `2026-09-10` | `22:42` | `06:30` | `468` (7h 48m) | `61` | `Buena` | `manual` |
| 7 | 2 | `2026-09-11` | `23:12` | `06:30` | `438` (7h 18m) | `62` | `Buena` | `manual` |

---

#### Tabla `alarmas`
**Propósito:** almacenar los recordatorios y alarmas configuradas por cada usuario.

| Campo | Tipo de dato | Longitud | Clave o índice | Nulo | Valor predeterminado | Restricciones | Relación con otras tablas | Descripción |
| :--- | :--- | :-: | :--- | :-: | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | — | PK | No | `IDENTITY` | Entero positivo | — | Identificador de la alarma |
| `usuario_id` | `INTEGER` | — | FK, índice `(usuario_id, activa)` | No | — | Usuario existente | Referencia `usuarios.id` (`CASCADE`) | Propietario |
| `hora` | `TIME` | — | — | No | — | Hora válida 24h | — | Hora programada |
| `etiqueta` | `VARCHAR` | 80 | — | No | — | No vacía | — | Nombre visible (ej. `Despertar`) |
| `dias_repeticion` | `VARCHAR` | 40 | — | No | `'Todos los días'` | — | — | Días activos (ej. `L M X J V`) |
| `activa` | `BOOLEAN` | — | Índice compuesto | No | `TRUE` | `TRUE` o `FALSE` | — | Estado del interruptor |
| `creado_en` | `TIMESTAMPTZ` | — | — | No | `NOW()` | — | — | Fecha de creación |

*Ejemplos:* `(1, 2, '06:30', 'Despertar', 'L M X J V', true)` | `(2, 2, '14:00', 'Siesta', 'S D', false)` | `(3, 2, '22:30', 'Hora de dormir', 'Todos los días', true)`.

---

#### Tablas `recomendaciones` y `novedades`
**Propósito:** gestionar los consejos categorizados de higiene del sueño y comunicados generales administrados por el rol `admin`.

| Campo | Tipo de dato | Longitud | Clave o índice | Nulo | Valor predeterminado | Restricciones | Relación con otras tablas | Descripción |
| :--- | :--- | :-: | :--- | :-: | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | — | PK | No | `IDENTITY` | Entero positivo | — | Identificador de la publicación |
| `autor_id` | `INTEGER` | — | FK | Sí | `NULL` | Admin existente | Referencia `usuarios.id` (`SET NULL`) | Administrador autor |
| `categoria` *(solo recomendaciones)* | `categoria_recomendacion` | — | — | No | — | `Hábito`, `Rutina`, `Entorno` | — | Categoría del consejo |
| `titulo` | `VARCHAR` | 150 | — | No | — | No vacío | — | Titular visible en tarjeta |
| `descripcion` | `TEXT` | — | — | No | — | No vacío | — | Cuerpo completo |
| `estado` | `estado_publicacion` | — | Índice `(estado, fecha_publicacion DESC)` | No | `'Borrador'` | `Borrador`, `Publicado` | — | Controla visibilidad pública |
| `fecha_publicacion` | `TIMESTAMPTZ` | — | Índice compuesto | Sí | `NULL` | — | — | Fecha de publicación |
| `creado_en` | `TIMESTAMPTZ` | — | — | No | `NOW()` | — | — | Fecha de creación |

*Ejemplos (`recomendaciones`):* `(1, 1, 'Hábito', 'Reduce la cafeína antes de dormir', ..., 'Publicado')` | `(2, 1, 'Rutina', 'Mantén un horario regular', ..., 'Publicado')`.  
*Ejemplos (`novedades`):* `(1, 1, 'Nueva versión de la aplicación', ..., 'Publicado')` | `(3, 1, 'Mantenimiento programado', ..., 'Publicado')`.

---

#### Tabla `notificaciones`
**Propósito:** almacenar alertas individuales por usuario con control de lectura.

| Campo | Tipo de dato | Longitud | Clave o índice | Nulo | Valor predeterminado | Restricciones | Relación con otras tablas | Descripción |
| :--- | :--- | :-: | :--- | :-: | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | — | PK | No | `IDENTITY` | Entero positivo | — | Identificador de la notificación |
| `usuario_id` | `INTEGER` | — | FK, índice `(usuario_id, leida, creado_en DESC)` | No | — | Usuario existente | Referencia `usuarios.id` (`CASCADE`) | Destinatario |
| `tipo` | `tipo_notificacion` | — | — | No | — | `recomendacion`, `alarma`, `registro`, `novedad`, `meta` | — | Evento origen |
| `titulo` | `VARCHAR` | 120 | — | No | — | No vacío | — | Encabezado de alerta |
| `mensaje` | `VARCHAR` | 255 | — | No | — | No vacío | — | Detalle corto |
| `leida` | `BOOLEAN` | — | Índice compuesto | No | `FALSE` | `TRUE` o `FALSE` | — | Estado de lectura |
| `creado_en` | `TIMESTAMPTZ` | — | Índice compuesto | No | `NOW()` | — | — | Fecha de emisión |

---

#### Tablas `dispositivos_wearable` y `tokens_recuperacion`
**Propósito:** almacenar vínculos OAuth 2.0 cifrados con proveedores biométricos y tokens temporales de recuperación de clave.

| Tabla | Campos clave | Índices / Restricciones críticas | Seguridad |
| :--- | :--- | :--- | :--- |
| `dispositivos_wearable` | `id`, `usuario_id`, `proveedor`, `cuenta_externa_id`, `access_token_cifrado`, `refresh_token_cifrado`, `token_expira_en`, `estado`, `ultima_sincronizacion` | `UNIQUE (usuario_id, proveedor)`, FK `ON DELETE CASCADE` | Tokens cifrados con **AES-256-GCM** (`node:crypto`), nunca devueltos al cliente. |
| `tokens_recuperacion` | `id`, `usuario_id`, `token_hash`, `expira_en`, `usado`, `creado_en` | `UNIQUE (token_hash)`, índice `(expira_en, usado)`, FK `ON DELETE CASCADE` | Se guarda solo hash **SHA-256**; expira en 30 min y es de un solo uso. |

---

### 7.4 Resumen de relaciones

| Tabla principal | Tabla relacionada | Cardinalidad | Clave foránea | Interpretación |
| :--- | :--- | :-: | :--- | :--- |
| `roles` | `usuarios` | `1:N` | `usuarios.rol_id` | Un rol agrupa a muchos usuarios (`ON DELETE RESTRICT`). |
| `usuarios` | `metas_sueno` | `1:N` | `metas_sueno.usuario_id` | Un usuario puede actualizar sus metas conservando historial (`CASCADE`). |
| `usuarios` | `registros_sueno` | `1:N` | `registros_sueno.usuario_id` | Un usuario registra múltiples sesiones de sueño (`CASCADE`). |
| `usuarios` | `alarmas` | `1:N` | `alarmas.usuario_id` | Un usuario administra múltiples alarmas (`CASCADE`). |
| `usuarios` | `notificaciones` | `1:N` | `notificaciones.usuario_id` | Un usuario recibe múltiples notificaciones (`CASCADE`). |
| `usuarios` | `dispositivos_wearable` | `1:N` | `dispositivos_wearable.usuario_id` | Un usuario puede vincular Google Fit y/o Fitbit, máximo uno por proveedor (`CASCADE`). |
| `usuarios` | `tokens_recuperacion` | `1:N` | `tokens_recuperacion.usuario_id` | Un usuario puede solicitar tokens temporales de recuperación (`CASCADE`). |
| `usuarios` (admin) | `recomendaciones` | `1:N` | `recomendaciones.autor_id` | Un administrador publica recomendaciones; el contenido persiste si cambia el autor (`SET NULL`). |
| `usuarios` (admin) | `novedades` | `1:N` | `novedades.autor_id` | Un administrador publica novedades (`SET NULL`). |

### 7.5 Observaciones técnicas del modelo
1. **Normalización 3FN sin redundancia:** a diferencia de modelos que duplican nombre/correo entre tablas de cuentas y perfiles, `usuarios` centraliza la identidad tanto de usuarios finales como de administradores diferenciados por `rol_id`.
2. **Índices estratégicos de consulta:** `idx_registros_usuario_fecha (usuario_id, fecha DESC)` e `idx_notif_usuario_leida (usuario_id, leida, creado_en DESC)` optimizan las dos vistas más consultadas (Dashboard y Notificaciones).
3. **Unicidad de wearable:** `UNIQUE (usuario_id, proveedor)` impide vincular dos veces el mismo proveedor para un usuario.
4. **Seguridad de credenciales:** `contrasena_hash` (`bcryptjs`), `token_hash` (SHA-256) y `*_token_cifrado` (AES-256-GCM) garantizan que ningún secreto exista en texto plano en PostgreSQL.
5. **Integridad en BD y aplicación:** las restricciones `CHECK` (`horas_objetivo`, `duracion_minutos`, `frecuencia_cardiaca`) protegen los datos en PostgreSQL incluso fuera del backend, complementando los esquemas **Zod**.
6. **Evolución futura recomendada:** agregar una tabla `logs_auditoria` y campo `eliminado_en` (*soft delete*) en `usuarios` si la plataforma escala a entornos multi-institucionales.

### 7.6 Diseño Lógico — Script de creación de base de datos (DDL PostgreSQL 16+)
El script DDL/DML completo, idempotente y ejecutable en **PostgreSQL 16+** (equivalente 1:1 al futuro `backend/prisma/schema.prisma`) se encuentra versionado en [docs/sql/mejor_sueno.sql](sql/mejor_sueno.sql). Incluye la creación de los 8 tipos `ENUM`, las 10 tablas en 3FN con llaves foráneas, restricciones `CHECK`, índices compuestos, datos semilla consistentes con el prototipo y sincronización de secuencias (`setval`).

---

## 8. Prototipo de Diseño de Interfaz Gráfica y Matriz de Validaciones

### 8.1 Prototipo de Interfaz Gráfica (Fase 1 → Migración a Angular)
A diferencia de un wireframe estático aislado, **Mejor Sueño** ya cuenta con un **prototipo navegable funcional en HTML5 + CSS3 + JavaScript** compuesto por 12 vistas responsivas (*mobile-first*) accesibles desde [index.html](../index.html), con identidad visual centralizada en [css/estilos.css](../css/estilos.css):

- **Identidad visual:** paleta de azules serenos (`#1E3A5F` primario con contraste `11.5:1` AAA, `#2F6FED` secundario, `#F5F7FB` fondo, `#FFFFFF` superficies), tipografía `Inter`, tarjetas con radio `16px` y botones redondeados (`999px`).
- **Pantallas prototipadas (12 vistas):** `index.html` (`/`), `login.html` (`/login`), `signup.html` (`/signup`), `forgot-password.html` (`/forgot-password`), `dashboard.html` (`/dashboard`), `registro.html` (`/registro`), `estadisticas.html` (`/estadisticas`), `alarmas.html` (`/alarmas`), `perfil.html` (`/perfil`), `notificaciones.html` (`/notificaciones`), `recomendaciones.html` (`/recomendaciones`) y `novedades.html` (`/novedades`).
- **Evolución en Angular (Fases 2–4):** se reutiliza `css/estilos.css` en `frontend/src/styles.css`, se consolida el menú lateral/inferior en un único `NavLayoutComponent` y se agregan `/reset-password`, secciones de **Metas/Wearables** en `/perfil` y el módulo `/admin/*` (`/admin`, `/admin/recomendaciones`, `/admin/novedades`, `/admin/usuarios`).

### 8.2 Matriz de Validaciones (Angular ReactiveForms + Zod en Backend)

| Tipo de validación | Ejemplos concretos en Mejor Sueño |
| :--- | :--- |
| **Campos obligatorios** | Nombre completo, correo, contraseña, fecha, hora de dormir, hora de despertar, calidad de sueño, hora y etiqueta de alarma, título/descripción de publicación. |
| **Tipo de dato** | IDs enteros positivos (`z.coerce.number().int().positive()`), `horas_objetivo` numérico decimal, `frecuencia_cardiaca` entero opcional, `activa`/`leida` booleanos estrictos. |
| **Formato** | Correo electrónico (`z.string().email()`), fecha `YYYY-MM-DD`, horas `HH:mm`, URLs de callback OAuth válidas. |
| **Longitud** | Nombre (`2–120`), correo (`<= 150`), contraseña (`>= 8`), etiqueta alarma (`1–80`), título publicación (`3–150`), mensaje notificación (`<= 255`). |
| **Rangos y valores permitidos** | `horas_objetivo` entre `4.0` y `12.0`; `duracion_minutos` entre `1` y `1440`; `frecuencia_cardiaca` entre `30` y `220` lpm; enums estrictos (`calidad_sueno`, `categoria`, `estado`, `proveedor`, `rol`). |
| **Estructura de la petición** | Validación del `req.body`, `req.params` y `req.query` (ej. `?dias=7|30`, `?categoria=Hábito|Rutina|Entorno`, `?desde` / `?hasta`) mediante esquemas Zod dedicados por endpoint. |
| **Identificadores** | Comprobar que `:id` en `/api/sueno/:id`, `/api/alarmas/:id`, `/api/admin/usuarios/:id` sea entero positivo válido y pertenezca al usuario autenticado (o rol `admin`). |
| **Coherencia temporal y cruce de campos** | Confirmación de contraseña igual a contraseña (`refine`), duración > 0 manejando cruce de medianoche, rango `desde <= hasta` en filtros de historial, token de recuperación no expirado ni usado. |
| **Datos permitidos (protección contra *mass assignment*)** | Esquemas Zod con `.strict()` o desestructuración explícita para impedir inyección de campos no autorizados (como `rol_id`, `estado` o `usuario_id`) desde el cliente. |
