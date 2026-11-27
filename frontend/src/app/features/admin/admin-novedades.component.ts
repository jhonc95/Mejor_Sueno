import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ContenidoService } from '../../core/contenido.service';
import type { EstadoPublicacion, Novedad } from '../../core/models';

@Component({
  selector: 'app-admin-novedades',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <header class="topbar">
      <a class="btn-atras" routerLink="/admin" aria-label="Volver al panel administrativo">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </a>
      <h1>Administrar novedades</h1>
    </header>

    <main id="contenido-principal" class="contenido">
      @if (error()) {
        <p class="alerta-error" role="alert">{{ error() }}</p>
      }
      @if (mensajeOk()) {
        <p class="confirmacion-envio mb-16" role="status">{{ mensajeOk() }}</p>
      }

      <form class="tarjeta mb-16" [formGroup]="form" (ngSubmit)="guardar()" novalidate>
        <h2 class="titulo-seccion">{{ editandoId() ? 'Editar novedad' : 'Nueva novedad' }}</h2>

        <div class="campo">
          <label for="nov-estado">Estado</label>
          <select id="nov-estado" formControlName="estado">
            <option value="Borrador">Borrador</option>
            <option value="Publicado">Publicado</option>
          </select>
        </div>

        <div class="campo" [class.con-error]="form.controls.titulo.invalid && form.controls.titulo.touched">
          <label for="nov-titulo">Título</label>
          <input id="nov-titulo" type="text" formControlName="titulo" placeholder="Ej. Mejoras de rendimiento" />
          <span class="mensaje-error">Mínimo 3 caracteres.</span>
        </div>

        <div class="campo" [class.con-error]="form.controls.descripcion.invalid && form.controls.descripcion.touched">
          <label for="nov-descripcion">Descripción</label>
          <textarea id="nov-descripcion" formControlName="descripcion" placeholder="Detalle del comunicado..."></textarea>
          <span class="mensaje-error">Mínimo 10 caracteres.</span>
        </div>

        <label class="checkbox-fila">
          <input type="checkbox" formControlName="notificar_usuarios" />
          <span>Notificar a todos los usuarios activos al publicar</span>
        </label>

        <div class="acciones-form">
          @if (editandoId()) {
            <button class="btn btn-secundario" type="button" (click)="cancelar()">Cancelar</button>
          }
          <button class="btn btn-primario" type="submit" [disabled]="guardando()">
            {{ guardando() ? 'Guardando...' : editandoId() ? 'Actualizar' : 'Crear novedad' }}
          </button>
        </div>
      </form>

      @for (item of lista(); track item.id) {
        <article class="tarjeta tarjeta-info">
          <div class="fila-entre">
            <span class="insignia" [class.exito]="item.estado === 'Publicado'">{{ item.estado }}</span>
            <div class="acciones-fila">
              <button class="btn btn-secundario btn-pequeno" type="button" (click)="editar(item)">Editar</button>
              <button class="btn btn-peligro btn-pequeno" type="button" (click)="eliminar(item)">Eliminar</button>
            </div>
          </div>
          <h2>{{ item.titulo }}</h2>
          <p>{{ item.descripcion }}</p>
        </article>
      }
    </main>
  `,
})
export class AdminNovedadesComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly contenido = inject(ContenidoService);

  protected readonly lista = signal<Novedad[]>([]);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly mensajeOk = signal('');

  protected readonly form = this.fb.group({
    titulo: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
    descripcion: ['', [Validators.required, Validators.minLength(10)]],
    estado: ['Borrador' as EstadoPublicacion, [Validators.required]],
    notificar_usuarios: [false],
  });

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  protected async guardar(): Promise<void> {
    this.error.set('');
    this.mensajeOk.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    try {
      const id = this.editandoId() ?? undefined;
      await this.contenido.guardarNovedadAdmin(this.form.getRawValue(), id);
      this.mensajeOk.set(id ? 'Novedad actualizada.' : 'Novedad creada.');
      this.cancelar();
      await this.cargar();
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo guardar la novedad.'));
    } finally {
      this.guardando.set(false);
    }
  }

  protected editar(item: Novedad): void {
    this.editandoId.set(item.id);
    this.form.setValue({
      titulo: item.titulo,
      descripcion: item.descripcion,
      estado: item.estado,
      notificar_usuarios: false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected cancelar(): void {
    this.editandoId.set(null);
    this.form.reset({
      titulo: '',
      descripcion: '',
      estado: 'Borrador',
      notificar_usuarios: false,
    });
  }

  protected async eliminar(item: Novedad): Promise<void> {
    if (!window.confirm(`¿Eliminar "${item.titulo}"?`)) return;
    try {
      await this.contenido.eliminarNovedadAdmin(item.id);
      this.lista.update((l) => l.filter((x) => x.id !== item.id));
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo eliminar.'));
    }
  }

  private async cargar(): Promise<void> {
    try {
      this.lista.set(await this.contenido.listarNovedadesAdmin());
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo cargar el listado.'));
    }
  }
}
