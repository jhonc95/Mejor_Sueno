# 09. Guía de Diseño UI/UX, Mapa de Pantallas y Accesibilidad

## 1. Sistema de diseño visual

La identidad visual de **Mejor Sueño** transmite calma, claridad y legibilidad nocturna/diurna mediante una paleta de azules serenos sobre superficies limpias, definida de forma centralizada en [css/estilos.css](../css/estilos.css).

### 1.1 Paleta de colores y contraste WCAG
| Variable CSS | Hexadecimal | Uso principal | Contraste estimado |
| :--- | :---: | :--- | :--- |
| `--color-fondo` | `#F5F7FB` | Fondo general de la aplicación | Base clara suave |
| `--color-superficie` | `#FFFFFF` | Tarjetas, formularios y navegación | Base de contenido |
| `--color-primario` | `#1E3A5F` | Encabezado Dashboard, botones primarios, valores clave | `11.5:1` sobre blanco (AAA) |
| `--color-secundario` | `#2F6FED` | Enlaces destacados, estado activo, barras y switches | `4.6:1` sobre blanco (AA) |
| `--color-apoyo` | `#DCEAFB` | Acciones rápidas, notificaciones no leídas, insignias | Fondo de realce suave |
| `--color-texto` | `#1E293B` | Títulos y texto principal | `14.6:1` sobre blanco (AAA) |
| `--color-texto-secundario` | `#6B7280` | Etiquetas, subtítulos y fechas | `4.8:1` sobre blanco (AA) |
| `--color-exito` | `#16A34A` | Indicador de buena calidad y confirmaciones | Apoyo semántico |
| `--color-advertencia` | `#F59E0B` | Indicador de descanso regular y alertas | Apoyo semántico |
| `--color-error` | `#DC2626` | Mensajes de validación y botón de cierre de sesión | `4.8:1` sobre blanco (AA) |

### 1.2 Tipografía y geometría
- **Fuente:** `Inter` (Google Fonts con pesos `400`, `500`, `600`, `700`) y respaldo del sistema (`system-ui, -apple-system, sans-serif`).
- **Radios de borde:** Tarjetas `16px` (`--radio-tarjeta`), campos `10px`, botones y pills `999px` (`--radio-boton`).
- **Sombras:** `0 2px 10px rgba(15, 23, 42, 0.07)` para separar tarjetas del fondo sin sobrecargar la vista.

### 1.3 Comportamiento responsivo (*Mobile-First*)
| Breakpoint | Navegación | Contenedor principal | Grillas |
| :--- | :--- | :--- | :--- |
| `< 360px` | Barra inferior fija (`72px`) | `100%` con padding `20px` | `.resumen-grid-3` apilada (`1fr`) |
| `360px – 899px` | Barra inferior fija (`72px`) | Máximo `480px` centrado | 2 columnas en Dashboard, 3 en Estadísticas |
| `900px – 1199px` | Barra lateral fija (`240px`) | Máximo `720px` centrado | Hasta 4 columnas en `.resumen-grid` |
| `>= 1200px` | Barra lateral fija (`240px`) | Máximo `900px` centrado | Layout amplio legible |

---

## 2. Inventario de pantallas

### 2.1 Pantallas existentes (Fase 1 — Prototipo implementado)
| Archivo | Propósito | Componentes clave |
| :--- | :--- | :--- |
| `index.html` | Bienvenida | `.marca-decorativa`, CTAs a Login y Registro |
| `login.html` | Inicio de sesión | Formulario validado, enlace a recuperación |
| `signup.html` | Registro de cuenta | Validación de correo, longitud y coincidencia de contraseña |
| `forgot-password.html` | Recuperar contraseña | Solicitud de instrucciones por correo |
| `dashboard.html` | Panel principal | Encabezado azul con campana de notificaciones, resumen, sesiones recientes, acciones rápidas y enlaces a Recomendaciones/Novedades |
| `registro.html` | Registro de sueño | Campos fecha/hora, frecuencia cardíaca opcional (30–220 lpm), selector pill de calidad y observaciones |
| `estadisticas.html` | Estadísticas | 3 tarjetas resumen, gráfico de barras semanal proporcional y anillo SVG de calidad |
| `alarmas.html` | Alarmas | Botón `+` con panel desplegable de nueva alarma, lista con interruptores `.switch` |
| `perfil.html` | Perfil | Avatar, datos personales, panel desplegable de edición, accesos adicionales y cierre de sesión |
| `notificaciones.html` | Notificaciones | Botón «Marcar todas como leídas», distinción visual `.no-leida` |
| `recomendaciones.html` | Recomendaciones | Tarjetas `.tarjeta-info` con insignia de categoría |
| `novedades.html` | Novedades | Tarjetas `.tarjeta-info` con insignia `Publicado` |

### 2.2 Pantallas proyectadas (Fases 2–4)
| Vista proyectada | Rol | Descripción funcional |
| :--- | :--- | :--- |
| Sección **Metas y Wearables** (en `perfil.html`) | Usuario | Formulario de meta diaria (horas y horario objetivo) y tarjetas de conexión/sincronización con Google Fit / Fitbit. |
| `admin/panel.html` | Admin | Resumen global con métricas del sistema y accesos a los módulos CRUD. |
| `admin/recomendaciones.html` | Admin | Tabla + formulario modal/desplegable para crear, editar, publicar o eliminar recomendaciones. |
| `admin/novedades.html` | Admin | Tabla + formulario para gestionar novedades y disparar notificaciones. |
| `admin/usuarios.html` | Admin | Buscador, tabla de usuarios, interruptor de cuenta activa/inactiva y selector de rol. |

---

## 3. Catálogo de componentes CSS reutilizables

- **Navegación:** `.app-shell`, `.nav-principal`, `.topbar`, `.btn-atras`, `.encabezado-color`, `.btn-icono-header`.
- **Contenedores:** `.tarjeta`, `.tarjeta-compacta`, `.tarjeta-info`, `.tarjeta-anillo`, `.aviso-demo`.
- **Botones y enlaces:** `.btn-primario`, `.btn-secundario`, `.btn-peligro`, `.btn-pequeno`, `.boton-flotante`, `.accion-rapida`, `.lista-enlaces`.
- **Formularios:** `.campo`, `.campo-fila`, `.grupo-pills`, `.switch`, `.mensaje-error`, `.confirmacion-envio`.
- **Visualización:** `.resumen-grid`, `.resumen-grid-3`, `.grafico-barras`, `.anillo-progreso`, `.punto`, `.insignia`.

---

## 4. Checklist de Accesibilidad (WCAG 2.1 Nivel AA)

- [x] **Idioma declarado:** `<html lang="es">` en todas las vistas.
- [x] **Navegación por teclado:** Enlace `.skip-link` al contenido principal y foco visible de `3px` (`:focus-visible`).
- [x] **Semántica estructural:** Landmarks `<header>`, `<nav>`, `<main>`, `<section>`, `<article>` y jerarquía de encabezados continua (`h1` → `h2`) sin saltos de nivel.
- [x] **Etiquetas y ARIA:** Todos los `input` asociados a `<label for>`, radios agrupados en `<fieldset>`/`<legend>`, `aria-current="page"` en la ruta activa, `aria-hidden="true"` en SVG decorativos y `role="img"` + `aria-label` descriptivo en gráficos.
- [x] **Retroalimentación accesible:** Mensajes de confirmación con `role="status"`, campos inválidos con `aria-invalid="true"` y traslado automático de foco al primer error.
- [x] **Preferencias del usuario:** Regla `@media (prefers-reduced-motion: reduce)` activa en [estilos.css](../css/estilos.css).
