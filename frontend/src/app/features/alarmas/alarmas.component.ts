import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth.service';
import { ContenidoService } from '../../core/contenido.service';
import { formatearHora12, type Alarma } from '../../core/models';

@Component({
  selector: 'app-alarmas',
  imports: [ReactiveFormsModule],
  template: `
    <header class="topbar">
      <h1>Alarmas</h1>
      <button
        class="boton-flotante"
        type="button"
        aria-label="Agregar nueva alarma"
        [attr.aria-expanded]="mostrarPanel()"
        (click)="abrirNueva()"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
          stroke-linecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </header>

    <main id="contenido-principal" class="contenido">
      @if (error()) {
        <p class="alerta-error" role="alert">{{ error() }}</p>
      }

      @if (mostrarPanel()) {
        <section class="tarjeta mb-16" aria-labelledby="titulo-alarma-form">
          <h2 id="titulo-alarma-form" class="titulo-seccion">
            {{ editandoId() ? 'Editar alarma' : 'Nueva alarma' }}
          </h2>
          <form [formGroup]="form" (ngSubmit)="guardar()" novalidate>
            <div class="campo" [class.con-error]="form.controls.hora.invalid && form.controls.hora.touched">
              <label for="alarma-hora">Hora</label>
              <input id="alarma-hora" type="time" formControlName="hora" />
              <span class="mensaje-error">Selecciona la hora de la alarma.</span>
            </div>
            <div class="campo" [class.con-error]="form.controls.etiqueta.invalid && form.controls.etiqueta.touched">
              <label for="alarma-etiqueta">Etiqueta</label>
              <input id="alarma-etiqueta" type="text" formControlName="etiqueta" placeholder="Ej. Despertar" />
              <span class="mensaje-error">Ingresa un nombre para la alarma.</span>
            </div>
            <div class="campo">
              <label for="alarma-dias">Días</label>
              <input id="alarma-dias" type="text" formControlName="dias_repeticion" placeholder="L M X J V" />
            </div>
            <div class="acciones-form">
              <button class="btn btn-secundario" type="button" (click)="cerrarPanel()">Cancelar</button>
              <button class="btn btn-primario" type="submit" [disabled]="guardando()">
                {{ guardando() ? 'Guardando...' : 'Guardar' }}
              </button>
            </div>
          </form>
        </section>
      }

      @if (cargando()) {
        <p class="texto-secundario">Cargando alarmas...</p>
      } @else if (alarmas().length === 0) {
        <section class="tarjeta">
          <p class="texto-secundario">No tienes alarmas configuradas. Pulsa + para crear una.</p>
        </section>
      } @else {
        <ul class="lista-alarmas">
          @for (a of alarmas(); track a.id) {
            <li class="fila fila-entre">
              <div>
                <p class="hora-alarma">{{ hora12(a.hora) }}</p>
                <p class="nombre-alarma">{{ a.etiqueta }}</p>
                <p class="dias-alarma">{{ a.dias_repeticion }}</p>
              </div>
              <div class="acciones-fila">
                <button class="btn btn-secundario btn-pequeno" type="button" (click)="editar(a)">
                  Editar
                </button>
                <button class="btn btn-peligro btn-pequeno" type="button" (click)="eliminar(a)">
                  Eliminar
                </button>
                <span class="switch">
                  <input
                    type="checkbox"
                    [checked]="a.activa"
                    [attr.aria-label]="'Activar o desactivar la alarma ' + a.etiqueta"
                    (change)="alternarEstado(a)"
                  />
                  <span class="rail" aria-hidden="true"></span>
                </span>
              </div>
            </li>
          }
        </ul>
      }
    </main>
  `,
})
export class AlarmasComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly contenido = inject(ContenidoService);

  protected readonly alarmas = signal<Alarma[]>([]);
  protected readonly cargando = signal(true);
  protected readonly guardando = signal(false);
  protected readonly mostrarPanel = signal(false);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly error = signal('');
  protected readonly hora12 = formatearHora12;

  protected readonly form = this.fb.group({
    hora: ['06:30', [Validators.required]],
    etiqueta: ['', [Validators.required, Validators.maxLength(80)]],
    dias_repeticion: ['Todos los días', [Validators.maxLength(40)]],
  });

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  protected abrirNueva(): void {
    if (this.mostrarPanel() && !this.editandoId()) {
      this.cerrarPanel();
      return;
    }
    this.editandoId.set(null);
    this.form.reset({ hora: '06:30', etiqueta: '', dias_repeticion: 'Todos los días' });
    this.mostrarPanel.set(true);
  }

  protected editar(alarma: Alarma): void {
    this.editandoId.set(alarma.id);
    this.form.setValue({
      hora: alarma.hora,
      etiqueta: alarma.etiqueta,
      dias_repeticion: alarma.dias_repeticion,
    });
    this.mostrarPanel.set(true);
  }

  protected cerrarPanel(): void {
    this.mostrarPanel.set(false);
    this.editandoId.set(null);
    this.form.reset({ hora: '06:30', etiqueta: '', dias_repeticion: 'Todos los días' });
  }

  protected async guardar(): Promise<void> {
    this.error.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    try {
      const id = this.editandoId();
      const payload = this.form.getRawValue();
      if (id) {
        await this.contenido.actualizarAlarma(id, payload);
      } else {
        await this.contenido.crearAlarma(payload);
      }
      this.cerrarPanel();
      await this.cargar();
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo guardar la alarma.'));
    } finally {
      this.guardando.set(false);
    }
  }

  protected async alternarEstado(alarma: Alarma): Promise<void> {
    this.error.set('');
    const nuevoEstado = !alarma.activa;
    try {
      const actualizada = await this.contenido.cambiarEstadoAlarma(alarma.id, nuevoEstado);
      this.alarmas.update((lista) =>
        lista.map((item) => (item.id === actualizada.id ? actualizada : item)),
      );
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo actualizar la alarma.'));
      await this.cargar();
    }
  }

  protected async eliminar(alarma: Alarma): Promise<void> {
    if (!window.confirm(`¿Eliminar la alarma "${alarma.etiqueta}"?`)) return;
    this.error.set('');
    try {
      await this.contenido.eliminarAlarma(alarma.id);
      this.alarmas.update((lista) => lista.filter((item) => item.id !== alarma.id));
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo eliminar la alarma.'));
    }
  }

  private async cargar(): Promise<void> {
    this.cargando.set(true);
    try {
      this.alarmas.set(await this.contenido.listarAlarmas());
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudieron cargar tus alarmas.'));
    } finally {
      this.cargando.set(false);
    }
  }
}
