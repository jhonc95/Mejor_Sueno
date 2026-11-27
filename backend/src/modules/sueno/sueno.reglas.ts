export type Calidad = "Mala" | "Regular" | "Buena" | "Excelente";

const PUNTAJE_CALIDAD: Record<Calidad, number> = {
  Mala: 25,
  Regular: 50,
  Buena: 75,
  Excelente: 100,
};

function aMinutos(hora: string): number {
  const [hh, mm] = hora.split(":").map(Number);
  return hh * 60 + mm;
}

/**
 * RN-03: Calcula minutos dormidos entre horaDormir y horaDespertar (HH:mm).
 * Si horaDespertar <= horaDormir, asume cruce de medianoche (+1440 min).
 */
export function calcularDuracionMinutos(horaDormir: string, horaDespertar: string): number {
  const inicio = aMinutos(horaDormir);
  const fin = aMinutos(horaDespertar);
  return fin <= inicio ? fin + 1440 - inicio : fin - inicio;
}

export function formatearDuracion(minutos: number): string {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return `${horas}h ${String(resto).padStart(2, "0")}m`;
}

/**
 * RN-05: Calcula el porcentaje promedio de calidad (Mala=25, Regular=50, Buena=75, Excelente=100).
 */
export function calcularPorcentajeCalidad(calidades: Calidad[]): number {
  if (calidades.length === 0) return 0;
  const total = calidades.reduce((acc, c) => acc + PUNTAJE_CALIDAD[c], 0);
  return Math.round(total / calidades.length);
}

export function obtenerEtiquetaCalidad(porcentaje: number): Calidad | "Sin datos" {
  if (porcentaje <= 0) return "Sin datos";
  if (porcentaje >= 88) return "Excelente";
  if (porcentaje >= 63) return "Buena";
  if (porcentaje >= 38) return "Regular";
  return "Mala";
}

/**
 * RN-06: Evalúa el cumplimiento frente a la meta diaria en horas (por defecto 8h).
 */
export function evaluarCumplimientoMeta(duracionMinutos: number, horasObjetivo = 8) {
  const objetivoMinutos = horasObjetivo * 60;
  const porcentaje = Number(((duracionMinutos / objetivoMinutos) * 100).toFixed(1));
  return {
    meta_cumplida: duracionMinutos >= objetivoMinutos,
    porcentaje_meta: porcentaje,
  };
}
