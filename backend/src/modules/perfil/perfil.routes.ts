import { Router } from "express";
import { verificarSesion } from "../../middlewares/auth.middleware.js";
import {
  actualizarPerfilSchema,
  cambiarContrasenaSchema,
  metaSuenoSchema,
} from "./perfil.schema.js";
import {
  actualizarPerfil,
  cambiarContrasena,
  guardarMetaActiva,
  obtenerMetaActiva,
  obtenerPerfil,
} from "./perfil.service.js";

export const perfilRouter = Router();
perfilRouter.use(verificarSesion);

perfilRouter.get("/", async (req, res) => {
  const usuario = await obtenerPerfil(req.usuario!.id);
  res.json({ ok: true, mensaje: "Perfil consultado.", datos: { usuario } });
});

perfilRouter.put("/", async (req, res) => {
  const datos = actualizarPerfilSchema.parse(req.body);
  const usuario = await actualizarPerfil(req.usuario!.id, datos);
  res.json({ ok: true, mensaje: "Perfil actualizado correctamente.", datos: { usuario } });
});

perfilRouter.put("/contrasena", async (req, res) => {
  const datos = cambiarContrasenaSchema.parse(req.body);
  await cambiarContrasena(req.usuario!.id, datos);
  res.json({ ok: true, mensaje: "Contraseña actualizada correctamente.", datos: null });
});

export const metasRouter = Router();
metasRouter.use(verificarSesion);

metasRouter.get("/activa", async (req, res) => {
  const meta = await obtenerMetaActiva(req.usuario!.id);
  res.json({ ok: true, mensaje: "Meta activa consultada.", datos: { meta } });
});

metasRouter.put("/activa", async (req, res) => {
  const datos = metaSuenoSchema.parse(req.body);
  const meta = await guardarMetaActiva(req.usuario!.id, datos);
  res.json({ ok: true, mensaje: "Meta de sueño actualizada.", datos: { meta } });
});
