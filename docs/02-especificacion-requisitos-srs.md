# 02. Especificación de Requisitos de Software (SRS — IEEE 830)

## 1. Introducción

### 1.1 Propósito
Este documento especifica de forma completa, verificable y sin ambigüedades los requisitos funcionales, requisitos no funcionales y reglas de negocio del aplicativo web **Mejor Sueño**, tomando como referencia la estructura del estándar **IEEE 830**.

### 1.2 Perspectiva del producto
**Mejor Sueño** es una aplicación web cliente-servidor en TypeScript de punta a punta: un frontend SPA responsivo en **Angular moderno** (Standalone + Signals) que consume una API REST modular en **Node.js 24 / Express 5** con validación **Zod** y **Prisma ORM** sobre **PostgreSQL 16+**, con integraciones externas hacia un servidor SMTP y APIs de dispositivos wearables (Google Fit / Fitbit).

---

## 2. Requisitos Funcionales (RF)

### 2.1 Módulo de Autenticación y Acceso
| ID | Nombre | Descripción | Prioridad | Actor |
| :-: | :--- | :--- | :-: | :--- |
| **RF-01** | Registro de usuario | El sistema debe permitir a un visitante crear una cuenta ingresando nombre completo, correo electrónico único, contraseña (mínimo 8 caracteres) y confirmación de contraseña. | Alta | Visitante |
| **RF-02** | Inicio de sesión | El sistema debe autenticar a usuarios y administradores mediante correo y contraseña, emitiendo un token JWT con expiración controlada en una cookie `HttpOnly`. | Alta | Usuario / Admin |
| **RF-03** | Cierre de sesión | El sistema debe permitir cerrar la sesión activa invalidando/limpiando la cookie `HttpOnly` desde el servidor (`POST /api/auth/logout`) y redirigiendo a bienvenida o login. | Alta | Usuario / Admin |
| **RF-04** | Recuperación de contraseña | El sistema debe permitir solicitar un enlace/código de restablecimiento de contraseña enviado vía SMTP con vigencia limitada (30 minutos) y uso único. | Alta | Visitante |
| **RF-05** | Control de acceso por rol | El sistema debe restringir las rutas y vistas administrativas únicamente a usuarios autenticados con rol `admin`. | Alta | Sistema |

### 2.2 Módulo de Perfil y Metas Personales
| ID | Nombre | Descripción | Prioridad | Actor |
| :-: | :--- | :--- | :-: | :--- |
| **RF-06** | Consulta y edición de perfil | El usuario debe poder consultar y actualizar su nombre completo, correo electrónico y fecha de nacimiento, así como visualizar su fecha de registro. | Media | Usuario / Admin |
| **RF-07** | Cambio de contraseña | El usuario autenticado debe poder cambiar su contraseña ingresando su contraseña actual y una nueva contraseña confirmada. | Media | Usuario / Admin |
| **RF-08** | Gestión de meta personal de sueño | El usuario debe poder configurar su objetivo diario de horas de sueño (entre 4 y 12 horas), hora ideal de dormir y hora ideal de despertar. | Alta | Usuario |
| **RF-09** | Evaluación de cumplimiento de meta | Al guardar un registro de sueño, el sistema debe calcular automáticamente si cumplió o no la meta diaria y el porcentaje de cumplimiento. | Alta | Sistema |

### 2.3 Módulo de Registro de Sueño y Dashboard
| ID | Nombre | Descripción | Prioridad | Actor |
| :-: | :--- | :--- | :-: | :--- |
| **RF-10** | Registro manual de sueño | El usuario debe poder registrar una sesión indicando fecha, hora de dormir, hora de despertar, calidad percibida (`Mala`, `Regular`, `Buena`, `Excelente`), frecuencia cardíaca opcional (30–220 lpm) y observaciones. | Alta | Usuario |
| **RF-11** | Cálculo automático de duración | El sistema debe calcular automáticamente los minutos totales dormidos, contemplando correctamente sesiones que cruzan la medianoche (ej. 23:00 a 06:30 = 7h 30m). | Alta | Sistema |
| **RF-12** | Historial, edición y eliminación | El usuario debe poder listar sus registros previos ordenados por fecha, editar un registro existente o eliminarlo previa confirmación. | Alta | Usuario |
| **RF-13** | Panel principal (Dashboard) | El sistema debe mostrar un resumen personalizado con: saludo, última sesión registrada, promedio semanal, indicador de calidad, progreso hacia la meta, sesiones recientes y accesos rápidos. | Alta | Usuario |

### 2.4 Módulo de Estadísticas
| ID | Nombre | Descripción | Prioridad | Actor |
| :-: | :--- | :--- | :-: | :--- |
| **RF-14** | Indicadores consolidados | El sistema debe calcular y mostrar el promedio de duración, el mejor registro (mayor duración saludable) y la calificación general de calidad en el periodo seleccionado. | Alta | Usuario |
| **RF-15** | Gráfico semanal y de calidad | El sistema debe renderizar un gráfico de barras con las horas dormidas por día de la semana y un indicador circular con el porcentaje de calidad promedio. | Alta | Usuario |
| **RF-16** | Filtrado por periodo | El usuario debe poder alternar la vista de estadísticas entre los últimos 7 días y los últimos 30 días. | Media | Usuario |

### 2.5 Módulo de Alarmas y Notificaciones
| ID | Nombre | Descripción | Prioridad | Actor |
| :-: | :--- | :--- | :-: | :--- |
| **RF-17** | Gestión CRUD de alarmas | El usuario debe poder crear, editar, eliminar y listar alarmas configurando hora, etiqueta (ej. Despertar, Siesta, Hora de dormir) y días de repetición. | Alta | Usuario |
| **RF-18** | Activación rápida de alarmas | El usuario debe poder activar o desactivar cualquier alarma mediante un interruptor (`switch`) con persistencia inmediata en la base de datos. | Alta | Usuario |
| **RF-19** | Bandeja de notificaciones | El usuario debe poder consultar sus notificaciones ordenadas de la más reciente a la más antigua, distinguiendo visualmente las no leídas de las leídas. | Media | Usuario |
| **RF-20** | Marcado de lectura | El usuario debe poder marcar una notificación individual o todas las notificaciones como leídas, actualizando el indicador del encabezado. | Media | Usuario |

### 2.6 Módulo de Recomendaciones, Novedades y Wearables
| ID | Nombre | Descripción | Prioridad | Actor |
| :-: | :--- | :--- | :-: | :--- |
| **RF-21** | Consulta de recomendaciones | El usuario debe poder consultar las recomendaciones publicadas, filtrables por categoría (`Hábito`, `Rutina`, `Entorno`). | Media | Usuario |
| **RF-22** | Consulta de novedades | El usuario debe poder visualizar las novedades y comunicados publicados en estado `Publicado`. | Baja | Usuario |
| **RF-23** | Vinculación de dispositivo wearable | El usuario debe poder conectar y desconectar su cuenta con un proveedor wearable compatible (Google Fit o Fitbit) mediante flujo OAuth 2.0. | Media | Usuario |
| **RF-24** | Sincronización de datos wearable | El usuario vinculado debe poder sincronizar sesiones de sueño y frecuencia cardíaca promedio desde el proveedor externo, evitando registros duplicados por fecha y origen. | Media | Usuario / Wearable |

### 2.7 Módulo Administrativo (Rol `admin`)
| ID | Nombre | Descripción | Prioridad | Actor |
| :-: | :--- | :--- | :-: | :--- |
| **RF-25** | CRUD de Recomendaciones | El administrador debe poder crear, consultar, editar, cambiar estado (`Borrador`/`Publicado`) y eliminar recomendaciones. Al publicar una nueva, se puede notificar a los usuarios activos. | Alta | Admin |
| **RF-26** | CRUD de Novedades | El administrador debe poder crear, consultar, editar, publicar/despublicar y eliminar novedades del sistema. | Alta | Admin |
| **RF-27** | Gestión de usuarios | El administrador debe poder listar usuarios registrados, buscar por nombre o correo, activar/desactivar cuentas y asignar roles (`usuario` / `admin`), sin poder desactivar su propia cuenta. | Alta | Admin |

---

## 3. Requisitos No Funcionales (RNF)

| ID | Categoría | Requisito medible |
| :-: | :--- | :--- |
| **RNF-01** | **Seguridad — Contraseñas** | Las contraseñas deben almacenarse exclusivamente como hashes seguros con `bcryptjs` (mínimo 10 rondas de salt), nunca en texto plano. |
| **RNF-02** | **Seguridad — Consultas y Validación** | El 100% de las consultas a PostgreSQL deben ejecutarse mediante **Prisma ORM** (consultas parametrizadas seguras) para prevenir inyección SQL, y todas las entradas HTTP deben validarse con esquemas **Zod**. |
| **RNF-03** | **Seguridad — Tokens y Wearables** | Las rutas privadas exigirán JWT válido enviado en cookie `HttpOnly` (`SameSite=Lax`, `Secure` en producción). Los tokens OAuth de wearables se almacenarán cifrados con AES-256-GCM en servidor y nunca se expondrán al frontend. |
| **RNF-04** | **Usabilidad y Diseño Responsivo** | La interfaz debe adaptarse correctamente a pantallas desde `320px` (móvil) hasta `1920px` (escritorio), usando barra inferior en móvil (`< 900px`) y barra lateral fija en escritorio (`>= 900px`). |
| **RNF-05** | **Accesibilidad** | El aplicativo debe cumplir criterios clave de **WCAG 2.1 Nivel AA**: enlaces de salto (`.skip-link`), foco visible (`:focus-visible`), contraste mínimo `4.5:1`, navegación por teclado, atributos ARIA y respeto a `prefers-reduced-motion`. |
| **RNF-06** | **Rendimiento** | Las respuestas de la API para consultas estándar (dashboard, registros, estadísticas) deben completarse en menos de `500 ms` bajo carga normal (< 100 usuarios concurrentes). |
| **RNF-07** | **Mantenibilidad y Claridad** | El código debe usar TypeScript de punta a punta con estructura modular simétrica (`backend/src/modules/` y `frontend/src/app/features/`), Angular moderno (Standalone + Signals, sin `NgModules` ni `NgRx`) y archivos cortos fáciles de leer por aprendices. |
| **RNF-08** | **Compatibilidad** | Debe funcionar correctamente en las versiones recientes de Google Chrome, Microsoft Edge, Mozilla Firefox y Safari móvil. |
| **RNF-09** | **Disponibilidad y Tolerancia a Fallos** | Si la API de Google Fit/Fitbit o el servidor SMTP falla, la aplicación principal debe seguir operando sin caídas, mostrando un mensaje claro al usuario. |
| **RNF-10** | **Integridad de Datos** | PostgreSQL y Prisma deben garantizar integridad referencial mediante llaves foráneas (`FOREIGN KEY`), restricciones `CHECK`, tipos `ENUM`, codificación `UTF-8` y migraciones versionadas. |
| **RNF-11** | **Privacidad** | Cada usuario solo puede consultar, modificar o eliminar sus propios registros de sueño, metas, alarmas, notificaciones y conexiones wearable (aislamiento por `usuario_id`). |
| **RNF-12** | **Portabilidad** | Toda configuración sensible (`DATABASE_URL` de PostgreSQL, secreto JWT, SMTP, llaves OAuth) debe gestionarse mediante variables de entorno (`.env`). |

---

## 4. Reglas de Negocio (RN)

| ID | Regla de Negocio |
| :-: | :--- |
| **RN-01** | El correo electrónico es único en toda la plataforma (insensible a mayúsculas/minúsculas). |
| **RN-02** | Una contraseña válida debe tener mínimo 8 caracteres. |
| **RN-03** | La duración de una sesión de sueño no puede ser igual a `0` minutos ni superar las `24` horas (`1440` minutos). Si `hora_despertar <= hora_dormir`, se asume que el usuario despertó al día siguiente. |
| **RN-04** | La frecuencia cardíaca es opcional; si se ingresa (manualmente o desde wearable), debe estar en el rango fisiológico válido de `30` a `220` lpm. |
| **RN-05** | La escala numérica para calcular el porcentaje de calidad promedio es: `Mala = 25%`, `Regular = 50%`, `Buena = 75%`, `Excelente = 100%`. |
| **RN-06** | Cada usuario posee una única meta activa de sueño a la vez; si no la ha configurado, el sistema usa un valor sugerido por defecto de `8.0` horas (`480` minutos). |
| **RN-07** | Solo las recomendaciones y novedades en estado `Publicado` son visibles para el rol `usuario`. |
| **RN-08** | Los tokens de recuperación de contraseña expiran a los `30` minutos y quedan invalidados inmediatamente tras su primer uso. |
| **RN-09** | Un usuario con cuenta en estado `Inactivo` no puede iniciar sesión ni renovar acceso a la API. |
| **RN-10** | Al sincronizar desde un wearable, si ya existe un registro con la misma `fecha` y `origen_datos` para ese usuario, se actualiza en lugar de duplicarse; los registros manuales del usuario nunca se sobrescriben silenciosamente. |
