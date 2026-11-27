/**
 * Utilidades para convertir entre strings ISO (YYYY-MM-DD / HH:mm) y objetos Date UTC
 * compatibles con columnas DATE y TIME de PostgreSQL en Prisma.
 */

export function aFechaUtc(yyyyMmDd: string): Date {
  return new Date(`${yyyyMmDd}T00:00:00.000Z`);
}

export function aHoraUtc(hhMm: string): Date {
  const normalizada = hhMm.length === 5 ? `${hhMm}:00` : hhMm;
  return new Date(`1970-01-01T${normalizada}.000Z`);
}

export function formatearFechaIso(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

export function formatearHoraHHmm(hora: Date): string {
  return hora.toISOString().slice(11, 16);
}

export function restarDiasUtc(base: Date, dias: number): Date {
  const copia = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate()));
  copia.setUTCDate(copia.getUTCDate() - dias);
  return copia;
}

const LETRAS_DIA = ["D", "L", "M", "X", "J", "V", "S"];

export function letraDiaSemana(fecha: Date): string {
  return LETRAS_DIA[fecha.getUTCDay()];
}
