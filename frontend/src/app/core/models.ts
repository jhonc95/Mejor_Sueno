export type CalidadSueno = 'Mala' | 'Regular' | 'Buena' | 'Excelente';

export interface Usuario {
  id: number;
  nombre_completo: string;
  correo: string;
  rol: 'usuario' | 'admin' | string;
  fecha_nacimiento: string | null;
  fecha_registro: string;
}

export interface RespuestaApi<T> {
  ok: boolean;
  mensaje: string;
  datos: T;
  errores?: Array<{ campo?: string; mensaje: string }>;
}

export interface MetaSueno {
  id: number | null;
  horas_objetivo: number;
  hora_dormir_objetivo: string | null;
  hora_despertar_objetivo: string | null;
}

export interface RegistroSueno {
  id: number;
  fecha: string;
  hora_dormir: string;
  hora_despertar: string;
  duracion_minutos: number;
  duracion_formateada: string;
  frecuencia_cardiaca: number | null;
  calidad_sueno: CalidadSueno;
  origen_datos: string;
  observaciones: string | null;
}

export interface DashboardDatos {
  ultima_sesion: (RegistroSueno & { meta_cumplida: boolean; porcentaje_meta: number }) | null;
  promedio_semanal_minutos: number;
  promedio_semanal_formateado: string;
  meta: MetaSueno;
  sesiones_recientes: RegistroSueno[];
  notificaciones_no_leidas: number;
}

export interface PuntoSerieDiaria {
  dia: string;
  fecha: string;
  minutos: number;
  horas: number;
  es_mejor: boolean;
}

export interface EstadisticasDatos {
  periodo_dias: 7 | 30;
  total_registros: number;
  promedio_minutos: number;
  promedio_formateado: string;
  mejor_registro_minutos: number;
  mejor_registro_formateado: string;
  calidad_promedio_porcentaje: number;
  calidad_etiqueta: string;
  serie_diaria: PuntoSerieDiaria[];
}

export function clasePuntoCalidad(calidad: CalidadSueno): 'exito' | 'advertencia' | 'error' {
  if (calidad === 'Excelente' || calidad === 'Buena') return 'exito';
  if (calidad === 'Regular') return 'advertencia';
  return 'error';
}
