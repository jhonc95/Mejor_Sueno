import { Router } from "express";
import { verificarSesion } from "../../middlewares/auth.middleware.js";
import { idParamSchema } from "../sueno/sueno.schema.js";
import { alarmaSchema, estadoAlarmaSchema } from "./alarmas.schema.js";
import {
  actualizarAlarma,
  cambiarEstadoAlarma,
  crearAlarma,
  eliminarAlarma,
  listarAlarmas,
} from "./alarmas.service.js";

export const alarmasRouter = Router();
alarmasRouter.use(verificarSesion);

alarmasRouter.get("/", async (req, res) => {
  const alarmas = await listarAlarmas(req.usuario!.id);
  res.json({ ok: true, mensaje: "Alarmas consultadas.", datos: { alarmas } });
});

alarmasRouter.post("/", async (req, res) => {
  const datos = alarmaSchema.parse(req.body);
  const alarma = await crearAlarma(req.usuario!.id, datos);
  res.status(201).json({ ok: true, mensaje: "Alarma creada.", datos: { alarma } });
});

alarmasRouter.put("/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const datos = alarmaSchema.parse(req.body);
  const alarma = await actualizarAlarma(req.usuario!.id, id, datos);
  res.json({ ok: true, mensaje: "Alarma actualizada.", datos: { alarma } });
});

alarmasRouter.patch("/:id/estado", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const { activa } = estadoAlarmaSchema.parse(req.body);
  const alarma = await cambiarEstadoAlarma(req.usuario!.id, id, activa);
  res.json({ ok: true, mensaje: "Estado de alarma actualizado.", datos: { alarma } });
});

alarmasRouter.delete("/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  await eliminarAlarma(req.usuario!.id, id);
  res.json({ ok: true, mensaje: "Alarma eliminada.", datos: null });
});
