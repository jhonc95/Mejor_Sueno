import { z } from "zod";

const HORA_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const alarmaSchema = z
  .object({
    hora: z.string().regex(HORA_REGEX, "Ingresa una hora válida (HH:mm)."),
    etiqueta: z
      .string()
      .trim()
      .min(1, "Ingresa un nombre para la alarma.")
      .max(80, "La etiqueta no puede superar 80 caracteres."),
    dias_repeticion: z
      .string()
      .trim()
      .max(40, "Los días no pueden superar 40 caracteres.")
      .optional()
      .transform((v) => v || "Todos los días"),
    activa: z.boolean().optional(),
  })
  .strict();

export const estadoAlarmaSchema = z
  .object({
    activa: z.boolean(),
  })
  .strict();

export type AlarmaInput = z.infer<typeof alarmaSchema>;
