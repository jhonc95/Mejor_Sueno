import { Router } from "express";
import { verificarSesion } from "../../middlewares/auth.middleware.js";
import {
  filtroSuenoQuerySchema,
  idParamSchema,
  registroSuenoSchema,
} from "./sueno.schema.js";
import {
  actualizarRegistro,
  crearRegistro,
  eliminarRegistro,
  listarRegistros,
} from "./sueno.service.js";

export const suenoRouter = Router();
suenoRouter.use(verificarSesion);

suenoRouter.get("/", async (req, res) => {
  const filtro = filtroSuenoQuerySchema.parse(req.query);
  const registros = await listarRegistros(req.usuario!.id, filtro);
  res.json({ ok: true, mensaje: "Registros consultados.", datos: { registros } });
});

suenoRouter.post("/", async (req, res) => {
  const datos = registroSuenoSchema.parse(req.body);
  const resultado = await crearRegistro(req.usuario!.id, datos);
  res.status(201).json({
    ok: true,
    mensaje: "Registro de sueño guardado correctamente.",
    datos: resultado,
  });
});

suenoRouter.put("/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const datos = registroSuenoSchema.parse(req.body);
  const resultado = await actualizarRegistro(req.usuario!.id, id, datos);
  res.json({
    ok: true,
    mensaje: "Registro de sueño actualizado.",
    datos: resultado,
  });
});

suenoRouter.delete("/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  await eliminarRegistro(req.usuario!.id, id);
  res.json({ ok: true, mensaje: "Registro eliminado correctamente.", datos: null });
});
