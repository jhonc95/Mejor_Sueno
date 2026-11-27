import { z } from "zod";

export const registroSchema = z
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
    contrasena: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres.")
      .max(100),
    confirmar_contrasena: z.string(),
  })
  .strict()
  .refine((datos) => datos.contrasena === datos.confirmar_contrasena, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmar_contrasena"],
  });

export const loginSchema = z
  .object({
    correo: z
      .string()
      .trim()
      .toLowerCase()
      .email("Ingresa un correo electrónico válido."),
    contrasena: z.string().min(1, "Ingresa tu contraseña."),
  })
  .strict();

export type RegistroInput = z.infer<typeof registroSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
