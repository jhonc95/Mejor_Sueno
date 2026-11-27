# 03. Historias de Usuario y Product Backlog (Scrum)

## 1. Épicas del proyecto

| ID | Épica | Descripción | Requisitos asociados |
| :-: | :--- | :--- | :--- |
| **EP-01** | Acceso y Seguridad | Registro, login, cierre de sesión, recuperación de contraseña y control por roles. | RF-01 a RF-05 |
| **EP-02** | Perfil y Metas de Sueño | Administración de datos personales y metas diarias de descanso. | RF-06 a RF-09 |
| **EP-03** | Registro y Panel de Sueño | Registro manual, cálculo de horas, historial y resumen diario en el Dashboard. | RF-10 a RF-13 |
| **EP-04** | Analítica y Estadísticas | Indicadores consolidados, gráfico semanal, calidad promedio y filtros. | RF-14 a RF-16 |
| **EP-05** | Alarmas y Notificaciones | Recordatorios configurables y centro de alertas del usuario. | RF-17 a RF-20 |
| **EP-06** | Contenidos y Wearables | Recomendaciones, novedades y sincronización con relojes/bandas inteligentes. | RF-21 a RF-24 |
| **EP-07** | Panel Administrativo | Gestión CRUD de recomendaciones, novedades y usuarios por el administrador. | RF-25 a RF-27 |

---

## 2. Product Backlog detallado (Historias de Usuario)

### EP-01: Acceso y Seguridad

#### HU-01 — Registro de nueva cuenta
- **Como** visitante, **quiero** registrarme con mi nombre, correo y contraseña, **para** tener un espacio personal donde guardar mis hábitos de sueño.
- **Prioridad:** Alta (Must) | **Estimación:** 5 pts | **Sprint:** 1 | **RF:** RF-01
- **Criterios de aceptación (Gherkin):**
  - **Dado** que estoy en la pantalla de registro (`/signup`), **cuando** ingreso datos válidos y contraseñas coincidentes de al menos 8 caracteres, **entonces** el sistema crea mi cuenta con rol `usuario`, cifra la contraseña, establece la cookie `HttpOnly` de sesión y me redirige al panel principal (`/dashboard`).
  - **Dado** que ingreso un correo ya registrado, **cuando** envío el formulario, **entonces** el sistema responde con error `409` indicando que el correo ya está en uso.
  - **Dado** que las contraseñas no coinciden o tienen menos de 8 caracteres, **cuando** envío el formulario, **entonces** se muestran mensajes de validación junto a los campos afectados sin enviar la petición.

#### HU-02 — Inicio y cierre de sesión
- **Como** usuario registrado o administrador, **quiero** iniciar y cerrar sesión de forma segura, **para** proteger mi información personal.
- **Prioridad:** Alta (Must) | **Estimación:** 5 pts | **Sprint:** 1 | **RF:** RF-02, RF-03, RF-05
- **Criterios de aceptación:**
  - **Dado** que ingreso correo y contraseña válidos de una cuenta activa, **cuando** envío el formulario de login (`/login`), **entonces** el servidor emite un JWT en cookie `HttpOnly` y accedo al panel correspondiente a mi rol.
  - **Dado** que ingreso credenciales incorrectas, **cuando** envío el formulario, **entonces** veo un mensaje genérico «Correo o contraseña incorrectos» sin revelar cuál falló.
  - **Dado** que hago clic en «Cerrar sesión», **cuando** se ejecuta `POST /api/auth/logout`, **entonces** se limpia la cookie de sesión y los Guards de Angular impiden volver a rutas privadas sin autenticarme nuevamente.

#### HU-03 — Recuperación de contraseña
- **Como** usuario que olvidó su contraseña, **quiero** solicitar un enlace de recuperación a mi correo, **para** restablecer el acceso a mi cuenta.
- **Prioridad:** Alta (Must) | **Estimación:** 5 pts | **Sprint:** 3 | **RF:** RF-04
- **Criterios de aceptación:**
  - **Dado** que ingreso mi correo registrado en `/forgot-password`, **cuando** solicito instrucciones, **entonces** el sistema genera un token temporal válido por 30 minutos y envía un correo vía SMTP.
  - **Dado** que abro `/reset-password?token=...` antes de los 30 minutos e ingreso una nueva contraseña válida, **cuando** confirmo el cambio, **entonces** la contraseña se actualiza y el token queda invalidado.

---

### EP-02: Perfil y Metas de Sueño

#### HU-04 — Consulta y edición de perfil
- **Como** usuario autenticado, **quiero** ver y actualizar mi nombre, correo y fecha de nacimiento, **para** mantener mis datos personales al día.
- **Prioridad:** Media (Should) | **Estimación:** 3 pts | **Sprint:** 2 | **RF:** RF-06, RF-07
- **Criterios de aceptación:**
  - **Dado** que estoy en `/perfil` y abro el formulario de edición, **cuando** modifico datos válidos y guardo, **entonces** los cambios se persisten en PostgreSQL (vía Prisma) y se reflejan de inmediato en pantalla.

#### HU-05 — Configuración de meta personal de sueño
- **Como** usuario, **quiero** definir cuántas horas deseo dormir al día y mi horario ideal, **para** medir qué tan cerca estoy de mi objetivo de descanso.
- **Prioridad:** Alta (Must) | **Estimación:** 5 pts | **Sprint:** 2 | **RF:** RF-08, RF-09
- **Criterios de aceptación:**
  - **Dado** que configuro una meta de `8` horas diarias (22:30 a 06:30), **cuando** guardo la configuración, **entonces** queda activa en mi perfil y el Dashboard muestra mi porcentaje de cumplimiento respecto a esas 8 horas.
  - **Dado** que intento ingresar una meta menor a 4 horas o mayor a 12 horas, **cuando** envío el formulario, **entonces** el sistema rechaza el valor con un mensaje explicativo.

---

### EP-03: Registro y Panel de Sueño

#### HU-06 — Registro manual de sesión de sueño
- **Como** usuario, **quiero** registrar la fecha, hora de dormir, hora de despertar, calidad, frecuencia cardíaca opcional y observaciones, **para** llevar un diario preciso de mi descanso.
- **Prioridad:** Alta (Must) | **Estimación:** 5 pts | **Sprint:** 2 | **RF:** RF-10, RF-11
- **Criterios de aceptación:**
  - **Dado** que registro dormir a las `23:10` y despertar a las `06:30` con calidad `Buena`, **cuando** guardo el formulario, **entonces** el sistema calcula automáticamente `440` minutos (`7h 20m`), evalúa el cumplimiento de mi meta y almacena el registro.
  - **Dado** que ingreso una frecuencia cardíaca de `62` lpm, **cuando** guardo, **entonces** se almacena correctamente; si ingreso `10` o `300`, el sistema muestra error de rango (`30–220 lpm`).

#### HU-07 — Gestión del historial de registros
- **Como** usuario, **quiero** ver, editar o eliminar mis registros anteriores de sueño, **para** corregir errores de digitación.
- **Prioridad:** Alta (Must) | **Estimación:** 5 pts | **Sprint:** 2 | **RF:** RF-12
- **Criterios de aceptación:**
  - **Dado** que edito la hora de despertar de un registro previo, **cuando** guardo los cambios, **entonces** se recalcula automáticamente la duración y se actualizan las estadísticas.
  - **Dado** que elimino un registro y confirmo la acción, **cuando** finaliza, **entonces** el registro desaparece del historial y deja de afectar mis promedios.

#### HU-08 — Visualización del panel principal (Dashboard)
- **Como** usuario, **quiero** ver al ingresar un resumen claro de mi última noche, promedio semanal, progreso de meta y accesos rápidos, **para** entender mi estado de descanso de un vistazo.
- **Prioridad:** Alta (Must) | **Estimación:** 3 pts | **Sprint:** 2 | **RF:** RF-13
- **Criterios de aceptación:**
  - **Dado** que tengo registros almacenados, **cuando** abro `/dashboard`, **entonces** veo la duración de mi último registro, mi promedio semanal, el indicador de calidad y mis sesiones más recientes.
  - **Dado** que soy un usuario nuevo sin registros, **cuando** abro el Dashboard, **entonces** veo un estado vacío amigable invitándome a crear mi primer registro.

---

### EP-04: Analítica y Estadísticas

#### HU-09 — Consulta de estadísticas semanales y mensuales
- **Como** usuario, **quiero** visualizar gráficos de mis horas dormidas y el porcentaje de calidad de sueño, **para** detectar patrones y días de menor descanso.
- **Prioridad:** Alta (Must) | **Estimación:** 5 pts | **Sprint:** 2 | **RF:** RF-14, RF-15, RF-16
- **Criterios de aceptación:**
  - **Dado** que ingreso a `/estadisticas`, **cuando** existen registros en los últimos 7 días, **entonces** se muestran promedio, mejor registro, calidad general, gráfico de barras proporcional y anillo de porcentaje de calidad.
  - **Dado** que cambio el filtro a «Últimos 30 días», **cuando** el backend responde, **entonces** todos los indicadores y gráficos se recalculan con el rango seleccionado.

---

### EP-05: Alarmas y Notificaciones

#### HU-10 — Administración de alarmas
- **Como** usuario, **quiero** crear, activar/desactivar, editar y eliminar alarmas de despertar, siesta u hora de dormir, **para** mantener horarios regulares.
- **Prioridad:** Alta (Must) | **Estimación:** 5 pts | **Sprint:** 3 | **RF:** RF-17, RF-18
- **Criterios de aceptación:**
  - **Dado** que creo una alarma para las `06:30` con etiqueta `Despertar` y días `L M X J V`, **cuando** la guardo, **entonces** aparece activa en `/alarmas` y persiste al recargar la página.
  - **Dado** que pulso el interruptor (`switch`) de una alarma, **cuando** cambia de estado, **entonces** el backend actualiza el campo `activa` inmediatamente.

#### HU-11 — Consulta y lectura de notificaciones
- **Como** usuario, **quiero** recibir y revisar notificaciones sobre nuevas recomendaciones, novedades y cumplimiento de metas, **para** mantenerme informado.
- **Prioridad:** Media (Should) | **Estimación:** 3 pts | **Sprint:** 3 | **RF:** RF-19, RF-20
- **Criterios de aceptación:**
  - **Dado** que tengo 2 notificaciones no leídas, **cuando** hago clic en una de ellas o en «Marcar todas como leídas», **entonces** su estado cambia a leída en la base de datos y desaparece el punto indicador del encabezado.

---

### EP-06: Contenidos y Wearables

#### HU-12 — Consulta de recomendaciones y novedades
- **Como** usuario, **quiero** leer recomendaciones de higiene del sueño y novedades de la plataforma, **para** aplicar mejores hábitos y conocer actualizaciones.
- **Prioridad:** Media (Should) | **Estimación:** 3 pts | **Sprint:** 3 | **RF:** RF-21, RF-22
- **Criterios de aceptación:**
  - **Dado** que abro `/recomendaciones` o `/novedades`, **cuando** carga la página, **entonces** solo visualizo elementos en estado `Publicado` ordenados del más reciente al más antiguo.

#### HU-13 — Vinculación y sincronización con wearable
- **Como** usuario con reloj o banda inteligente, **quiero** vincular mi cuenta de Google Fit o Fitbit y sincronizar mis datos de sueño y pulso, **para** no tener que digitarlos manualmente cada mañana.
- **Prioridad:** Media (Should) | **Estimación:** 8 pts | **Sprint:** 4 | **RF:** RF-23, RF-24
- **Criterios de aceptación:**
  - **Dado** que inicio la vinculación desde Perfil/Dispositivos y autorizo permisos OAuth 2.0, **cuando** retorna el callback, **entonces** el dispositivo queda vinculado y visible como «Conectado».
  - **Dado** que pulso «Sincronizar ahora», **cuando** el servicio externo retorna sesiones recientes, **entonces** se importan duración y frecuencia cardíaca promedio marcadas con `origen_datos = 'google_fit'` o `'fitbit'` sin duplicar fechas existentes.
  - **Dado** que el servicio externo no responde, **cuando** falla la sincronización, **entonces** se muestra un aviso claro sin afectar los registros manuales previos.

---

### EP-07: Panel Administrativo

#### HU-14 — Gestión CRUD de Recomendaciones (Admin)
- **Como** administrador, **quiero** crear, editar, publicar/ocultar y eliminar recomendaciones de sueño, **para** ofrecer contenido útil y actualizado a los usuarios.
- **Prioridad:** Alta (Must) | **Estimación:** 5 pts | **Sprint:** 3 | **RF:** RF-25
- **Criterios de aceptación:**
  - **Dado** que accedo autenticado como `admin`, **cuando** creo una recomendación con categoría `Hábito` y estado `Publicado`, **entonces** queda visible en `/recomendaciones` y genera una notificación para los usuarios activos.
  - **Dado** que un usuario con rol `usuario` intenta llamar al endpoint de creación, **cuando** se procesa la solicitud, **entonces** el servidor responde `403 Forbidden`.

#### HU-15 — Gestión CRUD de Novedades (Admin)
- **Como** administrador, **quiero** crear, editar, publicar y eliminar novedades, **para** comunicar nuevas versiones y mantenimientos programados.
- **Prioridad:** Alta (Must) | **Estimación:** 3 pts | **Sprint:** 3 | **RF:** RF-26
- **Criterios de aceptación:**
  - **Dado** que publico una novedad desde el panel administrativo (`/admin/novedades`), **cuando** se guarda, **entonces** aparece en `/novedades` con su insignia `Publicado` y fecha de publicación.

#### HU-16 — Gestión de Usuarios (Admin)
- **Como** administrador, **quiero** listar usuarios, buscarlos, activar o desactivar cuentas y gestionar roles, **para** administrar la seguridad de la plataforma.
- **Prioridad:** Alta (Must) | **Estimación:** 5 pts | **Sprint:** 4 | **RF:** RF-27
- **Criterios de aceptación:**
  - **Dado** que desactivo la cuenta de un usuario, **cuando** ese usuario intenta iniciar sesión, **entonces** recibe un mensaje de cuenta inactiva (`403`).
  - **Dado** que intento desactivar mi propia cuenta de administrador, **cuando** envío la acción, **entonces** el sistema la bloquea para evitar pérdida de acceso administrativo.

---

## 3. Planificación sugerida de Sprints (8 semanas)

| Sprint | Duración | Historias incluidas | Puntos | Entregable / Incremento |
| :-: | :-: | :--- | :-: | :--- |
| **Sprint 1** | Semanas 1–2 | PostgreSQL + Prisma (`schema.prisma`), Express 5 (TS), Angular base (Layout + Guards), HU-01, HU-02 | 10 pts | Autenticación real (JWT en cookie `HttpOnly` + bcrypt) y esquema relacional operativo |
| **Sprint 2** | Semanas 3–4 | HU-04, HU-05, HU-06, HU-07, HU-08, HU-09 | 26 pts | Núcleo personal completo en Angular: registros, metas, perfil, dashboard y estadísticas dinámicas |
| **Sprint 3** | Semanas 5–6 | HU-03, HU-10, HU-11, HU-12, HU-14, HU-15 | 24 pts | Alarmas persistentes, notificaciones, SMTP (`/reset-password`) y CRUD administrativo de contenidos |
| **Sprint 4** | Semanas 7–8 | HU-13, HU-16, pruebas integrales y documentación final | 13 pts | Gestión de usuarios, conector wearable OAuth 2.0 y validación QA completa |
