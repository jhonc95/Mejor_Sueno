import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { clasePuntoCalidad, type DashboardDatos } from '../../core/models';
import { SuenoService } from '../../core/sueno.service';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, RouterLink],
  template: `
    <header class="encabezado-color">
      <div class="encabezado-fila">
        <div>
          <h1>Hola, {{ primerNombre() }}</h1>
          <p>{{ fechaHoy }}</p>
        </div>
        <a
          class="btn-icono-header"
          routerLink="/notificaciones"
          [attr.aria-label]="etiquetaNotificaciones()"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          @if ((datos()?.notificaciones_no_leidas ?? 0) > 0) {
            <span class="punto-notificacion" aria-hidden="true"></span>
          }
        </a>
      </div>
    </header>

    <main id="contenido-principal" class="contenido">
      @if (error()) {
        <p class="alerta-error" role="alert">{{ error() }}</p>
      }

      @if (cargando()) {
        <section class="tarjeta"><p class="texto-secundario">Cargando tu resumen...</p></section>
      } @else if (datos(); as d) {
        <section class="tarjeta" aria-labelledby="titulo-resumen">
          <h2 id="titulo-resumen" class="titulo-tarjeta">Resumen de sueño</h2>

          @if (d.ultima_sesion; as u) {
            <div class="resumen-grid">
              <div>
                <p class="etiqueta">Última noche</p>
                <p class="valor">{{ u.duracion_formateada }}</p>
              </div>
              <div>
                <p class="etiqueta">Promedio</p>
                <p class="valor">{{ d.promedio_semanal_formateado }}</p>
              </div>
              <div>
                <p class="etiqueta">Meta diaria</p>
                <p class="valor">{{ d.meta.horas_objetivo }}h</p>
              </div>
              <div>
                <p class="etiqueta">Cumplimiento</p>
                <p class="valor">{{ u.porcentaje_meta }}%</p>
              </div>
            </div>
            <p class="indicador-calidad">
              <span class="punto" [class]="clasePunto(u.calidad_sueno)" aria-hidden="true"></span>
              {{ u.calidad_sueno }} calidad de sueño
              @if (u.meta_cumplida) {
                <span class="insignia exito">Meta cumplida</span>
              }
            </p>
          } @else {
            <p class="texto-secundario mt-12">
              Aún no tienes sesiones registradas. Tu meta diaria actual es de {{ d.meta.horas_objetivo }} horas.
            </p>
            <a class="btn btn-primario mt-20" routerLink="/registro">Registrar mi primera noche</a>
          }
        </section>

        @if (d.sesiones_recientes.length > 0) {
          <section class="seccion-espaciada" aria-labelledby="titulo-sesiones">
            <h2 id="titulo-sesiones" class="titulo-seccion">Sesiones recientes</h2>
            <ul class="lista-sesiones">
              @for (s of d.sesiones_recientes; track s.id) {
                <li class="fila">
                  <span class="punto" [class]="clasePunto(s.calidad_sueno)" aria-hidden="true"></span>
                  <div>
                    <p class="fila-titulo">{{ s.fecha | date: 'dd/MM/yyyy' }} · {{ s.calidad_sueno }}</p>
                    <p class="fila-subtitulo">
                      {{ s.duracion_formateada }} dormidas ({{ s.hora_dormir }} – {{ s.hora_despertar }})
                    </p>
                  </div>
                </li>
              }
            </ul>
          </section>
        }
      }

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
export class DashboardComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly suenoService = inject(SuenoService);

  protected readonly datos = signal<DashboardDatos | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');
  protected readonly clasePunto = clasePuntoCalidad;

  protected readonly primerNombre = computed(
    () => this.auth.usuario()?.nombre_completo.split(' ')[0] ?? 'Usuario',
  );

  protected readonly etiquetaNotificaciones = computed(() => {
    const n = this.datos()?.notificaciones_no_leidas ?? 0;
    return n > 0 ? `Ver notificaciones (${n} sin leer)` : 'Ver notificaciones';
  });

  protected readonly fechaHoy = new Intl.DateTimeFormat('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  async ngOnInit(): Promise<void> {
    try {
      this.datos.set(await this.suenoService.obtenerDashboard());
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo cargar el dashboard.'));
    } finally {
      this.cargando.set(false);
    }
  }
}
