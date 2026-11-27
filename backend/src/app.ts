import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import { adminRouter } from "./modules/admin/admin.routes.js";
import { alarmasRouter } from "./modules/alarmas/alarmas.routes.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { novedadesRouter, recomendacionesRouter } from "./modules/contenido/contenido.routes.js";
import { dashboardRouter, estadisticasRouter } from "./modules/estadisticas/estadisticas.routes.js";
import { notificacionesRouter } from "./modules/notificaciones/notificaciones.routes.js";
import { metasRouter, perfilRouter } from "./modules/perfil/perfil.routes.js";
import { suenoRouter } from "./modules/sueno/sueno.routes.js";
import { wearablesRouter } from "./modules/wearables/wearables.routes.js";

export const app = express();

app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, mensaje: "API Mejor Sueño operativa." });
});

app.use("/api/auth", authRouter);
app.use("/api/perfil", perfilRouter);
app.use("/api/metas", metasRouter);
app.use("/api/sueno", suenoRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/estadisticas", estadisticasRouter);
app.use("/api/alarmas", alarmasRouter);
app.use("/api/notificaciones", notificacionesRouter);
app.use("/api/recomendaciones", recomendacionesRouter);
app.use("/api/novedades", novedadesRouter);
app.use("/api/wearables", wearablesRouter);
app.use("/api/admin", adminRouter);

app.use((_req, res) => {
  res.status(404).json({
    ok: false,
    mensaje: "Ruta no encontrada.",
    errores: [],
  });
});

app.use(errorHandler);
