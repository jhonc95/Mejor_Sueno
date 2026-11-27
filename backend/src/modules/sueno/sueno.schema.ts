import { z } from "zod";

const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const HORA_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive("Identificador inválido."),
});

export const filtroSuenoQuerySchema = z
  .object({
    desde: z.string().regex(FECHA_REGEX, "Fecha 'desde' inválida.").optional(),
    hasta: z.string().regex(FECHA_REGEX, "Fecha 'hasta' inválida.").optional(),
  })
  .refine((q) => !q.desde || !q.hasta || q.desde <= q.hasta, {
    message: "La fecha 'desde' no puede ser mayor que 'hasta'.",
    path: ["desde"],
  });

export const registroSuenoSchema = z
  .object({
    fecha: z.string().regex(FECHA_REGEX, "Selecciona una fecha válida (YYYY-MM-DD)."),
    hora_dormir: z.string().regex(HORA_REGEX, "Ingresa una hora de dormir válida (HH:mm)."),
    hora_despertar: z.string().regex(HORA_REGEX, "Ingresa una hora de despertar válida (HH:mm)."),
    frecuencia_cardiaca: z
      .union([
        z.coerce
          .number()
          .int("La frecuencia cardíaca debe ser un número entero.")
          .min(30, "La frecuencia cardíaca debe estar entre 30 y 220 lpm.")
          .max(220, "La frecuencia cardíaca debe estar entre 30 y 220 lpm."),
        z.null(),
      ])
      .optional(),
    calidad_sueno: z.enum(["Mala", "Regular", "Buena", "Excelente"], {
      errorMap: () => ({ message: "Selecciona una calidad del sueño válida." }),
    }),
    observaciones: z
      .string()
      .trim()
      .max(1000, "Las observaciones no pueden superar 1000 caracteres.")
      .nullable()
      .optional(),
  })
  .strict();

export type RegistroSuenoInput = z.infer<typeof registroSuenoSchema>;
export type FiltroSuenoQuery = z.infer<typeof filtroSuenoQuerySchema>;
