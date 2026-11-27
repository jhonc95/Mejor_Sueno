import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import type { RespuestaApi, Usuario } from './models';

export interface LoginPayload {
  correo: string;
  contrasena: string;
}

export interface RegistroPayload {
  nombre_completo: string;
  correo: string;
  contrasena: string;
  confirmar_contrasena: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _usuario = signal<Usuario | null>(null);
  private sesionVerificada = false;

  readonly usuario = this._usuario.asReadonly();
  readonly estaAutenticado = computed(() => this._usuario() !== null);
  readonly esAdmin = computed(() => this._usuario()?.rol === 'admin');

  /**
   * Consulta GET /api/auth/me una sola vez para restaurar la sesión al recargar la página.
   */
  async verificarSesion(): Promise<boolean> {
    if (this.sesionVerificada) {
      return this.estaAutenticado();
    }

    try {
      const resp = await firstValueFrom(
        this.http.get<RespuestaApi<{ usuario: Usuario }>>('/api/auth/me'),
      );
      this._usuario.set(resp.datos.usuario);
    } catch {
      this._usuario.set(null);
    } finally {
      this.sesionVerificada = true;
    }

    return this.estaAutenticado();
  }

  async login(payload: LoginPayload): Promise<Usuario> {
    const resp = await firstValueFrom(
      this.http.post<RespuestaApi<{ usuario: Usuario }>>('/api/auth/login', payload),
    );
    this._usuario.set(resp.datos.usuario);
    this.sesionVerificada = true;
    return resp.datos.usuario;
  }

  async registrar(payload: RegistroPayload): Promise<Usuario> {
    const resp = await firstValueFrom(
      this.http.post<RespuestaApi<{ usuario: Usuario }>>('/api/auth/registro', payload),
    );
    this._usuario.set(resp.datos.usuario);
    this.sesionVerificada = true;
    return resp.datos.usuario;
  }

  async cerrarSesion(): Promise<void> {
    try {
      await firstValueFrom(this.http.post('/api/auth/logout', {}));
    } finally {
      this._usuario.set(null);
      this.sesionVerificada = true;
      await this.router.navigateByUrl('/');
    }
  }

  actualizarUsuarioLocal(usuario: Usuario): void {
    this._usuario.set(usuario);
  }

  async solicitarRecuperacion(correo: string): Promise<string> {
    const resp = await firstValueFrom(
      this.http.post<RespuestaApi<null>>('/api/auth/recuperar', { correo }),
    );
    return resp.mensaje;
  }

  async restablecerContrasena(payload: {
    token: string;
    nueva_contrasena: string;
    confirmar_contrasena: string;
  }): Promise<string> {
    const resp = await firstValueFrom(
      this.http.post<RespuestaApi<null>>('/api/auth/restablecer', payload),
    );
    return resp.mensaje;
  }

  extraerMensajeError(err: unknown, respaldo = 'No se pudo completar la operación.'): string {
    if (err instanceof HttpErrorResponse) {
      const cuerpo = err.error as Partial<RespuestaApi<unknown>> | undefined;
      if (cuerpo?.errores?.length) {
        return cuerpo.errores[0].mensaje;
      }
      if (cuerpo?.mensaje) {
        return cuerpo.mensaje;
      }
    }
    return respaldo;
  }
}
