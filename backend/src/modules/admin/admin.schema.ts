import { z } from "zod";

export const recomendacionAdminSchema = z
  .object({
    categoria: z.enum(["Hábito", "Rutina", "Entorno"], {
      errorMap: () => ({ message: "Selecciona una categoría válida." }),
    }),
    titulo: z.string().trim().min(3, "El título debe tener al menos 3 caracteres.").max(150),
    descripcion: z.string().trim().min(10, "La descripción debe tener al menos 10 caracteres."),
    estado: z.enum(["Borrador", "Publicado"]).default("Borrador"),
    notificar_usuarios: z.boolean().optional().default(false),
  })
  .strict();

export const novedadAdminSchema = z
  .object({
    titulo: z.string().trim().min(3, "El título debe tener al menos 3 caracteres.").max(150),
    descripcion: z.string().trim().min(10, "La descripción debe tener al menos 10 caracteres."),
    estado: z.enum(["Borrador", "Publicado"]).default("Borrador"),
    notificar_usuarios: z.boolean().optional().default(false),
  })
  .strict();

export const filtroUsuariosSchema = z.object({
  q: z.string().trim().max(120).optional(),
  estado: z.enum(["activo", "inactivo"]).optional(),
  rol: z.enum(["usuario", "admin"]).optional(),
});

export const estadoUsuarioSchema = z
  .object({
    estado: z.enum(["activo", "inactivo"]),
  })
  .strict();

export const rolUsuarioSchema = z
  .object({
    rol: z.enum(["usuario", "admin"]),
  })
  .strict();

export type RecomendacionAdminInput = z.infer<typeof recomendacionAdminSchema>;
export type NovedadAdminInput = z.infer<typeof novedadAdminSchema>;
export type FiltroUsuariosInput = z.infer<typeof filtroUsuariosSchema>;
