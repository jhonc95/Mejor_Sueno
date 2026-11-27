import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  template: `
    <header class="encabezado-color">
      <div class="encabezado-fila">
        <div>
          <h1>Hola, {{ primerNombre() }}</h1>
          <p>{{ fechaHoy }}</p>
        </div>
        <a class="btn-icono-header" routerLink="/notificaciones" aria-label="Ver notificaciones">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </a>
      </div>
    </header>

    <main id="contenido-principal" class="contenido">
      <section class="tarjeta" aria-labelledby="titulo-resumen">
        <h2 id="titulo-resumen" class="titulo-tarjeta">Resumen de sueño</h2>
        <div class="resumen-grid">
          <div>
            <p class="etiqueta">Anoche</p>
            <p class="valor">—</p>
          </div>
          <div>
            <p class="etiqueta">Promedio</p>
            <p class="valor">—</p>
          </div>
        </div>
        <p class="indicador-calidad">
          <span class="punto exito" aria-hidden="true"></span>
          Registra tu primera noche para comenzar a medir tu meta diaria.
        </p>
      </section>

      <section class="seccion-espaciada" aria-labelledby="titulo-acciones">
        <h2 id="titulo-acciones" class="titulo-seccion">Acciones rápidas</h2>
        <nav class="acciones-rapidas" aria-label="Acciones rápidas">
          <a class="accion-rapida" routerLink="/registro">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
              stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />
            </svg>
            Registrar sueño
          </a>
          <a class="accion-rapida" routerLink="/estadisticas">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
              stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 19V10" /><path d="M12 19V5" /><path d="M19 19v-7" />
            </svg>
            Ver estadísticas
          </a>
          <a class="accion-rapida" routerLink="/alarmas">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
              stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="13" r="7.5" /><path d="M12 9v4l3 2" /><path d="M9 2h6" />
            </svg>
            Configurar alarma
          </a>
        </nav>
      </section>

      <section class="seccion-espaciada" aria-labelledby="titulo-explorar">
        <h2 id="titulo-explorar" class="titulo-seccion">Para tu descanso</h2>
        <nav aria-label="Secciones informativas">
          <ul class="lista-enlaces">
            <li>
              <a class="fila" routerLink="/recomendaciones">
                <div>
                  <p class="fila-titulo">Recomendaciones</p>
                  <p class="fila-subtitulo">Consejos prácticos para mejorar tus hábitos</p>
                </div>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </a>
            </li>
            <li>
              <a class="fila" routerLink="/novedades">
                <div>
                  <p class="fila-titulo">Novedades</p>
                  <p class="fila-subtitulo">Actualizaciones y avisos de Mejor Sueño</p>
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
export class DashboardComponent {
  private readonly auth = inject(AuthService);

  protected readonly primerNombre = computed(
    () => this.auth.usuario()?.nombre_completo.split(' ')[0] ?? 'Usuario',
  );

  protected readonly fechaHoy = new Intl.DateTimeFormat('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
}
