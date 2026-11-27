import { Router } from "express";
import { verificarSesion } from "../../middlewares/auth.middleware.js";
import { idParamSchema } from "../sueno/sueno.schema.js";
import {
  listarNotificaciones,
  marcarNotificacionLeida,
  marcarTodasLeidas,
} from "./notificaciones.service.js";

export const notificacionesRouter = Router();
notificacionesRouter.use(verificarSesion);

notificacionesRouter.get("/", async (req, res) => {
  const notificaciones = await listarNotificaciones(req.usuario!.id);
  res.json({ ok: true, mensaje: "Notificaciones consultadas.", datos: { notificaciones } });
});

notificacionesRouter.patch("/leer-todas", async (req, res) => {
  const actualizadas = await marcarTodasLeidas(req.usuario!.id);
  res.json({
    ok: true,
    mensaje: "Todas las notificaciones fueron marcadas como leídas.",
    datos: { actualizadas },
  });
});

notificacionesRouter.patch("/:id/leer", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  await marcarNotificacionLeida(req.usuario!.id, id);
  res.json({ ok: true, mensaje: "Notificación marcada como leída.", datos: null });
});
