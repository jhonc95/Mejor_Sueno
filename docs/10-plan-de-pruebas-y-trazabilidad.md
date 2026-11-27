# 10. Plan de Pruebas (QA) y Matriz de Trazabilidad

## 1. Estrategia de pruebas

Para garantizar la calidad funcional, técnica y de seguridad de **Mejor Sueño**, las pruebas se organizan en cuatro niveles:

| Nivel | Qué verifica | Herramientas sugeridas (simples para aprendices) |
| :--- | :--- | :--- |
| **1. Pruebas unitarias** | Reglas puras en `services/`: cálculo de duración cruzando medianoche, evaluación de metas y porcentaje de calidad. | `node --test` (integrado en Node.js sin librerías extra) |
| **2. Pruebas de integración (API)** | Endpoints REST, códigos HTTP, persistencia en MySQL y control de roles JWT. | Thunder Client (VS Code) / Postman / `curl` |
| **3. Pruebas de interfaz y responsividad** | Formularios, validaciones cliente, gráficos, navegación en móvil (`375px`) y escritorio (`1280px`). | Chrome DevTools (Responsive Mode) + Lighthouse |
| **4. Pruebas de seguridad básica** | Acceso sin token, escalado de privilegios (`usuario` → `/api/admin`), inyección SQL y contraseñas cifradas. | Postman + inspección de BD MySQL |

---

## 2. Casos de Prueba (CP)

| ID | Módulo | Escenario / Datos de prueba | Resultado esperado | Tipo |
| :-: | :--- | :--- | :--- | :--- |
| **CP-01** | Registro | Nombre `Ana Ruiz`, correo nuevo `ana@correo.com`, clave `Segura123` y confirmación igual. | HTTP `201`, usuario guardado con hash bcrypt, meta default 8h creada y redirección a Dashboard. | Funcional |
| **CP-02** | Registro | Correo ya existente `jhon.calderon@correo.com` o contraseñas distintas / < 8 caracteres. | Cliente bloquea contraseñas inválidas; servidor devuelve HTTP `409` en correo duplicado. | Validación |
| **CP-03** | Login | Credenciales correctas de usuario activo (`jhon.calderon@correo.com`). | HTTP `200`, retorno de JWT válido y acceso a `dashboard.html`. | Funcional |
| **CP-04** | Login | Contraseña incorrecta o cuenta en estado `inactivo`. | HTTP `401` (mensaje genérico) o HTTP `403` si cuenta inactiva; sin emisión de JWT. | Seguridad |
| **CP-05** | Recuperación | Solicitar recuperación en `forgot-password.html` y usar enlace dentro de 30 min. | Correo SMTP enviado, nueva contraseña guardada y segundo uso del mismo token rechazado (`400`). | Funcional |
| **CP-06** | Registro sueño | Dormir `23:10`, despertar `06:30`, calidad `Buena`, lpm `62`. | Duración calculada exacta `440` min (`7h 20m`), registro guardado con `origen_datos = 'manual'`. | Funcional |
| **CP-07** | Registro sueño | Frecuencia cardíaca `15` lpm o sin seleccionar calidad del sueño. | Validación impide guardar y enfoca el campo con error (`30–220 lpm` / calidad requerida). | Validación |
| **CP-08** | Metas | Configurar meta `8.0` horas y registrar sesión de `8h 15m`. | Cumplimiento >= 100%, bandera `meta_cumplida = true` y notificación positiva creada. | Funcional |
| **CP-09** | Estadísticas | 7 registros semanales (`6.8, 7.3, 6.5, 7.8, 7.3, 8.75, 8.05` h). | Promedio `7h 30m`, mejor registro `8h 45m` (sábado destacado) y barras visibles proporcionales. | Funcional |
| **CP-10** | Alarmas | Crear alarma `06:00` «Ejercicio» y alternar el interruptor `switch`. | Alarma persiste en MySQL y `PATCH /api/alarmas/:id/estado` conserva el estado al recargar. | Funcional |
| **CP-11** | Notificaciones | Pulsar sobre una notificación no leída y luego «Marcar todas como leídas». | Se quita `.no-leida`, se actualiza `leida = 1` en BD y el contador del Dashboard pasa a `0`. | Funcional |
| **CP-12** | Perfil | Editar nombre y fecha de nacimiento en `perfil.html` y guardar. | `PUT /api/perfil` responde `200` y los nuevos valores permanecen tras recargar la página. | Funcional |
| **CP-13** | Wearables | Vincular Google Fit/Fitbit y ejecutar «Sincronizar ahora» dos veces seguidas. | Primera vez inserta registros (`origen_datos = 'google_fit'`); segunda vez actualiza sin duplicar ni sobreescribir registros manuales. | Integración |
| **CP-14** | Wearables | Simular caída (timeout/503) del proveedor externo al sincronizar. | API responde `502` con mensaje amigable; el resto de la app y el registro manual siguen funcionando. | Resiliencia |
| **CP-15** | Admin CRUD | Admin crea recomendación en estado `Publicado` con notificación activada. | Aparece en `recomendaciones.html` y se inserta notificación a usuarios activos. | Funcional |
| **CP-16** | Admin Seguridad | Usuario con rol `usuario` envía `POST /api/admin/novedades` con su JWT. | Servidor rechaza con HTTP `403 Forbidden`; no se crea registro en BD. | Seguridad |
| **CP-17** | Admin Usuarios | Admin intenta desactivar su propia cuenta (`PATCH /api/admin/usuarios/:miId/estado`). | Servidor rechaza con HTTP `400` protegiendo el acceso administrativo. | Seguridad |
| **CP-18** | Accesibilidad | Navegar `dashboard.html`, `registro.html` y `estadisticas.html` solo con teclado (`Tab`) y en `375px`. | Skip-link operativo, foco visible en todos los controles, cero desbordamiento horizontal y puntaje Lighthouse Accessibility >= 90. | UI/UX |

---

## 3. Matriz de Trazabilidad Completa

Relaciona cada Requisito Funcional (`RF`) con su Historia de Usuario (`HU`), Caso de Uso (`CU`), Pantalla/Endpoint y Caso de Prueba (`CP`) para garantizar cobertura del 100%.

| RF | Historia (HU) | Caso de Uso (CU) | Pantalla / Endpoint principal | Caso de Prueba (CP) |
| :-: | :-: | :-: | :--- | :-: |
| RF-01 | HU-01 | CU-01 | `signup.html` / `POST /api/auth/registro` | CP-01, CP-02 |
| RF-02 | HU-02 | CU-02 | `login.html` / `POST /api/auth/login` | CP-03, CP-04 |
| RF-03 | HU-02 | CU-02 | `perfil.html` (Cerrar sesión) | CP-03 |
| RF-04 | HU-03 | CU-03 | `forgot-password.html` / `POST /api/auth/recuperar` | CP-05 |
| RF-05 | HU-02 | CU-02 | Middleware `verificarRol('admin')` | CP-16 |
| RF-06, RF-07 | HU-04 | CU-11 | `perfil.html` / `PUT /api/perfil` | CP-12 |
| RF-08, RF-09 | HU-05 | CU-06 | `perfil.html` / `PUT /api/metas/activa` | CP-08 |
| RF-10, RF-11 | HU-06 | CU-05 | `registro.html` / `POST /api/sueno` | CP-06, CP-07 |
| RF-12 | HU-07 | CU-05 | `registro.html` / `PUT`, `DELETE /api/sueno/:id` | CP-06 |
| RF-13 | HU-08 | CU-04 | `dashboard.html` / `GET /api/dashboard` | CP-09, CP-18 |
| RF-14 a RF-16 | HU-09 | CU-07 | `estadisticas.html` / `GET /api/estadisticas` | CP-09, CP-18 |
| RF-17, RF-18 | HU-10 | CU-08 | `alarmas.html` / `/api/alarmas` | CP-10 |
| RF-19, RF-20 | HU-11 | CU-09 | `notificaciones.html` / `/api/notificaciones` | CP-11 |
| RF-21, RF-22 | HU-12 | CU-10 | `recomendaciones.html`, `novedades.html` | CP-15 |
| RF-23, RF-24 | HU-13 | CU-12 | `perfil.html` / `/api/wearables/*` | CP-13, CP-14 |
| RF-25 | HU-14 | CU-13 | `admin/recomendaciones.html` / `/api/admin/recomendaciones` | CP-15, CP-16 |
| RF-26 | HU-15 | CU-14 | `admin/novedades.html` / `/api/admin/novedades` | CP-16 |
| RF-27 | HU-16 | CU-15 | `admin/usuarios.html` / `/api/admin/usuarios` | CP-04, CP-17 |

---

## 4. Criterios de aceptación para cierre del proyecto formativo

1. El 100% de los casos de prueba de prioridad Alta (`CP-01` a `CP-12` y `CP-15` a `CP-17`) deben pasar sin defectos críticos.
2. Ninguna contraseña ni token OAuth debe almacenarse en texto plano en MySQL.
3. El script [sql/mejor_sueno.sql](sql/mejor_sueno.sql) debe ejecutarse limpiamente desde cero sin errores de integridad.
4. Todas las vistas deben conservar diseño responsivo y accesibilidad básica verificada en móvil y escritorio.
