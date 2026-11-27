import { Router } from "express";
import { env } from "../../config/env.js";
import { verificarSesion } from "../../middlewares/auth.middleware.js";
import { proveedorParamSchema } from "./wearables.schema.js";
import {
  desconectarWearable,
  iniciarConexionWearable,
  listarWearables,
  procesarCallbackOAuth,
  sincronizarWearable,
} from "./wearables.service.js";

export const wearablesRouter = Router();

// Callback OAuth público (validado mediante el parámetro state firmado con JWT)
wearablesRouter.get("/:proveedor/callback", async (req, res) => {
  const { proveedor } = proveedorParamSchema.parse(req.params);
  const code = typeof req.query.code === "string" ? req.query.code : "";
  const state = typeof req.query.state === "string" ? req.query.state : "";

  if (!code || !state) {
    res.redirect(`${env.FRONTEND_URL}/perfil?wearable=cancelado`);
    return;
  }

  await procesarCallbackOAuth(proveedor, code, state);
  res.redirect(`${env.FRONTEND_URL}/perfil?wearable=conectado`);
});

wearablesRouter.use(verificarSesion);

wearablesRouter.get("/", async (req, res) => {
  const dispositivos = await listarWearables(req.usuario!.id);
  res.json({ ok: true, mensaje: "Dispositivos consultados.", datos: { dispositivos } });
});

wearablesRouter.get("/:proveedor/conectar", async (req, res) => {
  const { proveedor } = proveedorParamSchema.parse(req.params);
  const resultado = await iniciarConexionWearable(req.usuario!.id, proveedor);
  res.json({
    ok: true,
    mensaje:
      resultado.modo === "oauth"
        ? "Redirige al usuario a la URL de autorización."
        : "Dispositivo vinculado en modo demostración.",
    datos: resultado,
  });
});

wearablesRouter.post("/:proveedor/sincronizar", async (req, res) => {
  const { proveedor } = proveedorParamSchema.parse(req.params);
  const resumen = await sincronizarWearable(req.usuario!.id, proveedor);
  res.json({
    ok: true,
    mensaje: `Sincronización completada (${resumen.creados} nuevos, ${resumen.actualizados} actualizados).`,
    datos: resumen,
  });
});

wearablesRouter.delete("/:proveedor", async (req, res) => {
  const { proveedor } = proveedorParamSchema.parse(req.params);
  await desconectarWearable(req.usuario!.id, proveedor);
  res.json({ ok: true, mensaje: "Dispositivo desvinculado.", datos: null });
});
