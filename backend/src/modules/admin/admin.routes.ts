import { Router } from "express";
import { verificarRol, verificarSesion } from "../../middlewares/auth.middleware.js";
import { idParamSchema } from "../sueno/sueno.schema.js";
import { novedadAdminSchema, recomendacionAdminSchema } from "./admin.schema.js";
import {
  actualizarNovedadAdmin,
  actualizarRecomendacionAdmin,
  crearNovedadAdmin,
  crearRecomendacionAdmin,
  eliminarNovedadAdmin,
  eliminarRecomendacionAdmin,
  listarNovedadesAdmin,
  listarRecomendacionesAdmin,
  obtenerResumenAdmin,
} from "./admin.service.js";

export const adminRouter = Router();
adminRouter.use(verificarSesion, verificarRol("admin"));

adminRouter.get("/resumen", async (_req, res) => {
  const resumen = await obtenerResumenAdmin();
  res.json({ ok: true, mensaje: "Resumen administrativo consultado.", datos: resumen });
});

// CRUD Recomendaciones
adminRouter.get("/recomendaciones", async (_req, res) => {
  const recomendaciones = await listarRecomendacionesAdmin();
  res.json({ ok: true, mensaje: "Recomendaciones consultadas.", datos: { recomendaciones } });
});

adminRouter.post("/recomendaciones", async (req, res) => {
  const datos = recomendacionAdminSchema.parse(req.body);
  const recomendacion = await crearRecomendacionAdmin(req.usuario!.id, datos);
  res.status(201).json({ ok: true, mensaje: "Recomendación creada.", datos: { recomendacion } });
});

adminRouter.put("/recomendaciones/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const datos = recomendacionAdminSchema.parse(req.body);
  const recomendacion = await actualizarRecomendacionAdmin(id, datos);
  res.json({ ok: true, mensaje: "Recomendación actualizada.", datos: { recomendacion } });
});

adminRouter.delete("/recomendaciones/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  await eliminarRecomendacionAdmin(id);
  res.json({ ok: true, mensaje: "Recomendación eliminada.", datos: null });
});

// CRUD Novedades
adminRouter.get("/novedades", async (_req, res) => {
  const novedades = await listarNovedadesAdmin();
  res.json({ ok: true, mensaje: "Novedades consultadas.", datos: { novedades } });
});

adminRouter.post("/novedades", async (req, res) => {
  const datos = novedadAdminSchema.parse(req.body);
  const novedad = await crearNovedadAdmin(req.usuario!.id, datos);
  res.status(201).json({ ok: true, mensaje: "Novedad creada.", datos: { novedad } });
});

adminRouter.put("/novedades/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const datos = novedadAdminSchema.parse(req.body);
  const novedad = await actualizarNovedadAdmin(id, datos);
  res.json({ ok: true, mensaje: "Novedad actualizada.", datos: { novedad } });
});

adminRouter.delete("/novedades/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  await eliminarNovedadAdmin(id);
  res.json({ ok: true, mensaje: "Novedad eliminada.", datos: null });
});
