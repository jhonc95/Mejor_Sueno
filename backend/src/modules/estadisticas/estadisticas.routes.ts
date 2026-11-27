import { Router } from "express";
import { z } from "zod";
import { verificarSesion } from "../../middlewares/auth.middleware.js";
import { obtenerDashboard, obtenerEstadisticas } from "./estadisticas.service.js";

const diasQuerySchema = z.object({
  dias: z
    .enum(["7", "30"])
    .default("7")
    .transform((v) => Number(v) as 7 | 30),
});

export const dashboardRouter = Router();
dashboardRouter.use(verificarSesion);

dashboardRouter.get("/", async (req, res) => {
  const datos = await obtenerDashboard(req.usuario!.id);
  res.json({ ok: true, mensaje: "Dashboard consultado.", datos });
});

export const estadisticasRouter = Router();
estadisticasRouter.use(verificarSesion);

estadisticasRouter.get("/", async (req, res) => {
  const { dias } = diasQuerySchema.parse(req.query);
  const datos = await obtenerEstadisticas(req.usuario!.id, dias);
  res.json({ ok: true, mensaje: "Estadísticas consultadas.", datos });
});
