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
