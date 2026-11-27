import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ContenidoService } from '../../core/contenido.service';
import type { UsuarioAdmin } from '../../core/models';

@Component({
  selector: 'app-admin-usuarios',
  imports: [DatePipe, FormsModule, RouterLink],
  template: `
    <header class="topbar">
      <a class="btn-atras" routerLink="/admin" aria-label="Volver al panel administrativo">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </a>
      <h1>Gestión de usuarios</h1>
    </header>

    <main id="contenido-principal" class="contenido">
      @if (error()) {
        <p class="alerta-error" role="alert">{{ error() }}</p>
      }
      @if (mensajeOk()) {
        <p class="confirmacion-envio mb-16" role="status">{{ mensajeOk() }}</p>
      }

      <section class="tarjeta mb-16" aria-label="Filtros de búsqueda">
        <div class="campo">
          <label for="buscar-usuario">Buscar por nombre o correo</label>
          <input
            id="buscar-usuario"
            type="search"
            [(ngModel)]="busqueda"
            (keyup.enter)="cargar()"
            placeholder="Ej. Jhon o correo@ejemplo.com"
          />
        </div>
        <div class="campo-fila">
          <div class="campo">
            <label for="filtro-rol">Rol</label>
            <select id="filtro-rol" [(ngModel)]="filtroRol" (change)="cargar()">
              <option value="">Todos</option>
              <option value="usuario">Usuario</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div class="campo">
            <label for="filtro-estado">Estado</label>
            <select id="filtro-estado" [(ngModel)]="filtroEstado" (change)="cargar()">
              <option value="">Todos</option>
              <option value="activo">Activos</option>
              <option value="inactivo">Inactivos</option>
            </select>
          </div>
        </div>
        <button class="btn btn-primario" type="button" (click)="cargar()">Buscar</button>
      </section>

      @if (cargando()) {
        <p class="texto-secundario">Cargando usuarios...</p>
      } @else if (usuarios().length === 0) {
        <section class="tarjeta">
          <p class="texto-secundario">No se encontraron usuarios con esos filtros.</p>
        </section>
      } @else {
        <ul class="lista-sesiones">
          @for (u of usuarios(); track u.id) {
            <li class="fila fila-entre">
              <div>
                <p class="fila-titulo">
                  {{ u.nombre_completo }}
                  @if (esMiCuenta(u.id)) {
                    <span class="insignia">Tú</span>
                  }
                </p>
                <p class="fila-subtitulo">{{ u.correo }}</p>
                <p class="fila-meta">
                  Registro: {{ u.fecha_registro | date: 'dd/MM/yyyy' }} ·
                  <span class="insignia" [class.exito]="u.estado === 'activo'">{{ u.estado }}</span>
                </p>
              </div>

              <div class="acciones-fila">
                <select
                  class="select-compacto"
                  [ngModel]="u.rol"
                  [disabled]="esMiCuenta(u.id)"
                  [attr.aria-label]="'Rol de ' + u.nombre_completo"
                  (ngModelChange)="cambiarRol(u, $event)"
                >
                  <option value="usuario">usuario</option>
                  <option value="admin">admin</option>
                </select>
                <button
                  type="button"
                  class="btn btn-pequeno"
                  [class.btn-peligro]="u.estado === 'activo'"
                  [class.btn-secundario]="u.estado === 'inactivo'"
                  [disabled]="esMiCuenta(u.id)"
                  (click)="alternarEstado(u)"
                >
                  {{ u.estado === 'activo' ? 'Desactivar' : 'Activar' }}
                </button>
              </div>
            </li>
          }
        </ul>
      }
    </main>
  `,
})
export class AdminUsuariosComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly contenido = inject(ContenidoService);

  protected readonly usuarios = signal<UsuarioAdmin[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');
  protected readonly mensajeOk = signal('');

  protected busqueda = '';
  protected filtroRol = '';
  protected filtroEstado = '';

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  protected esMiCuenta(id: number): boolean {
    return this.auth.usuario()?.id === id;
  }

  protected async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set('');
    try {
      this.usuarios.set(
        await this.contenido.listarUsuariosAdmin({
          q: this.busqueda,
          rol: this.filtroRol || undefined,
          estado: this.filtroEstado || undefined,
        }),
      );
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo cargar la lista de usuarios.'));
    } finally {
      this.cargando.set(false);
    }
  }

  protected async alternarEstado(u: UsuarioAdmin): Promise<void> {
    this.error.set('');
    this.mensajeOk.set('');
    const nuevoEstado = u.estado === 'activo' ? 'inactivo' : 'activo';
    try {
      const actualizado = await this.contenido.cambiarEstadoUsuario(u.id, nuevoEstado);
      this.usuarios.update((l) => l.map((x) => (x.id === actualizado.id ? actualizado : x)));
      this.mensajeOk.set(`Cuenta de ${actualizado.nombre_completo} marcada como ${nuevoEstado}.`);
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo cambiar el estado.'));
    }
  }

  protected async cambiarRol(u: UsuarioAdmin, nuevoRol: 'usuario' | 'admin'): Promise<void> {
    this.error.set('');
    this.mensajeOk.set('');
    try {
      const actualizado = await this.contenido.cambiarRolUsuario(u.id, nuevoRol);
      this.usuarios.update((l) => l.map((x) => (x.id === actualizado.id ? actualizado : x)));
      this.mensajeOk.set(`Rol de ${actualizado.nombre_completo} actualizado a ${nuevoRol}.`);
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo actualizar el rol.'));
      await this.cargar();
    }
  }
}
