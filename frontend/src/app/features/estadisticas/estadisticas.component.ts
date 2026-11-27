import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import type { EstadisticasDatos } from '../../core/models';
import { SuenoService } from '../../core/sueno.service';

const CIRCUNFERENCIA_ANILLO = 238.76;

@Component({
  selector: 'app-estadisticas',
  imports: [RouterLink],
  template: `
    <header class="topbar">
      <h1>Estadísticas</h1>
      <div class="filtro-periodo" role="group" aria-label="Rango de días">
        <button
          type="button"
          class="btn btn-pequeno"
          [class.btn-primario]="dias() === 7"
          [class.btn-secundario]="dias() !== 7"
          (click)="cambiarPeriodo(7)"
        >
          7 días
        </button>
        <button
          type="button"
          class="btn btn-pequeno"
          [class.btn-primario]="dias() === 30"
          [class.btn-secundario]="dias() !== 30"
          (click)="cambiarPeriodo(30)"
        >
          30 días
        </button>
      </div>
    </header>

    <main id="contenido-principal" class="contenido">
      @if (error()) {
        <p class="alerta-error" role="alert">{{ error() }}</p>
      }

      @if (cargando()) {
        <section class="tarjeta"><p class="texto-secundario">Calculando estadísticas...</p></section>
      } @else if (datos(); as d) {
        @if (d.total_registros === 0) {
          <section class="tarjeta">
            <h2 class="titulo-tarjeta">Sin datos todavía</h2>
            <p class="texto-secundario mt-12">
              Registra tus primeras sesiones de sueño para ver promedios y gráficos aquí.
            </p>
            <a class="btn btn-primario mt-20" routerLink="/registro">Ir a Registro</a>
          </section>
        } @else {
          <div class="resumen-grid-3">
            <div class="tarjeta tarjeta-compacta">
              <p class="etiqueta">Promedio</p>
              <p class="valor">{{ d.promedio_formateado }}</p>
            </div>
            <div class="tarjeta tarjeta-compacta">
              <p class="etiqueta">Mejor registro</p>
              <p class="valor">{{ d.mejor_registro_formateado }}</p>
            </div>
            <div class="tarjeta tarjeta-compacta">
              <p class="etiqueta">Calidad</p>
              <p class="valor">{{ d.calidad_etiqueta }}</p>
            </div>
          </div>

          <section class="tarjeta mt-20" aria-labelledby="titulo-grafico">
            <h2 id="titulo-grafico" class="titulo-tarjeta">
              Horas dormidas (últimos {{ d.periodo_dias }} días)
            </h2>
            <div
              class="grafico-barras"
              [class.grafico-scroll]="d.serie_diaria.length > 10"
              role="img"
              [attr.aria-label]="descripcionGrafico()"
            >
              @for (item of d.serie_diaria; track item.fecha) {
                <div class="barra-col">
                  <div class="barra-contenedor">
                    <div
                      class="barra"
                      [class.activa]="item.es_mejor"
                      [style.height.%]="alturaBarra(item.horas)"
                      [title]="item.fecha + ': ' + item.horas + 'h'"
                    ></div>
                  </div>
                  <span class="etiqueta-dia">{{ item.dia }}</span>
                </div>
              }
            </div>
          </section>

          <section class="tarjeta tarjeta-anillo mt-20" aria-labelledby="titulo-calidad">
            <svg
              class="anillo-progreso"
              width="90"
              height="90"
              viewBox="0 0 90 90"
              role="img"
              [attr.aria-label]="'Calidad promedio del sueño: ' + d.calidad_promedio_porcentaje + ' por ciento'"
            >
              <circle class="anillo-fondo" cx="45" cy="45" r="38"></circle>
              <circle
                class="anillo-valor"
                cx="45"
                cy="45"
                r="38"
                [attr.stroke-dasharray]="circunferencia"
                [attr.stroke-dashoffset]="offsetAnillo()"
              ></circle>
            </svg>
            <div>
              <h2 id="titulo-calidad" class="titulo-tarjeta">Calidad promedio del sueño</h2>
              <p class="valor-central">{{ d.calidad_promedio_porcentaje }}%</p>
              <p class="fila-subtitulo">Basado en {{ d.total_registros }} registros del periodo</p>
            </div>
          </section>
        }
      }
    </main>
  `,
})
export class EstadisticasComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly suenoService = inject(SuenoService);

  protected readonly circunferencia = CIRCUNFERENCIA_ANILLO;
  protected readonly dias = signal<7 | 30>(7);
  protected readonly datos = signal<EstadisticasDatos | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');

  protected readonly maxHoras = computed(() => {
    const serie = this.datos()?.serie_diaria ?? [];
    const max = serie.reduce((m, item) => Math.max(m, item.horas), 0);
    return Math.max(10, Math.ceil(max));
  });

  protected readonly offsetAnillo = computed(() => {
    const pct = this.datos()?.calidad_promedio_porcentaje ?? 0;
    return Number((CIRCUNFERENCIA_ANILLO * (1 - pct / 100)).toFixed(2));
  });

  protected readonly descripcionGrafico = computed(() => {
    const d = this.datos();
    if (!d) return '';
    return `Gráfico de barras de los últimos ${d.periodo_dias} días. Promedio ${d.promedio_formateado} y mejor registro ${d.mejor_registro_formateado}.`;
  });

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  protected async cambiarPeriodo(nuevo: 7 | 30): Promise<void> {
    if (this.dias() === nuevo) return;
    this.dias.set(nuevo);
    await this.cargar();
  }

  protected alturaBarra(horas: number): number {
    return Math.max(6, Math.min(100, Math.round((horas / this.maxHoras()) * 100)));
  }

  private async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set('');
    try {
      this.datos.set(await this.suenoService.obtenerEstadisticas(this.dias()));
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudieron cargar las estadísticas.'));
    } finally {
      this.cargando.set(false);
    }
  }
}
