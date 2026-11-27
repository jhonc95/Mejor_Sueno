# 05. Diagramas de Flujo de Procesos y Mapa de Navegación

## 1. Mapa de navegación del aplicativo (Sitemap)

Muestra cómo se conectan las rutas de la aplicación SPA en **Angular** (equivalentes a las 12 pantallas del prototipo de Fase 1 más restablecimiento de clave y el Panel Administrativo).

```mermaid
flowchart TD
    Inicio["/ (Bienvenida)"]
    Login["/login (Iniciar sesion)"]
    Signup["/signup (Crear cuenta)"]
    Forgot["/forgot-password (Recuperar contrasena)"]
    Reset["/reset-password (Restablecer clave)"]

    Dashboard["/dashboard (Panel principal)"]
    Registro["/registro (Registro de sueno)"]
    Estadisticas["/estadisticas (Estadisticas)"]
    Alarmas["/alarmas (Alarmas)"]
    Perfil["/perfil (Perfil, Metas y Wearables)"]

    Notif["/notificaciones (Notificaciones)"]
    Recom["/recomendaciones (Recomendaciones)"]
    Nov["/novedades (Novedades)"]

    AdminDash["/admin (Panel Admin)"]
    AdminRecom["/admin/recomendaciones (CRUD Recomendaciones)"]
    AdminNov["/admin/novedades (CRUD Novedades)"]
    AdminUsers["/admin/usuarios (Gestion de Usuarios)"]

    Inicio --> Login
    Inicio --> Signup
    Login --> Forgot
    Login --> Signup
    Signup --> Login
    Forgot --> Reset
    Reset --> Login

    Login -->|Rol usuario| Dashboard
    Signup -->|Rol usuario| Dashboard
    Login -->|Rol admin| AdminDash

    Dashboard <--> Registro
    Dashboard <--> Estadisticas
    Dashboard <--> Alarmas
    Dashboard <--> Perfil

    Dashboard --> Notif
    Dashboard --> Recom
    Dashboard --> Nov
    Perfil --> Notif
    Perfil --> Recom
    Perfil --> Nov
    Perfil -->|Cerrar sesion| Inicio

    AdminDash --> AdminRecom
    AdminDash --> AdminNov
    AdminDash --> AdminUsers
    AdminDash -->|Cerrar sesion| Inicio
```

---

## 2. Flujo de Autenticación y Recuperación de Contraseña

```mermaid
flowchart TD
    A(["Inicio"]) --> B{"Tiene cuenta?"}
    B -->|No| C["Ir a /signup y llenar formulario"]
    C --> D{"Datos validos (Zod) y correo unico?"}
    D -->|No| E["Mostrar errores en campos"]
    E --> C
    D -->|Si| F["Hash contrasena bcrypt + Crear usuario y meta default"]
    F --> G["Emitir JWT en cookie HttpOnly y abrir /dashboard"]

    B -->|Si| H["Ingresar correo y contrasena en /login"]
    H --> I{"Olvido contrasena?"}
    I -->|Si| J["Ingresar correo en /forgot-password"]
    J --> K["Generar token 30 min y enviar SMTP"]
    K --> L["Usuario abre /reset-password y cambia contrasena"]
    L --> H

    I -->|No| M{"Credenciales validas y cuenta activa?"}
    M -->|No| N["Mostrar error 401 o 403"]
    N --> H
    M -->|Si| O{"Rol del usuario"}
    O -->|usuario| G
    O -->|admin| P["Emitir JWT en cookie HttpOnly y abrir /admin"]
```

---

## 3. Flujo de Registro de Sueño y Evaluación de Meta

Incluye el cálculo de duración cuando la sesión cruza la medianoche y la evaluación automática contra la meta diaria configurada.

```mermaid
flowchart TD
    A(["Usuario abre /registro"]) --> B["Ingresa fecha, hora dormir, hora despertar, calidad, lpm opcional y notas"]
    B --> C{"Validacion Angular y Zod OK?"}
    C -->|No| D["Mostrar mensajes de error y enfocar primer campo invalido"]
    D --> B
    C -->|Si| E{"hora_despertar menor o igual a hora_dormir?"}
    E -->|Si| F["Sumar 1440 min para cruce de medianoche"]
    E -->|No| G["Restar hora_despertar menos hora_dormir"]
    F --> H["Calcular duracion_minutos"]
    G --> H
    H --> I["Insertar registro en tabla registros_sueno"]
    I --> J["Consultar meta activa en metas_sueno"]
    J --> K{"duracion_minutos mayor o igual a meta?"}
    K -->|Si| L["Marcar meta cumplida y crear notificacion positiva"]
    K -->|No| M["Calcular porcentaje faltante de la meta"]
    L --> N["Retornar 201 Created y actualizar Dashboard y Estadisticas"]
    M --> N
```

---

## 4. Flujo de Integración y Sincronización con Wearables

Describe el flujo OAuth 2.0 y la importación tolerante a fallos desde Google Fit o Fitbit.

```mermaid
flowchart TD
    A(["Usuario pulsa Sincronizar wearable"]) --> B{"Existe dispositivo vinculado en BD?"}
    B -->|No| C["Iniciar flujo OAuth 2.0 con Google Fit o Fitbit"]
    C --> D{"Usuario autoriza permisos?"}
    D -->|No| E["Mostrar aviso: Vinculacion cancelada"]
    D -->|Si| F["Guardar tokens cifrados en dispositivos_wearable"]
    F --> G["Consultar API externa ultimos 7 dias"]

    B -->|Si| H{"Access token vigente?"}
    H -->|No| I["Solicitar nuevo token con refresh_token"]
    I --> J{"Renovacion exitosa?"}
    J -->|No| K["Marcar estado expirado y pedir reconectar"]
    J -->|Si| G
    H -->|Si| G

    G --> L{"API externa respondio OK?"}
    L -->|No| M["Mostrar aviso de error externo y sugerir registro manual"]
    L -->|Si| N["Normalizar sesiones de sueno y lpm promedio"]
    N --> O{"Existe registro misma fecha y mismo origen?"}
    O -->|Si| P["Actualizar registro wearable existente"]
    O -->|No| Q["Insertar nuevo registro sin tocar registros manuales"]
    P --> R["Actualizar ultima_sincronizacion y mostrar resumen"]
    Q --> R
```

---

## 5. Flujo Administrativo de Publicación de Contenidos (CRUD)

```mermaid
flowchart TD
    A(["Admin accede al Panel Administrativo"]) --> B{"Token JWT valido y rol admin?"}
    B -->|No| C["Rechazar con HTTP 403 Forbidden"]
    B -->|Si| D["Elegir modulo: Recomendaciones, Novedades o Usuarios"]
    D --> E["Crear o editar Recomendacion o Novedad"]
    E --> F{"Estado seleccionado"}
    F -->|Borrador| G["Guardar solo visible para Admin"]
    F -->|Publicado| H["Guardar visible para todos los usuarios"]
    H --> I{"Notificar usuarios activos?"}
    I -->|Si| J["Insertar alertas en tabla notificaciones"]
    I -->|No| K["Finalizar operacion"]
    J --> K
```
