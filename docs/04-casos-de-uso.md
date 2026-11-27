# 04. Modelo de Casos de Uso (UML)

## 1. Actores del sistema

| Actor | Tipo | Descripción |
| :--- | :--- | :--- |
| **Visitante** | Primario | Persona no autenticada que puede registrarse, iniciar sesión o recuperar contraseña. |
| **Usuario** | Primario | Persona autenticada con rol `usuario` que gestiona su descanso, metas, alarmas y wearables. |
| **Administrador** | Primario | Persona autenticada con rol `admin` que administra usuarios, recomendaciones y novedades. |
| **Servidor SMTP** | Secundario | Servicio externo encargado de enviar correos de restablecimiento de contraseña. |
| **API Wearable** | Secundario | Servicio externo (Google Fit / Fitbit) que entrega sesiones de sueño y frecuencia cardíaca. |

---

## 2. Diagramas de Casos de Uso

### 2.1 Casos de Uso — Visitante y Usuario Final

```mermaid
flowchart LR
    Visitante(["Visitante"])
    Usuario(["Usuario"])
    SMTP(["Servidor SMTP"])
    Wearable(["API Wearable"])

    subgraph Sistema["Sistema Mejor Sueno"]
        CU01["CU-01: Registrarse"]
        CU02["CU-02: Iniciar sesion"]
        CU03["CU-03: Recuperar contrasena"]
        CU04["CU-04: Consultar Dashboard"]
        CU05["CU-05: Gestionar registros de sueno"]
        CU06["CU-06: Configurar meta de sueno"]
        CU07["CU-07: Consultar estadisticas"]
        CU08["CU-08: Gestionar alarmas"]
        CU09["CU-09: Consultar notificaciones"]
        CU10["CU-10: Consultar recomendaciones y novedades"]
        CU11["CU-11: Actualizar perfil"]
        CU12["CU-12: Vincular y sincronizar wearable"]
    end

    Visitante --> CU01
    Visitante --> CU02
    Visitante --> CU03
    CU03 -.->|usa| SMTP

    Usuario --> CU02
    Usuario --> CU04
    Usuario --> CU05
    Usuario --> CU06
    Usuario --> CU07
    Usuario --> CU08
    Usuario --> CU09
    Usuario --> CU10
    Usuario --> CU11
    Usuario --> CU12
    CU12 -.->|consulta| Wearable
    CU05 -.->|incluye evaluacion| CU06
```

### 2.2 Casos de Uso — Administrador

```mermaid
flowchart LR
    Admin(["Administrador"])

    subgraph PanelAdmin["Modulo Administrativo Mejor Sueno"]
        CU02["CU-02: Iniciar sesion"]
        CU13["CU-13: Gestionar Recomendaciones CRUD"]
        CU14["CU-14: Gestionar Novedades CRUD"]
        CU15["CU-15: Gestionar Usuarios y Roles"]
        CU16["CU-16: Emitir notificacion masiva"]
    end

    Admin --> CU02
    Admin --> CU13
    Admin --> CU14
    Admin --> CU15
    CU13 -.->|extiende al publicar| CU16
    CU14 -.->|extiende al publicar| CU16
```

---

## 3. Especificaciones extendidas de Casos de Uso

### CU-01: Registrar nueva cuenta
| Campo | Detalle |
| :--- | :--- |
| **Actor principal** | Visitante |
| **Requisitos asociados** | RF-01, RN-01, RN-02 |
| **Precondiciones** | El visitante accede a `/signup` sin sesión activa. |
| **Flujo principal** | 1. El visitante ingresa nombre completo, correo, contraseña y confirmación.<br>2. Angular valida campos requeridos, formato de correo, longitud mínima (8) y coincidencia; el backend vuelve a validar con Zod.<br>3. El sistema verifica en PostgreSQL (vía Prisma) que el correo no exista.<br>4. El backend genera el hash con `bcryptjs` y registra el usuario con rol `usuario` y una meta por defecto de 8 horas.<br>5. El sistema emite un JWT en cookie `HttpOnly` y redirige a `/dashboard`. |
| **Flujos alternos / Excepciones** | **A1 — Correo duplicado:** El servidor devuelve HTTP `409` y muestra «Este correo ya se encuentra registrado».<br>**A2 — Datos inválidos:** El formulario resalta los campos con error y mueve el foco al primero inválido. |
| **Postcondiciones** | Existe un nuevo registro en `usuarios` y una meta inicial en `metas_sueno`. |

---

### CU-02: Iniciar sesión
| Campo | Detalle |
| :--- | :--- |
| **Actores** | Visitante / Usuario / Administrador |
| **Requisitos asociados** | RF-02, RF-05, RN-09 |
| **Precondiciones** | El usuario posee una cuenta registrada y en estado `activo`. |
| **Flujo principal** | 1. El actor ingresa correo y contraseña en `/login`.<br>2. El backend busca el usuario por correo mediante Prisma y comprueba `estado = 'activo'`.<br>3. El backend compara el hash de la contraseña mediante `bcryptjs.compare`.<br>4. El sistema firma un JWT con `{ id, rol }`, lo envía en una cookie `HttpOnly` y retorna el perfil básico.<br>5. Angular actualiza el estado de sesión (`AuthService` con Signals) y redirige a `/dashboard` (o a `/admin` si `rol === 'admin'`). |
| **Flujos alternos / Excepciones** | **A1 — Credenciales inválidas:** Se devuelve HTTP `401` con mensaje genérico «Correo o contraseña incorrectos».<br>**A2 — Cuenta inactiva:** Se devuelve HTTP `403` indicando que la cuenta se encuentra desactivada. |
| **Postcondiciones** | Sesión autenticada mediante cookie `HttpOnly` lista para consumir endpoints protegidos. |

---

### CU-03: Recuperar contraseña
| Campo | Detalle |
| :--- | :--- |
| **Actores** | Visitante (primario), Servidor SMTP (secundario) |
| **Requisitos asociados** | RF-04, RN-08 |
| **Precondiciones** | El visitante tiene acceso a su bandeja de correo electrónico. |
| **Flujo principal** | 1. El visitante ingresa su correo en `/forgot-password`.<br>2. Si el correo existe, el backend crea un token aleatorio seguro en `tokens_recuperacion` con expiración a 30 minutos.<br>3. El backend envía un correo vía SMTP con el enlace `/reset-password?token=...`.<br>4. El sistema muestra un mensaje neutro de confirmación (sin revelar si el correo existe o no).<br>5. El usuario abre el enlace, define nueva contraseña y el sistema actualiza el hash y marca el token como usado. |
| **Flujos alternos / Excepciones** | **A1 — Token expirado o ya utilizado:** El sistema devuelve HTTP `400` y solicita generar una nueva petición.<br>**A2 — Fallo SMTP:** Se registra el error en el log del servidor y se informa al usuario que reintente más tarde. |
| **Postcondiciones** | Contraseña actualizada y token invalidado. |

---

### CU-05: Registrar sesión de sueño
| Campo | Detalle |
| :--- | :--- |
| **Actor principal** | Usuario |
| **Requisitos asociados** | RF-10, RF-11, RF-09, RN-03, RN-04, RN-05 |
| **Precondiciones** | El usuario ha iniciado sesión y se encuentra en `/registro`. |
| **Flujo principal** | 1. El usuario selecciona fecha, hora de dormir, hora de despertar y calidad (`Mala`, `Regular`, `Buena`, `Excelente`), y opcionalmente frecuencia cardíaca y observaciones.<br>2. El sistema valida los campos y calcula `duracion_minutos` (manejando cruce de medianoche).<br>3. El backend guarda el registro en `registros_sueno` con `origen_datos = 'manual'`.<br>4. El servicio de metas compara la duración contra la meta activa del usuario (`metas_sueno`) y registra una notificación si alcanzó su meta o si lleva 3 días por debajo.<br>5. El frontend muestra confirmación y actualiza el resumen en el Dashboard y Estadísticas. |
| **Flujos alternos / Excepciones** | **A1 — Frecuencia cardíaca fuera de rango:** Rechaza valores menores a 30 o mayores a 220 lpm.<br>**A2 — Calidad sin seleccionar:** Impide guardar y enfoca el selector de calidad. |
| **Postcondiciones** | Nuevo registro persistido en `registros_sueno` y métricas recalculadas. |

---

### CU-06: Configurar meta personal de sueño
| Campo | Detalle |
| :--- | :--- |
| **Actor principal** | Usuario |
| **Requisitos asociados** | RF-08, RF-09, RN-06 |
| **Precondiciones** | Usuario autenticado. |
| **Flujo principal** | 1. El usuario accede a la sección de metas (desde Perfil o Dashboard).<br>2. Define horas objetivo diarias (ej. `8.0`), hora sugerida de dormir (`22:30`) y hora de despertar (`06:30`).<br>3. El backend valida que las horas objetivo estén entre `4.0` y `12.0` y guarda/actualiza su meta activa en `metas_sueno`.<br>4. El sistema actualiza los indicadores de cumplimiento en Dashboard y Estadísticas. |
| **Flujos alternos** | **A1 — Valor fuera de rango:** Se muestra mensaje «La meta diaria debe estar entre 4 y 12 horas». |
| **Postcondiciones** | Meta activa actualizada en `metas_sueno`. |

---

### CU-07: Consultar estadísticas de sueño
| Campo | Detalle |
| :--- | :--- |
| **Actor principal** | Usuario |
| **Requisitos asociados** | RF-14, RF-15, RF-16, RN-05 |
| **Precondiciones** | Usuario autenticado en `/estadisticas`. |
| **Flujo principal** | 1. El usuario selecciona el rango (7 días por defecto o 30 días).<br>2. El backend consulta `registros_sueno` del usuario en el rango solicitado.<br>3. Calcula promedio de duración, mejor registro, calidad promedio (%) según escala RN-05 y desglose por día.<br>4. Angular renderiza las tarjetas resumen, las barras proporcionales y el anillo SVG de calidad. |
| **Flujos alternos** | **A1 — Sin registros en el periodo:** Muestra indicadores en `0h 00m` / `Sin datos` y un enlace directo a `/registro`. |
| **Postcondiciones** | Información estadística visualizada sin modificar datos. |

---

### CU-08: Gestionar alarmas
| Campo | Detalle |
| :--- | :--- |
| **Actor principal** | Usuario |
| **Requisitos asociados** | RF-17, RF-18 |
| **Precondiciones** | Usuario autenticado en `/alarmas`. |
| **Flujo principal** | 1. El usuario pulsa el botón `+` para desplegar el formulario de nueva alarma.<br>2. Ingresa hora, etiqueta y días de repetición, y guarda.<br>3. El backend persiste la alarma en `alarmas` asociada al `usuario_id`.<br>4. El usuario puede alternar el interruptor (`PATCH /api/alarmas/:id/estado`), editar o eliminar alarmas existentes. |
| **Flujos alternos** | **A1 — Campos incompletos:** El sistema solicita hora y etiqueta antes de enviar la petición. |
| **Postcondiciones** | Lista de alarmas sincronizada con la base de datos. |

---

### CU-12: Vincular y sincronizar dispositivo wearable
| Campo | Detalle |
| :--- | :--- |
| **Actores** | Usuario (primario), API Wearable Google Fit / Fitbit (secundario) |
| **Requisitos asociados** | RF-23, RF-24, RNF-03, RNF-09, RN-10 |
| **Precondiciones** | El usuario está autenticado y posee cuenta en Google Fit o Fitbit. |
| **Flujo principal** | 1. El usuario elige el proveedor (`google_fit` o `fitbit`) y pulsa «Conectar».<br>2. El backend redirige al consentimiento OAuth 2.0 del proveedor con los permisos de lectura de sueño y frecuencia cardíaca.<br>3. Tras aprobar, el proveedor devuelve el código de autorización al callback del backend, que intercambia y guarda los tokens cifrados en `dispositivos_wearable`.<br>4. Cuando el usuario pulsa «Sincronizar ahora», el servicio consulta los últimos 7 días, transforma las sesiones al formato interno y las guarda en `registros_sueno` (`origen_datos = proveedor`) evitando duplicados. |
| **Flujos alternos / Excepciones** | **A1 — Usuario cancela autorización OAuth:** Regresa a Perfil mostrando «Vinculación cancelada».<br>**A2 — Token expirado:** El backend usa el `refresh_token` automáticamente; si falla, solicita reconectar.<br>**A3 — Servicio externo caído:** Muestra aviso no bloqueante y permite continuar con registro manual. |
| **Postcondiciones** | Dispositivo vinculado y registros biométricos sincronizados en `registros_sueno`. |

---

### CU-13 y CU-14: Gestionar Recomendaciones y Novedades (Admin)
| Campo | Detalle |
| :--- | :--- |
| **Actor principal** | Administrador |
| **Requisitos asociados** | RF-25, RF-26, RN-07 |
| **Precondiciones** | Sesión activa con token JWT de rol `admin`. |
| **Flujo principal** | 1. El administrador ingresa al panel administrativo y selecciona «Recomendaciones» o «Novedades».<br>2. Crea o edita un elemento ingresando título, descripción/contenido, categoría (en recomendaciones) y estado (`Borrador` o `Publicado`).<br>3. El backend valida los campos y guarda en `recomendaciones` o `novedades` con el `autor_id` del administrador.<br>4. Si el estado cambia a `Publicado` y se marca «Notificar usuarios», el sistema inserta una notificación en `notificaciones` para los usuarios activos. |
| **Flujos alternos** | **A1 — Usuario sin rol admin:** El middleware `verificarRol('admin')` rechaza con HTTP `403`. |
| **Postcondiciones** | Contenido actualizado y visible para todos los usuarios si está en estado `Publicado`. |

---

### CU-15: Gestionar Usuarios y Roles (Admin)
| Campo | Detalle |
| :--- | :--- |
| **Actor principal** | Administrador |
| **Requisitos asociados** | RF-27, RN-09 |
| **Precondiciones** | Sesión activa con rol `admin`. |
| **Flujo principal** | 1. El administrador consulta la tabla paginada/filtrable de usuarios.<br>2. Puede activar/desactivar una cuenta o cambiar su rol entre `usuario` y `admin`.<br>3. El backend verifica que el administrador no esté desactivando ni degradando su propia cuenta y aplica la actualización en `usuarios`. |
| **Flujos alternos** | **A1 — Intento de auto-desactivación:** El backend responde HTTP `400` con «No puedes desactivar tu propia cuenta administrativa». |
| **Postcondiciones** | Estado o rol del usuario actualizado en PostgreSQL. |
