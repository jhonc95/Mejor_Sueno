import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth.service';
import { clasePuntoCalidad, type CalidadSueno, type RegistroSueno } from '../../core/models';
import { SuenoService } from '../../core/sueno.service';

@Component({
  selector: 'app-registro',
  imports: [DatePipe, ReactiveFormsModule],
  template: `
    <header class="topbar">
      <h1>{{ editandoId() ? 'Editar registro de sueño' : 'Registro de sueño' }}</h1>
    </header>

    <main id="contenido-principal" class="contenido">
      @if (error()) {
        <p class="alerta-error" role="alert">{{ error() }}</p>
      }
      @if (mensajeOk()) {
        <p class="confirmacion-envio mb-16" role="status">{{ mensajeOk() }}</p>
      }

      <form class="tarjeta" [formGroup]="form" (ngSubmit)="guardar()" novalidate>
        <div class="campo" [class.con-error]="esInvalido('fecha')">
          <label for="reg-fecha">Fecha</label>
          <input id="reg-fecha" type="date" formControlName="fecha" />
          <span class="mensaje-error">Selecciona la fecha del registro.</span>
        </div>

        <div class="campo-fila">
          <div class="campo" [class.con-error]="esInvalido('hora_dormir')">
            <label for="reg-hora-dormir">Hora de dormir</label>
            <input id="reg-hora-dormir" type="time" formControlName="hora_dormir" />
            <span class="mensaje-error">Requerido.</span>
          </div>
          <div class="campo" [class.con-error]="esInvalido('hora_despertar')">
            <label for="reg-hora-despertar">Hora de despertar</label>
            <input id="reg-hora-despertar" type="time" formControlName="hora_despertar" />
            <span class="mensaje-error">Requerido.</span>
          </div>
        </div>

        <div class="campo" [class.con-error]="esInvalido('frecuencia_cardiaca')">
          <label for="reg-frecuencia">Frecuencia cardíaca (lpm)</label>
          <input
            id="reg-frecuencia"
            type="number"
            formControlName="frecuencia_cardiaca"
            placeholder="62"
            min="30"
            max="220"
          />
          <span class="mensaje-error">Ingresa un valor entre 30 y 220 lpm.</span>
          <p class="texto-ayuda">Opcional. Puede provenir de una banda deportiva o reloj inteligente.</p>
        </div>

        <fieldset class="campo" [class.con-error]="esInvalido('calidad_sueno')">
          <legend>Calidad del sueño</legend>
          <div class="grupo-pills">
            @for (opcion of calidades; track opcion) {
              <input
                type="radio"
                [id]="'calidad-' + opcion"
                [value]="opcion"
                formControlName="calidad_sueno"
              />
              <label
                [for]="'calidad-' + opcion"
                [class.seleccionada]="form.controls.calidad_sueno.value === opcion"
              >{{ opcion }}</label>
            }
          </div>
          <span class="mensaje-error">Selecciona la calidad de tu sueño.</span>
        </fieldset>

        <div class="campo">
          <label for="reg-observaciones">Observaciones</label>
          <textarea
            id="reg-observaciones"
            formControlName="observaciones"
            placeholder="Me desperté una vez en la noche..."
          ></textarea>
        </div>

        <div class="acciones-form">
          @if (editandoId()) {
            <button class="btn btn-secundario" type="button" (click)="cancelarEdicion()">
              Cancelar
            </button>
          }
          <button class="btn btn-primario" type="submit" [disabled]="guardando()">
            {{ guardando() ? 'Guardando...' : editandoId() ? 'Actualizar registro' : 'Guardar registro' }}
          </button>
        </div>
      </form>

      <section class="seccion-espaciada" aria-labelledby="titulo-historial">
        <h2 id="titulo-historial" class="titulo-seccion">Historial reciente</h2>

        @if (cargando()) {
          <p class="texto-secundario">Cargando historial...</p>
        } @else if (registros().length === 0) {
          <div class="tarjeta">
            <p class="texto-secundario">Todavía no has registrado sesiones de sueño.</p>
          </div>
        } @else {
          <ul class="lista-sesiones">
            @for (r of registros(); track r.id) {
              <li class="fila fila-entre">
                <div class="fila-izq">
                  <span class="punto" [class]="clasePunto(r.calidad_sueno)" aria-hidden="true"></span>
                  <div>
                    <p class="fila-titulo">
                      {{ r.fecha | date: 'dd/MM/yyyy' }} · {{ r.duracion_formateada }}
                    </p>
                    <p class="fila-subtitulo">
                      {{ r.hora_dormir }} – {{ r.hora_despertar }} · {{ r.calidad_sueno }}
                      @if (r.frecuencia_cardiaca) {
                        · {{ r.frecuencia_cardiaca }} lpm
                      }
                    </p>
                    @if (r.observaciones) {
                      <p class="fila-meta">{{ r.observaciones }}</p>
                    }
                  </div>
                </div>
                <div class="acciones-fila">
                  <button
                    class="btn btn-secundario btn-pequeno"
                    type="button"
                    (click)="editar(r)"
                  >
                    Editar
                  </button>
                  <button
                    class="btn btn-peligro btn-pequeno"
                    type="button"
                    (click)="eliminar(r)"
                  >
                    Eliminar
                  </button>
                </div>
              </li>
            }
          </ul>
        }
      </section>
    </main>
  `,
})
export class RegistroComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly suenoService = inject(SuenoService);

  protected readonly calidades: CalidadSueno[] = ['Mala', 'Regular', 'Buena', 'Excelente'];
  protected readonly registros = signal<RegistroSueno[]>([]);
  protected readonly cargando = signal(true);
  protected readonly guardando = signal(false);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly error = signal('');
  protected readonly mensajeOk = signal('');
  protected readonly clasePunto = clasePuntoCalidad;

  protected readonly form = this.fb.group({
    fecha: [this.fechaHoyIso(), [Validators.required]],
    hora_dormir: ['23:00', [Validators.required]],
    hora_despertar: ['06:30', [Validators.required]],
    frecuencia_cardiaca: ['', [Validators.min(30), Validators.max(220)]],
    calidad_sueno: ['' as CalidadSueno | '', [Validators.required]],
    observaciones: [''],
  });

  async ngOnInit(): Promise<void> {
    await this.cargarHistorial();
  }

  protected esInvalido(
    campo: 'fecha' | 'hora_dormir' | 'hora_despertar' | 'frecuencia_cardiaca' | 'calidad_sueno',
  ): boolean {
    const c = this.form.controls[campo];
    return c.invalid && (c.touched || c.dirty);
  }

  protected async guardar(): Promise<void> {
    this.error.set('');
    this.mensajeOk.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const payload = {
      fecha: raw.fecha,
      hora_dormir: raw.hora_dormir,
      hora_despertar: raw.hora_despertar,
      frecuencia_cardiaca: raw.frecuencia_cardiaca ? Number(raw.frecuencia_cardiaca) : null,
      calidad_sueno: raw.calidad_sueno as CalidadSueno,
      observaciones: raw.observaciones.trim() || null,
    };

    this.guardando.set(true);
    try {
      const id = this.editandoId();
      const res = id
        ? await this.suenoService.actualizarRegistro(id, payload)
        : await this.suenoService.crearRegistro(payload);

      const estadoMeta = res.meta_cumplida
        ? '¡Meta diaria cumplida!'
        : `${res.porcentaje_meta}% de tu meta diaria`;
      this.mensajeOk.set(
        `${id ? 'Registro actualizado' : 'Registro guardado'}: ${res.registro.duracion_formateada} (${estadoMeta}).`,
      );
      this.cancelarEdicion();
      await this.cargarHistorial();
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo guardar el registro.'));
    } finally {
      this.guardando.set(false);
    }
  }

  protected editar(registro: RegistroSueno): void {
    this.editandoId.set(registro.id);
    this.error.set('');
    this.mensajeOk.set('');
    this.form.setValue({
      fecha: registro.fecha,
      hora_dormir: registro.hora_dormir,
      hora_despertar: registro.hora_despertar,
      frecuencia_cardiaca: registro.frecuencia_cardiaca ? String(registro.frecuencia_cardiaca) : '',
      calidad_sueno: registro.calidad_sueno,
      observaciones: registro.observaciones ?? '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected cancelarEdicion(): void {
    this.editandoId.set(null);
    this.form.reset({
      fecha: this.fechaHoyIso(),
      hora_dormir: '23:00',
      hora_despertar: '06:30',
      frecuencia_cardiaca: '',
      calidad_sueno: '',
      observaciones: '',
    });
  }

  protected async eliminar(registro: RegistroSueno): Promise<void> {
    if (!window.confirm(`¿Eliminar el registro del ${registro.fecha}?`)) {
      return;
    }

    this.error.set('');
    this.mensajeOk.set('');
    try {
      await this.suenoService.eliminarRegistro(registro.id);
      if (this.editandoId() === registro.id) {
        this.cancelarEdicion();
      }
      this.mensajeOk.set('Registro eliminado correctamente.');
      await this.cargarHistorial();
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo eliminar el registro.'));
    }
  }

  private async cargarHistorial(): Promise<void> {
    this.cargando.set(true);
    try {
      this.registros.set(await this.suenoService.listarRegistros());
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo cargar el historial.'));
    } finally {
      this.cargando.set(false);
    }
  }

  private fechaHoyIso(): string {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }
}
