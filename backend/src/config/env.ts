import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  FRONTEND_URL: z.string().url().default("http://localhost:4200"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL es obligatorio"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET debe tener al menos 16 caracteres"),
  JWT_EXPIRES_IN: z.string().default("24h"),
  COOKIE_NAME: z.string().default("ms_token"),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().default("Mejor Sueño <no-reply@mejorsueno.local>"),
  WEARABLE_ENCRYPTION_KEY: z.string().min(16).optional(),
  GOOGLE_FIT_CLIENT_ID: z.string().optional(),
  GOOGLE_FIT_CLIENT_SECRET: z.string().optional(),
  GOOGLE_FIT_REDIRECT_URI: z.string().url().optional(),
  FITBIT_CLIENT_ID: z.string().optional(),
  FITBIT_CLIENT_SECRET: z.string().optional(),
  FITBIT_REDIRECT_URI: z.string().url().optional(),
});

// Valores por defecto solo para desarrollo/pruebas cuando aún no existe .env
const parsed = envSchema.safeParse({
  PORT: process.env.PORT,
  NODE_ENV: process.env.NODE_ENV,
  FRONTEND_URL: process.env.FRONTEND_URL,
  DATABASE_URL:
    process.env.DATABASE_URL ??
    "postgresql://postgres:postgres@localhost:5432/mejor_sueno?schema=public",
  JWT_SECRET:
    process.env.JWT_SECRET ??
    "clave_desarrollo_local_reemplazar_en_produccion_2026",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
  COOKIE_NAME: process.env.COOKIE_NAME,
  SMTP_HOST: process.env.SMTP_HOST || undefined,
  SMTP_PORT: process.env.SMTP_PORT || undefined,
  SMTP_USER: process.env.SMTP_USER || undefined,
  SMTP_PASS: process.env.SMTP_PASS || undefined,
  SMTP_FROM: process.env.SMTP_FROM || undefined,
  WEARABLE_ENCRYPTION_KEY: process.env.WEARABLE_ENCRYPTION_KEY || undefined,
  GOOGLE_FIT_CLIENT_ID: process.env.GOOGLE_FIT_CLIENT_ID || undefined,
  GOOGLE_FIT_CLIENT_SECRET: process.env.GOOGLE_FIT_CLIENT_SECRET || undefined,
  GOOGLE_FIT_REDIRECT_URI: process.env.GOOGLE_FIT_REDIRECT_URI || undefined,
  FITBIT_CLIENT_ID: process.env.FITBIT_CLIENT_ID || undefined,
  FITBIT_CLIENT_SECRET: process.env.FITBIT_CLIENT_SECRET || undefined,
  FITBIT_REDIRECT_URI: process.env.FITBIT_REDIRECT_URI || undefined,
});

if (!parsed.success) {
  console.error("Variables de entorno inválidas:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
