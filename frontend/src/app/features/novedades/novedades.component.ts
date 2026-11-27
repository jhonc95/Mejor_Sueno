import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ContenidoService } from '../../core/contenido.service';
import type { Novedad } from '../../core/models';

@Component({
  selector: 'app-novedades',
  imports: [DatePipe, RouterLink],
  template: `
    <header class="topbar">
      <a class="btn-atras" routerLink="/dashboard" aria-label="Volver al panel principal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </a>
      <h1>Novedades</h1>
    </header>

    <main id="contenido-principal" class="contenido">
      <p class="texto-secundario mb-16">Novedades generales para todos los usuarios de Mejor Sueño.</p>

      @if (error()) {
        <p class="alerta-error" role="alert">{{ error() }}</p>
      }

      @if (cargando()) {
        <p class="texto-secundario">Cargando novedades...</p>
      } @else if (lista().length === 0) {
        <section class="tarjeta">
          <p class="texto-secundario">No hay novedades publicadas en este momento.</p>
        </section>
      } @else {
        @for (item of lista(); track item.id) {
          <article class="tarjeta tarjeta-info">
            <span class="insignia exito">Publicado</span>
            <h2>{{ item.titulo }}</h2>
            <p>{{ item.descripcion }}</p>
            @if (item.fecha_publicacion) {
              <span class="fecha">{{ item.fecha_publicacion | date: 'dd/MM/yyyy' }}</span>
            }
          </article>
        }
      }
    </main>
  `,
})
export class NovedadesComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly contenido = inject(ContenidoService);

  protected readonly lista = signal<Novedad[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');

  async ngOnInit(): Promise<void> {
    try {
      this.lista.set(await this.contenido.listarNovedades());
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudieron cargar las novedades.'));
    } finally {
      this.cargando.set(false);
    }
  }
}
