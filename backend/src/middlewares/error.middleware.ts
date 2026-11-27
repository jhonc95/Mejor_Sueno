import { Prisma } from "@prisma/client";
import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../lib/errores.js";

/**
 * Centraliza todas las respuestas de error en un formato JSON uniforme.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ZodError) {
    const errores = err.issues.map((issue) => ({
      campo: issue.path.join(".") || undefined,
      mensaje: issue.message,
    }));
    res.status(400).json({
      ok: false,
      mensaje: "Revisa los datos enviados.",
      errores,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      ok: false,
      mensaje: err.message,
      errores: err.errores,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    res.status(409).json({
      ok: false,
      mensaje: "Ya existe un registro con ese valor único.",
      errores: [],
    });
    return;
  }

  console.error("[error]", err);
  res.status(500).json({
    ok: false,
    mensaje: "Ocurrió un error interno en el servidor.",
    errores: [],
  });
}
