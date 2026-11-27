import crypto from "node:crypto";

/**
 * Genera un token aleatorio seguro en hexadecimal (64 caracteres).
 */
export function generarTokenAleatorio(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

/**
 * Calcula el hash SHA-256 para almacenar tokens temporales sin guardar el valor plano.
 */
export function hashSha256(valor: string): string {
  return crypto.createHash("sha256").update(valor).digest("hex");
}
