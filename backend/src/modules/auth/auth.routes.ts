import { Router } from "express";
import { env } from "../../config/env.js";
import { opcionesCookieSesion } from "../../lib/jwt.js";
import { verificarSesion } from "../../middlewares/auth.middleware.js";
import {
  loginSchema,
  recuperarSchema,
  registroSchema,
  restablecerSchema,
} from "./auth.schema.js";
import {
  iniciarSesion,
  obtenerUsuarioActual,
  registrarUsuario,
  restablecerContrasena,
  solicitarRecuperacion,
} from "./auth.service.js";

export const authRouter = Router();

authRouter.post("/registro", async (req, res) => {
  const datos = registroSchema.parse(req.body);
  const { token, usuario } = await registrarUsuario(datos);

  res.cookie(env.COOKIE_NAME, token, opcionesCookieSesion);
  res.status(201).json({
    ok: true,
    mensaje: "Cuenta creada correctamente.",
    datos: { usuario },
  });
});

authRouter.post("/login", async (req, res) => {
  const datos = loginSchema.parse(req.body);
  const { token, usuario } = await iniciarSesion(datos);

  res.cookie(env.COOKIE_NAME, token, opcionesCookieSesion);
  res.json({
    ok: true,
    mensaje: "Inicio de sesión exitoso.",
    datos: { usuario },
  });
});

authRouter.get("/me", verificarSesion, async (req, res) => {
  const usuario = await obtenerUsuarioActual(req.usuario!.id);
  res.json({
    ok: true,
    mensaje: "Sesión activa.",
    datos: { usuario },
  });
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie(env.COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
  });
  res.json({
    ok: true,
    mensaje: "Sesión cerrada correctamente.",
    datos: null,
  });
});

authRouter.post("/recuperar", async (req, res) => {
  const datos = recuperarSchema.parse(req.body);
  await solicitarRecuperacion(datos);
  res.json({
    ok: true,
    mensaje: "Si el correo está registrado, enviaremos instrucciones para restablecer tu contraseña.",
    datos: null,
  });
});

authRouter.post("/restablecer", async (req, res) => {
  const datos = restablecerSchema.parse(req.body);
  await restablecerContrasena(datos);
  res.json({
    ok: true,
    mensaje: "Contraseña restablecida correctamente. Ya puedes iniciar sesión.",
    datos: null,
  });
});
