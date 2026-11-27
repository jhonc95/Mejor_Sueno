import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ContenidoService } from '../../core/contenido.service';
import type { CategoriaRecomendacion, EstadoPublicacion, Recomendacion } from '../../core/models';

@Component({
  selector: 'app-admin-recomendaciones',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <header class="topbar">
      <a class="btn-atras" routerLink="/admin" aria-label="Volver al panel administrativo">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </a>
      <h1>Administrar recomendaciones</h1>
    </header>

    <main id="contenido-principal" class="contenido">
      @if (error()) {
        <p class="alerta-error" role="alert">{{ error() }}</p>
      }
      @if (mensajeOk()) {
        <p class="confirmacion-envio mb-16" role="status">{{ mensajeOk() }}</p>
      }

      <form class="tarjeta mb-16" [formGroup]="form" (ngSubmit)="guardar()" novalidate>
        <h2 class="titulo-seccion">{{ editandoId() ? 'Editar recomendación' : 'Nueva recomendación' }}</h2>

        <div class="campo-fila">
          <div class="campo">
            <label for="rec-categoria">Categoría</label>
            <select id="rec-categoria" formControlName="categoria">
              <option value="Hábito">Hábito</option>
              <option value="Rutina">Rutina</option>
              <option value="Entorno">Entorno</option>
            </select>
          </div>
          <div class="campo">
            <label for="rec-estado">Estado</label>
            <select id="rec-estado" formControlName="estado">
              <option value="Borrador">Borrador</option>
              <option value="Publicado">Publicado</option>
            </select>
          </div>
        </div>

        <div class="campo" [class.con-error]="form.controls.titulo.invalid && form.controls.titulo.touched">
          <label for="rec-titulo">Título</label>
          <input id="rec-titulo" type="text" formControlName="titulo" placeholder="Ej. Mantén una rutina relajante" />
          <span class="mensaje-error">Mínimo 3 caracteres.</span>
        </div>

        <div class="campo" [class.con-error]="form.controls.descripcion.invalid && form.controls.descripcion.touched">
          <label for="rec-descripcion">Descripción</label>
          <textarea id="rec-descripcion" formControlName="descripcion" placeholder="Detalle del consejo..."></textarea>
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
            {{ guardando() ? 'Guardando...' : editandoId() ? 'Actualizar' : 'Crear recomendación' }}
          </button>
        </div>
      </form>

      @for (item of lista(); track item.id) {
        <article class="tarjeta tarjeta-info">
          <div class="fila-entre">
            <div>
              <span class="insignia">{{ item.categoria }}</span>
              <span class="insignia" [class.exito]="item.estado === 'Publicado'" style="margin-left: 6px;">
                {{ item.estado }}
              </span>
            </div>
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
export class AdminRecomendacionesComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly contenido = inject(ContenidoService);

  protected readonly lista = signal<Recomendacion[]>([]);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly mensajeOk = signal('');

  protected readonly form = this.fb.group({
    categoria: ['Hábito' as CategoriaRecomendacion, [Validators.required]],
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
      await this.contenido.guardarRecomendacionAdmin(this.form.getRawValue(), id);
      this.mensajeOk.set(id ? 'Recomendación actualizada.' : 'Recomendación creada.');
      this.cancelar();
      await this.cargar();
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo guardar la recomendación.'));
    } finally {
      this.guardando.set(false);
    }
  }

  protected editar(item: Recomendacion): void {
    this.editandoId.set(item.id);
    this.form.setValue({
      categoria: item.categoria,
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
      categoria: 'Hábito',
      titulo: '',
      descripcion: '',
      estado: 'Borrador',
      notificar_usuarios: false,
    });
  }

  protected async eliminar(item: Recomendacion): Promise<void> {
    if (!window.confirm(`¿Eliminar "${item.titulo}"?`)) return;
    try {
      await this.contenido.eliminarRecomendacionAdmin(item.id);
      this.lista.update((l) => l.filter((x) => x.id !== item.id));
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo eliminar.'));
    }
  }

  private async cargar(): Promise<void> {
    try {
      this.lista.set(await this.contenido.listarRecomendacionesAdmin());
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo cargar el listado.'));
    }
  }
}
