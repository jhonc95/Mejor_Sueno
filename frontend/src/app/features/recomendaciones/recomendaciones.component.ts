import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ContenidoService } from '../../core/contenido.service';
import type { CategoriaRecomendacion, Recomendacion } from '../../core/models';

@Component({
  selector: 'app-recomendaciones',
  imports: [DatePipe, RouterLink],
  template: `
    <header class="topbar">
      <a class="btn-atras" routerLink="/dashboard" aria-label="Volver al panel principal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </a>
      <h1>Recomendaciones</h1>
    </header>

    <main id="contenido-principal" class="contenido">
      <div class="filtros-chips mb-16" role="group" aria-label="Filtrar por categoría">
        <button
          type="button"
          class="btn btn-pequeno"
          [class.btn-primario]="!categoriaActiva()"
          [class.btn-secundario]="categoriaActiva()"
          (click)="filtrar(undefined)"
        >
          Todas
        </button>
        @for (cat of categorias; track cat) {
          <button
            type="button"
            class="btn btn-pequeno"
            [class.btn-primario]="categoriaActiva() === cat"
            [class.btn-secundario]="categoriaActiva() !== cat"
            (click)="filtrar(cat)"
          >
            {{ cat }}
          </button>
        }
      </div>

      @if (error()) {
        <p class="alerta-error" role="alert">{{ error() }}</p>
      }

      @if (cargando()) {
        <p class="texto-secundario">Cargando recomendaciones...</p>
      } @else if (lista().length === 0) {
        <section class="tarjeta">
          <p class="texto-secundario">No hay recomendaciones publicadas en esta categoría.</p>
        </section>
      } @else {
        @for (item of lista(); track item.id) {
          <article class="tarjeta tarjeta-info">
            <span class="insignia">{{ item.categoria }}</span>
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
export class RecomendacionesComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly contenido = inject(ContenidoService);

  protected readonly categorias: CategoriaRecomendacion[] = ['Hábito', 'Rutina', 'Entorno'];
  protected readonly categoriaActiva = signal<CategoriaRecomendacion | undefined>(undefined);
  protected readonly lista = signal<Recomendacion[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  protected async filtrar(cat: CategoriaRecomendacion | undefined): Promise<void> {
    this.categoriaActiva.set(cat);
    await this.cargar();
  }

  private async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set('');
    try {
      this.lista.set(await this.contenido.listarRecomendaciones(this.categoriaActiva()));
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudieron cargar recomendaciones.'));
    } finally {
      this.cargando.set(false);
    }
  }
}
