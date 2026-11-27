import type { CookieOptions } from "express";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";

export interface SesionPayload {
  id: number;
  rol: string;
}

export function firmarToken(payload: SesionPayload): string {
  const opciones: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };
  return jwt.sign(payload, env.JWT_SECRET, opciones);
}

export function verificarToken(token: string): SesionPayload {
  return jwt.verify(token, env.JWT_SECRET) as SesionPayload;
}

/**
 * Cookie HttpOnly para proteger el JWT frente a XSS y evitar manejo manual en el cliente.
 */
export const opcionesCookieSesion: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: env.NODE_ENV === "production",
  path: "/",
  maxAge: 24 * 60 * 60 * 1000,
};
