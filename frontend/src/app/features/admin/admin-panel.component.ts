import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ContenidoService } from '../../core/contenido.service';
import type { ResumenAdmin } from '../../core/models';

@Component({
  selector: 'app-admin-panel',
  imports: [RouterLink],
  template: `
    <header class="topbar"><h1>Panel administrativo</h1></header>

    <main id="contenido-principal" class="contenido">
      @if (error()) {
        <p class="alerta-error" role="alert">{{ error() }}</p>
      }

      @if (resumen(); as r) {
        <section class="tarjeta" aria-labelledby="titulo-metricas">
          <h2 id="titulo-metricas" class="titulo-tarjeta">Resumen del sistema</h2>
          <div class="resumen-grid">
            <div>
              <p class="etiqueta">Usuarios activos</p>
              <p class="valor">{{ r.usuarios_activos }}</p>
            </div>
            <div>
              <p class="etiqueta">Registros (30d)</p>
              <p class="valor">{{ r.registros_mes }}</p>
            </div>
            <div>
              <p class="etiqueta">Recomendaciones</p>
              <p class="valor">{{ r.recomendaciones_publicadas }}</p>
            </div>
            <div>
              <p class="etiqueta">Novedades</p>
              <p class="valor">{{ r.novedades_publicadas }}</p>
            </div>
          </div>
        </section>
      }

      <section class="seccion-espaciada" aria-labelledby="titulo-modulos-admin">
        <h2 id="titulo-modulos-admin" class="titulo-seccion">Gestión de la plataforma</h2>
        <nav aria-label="Módulos administrativos">
          <ul class="lista-enlaces">
            <li>
              <a class="fila" routerLink="/admin/recomendaciones">
                <div>
                  <p class="fila-titulo">Recomendaciones (CRUD)</p>
                  <p class="fila-subtitulo">Crear, editar, publicar y notificar consejos de sueño</p>
                </div>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </a>
            </li>
            <li>
              <a class="fila" routerLink="/admin/novedades">
                <div>
                  <p class="fila-titulo">Novedades (CRUD)</p>
                  <p class="fila-subtitulo">Publicar comunicados y avisos generales</p>
                </div>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </a>
            </li>
            <li>
              <a class="fila" routerLink="/admin/usuarios">
                <div>
                  <p class="fila-titulo">Usuarios y roles</p>
                  <p class="fila-subtitulo">Activar/desactivar cuentas y administrar roles (Sprint 4)</p>
                </div>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </a>
            </li>
          </ul>
        </nav>
      </section>
    </main>
  `,
})
export class AdminPanelComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly contenido = inject(ContenidoService);

  protected readonly resumen = signal<ResumenAdmin | null>(null);
  protected readonly error = signal('');

  async ngOnInit(): Promise<void> {
    try {
      this.resumen.set(await this.contenido.obtenerResumenAdmin());
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo cargar el resumen admin.'));
    }
  }
}
