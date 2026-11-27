import crypto from "node:crypto";
import { env } from "../config/env.js";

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

function obtenerClaveAes(): Buffer {
  const semilla = env.WEARABLE_ENCRYPTION_KEY ?? env.JWT_SECRET;
  return crypto.createHash("sha256").update(semilla).digest();
}

/**
 * Cifra texto sensible (ej. tokens OAuth de wearables) con AES-256-GCM.
 * Formato resultante: iv_hex:tag_hex:contenido_hex
 */
export function cifrarTexto(textoPlano: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", obtenerClaveAes(), iv);
  const cifrado = Buffer.concat([cipher.update(textoPlano, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${cifrado.toString("hex")}`;
}

export function descifrarTexto(carga: string): string {
  const partes = carga.split(":");
  if (partes.length !== 3) {
    throw new Error("Formato de texto cifrado inválido.");
  }
  const [ivHex, tagHex, dataHex] = partes;
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    obtenerClaveAes(),
    Buffer.from(ivHex, "hex"),
  );
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  const plano = Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]);
  return plano.toString("utf8");
}
