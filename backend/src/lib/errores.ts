export interface DetalleError {
  campo?: string;
  mensaje: string;
}

/**
 * Error controlado de aplicación con código HTTP explícito.
 */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly errores: DetalleError[] = [],
  ) {
    super(message);
    this.name = "AppError";
  }
}
