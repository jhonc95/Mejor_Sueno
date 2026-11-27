import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type {
  Alarma,
  CategoriaRecomendacion,
  EstadoPublicacion,
  Notificacion,
  Novedad,
  Recomendacion,
  RespuestaApi,
  ResumenAdmin,
  UsuarioAdmin,
} from './models';

export interface AlarmaPayload {
  hora: string;
  etiqueta: string;
  dias_repeticion: string;
}

export interface RecomendacionPayload {
  categoria: CategoriaRecomendacion;
  titulo: string;
  descripcion: string;
  estado: EstadoPublicacion;
  notificar_usuarios: boolean;
}

export interface NovedadPayload {
  titulo: string;
  descripcion: string;
  estado: EstadoPublicacion;
  notificar_usuarios: boolean;
}

@Injectable({ providedIn: 'root' })
export class ContenidoService {
  private readonly http = inject(HttpClient);

  // Alarmas
  async listarAlarmas(): Promise<Alarma[]> {
    const resp = await firstValueFrom(
      this.http.get<RespuestaApi<{ alarmas: Alarma[] }>>('/api/alarmas'),
    );
    return resp.datos.alarmas;
  }

  async crearAlarma(payload: AlarmaPayload): Promise<Alarma> {
    const resp = await firstValueFrom(
      this.http.post<RespuestaApi<{ alarma: Alarma }>>('/api/alarmas', payload),
    );
    return resp.datos.alarma;
  }

  async actualizarAlarma(id: number, payload: AlarmaPayload): Promise<Alarma> {
    const resp = await firstValueFrom(
      this.http.put<RespuestaApi<{ alarma: Alarma }>>(`/api/alarmas/${id}`, payload),
    );
    return resp.datos.alarma;
  }

  async cambiarEstadoAlarma(id: number, activa: boolean): Promise<Alarma> {
    const resp = await firstValueFrom(
      this.http.patch<RespuestaApi<{ alarma: Alarma }>>(`/api/alarmas/${id}/estado`, { activa }),
    );
    return resp.datos.alarma;
  }

  async eliminarAlarma(id: number): Promise<void> {
    await firstValueFrom(this.http.delete(`/api/alarmas/${id}`));
  }

  // Notificaciones
  async listarNotificaciones(): Promise<Notificacion[]> {
    const resp = await firstValueFrom(
      this.http.get<RespuestaApi<{ notificaciones: Notificacion[] }>>('/api/notificaciones'),
    );
    return resp.datos.notificaciones;
  }

  async marcarLeida(id: number): Promise<void> {
    await firstValueFrom(this.http.patch(`/api/notificaciones/${id}/leer`, {}));
  }

  async marcarTodasLeidas(): Promise<void> {
    await firstValueFrom(this.http.patch('/api/notificaciones/leer-todas', {}));
  }

  // Contenidos públicos
  async listarRecomendaciones(categoria?: CategoriaRecomendacion): Promise<Recomendacion[]> {
    const query = categoria ? `?categoria=${encodeURIComponent(categoria)}` : '';
    const resp = await firstValueFrom(
      this.http.get<RespuestaApi<{ recomendaciones: Recomendacion[] }>>(
        `/api/recomendaciones${query}`,
      ),
    );
    return resp.datos.recomendaciones;
  }

  async listarNovedades(): Promise<Novedad[]> {
    const resp = await firstValueFrom(
      this.http.get<RespuestaApi<{ novedades: Novedad[] }>>('/api/novedades'),
    );
    return resp.datos.novedades;
  }

  // Administración
  async obtenerResumenAdmin(): Promise<ResumenAdmin> {
    const resp = await firstValueFrom(
      this.http.get<RespuestaApi<ResumenAdmin>>('/api/admin/resumen'),
    );
    return resp.datos;
  }

  async listarRecomendacionesAdmin(): Promise<Recomendacion[]> {
    const resp = await firstValueFrom(
      this.http.get<RespuestaApi<{ recomendaciones: Recomendacion[] }>>(
        '/api/admin/recomendaciones',
      ),
    );
    return resp.datos.recomendaciones;
  }

  async guardarRecomendacionAdmin(
    payload: RecomendacionPayload,
    id?: number,
  ): Promise<Recomendacion> {
    const req = id
      ? this.http.put<RespuestaApi<{ recomendacion: Recomendacion }>>(
          `/api/admin/recomendaciones/${id}`,
          payload,
        )
      : this.http.post<RespuestaApi<{ recomendacion: Recomendacion }>>(
          '/api/admin/recomendaciones',
          payload,
        );
    return (await firstValueFrom(req)).datos.recomendacion;
  }

  async eliminarRecomendacionAdmin(id: number): Promise<void> {
    await firstValueFrom(this.http.delete(`/api/admin/recomendaciones/${id}`));
  }

  async listarNovedadesAdmin(): Promise<Novedad[]> {
    const resp = await firstValueFrom(
      this.http.get<RespuestaApi<{ novedades: Novedad[] }>>('/api/admin/novedades'),
    );
    return resp.datos.novedades;
  }

  async guardarNovedadAdmin(payload: NovedadPayload, id?: number): Promise<Novedad> {
    const req = id
      ? this.http.put<RespuestaApi<{ novedad: Novedad }>>(`/api/admin/novedades/${id}`, payload)
      : this.http.post<RespuestaApi<{ novedad: Novedad }>>('/api/admin/novedades', payload);
    return (await firstValueFrom(req)).datos.novedad;
  }

  async eliminarNovedadAdmin(id: number): Promise<void> {
    await firstValueFrom(this.http.delete(`/api/admin/novedades/${id}`));
  }

  async listarUsuariosAdmin(filtro: {
    q?: string;
    estado?: string;
    rol?: string;
  }): Promise<UsuarioAdmin[]> {
    const params = new URLSearchParams();
    if (filtro.q?.trim()) params.set('q', filtro.q.trim());
    if (filtro.estado) params.set('estado', filtro.estado);
    if (filtro.rol) params.set('rol', filtro.rol);
    const qs = params.toString() ? `?${params.toString()}` : '';
    const resp = await firstValueFrom(
      this.http.get<RespuestaApi<{ usuarios: UsuarioAdmin[] }>>(`/api/admin/usuarios${qs}`),
    );
    return resp.datos.usuarios;
  }

  async cambiarEstadoUsuario(id: number, estado: 'activo' | 'inactivo'): Promise<UsuarioAdmin> {
    const resp = await firstValueFrom(
      this.http.patch<RespuestaApi<{ usuario: UsuarioAdmin }>>(`/api/admin/usuarios/${id}/estado`, {
        estado,
      }),
    );
    return resp.datos.usuario;
  }

  async cambiarRolUsuario(id: number, rol: 'usuario' | 'admin'): Promise<UsuarioAdmin> {
    const resp = await firstValueFrom(
      this.http.patch<RespuestaApi<{ usuario: UsuarioAdmin }>>(`/api/admin/usuarios/${id}/rol`, {
        rol,
      }),
    );
    return resp.datos.usuario;
  }
}
