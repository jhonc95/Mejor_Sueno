import { z } from "zod";

const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const HORA_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const actualizarPerfilSchema = z
  .object({
    nombre_completo: z
      .string()
      .trim()
      .min(2, "El nombre debe tener al menos 2 caracteres.")
      .max(120, "El nombre no puede superar 120 caracteres."),
    correo: z
      .string()
      .trim()
      .toLowerCase()
      .email("Ingresa un correo electrónico válido.")
      .max(150),
    fecha_nacimiento: z
      .string()
      .regex(FECHA_REGEX, "Formato de fecha inválido (YYYY-MM-DD).")
      .nullable()
      .optional(),
  })
  .strict();

export const cambiarContrasenaSchema = z
  .object({
    contrasena_actual: z.string().min(1, "Ingresa tu contraseña actual."),
    nueva_contrasena: z
      .string()
      .min(8, "La nueva contraseña debe tener al menos 8 caracteres.")
      .max(100),
    confirmar_contrasena: z.string(),
  })
  .strict()
  .refine((d) => d.nueva_contrasena === d.confirmar_contrasena, {
    message: "Las contraseñas nuevas no coinciden.",
    path: ["confirmar_contrasena"],
  });

export const metaSuenoSchema = z
  .object({
    horas_objetivo: z.coerce
      .number()
      .min(4, "La meta diaria debe estar entre 4 y 12 horas.")
      .max(12, "La meta diaria debe estar entre 4 y 12 horas."),
    hora_dormir_objetivo: z
      .string()
      .regex(HORA_REGEX, "Hora de dormir inválida (HH:mm).")
      .nullable()
      .optional(),
    hora_despertar_objetivo: z
      .string()
      .regex(HORA_REGEX, "Hora de despertar inválida (HH:mm).")
      .nullable()
      .optional(),
  })
  .strict();

export type ActualizarPerfilInput = z.infer<typeof actualizarPerfilSchema>;
export type CambiarContrasenaInput = z.infer<typeof cambiarContrasenaSchema>;
export type MetaSuenoInput = z.infer<typeof metaSuenoSchema>;
