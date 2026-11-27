import { CategoriaRecomendacion, EstadoPublicacion } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { verificarSesion } from "../../middlewares/auth.middleware.js";

export type CategoriaTexto = "Hábito" | "Rutina" | "Entorno";

export const CATEGORIA_A_PRISMA: Record<CategoriaTexto, CategoriaRecomendacion> = {
  Hábito: CategoriaRecomendacion.Habito,
  Rutina: CategoriaRecomendacion.Rutina,
  Entorno: CategoriaRecomendacion.Entorno,
};

export const PRISMA_A_CATEGORIA: Record<CategoriaRecomendacion, CategoriaTexto> = {
  [CategoriaRecomendacion.Habito]: "Hábito",
  [CategoriaRecomendacion.Rutina]: "Rutina",
  [CategoriaRecomendacion.Entorno]: "Entorno",
};

const filtroCategoriaSchema = z.object({
  categoria: z.enum(["Hábito", "Rutina", "Entorno"]).optional(),
});

export const recomendacionesRouter = Router();
recomendacionesRouter.use(verificarSesion);

recomendacionesRouter.get("/", async (req, res) => {
  const { categoria } = filtroCategoriaSchema.parse(req.query);

  const lista = await prisma.recomendacion.findMany({
    where: {
      estado: EstadoPublicacion.Publicado,
      ...(categoria ? { categoria: CATEGORIA_A_PRISMA[categoria] } : {}),
    },
    orderBy: [{ fechaPublicacion: "desc" }, { id: "desc" }],
  });

  res.json({
    ok: true,
    mensaje: "Recomendaciones consultadas.",
    datos: {
      recomendaciones: lista.map((r) => ({
        id: r.id,
        categoria: PRISMA_A_CATEGORIA[r.categoria],
        titulo: r.titulo,
        descripcion: r.descripcion,
        estado: r.estado,
        fecha_publicacion: r.fechaPublicacion?.toISOString() ?? r.creadoEn.toISOString(),
      })),
    },
  });
});

export const novedadesRouter = Router();
novedadesRouter.use(verificarSesion);

novedadesRouter.get("/", async (_req, res) => {
  const lista = await prisma.novedad.findMany({
    where: { estado: EstadoPublicacion.Publicado },
    orderBy: [{ fechaPublicacion: "desc" }, { id: "desc" }],
  });

  res.json({
    ok: true,
    mensaje: "Novedades consultadas.",
    datos: {
      novedades: lista.map((n) => ({
        id: n.id,
        titulo: n.titulo,
        descripcion: n.descripcion,
        estado: n.estado,
        fecha_publicacion: n.fechaPublicacion?.toISOString() ?? n.creadoEn.toISOString(),
      })),
    },
  });
});
