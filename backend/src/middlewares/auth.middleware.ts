import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { AppError } from "../lib/errores.js";
import { verificarToken, type SesionPayload } from "../lib/jwt.js";

// Extiende el tipo Request de Express con el usuario autenticado
declare global {
  namespace Express {
    interface Request {
      usuario?: SesionPayload;
    }
  }
}

/**
 * Extrae y valida el JWT desde la cookie HttpOnly (o cabecera Bearer en pruebas API).
 */
export function verificarSesion(req: Request, _res: Response, next: NextFunction): void {
  const cookieToken = req.cookies?.[env.COOKIE_NAME] as string | undefined;
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : undefined;
  const token = cookieToken ?? bearerToken;

  if (!token) {
    throw new AppError(401, "Debes iniciar sesión para acceder a este recurso.");
  }

  try {
    req.usuario = verificarToken(token);
    next();
  } catch {
    throw new AppError(401, "Tu sesión expiró o no es válida.");
  }
}

/**
 * Restringe el acceso a uno o más roles autorizados (ej. verificarRol("admin")).
 */
export function verificarRol(...rolesPermitidos: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.usuario) {
      throw new AppError(401, "Sesión no autenticada.");
    }
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      throw new AppError(403, "No tienes permisos para realizar esta acción.");
    }
    next();
  };
}
