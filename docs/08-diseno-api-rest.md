# 08. Diseño y Contrato de API REST

## 1. Convenciones generales

- **Base URL (desarrollo local):** `http://localhost:3000/api` (consumida desde Angular en `http://localhost:4200` mediante proxy o CORS con credenciales).
- **Formato de intercambio:** `application/json; charset=utf-8` (validado en entrada con **Zod**).
- **Autenticación:** JWT firmado enviado en **cookie `HttpOnly`, `SameSite=Lax`** (`Secure` en producción) llamada `ms_token`. El frontend Angular envía la cookie automáticamente en cada petición con `withCredentials: true` (y el middleware puede aceptar opcionalmente `Authorization: Bearer <token>` en herramientas QA como Postman/Thunder Client).
- **Formato estándar de respuesta exitosa:**
  ```json
  {
    "ok": true,
    "mensaje": "Operación realizada correctamente",
    "datos": {}
  }
  ```
- **Formato estándar de respuesta de error:**
  ```json
  {
    "ok": false,
    "mensaje": "Descripción clara del error",
    "errores": []
  }
  ```

### Códigos HTTP utilizados
| Código | Significado | Cuándo se devuelve |
| :-: | :--- | :--- |
| `200` | OK | Consulta, actualización o eliminación exitosa. |
| `201` | Created | Creación exitosa de usuario, registro, alarma o contenido. |
| `400` | Bad Request | Fallo de validación de datos o regla de negocio. |
| `401` | Unauthorized | Token ausente, inválido, expirado o credenciales erróneas. |
| `403` | Forbidden | Usuario autenticado sin rol `admin` o cuenta inactiva. |
| `404` | Not Found | Recurso inexistente o perteneciente a otro usuario. |
| `409` | Conflict | Recurso duplicado (ej. correo ya registrado). |
| `502` | Bad Gateway | Fallo temporal en servicio externo (Wearable / SMTP). |

---

## 2. Catálogo de Endpoints

### 2.1 Autenticación (`/api/auth`) — Públicos salvo sesión actual y cierre
| Método | Ruta | Acceso | Descripción |
| :-: | :--- | :--- | :--- |
| `POST` | `/api/auth/registro` | Público | Crea cuenta (`rol = usuario`), meta por defecto (8h) y establece cookie `HttpOnly`. |
| `POST` | `/api/auth/login` | Público | Valida credenciales, firma JWT en cookie `HttpOnly` y retorna perfil básico. |
| `GET` | `/api/auth/me` | Usuario / Admin | Retorna el perfil del usuario autenticado según la cookie activa (usado por los Guards de Angular). |
| `POST` | `/api/auth/logout` | Usuario / Admin | Limpia la cookie `HttpOnly` de sesión en el navegador. |
| `POST` | `/api/auth/recuperar` | Público | Genera token temporal (30 min) y envía correo SMTP. |
| `POST` | `/api/auth/restablecer` | Público | Valida token temporal y actualiza contraseña. |

**Ejemplo `POST /api/auth/login` — Request:**
```json
{
  "correo": "jhon.calderon@correo.com",
  "contrasena": "MiPassword123"
}
```
**Response `200 OK`** *(incluye cabecera `Set-Cookie: ms_token=<jwt>; HttpOnly; SameSite=Lax; Path=/`)*:
```json
{
  "ok": true,
  "mensaje": "Inicio de sesión exitoso",
  "datos": {
    "usuario": {
      "id": 2,
      "nombre_completo": "Jhon Calderon",
      "correo": "jhon.calderon@correo.com",
      "rol": "usuario"
    }
  }
}
```

---

### 2.2 Perfil y Metas de Sueño (`/api/perfil`, `/api/metas`) — Autenticado
| Método | Ruta | Acceso | Descripción |
| :-: | :--- | :--- | :--- |
| `GET` | `/api/perfil` | Usuario / Admin | Obtiene datos del perfil del usuario autenticado. |
| `PUT` | `/api/perfil` | Usuario / Admin | Actualiza nombre, correo y fecha de nacimiento. |
| `PUT` | `/api/perfil/contrasena` | Usuario / Admin | Cambia la contraseña validando la contraseña actual. |
| `GET` | `/api/metas/activa` | Usuario | Devuelve la meta diaria activa del usuario. |
| `PUT` | `/api/metas/activa` | Usuario | Crea o actualiza `horas_objetivo`, `hora_dormir_objetivo` y `hora_despertar_objetivo`. |

---

### 2.3 Registros de Sueño y Dashboard (`/api/sueno`, `/api/dashboard`) — Usuario
| Método | Ruta | Acceso | Descripción |
| :-: | :--- | :--- | :--- |
| `GET` | `/api/dashboard` | Usuario | Retorna resumen: última noche, promedio 7 días, meta, sesiones recientes y conteo de notificaciones no leídas. |
| `GET` | `/api/sueno` | Usuario | Lista registros del usuario (soporta `?desde=YYYY-MM-DD&hasta=YYYY-MM-DD`). |
| `POST` | `/api/sueno` | Usuario | Registra una sesión manual, calcula `duracion_minutos` y evalúa la meta. |
| `PUT` | `/api/sueno/:id` | Usuario | Edita un registro propio y recalcula duración. |
| `DELETE` | `/api/sueno/:id` | Usuario | Elimina un registro propio. |

**Ejemplo `POST /api/sueno` — Request:**
```json
{
  "fecha": "2026-09-11",
  "hora_dormir": "23:10",
  "hora_despertar": "06:30",
  "frecuencia_cardiaca": 62,
  "calidad_sueno": "Buena",
  "observaciones": "Descanso continuo sin interrupciones."
}
```
**Response `201 Created`:**
```json
{
  "ok": true,
  "mensaje": "Registro de sueño guardado correctamente",
  "datos": {
    "id": 15,
    "duracion_minutos": 440,
    "duracion_formateada": "7h 20m",
    "meta_cumplida": false,
    "porcentaje_meta": 91.7
  }
}
```

---

### 2.4 Estadísticas (`/api/estadisticas`) — Usuario
| Método | Ruta | Acceso | Descripción |
| :-: | :--- | :--- | :--- |
| `GET` | `/api/estadisticas?dias=7` | Usuario | Retorna promedio, mejor registro, calidad promedio (%), etiqueta general y arreglo diario para el gráfico de barras (`dias=7` o `30`). |

**Ejemplo Response `200 OK`:**
```json
{
  "ok": true,
  "datos": {
    "periodo_dias": 7,
    "promedio_minutos": 450,
    "mejor_registro_minutos": 525,
    "calidad_promedio_porcentaje": 79,
    "calidad_etiqueta": "Buena",
    "serie_diaria": [
      { "dia": "L", "fecha": "2026-09-07", "horas": 6.8 },
      { "dia": "M", "fecha": "2026-09-08", "horas": 7.3 }
    ]
  }
}
```

---

### 2.5 Alarmas y Notificaciones (`/api/alarmas`, `/api/notificaciones`) — Usuario
| Método | Ruta | Acceso | Descripción |
| :-: | :--- | :--- | :--- |
| `GET` | `/api/alarmas` | Usuario | Lista todas las alarmas del usuario. |
| `POST` | `/api/alarmas` | Usuario | Crea una nueva alarma (`hora`, `etiqueta`, `dias_repeticion`). |
| `PUT` | `/api/alarmas/:id` | Usuario | Actualiza datos de una alarma propia. |
| `PATCH` | `/api/alarmas/:id/estado` | Usuario | Alterna el estado `activa` (`true`/`false`). |
| `DELETE` | `/api/alarmas/:id` | Usuario | Elimina una alarma propia. |
| `GET` | `/api/notificaciones` | Usuario | Lista notificaciones ordenadas por fecha descendente. |
| `PATCH` | `/api/notificaciones/:id/leer` | Usuario | Marca una notificación individual como leída. |
| `PATCH` | `/api/notificaciones/leer-todas` | Usuario | Marca todas las notificaciones del usuario como leídas. |

---

### 2.6 Contenidos Públicos para Usuarios y Wearables
| Método | Ruta | Acceso | Descripción |
| :-: | :--- | :--- | :--- |
| `GET` | `/api/recomendaciones` | Usuario | Lista recomendaciones en estado `Publicado` (filtro opcional `?categoria=Hábito`). |
| `GET` | `/api/novedades` | Usuario | Lista novedades en estado `Publicado`. |
| `GET` | `/api/wearables` | Usuario | Lista estado de vinculación con Google Fit / Fitbit. |
| `GET` | `/api/wearables/:proveedor/conectar` | Usuario | Genera URL de autorización OAuth 2.0. |
| `GET` | `/api/wearables/:proveedor/callback` | Callback OAuth | Intercambia código por tokens y guarda conexión cifrada. |
| `POST` | `/api/wearables/:proveedor/sincronizar` | Usuario | Importa sesiones de sueño y lpm de los últimos 7 días. |
| `DELETE` | `/api/wearables/:proveedor` | Usuario | Desvincula el dispositivo y elimina los tokens almacenados. |

---

### 2.7 Panel Administrativo (`/api/admin/*`) — Exclusivo Rol `admin`
Todos estos endpoints requieren los middlewares `verificarSesion` + `verificarRol('admin')`.

| Método | Ruta | Descripción |
| :-: | :--- | :--- |
| `GET` | `/api/admin/resumen` | Totales del sistema: usuarios activos, registros del mes, recomendaciones y novedades publicadas. |
| `GET` | `/api/admin/recomendaciones` | Lista todas las recomendaciones (incluye `Borrador` y `Publicado`). |
| `POST` | `/api/admin/recomendaciones` | Crea una recomendación (opción `notificar_usuarios: true`). |
| `PUT` | `/api/admin/recomendaciones/:id` | Edita categoría, título, descripción o estado. |
| `DELETE` | `/api/admin/recomendaciones/:id` | Elimina una recomendación. |
| `GET` | `/api/admin/novedades` | Lista todas las novedades (`Borrador` y `Publicado`). |
| `POST` | `/api/admin/novedades` | Crea una novedad (opción `notificar_usuarios: true`). |
| `PUT` | `/api/admin/novedades/:id` | Edita título, descripción o estado. |
| `DELETE` | `/api/admin/novedades/:id` | Elimina una novedad. |
| `GET` | `/api/admin/usuarios` | Lista usuarios con búsqueda (`?q=`) y filtro por estado/rol. |
| `PATCH` | `/api/admin/usuarios/:id/estado` | Activa o desactiva una cuenta (bloquea auto-desactivación). |
| `PATCH` | `/api/admin/usuarios/:id/rol` | Cambia el rol de un usuario (`usuario` / `admin`). |
