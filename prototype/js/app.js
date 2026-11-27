/* ==========================================================
   Mejor Sueño — Interacciones y validaciones de frontend
   Nota: estas validaciones son demostrativas para la etapa de
   maquetación. La autenticación y el guardado real de datos
   se implementarán posteriormente mediante el backend
   (Node.js + Express) y la base de datos MySQL.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  marcarEnlaceActivo();
  activarValidacionFormularios();
  activarSelectorCalidad();
  activarGestionAlarmas();
  activarEdicionPerfil();
  activarNotificaciones();
});

/**
 * Marca con aria-current="page" el enlace de navegación que
 * corresponde al archivo HTML actual, para reforzar la
 * accesibilidad y la orientación del usuario dentro de la app.
 */
function marcarEnlaceActivo() {
  const ruta = window.location.pathname.split("/").pop() || "index.html";
  const pagina = ruta.split("?")[0].split("#")[0];
  document.querySelectorAll(".nav-principal a").forEach((enlace) => {
    const destino = enlace.getAttribute("href");
    if (destino === pagina) {
      enlace.setAttribute("aria-current", "page");
    } else {
      enlace.removeAttribute("aria-current");
    }
  });
}

/**
 * Valida un campo individual (requerido, formato de correo,
 * longitud mínima, rango numérico y coincidencia de contraseña).
 */
function validarCampo(campo) {
  const contenedor = campo.closest(".campo");
  if (!contenedor) return true;

  const mensaje = contenedor.querySelector(".mensaje-error");
  if (mensaje && !mensaje.dataset.textoOriginal) {
    mensaje.dataset.textoOriginal = mensaje.textContent;
  }

  const valor = campo.value.trim();
  let error = "";

  if (campo.hasAttribute("required") && !valor) {
    error = mensaje?.dataset.textoOriginal || "Este campo es obligatorio.";
  } else if (valor && campo.type === "email") {
    const patronCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!patronCorreo.test(valor)) {
      error = "Ingresa un correo electrónico válido.";
    }
  } else if (valor && campo.minLength > 0 && valor.length < campo.minLength) {
    error = `Debe tener al menos ${campo.minLength} caracteres.`;
  } else if (valor && campo.type === "number") {
    const numero = Number(valor);
    const min = campo.min !== "" ? Number(campo.min) : null;
    const max = campo.max !== "" ? Number(campo.max) : null;
    if (Number.isNaN(numero) || (min !== null && numero < min) || (max !== null && numero > max)) {
      error =
        min !== null && max !== null
          ? `Ingresa un valor entre ${min} y ${max}.`
          : min !== null
            ? `Ingresa un valor mayor o igual a ${min}.`
            : "Ingresa un número válido.";
    }
  }

  const idCoincidencia = campo.getAttribute("data-coincide");
  if (!error && idCoincidencia) {
    const objetivo = document.getElementById(idCoincidencia);
    if (objetivo && campo.value !== objetivo.value) {
      error = "Las contraseñas no coinciden.";
    }
  }

  if (error) {
    contenedor.classList.add("con-error");
    campo.setAttribute("aria-invalid", "true");
    if (mensaje) mensaje.textContent = error;
    return false;
  }

  contenedor.classList.remove("con-error");
  campo.removeAttribute("aria-invalid");
  if (mensaje && mensaje.dataset.textoOriginal) {
    mensaje.textContent = mensaje.dataset.textoOriginal;
  }
  return true;
}

/**
 * Valida un grupo de botones de radio requerido (fieldset[data-requerido]).
 */
function validarGrupoRadio(fieldset) {
  const seleccionado = fieldset.querySelector("input[type='radio']:checked");
  if (!seleccionado) {
    fieldset.classList.add("con-error");
    return false;
  }
  fieldset.classList.remove("con-error");
  return true;
}

/**
 * Validación demostrativa de formularios (login, registro de
 * usuario, recuperación de contraseña, registro de sueño).
 */
function activarValidacionFormularios() {
  document.querySelectorAll("form[data-validar]").forEach((form) => {
    const campos = form.querySelectorAll("input:not([type='radio']), select, textarea");

    // Limpia el estado de error al corregir el campo
    campos.forEach((campo) => {
      campo.addEventListener("input", () => {
        if (campo.closest(".campo")?.classList.contains("con-error")) {
          validarCampo(campo);
        }
      });
    });

    form.querySelectorAll("fieldset[data-requerido] input[type='radio']").forEach((radio) => {
      radio.addEventListener("change", () => {
        const fieldset = radio.closest("fieldset[data-requerido]");
        if (fieldset) fieldset.classList.remove("con-error");
      });
    });

    form.addEventListener("submit", (evento) => {
      evento.preventDefault();
      let valido = true;
      let primerInvalido = null;

      campos.forEach((campo) => {
        if (!validarCampo(campo)) {
          valido = false;
          if (!primerInvalido) primerInvalido = campo;
        }
      });

      form.querySelectorAll("fieldset[data-requerido]").forEach((fieldset) => {
        if (!validarGrupoRadio(fieldset)) {
          valido = false;
          if (!primerInvalido) {
            primerInvalido = fieldset.querySelector("input[type='radio']");
          }
        }
      });

      const confirmacion = form.querySelector(".confirmacion-envio");
      const destino = form.getAttribute("data-redirigir");

      if (valido) {
        if (confirmacion) {
          confirmacion.hidden = false;
          confirmacion.focus();
        }
        form.dispatchEvent(new CustomEvent("formulario:valido"));
        if (destino) {
          setTimeout(() => {
            window.location.href = destino;
          }, 500);
        } else if (!form.hasAttribute("data-sin-reset")) {
          form.reset();
          form.querySelectorAll(".grupo-pills input:checked").forEach((r) => (r.checked = false));
          form.querySelectorAll(".grupo-pills label.seleccionada").forEach((l) => l.classList.remove("seleccionada"));
        }
      } else {
        if (confirmacion) confirmacion.hidden = true;
        if (primerInvalido) primerInvalido.focus();
      }
    });
  });
}

/**
 * Refuerza visualmente la selección de calidad del sueño en el
 * formulario de Registro de sueño (grupo de opciones tipo pill).
 */
function activarSelectorCalidad() {
  document.querySelectorAll(".grupo-pills input[type='radio']").forEach((input) => {
    input.addEventListener("change", () => {
      const grupo = input.closest(".grupo-pills");
      if (!grupo) return;
      grupo.querySelectorAll("label").forEach((l) => l.classList.remove("seleccionada"));
      if (input.checked) {
        grupo.querySelector(`label[for="${input.id}"]`)?.classList.add("seleccionada");
      }
    });
  });
}

/**
 * Limpia los estados visuales y atributos ARIA de error de un formulario.
 */
function limpiarErroresFormulario(form) {
  form.querySelectorAll(".con-error").forEach((el) => el.classList.remove("con-error"));
  form.querySelectorAll("[aria-invalid='true']").forEach((el) => el.removeAttribute("aria-invalid"));
  form.querySelectorAll(".mensaje-error").forEach((mensaje) => {
    if (mensaje.dataset.textoOriginal) {
      mensaje.textContent = mensaje.dataset.textoOriginal;
    }
  });
}

/**
 * Permite abrir el formulario de nueva alarma y agregar alarmas
 * demostrativas a la lista en alarmas.html.
 */
function activarGestionAlarmas() {
  const botonAbrir = document.getElementById("btn-nueva-alarma");
  const contenedorForm = document.getElementById("panel-nueva-alarma");
  const botonCancelar = document.getElementById("btn-cancelar-alarma");
  const form = document.getElementById("form-nueva-alarma");
  const lista = document.getElementById("lista-alarmas");

  if (!botonAbrir || !contenedorForm || !form || !lista) return;

  const alternarFormulario = (mostrar) => {
    contenedorForm.hidden = !mostrar;
    botonAbrir.setAttribute("aria-expanded", String(mostrar));
    if (mostrar) {
      document.getElementById("alarma-hora")?.focus();
    }
  };

  botonAbrir.addEventListener("click", () => {
    alternarFormulario(contenedorForm.hidden);
  });

  botonCancelar?.addEventListener("click", () => {
    form.reset();
    limpiarErroresFormulario(form);
    alternarFormulario(false);
  });

  form.addEventListener("formulario:valido", () => {
    const horaRaw = document.getElementById("alarma-hora").value;
    const nombre = document.getElementById("alarma-nombre").value.trim();
    const dias = document.getElementById("alarma-dias").value.trim() || "Todos los días";

    const [hh, mm] = horaRaw.split(":").map(Number);
    const sufijo = hh >= 12 ? "PM" : "AM";
    const hora12 = hh % 12 === 0 ? 12 : hh % 12;
    const horaFormateada = `${hora12}:${String(mm).padStart(2, "0")} ${sufijo}`;
    const idSwitch = `alarma-${Date.now()}`;

    const item = document.createElement("li");
    item.className = "fila";

    const info = document.createElement("div");
    const pHora = document.createElement("p");
    pHora.className = "hora-alarma";
    pHora.textContent = horaFormateada;

    const pNombre = document.createElement("p");
    pNombre.className = "nombre-alarma";
    pNombre.textContent = nombre;

    const pDias = document.createElement("p");
    pDias.className = "dias-alarma";
    pDias.textContent = dias;

    info.append(pHora, pNombre, pDias);

    const switchWrap = document.createElement("span");
    switchWrap.className = "switch";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = idSwitch;
    checkbox.checked = true;
    checkbox.setAttribute("aria-label", `Activar o desactivar la alarma ${nombre}`);

    const rail = document.createElement("span");
    rail.className = "rail";
    rail.setAttribute("aria-hidden", "true");

    switchWrap.append(checkbox, rail);
    item.append(info, switchWrap);
    lista.prepend(item);

    form.reset();
    alternarFormulario(false);
  });
}

/**
 * Permite editar de forma demostrativa los datos del usuario en perfil.html.
 */
function activarEdicionPerfil() {
  const botonEditar = document.getElementById("btn-editar-perfil");
  const panelEditar = document.getElementById("panel-editar-perfil");
  const botonCancelar = document.getElementById("btn-cancelar-perfil");
  const form = document.getElementById("form-editar-perfil");

  if (!botonEditar || !panelEditar || !form) return;

  const nombreTexto = document.getElementById("perfil-nombre-texto");
  const correoTexto = document.getElementById("perfil-correo-texto");
  const nacimientoTexto = document.getElementById("perfil-nacimiento-texto");

  const inputNombre = document.getElementById("perfil-input-nombre");
  const inputCorreo = document.getElementById("perfil-input-correo");
  const inputNacimiento = document.getElementById("perfil-input-nacimiento");
  const estado = document.getElementById("estado-perfil");

  const alternarEdicion = (mostrar) => {
    panelEditar.hidden = !mostrar;
    botonEditar.setAttribute("aria-expanded", String(mostrar));
    if (mostrar) {
      limpiarErroresFormulario(form);
      inputNombre.value = nombreTexto.textContent.trim();
      inputCorreo.value = correoTexto.textContent.trim();
      const partesFecha = nacimientoTexto.textContent.trim().split("/");
      if (partesFecha.length === 3) {
        const [dia, mes, anio] = partesFecha;
        inputNacimiento.value = `${anio}-${mes}-${dia}`;
      }
      inputNombre.focus();
    }
  };

  botonEditar.addEventListener("click", () => {
    alternarEdicion(panelEditar.hidden);
  });

  botonCancelar?.addEventListener("click", () => {
    limpiarErroresFormulario(form);
    alternarEdicion(false);
  });

  form.addEventListener("formulario:valido", () => {
    nombreTexto.textContent = inputNombre.value.trim();
    correoTexto.textContent = inputCorreo.value.trim();
    if (inputNacimiento.value) {
      const [anio, mes, dia] = inputNacimiento.value.split("-");
      nacimientoTexto.textContent = `${dia}/${mes}/${anio}`;
    }
    alternarEdicion(false);
    if (estado) {
      estado.hidden = false;
      estado.focus();
    }
  });
}

/**
 * Permite marcar notificaciones individuales o todas como leídas
 * en notificaciones.html.
 */
function activarNotificaciones() {
  const lista = document.querySelector(".lista-notificaciones");
  const botonTodas = document.getElementById("btn-marcar-leidas");
  if (!lista) return;

  const marcarComoLeida = (fila) => {
    fila.classList.remove("no-leida");
    const estado = fila.querySelector(".estado-lectura");
    if (estado) estado.textContent = "(Leída)";
  };

  lista.querySelectorAll(".fila").forEach((fila) => {
    fila.addEventListener("click", () => {
      marcarComoLeida(fila);
    });
  });

  botonTodas?.addEventListener("click", () => {
    lista.querySelectorAll(".fila.no-leida").forEach((fila) => {
      marcarComoLeida(fila);
    });
  });
}
