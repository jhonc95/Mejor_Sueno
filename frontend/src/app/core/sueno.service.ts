import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type {
  CalidadSueno,
  DashboardDatos,
  DispositivoWearable,
  EstadisticasDatos,
  MetaSueno,
  ProveedorWearable,
  RegistroSueno,
  RespuestaApi,
  Usuario,
} from './models';

export interface RegistroSuenoPayload {
  fecha: string;
  hora_dormir: string;
  hora_despertar: string;
  frecuencia_cardiaca: number | null;
  calidad_sueno: CalidadSueno;
  observaciones: string | null;
}

export interface ResultadoGuardadoSueno {
  registro: RegistroSueno;
  meta_cumplida: boolean;
  porcentaje_meta: number;
}

export interface ActualizarPerfilPayload {
  nombre_completo: string;
  correo: string;
  fecha_nacimiento: string | null;
}

export interface CambiarContrasenaPayload {
  contrasena_actual: string;
  nueva_contrasena: string;
  confirmar_contrasena: string;
}

export interface MetaSuenoPayload {
  horas_objetivo: number;
  hora_dormir_objetivo: string | null;
  hora_despertar_objetivo: string | null;
}

@Injectable({ providedIn: 'root' })
export class SuenoService {
  private readonly http = inject(HttpClient);

  async obtenerDashboard(): Promise<DashboardDatos> {
    const resp = await firstValueFrom(this.http.get<RespuestaApi<DashboardDatos>>('/api/dashboard'));
    return resp.datos;
  }

  async listarRegistros(): Promise<RegistroSueno[]> {
    const resp = await firstValueFrom(
      this.http.get<RespuestaApi<{ registros: RegistroSueno[] }>>('/api/sueno'),
    );
    return resp.datos.registros;
  }

  async crearRegistro(payload: RegistroSuenoPayload): Promise<ResultadoGuardadoSueno> {
    const resp = await firstValueFrom(
      this.http.post<RespuestaApi<ResultadoGuardadoSueno>>('/api/sueno', payload),
    );
    return resp.datos;
  }

  async actualizarRegistro(
    id: number,
    payload: RegistroSuenoPayload,
  ): Promise<ResultadoGuardadoSueno> {
    const resp = await firstValueFrom(
      this.http.put<RespuestaApi<ResultadoGuardadoSueno>>(`/api/sueno/${id}`, payload),
    );
    return resp.datos;
  }

  async eliminarRegistro(id: number): Promise<void> {
    await firstValueFrom(this.http.delete(`/api/sueno/${id}`));
  }

  async obtenerEstadisticas(dias: 7 | 30): Promise<EstadisticasDatos> {
    const resp = await firstValueFrom(
      this.http.get<RespuestaApi<EstadisticasDatos>>(`/api/estadisticas?dias=${dias}`),
    );
    return resp.datos;
  }

  async actualizarPerfil(payload: ActualizarPerfilPayload): Promise<Usuario> {
    const resp = await firstValueFrom(
      this.http.put<RespuestaApi<{ usuario: Usuario }>>('/api/perfil', payload),
    );
    return resp.datos.usuario;
  }

  async cambiarContrasena(payload: CambiarContrasenaPayload): Promise<void> {
    await firstValueFrom(this.http.put('/api/perfil/contrasena', payload));
  }

  async obtenerMetaActiva(): Promise<MetaSueno> {
    const resp = await firstValueFrom(
      this.http.get<RespuestaApi<{ meta: MetaSueno }>>('/api/metas/activa'),
    );
    return resp.datos.meta;
  }

  async guardarMetaActiva(payload: MetaSuenoPayload): Promise<MetaSueno> {
    const resp = await firstValueFrom(
      this.http.put<RespuestaApi<{ meta: MetaSueno }>>('/api/metas/activa', payload),
    );
    return resp.datos.meta;
  }

  async listarWearables(): Promise<DispositivoWearable[]> {
    const resp = await firstValueFrom(
      this.http.get<RespuestaApi<{ dispositivos: DispositivoWearable[] }>>('/api/wearables'),
    );
    return resp.datos.dispositivos;
  }

  async conectarWearable(proveedor: ProveedorWearable): Promise<{
    modo: 'oauth' | 'sandbox';
    url_autorizacion: string | null;
  }> {
    const resp = await firstValueFrom(
      this.http.get<RespuestaApi<{ modo: 'oauth' | 'sandbox'; url_autorizacion: string | null }>>(
        `/api/wearables/${proveedor}/conectar`,
      ),
    );
    return resp.datos;
  }

  async sincronizarWearable(proveedor: ProveedorWearable): Promise<string> {
    const resp = await firstValueFrom(
      this.http.post<RespuestaApi<unknown>>(`/api/wearables/${proveedor}/sincronizar`, {}),
    );
    return resp.mensaje;
  }

  async desconectarWearable(proveedor: ProveedorWearable): Promise<void> {
    await firstValueFrom(this.http.delete(`/api/wearables/${proveedor}`));
  }
}
