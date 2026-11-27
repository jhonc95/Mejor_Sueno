import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ContenidoService } from '../../core/contenido.service';
import type { Notificacion } from '../../core/models';

@Component({
  selector: 'app-notificaciones',
  imports: [DatePipe, RouterLink],
  template: `
    <header class="topbar">
      <a class="btn-atras" routerLink="/dashboard" aria-label="Volver al panel principal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </a>
      <h1>Notificaciones</h1>
    </header>

    <main id="contenido-principal" class="contenido">
      @if (error()) {
        <p class="alerta-error" role="alert">{{ error() }}</p>
      }

      @if (haySinLeer()) {
        <div class="barra-acciones-lista">
          <button class="btn btn-secundario btn-pequeno" type="button" (click)="marcarTodas()">
            Marcar todas como leídas
          </button>
        </div>
      }

      @if (cargando()) {
        <p class="texto-secundario">Cargando notificaciones...</p>
      } @else if (notificaciones().length === 0) {
        <section class="tarjeta">
          <p class="texto-secundario">No tienes notificaciones por ahora.</p>
        </section>
      } @else {
        <ul class="lista-notificaciones">
          @for (n of notificaciones(); track n.id) {
            <li>
              <button
                type="button"
                class="fila"
                [class.no-leida]="!n.leida"
                (click)="marcarUna(n)"
              >
                <div>
                  <p class="fila-titulo">
                    {{ n.titulo }}
                    <span class="visualmente-oculto">({{ n.leida ? 'Leída' : 'Sin leer' }})</span>
                  </p>
                  <p class="fila-subtitulo">{{ n.mensaje }}</p>
                  <p class="fila-meta">{{ n.creado_en | date: 'dd/MM/yyyy, h:mm a' }}</p>
                </div>
              </button>
            </li>
          }
        </ul>
      }
    </main>
  `,
})
export class NotificacionesComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly contenido = inject(ContenidoService);

  protected readonly notificaciones = signal<Notificacion[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');
  protected readonly haySinLeer = computed(() => this.notificaciones().some((n) => !n.leida));

  async ngOnInit(): Promise<void> {
    try {
      this.notificaciones.set(await this.contenido.listarNotificaciones());
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudieron cargar las notificaciones.'));
    } finally {
      this.cargando.set(false);
    }
  }

  protected async marcarUna(n: Notificacion): Promise<void> {
    if (n.leida) return;
    try {
      await this.contenido.marcarLeida(n.id);
      this.notificaciones.update((lista) =>
        lista.map((item) => (item.id === n.id ? { ...item, leida: true } : item)),
      );
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo actualizar la notificación.'));
    }
  }

  protected async marcarTodas(): Promise<void> {
    try {
      await this.contenido.marcarTodasLeidas();
      this.notificaciones.update((lista) => lista.map((item) => ({ ...item, leida: true })));
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudieron marcar como leídas.'));
    }
  }
}
