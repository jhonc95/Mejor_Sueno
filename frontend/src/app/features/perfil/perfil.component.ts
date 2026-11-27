import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import type { DispositivoWearable, MetaSueno, ProveedorWearable } from '../../core/models';
import { SuenoService } from '../../core/sueno.service';

type PanelActivo = 'ninguno' | 'perfil' | 'meta' | 'contrasena';

function coincidirNuevasClaves(group: AbstractControl): ValidationErrors | null {
  const nueva = group.get('nueva_contrasena')?.value;
  const confirmar = group.get('confirmar_contrasena')?.value;
  return nueva && confirmar && nueva !== confirmar ? { noCoincide: true } : null;
}

@Component({
  selector: 'app-perfil',
  imports: [DatePipe, ReactiveFormsModule, RouterLink],
  template: `
    <header class="topbar"><h1>Perfil</h1></header>

    <main id="contenido-principal" class="contenido">
      @if (error()) {
        <p class="alerta-error" role="alert">{{ error() }}</p>
      }
      @if (mensajeOk()) {
        <p class="confirmacion-envio mb-16" role="status">{{ mensajeOk() }}</p>
      }

      @if (auth.usuario(); as u) {
        <div class="avatar-perfil" aria-hidden="true">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#1E3A5F" stroke-width="1.6"
            stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="8" r="3.2" />
            <path d="M5 20c1.2-3.6 4-5.4 7-5.4s5.8 1.8 7 5.4" />
          </svg>
        </div>
        <p class="nombre-perfil">{{ u.nombre_completo }}</p>

        <div class="tarjeta campo-perfil">
          <p class="etiqueta">Correo</p>
          <p class="valor">{{ u.correo }}</p>
        </div>
        <div class="tarjeta campo-perfil">
          <p class="etiqueta">Fecha de nacimiento</p>
          <p class="valor">{{ u.fecha_nacimiento ? (u.fecha_nacimiento | date: 'dd/MM/yyyy') : 'Sin registrar' }}</p>
        </div>
        <div class="tarjeta campo-perfil">
          <p class="etiqueta">Meta diaria de sueño</p>
          <p class="valor">
            {{ meta().horas_objetivo }} horas
            @if (meta().hora_dormir_objetivo && meta().hora_despertar_objetivo) {
              ({{ meta().hora_dormir_objetivo }} – {{ meta().hora_despertar_objetivo }})
            }
          </p>
        </div>
        <div class="tarjeta campo-perfil">
          <p class="etiqueta">Fecha de registro</p>
          <p class="valor">{{ u.fecha_registro | date: 'dd/MM/yyyy' }}</p>
        </div>
      }

      <div class="acciones-form mt-12">
        <button class="btn btn-secundario" type="button" (click)="abrirPanel('perfil')">
          Editar perfil
        </button>
        <button class="btn btn-secundario" type="button" (click)="abrirPanel('meta')">
          Meta de sueño
        </button>
      </div>
      <button class="btn btn-secundario mt-12" type="button" (click)="abrirPanel('contrasena')">
        Cambiar contraseña
      </button>

      @if (panel() === 'perfil') {
        <section class="tarjeta mt-20" aria-labelledby="titulo-editar-perfil">
          <h2 id="titulo-editar-perfil" class="titulo-seccion">Editar información</h2>
          <form [formGroup]="formPerfil" (ngSubmit)="guardarPerfil()" novalidate>
            <div class="campo" [class.con-error]="formPerfil.controls.nombre_completo.invalid && formPerfil.controls.nombre_completo.touched">
              <label for="perfil-nombre">Nombre completo</label>
              <input id="perfil-nombre" type="text" formControlName="nombre_completo" autocomplete="name" />
              <span class="mensaje-error">Ingresa tu nombre completo.</span>
            </div>
            <div class="campo" [class.con-error]="formPerfil.controls.correo.invalid && formPerfil.controls.correo.touched">
              <label for="perfil-correo">Correo electrónico</label>
              <input id="perfil-correo" type="email" formControlName="correo" autocomplete="email" />
              <span class="mensaje-error">Ingresa un correo válido.</span>
            </div>
            <div class="campo">
              <label for="perfil-nacimiento">Fecha de nacimiento</label>
              <input id="perfil-nacimiento" type="date" formControlName="fecha_nacimiento" />
            </div>
            <div class="acciones-form">
              <button class="btn btn-secundario" type="button" (click)="panel.set('ninguno')">Cancelar</button>
              <button class="btn btn-primario" type="submit" [disabled]="guardando()">Guardar cambios</button>
            </div>
          </form>
        </section>
      }

      @if (panel() === 'meta') {
        <section class="tarjeta mt-20" aria-labelledby="titulo-meta">
          <h2 id="titulo-meta" class="titulo-seccion">Meta personal de sueño</h2>
          <form [formGroup]="formMeta" (ngSubmit)="guardarMeta()" novalidate>
            <div class="campo" [class.con-error]="formMeta.controls.horas_objetivo.invalid && formMeta.controls.horas_objetivo.touched">
              <label for="meta-horas">Horas objetivo al día (4 a 12)</label>
              <input id="meta-horas" type="number" step="0.5" min="4" max="12" formControlName="horas_objetivo" />
              <span class="mensaje-error">Ingresa un valor entre 4 y 12 horas.</span>
            </div>
            <div class="campo-fila">
              <div class="campo">
                <label for="meta-dormir">Hora ideal de dormir</label>
                <input id="meta-dormir" type="time" formControlName="hora_dormir_objetivo" />
              </div>
              <div class="campo">
                <label for="meta-despertar">Hora ideal de despertar</label>
                <input id="meta-despertar" type="time" formControlName="hora_despertar_objetivo" />
              </div>
            </div>
            <div class="acciones-form">
              <button class="btn btn-secundario" type="button" (click)="panel.set('ninguno')">Cancelar</button>
              <button class="btn btn-primario" type="submit" [disabled]="guardando()">Guardar meta</button>
            </div>
          </form>
        </section>
      }

      @if (panel() === 'contrasena') {
        <section class="tarjeta mt-20" aria-labelledby="titulo-clave">
          <h2 id="titulo-clave" class="titulo-seccion">Cambiar contraseña</h2>
          <form [formGroup]="formClave" (ngSubmit)="guardarContrasena()" novalidate>
            <div class="campo" [class.con-error]="formClave.controls.contrasena_actual.invalid && formClave.controls.contrasena_actual.touched">
              <label for="clave-actual">Contraseña actual</label>
              <input id="clave-actual" type="password" formControlName="contrasena_actual" autocomplete="current-password" />
              <span class="mensaje-error">Ingresa tu contraseña actual.</span>
            </div>
            <div class="campo" [class.con-error]="formClave.controls.nueva_contrasena.invalid && formClave.controls.nueva_contrasena.touched">
              <label for="clave-nueva">Nueva contraseña (mínimo 8 caracteres)</label>
              <input id="clave-nueva" type="password" formControlName="nueva_contrasena" autocomplete="new-password" />
              <span class="mensaje-error">Debe tener al menos 8 caracteres.</span>
            </div>
            <div class="campo" [class.con-error]="formClave.controls.confirmar_contrasena.touched && (formClave.controls.confirmar_contrasena.invalid || formClave.hasError('noCoincide'))">
              <label for="clave-confirmar">Confirmar nueva contraseña</label>
              <input id="clave-confirmar" type="password" formControlName="confirmar_contrasena" autocomplete="new-password" />
              <span class="mensaje-error">Las contraseñas nuevas no coinciden.</span>
            </div>
            <div class="acciones-form">
              <button class="btn btn-secundario" type="button" (click)="panel.set('ninguno')">Cancelar</button>
              <button class="btn btn-primario" type="submit" [disabled]="guardando()">Actualizar clave</button>
            </div>
          </form>
        </section>
      }

      <section class="seccion-espaciada" aria-labelledby="titulo-wearables">
        <h2 id="titulo-wearables" class="titulo-seccion">Dispositivos wearables</h2>
        <ul class="lista-sesiones">
          @for (d of wearables(); track d.proveedor) {
            <li class="fila fila-entre">
              <div>
                <p class="fila-titulo">
                  {{ d.nombre }}
                  <span class="insignia" [class.exito]="d.estado === 'conectado'" style="margin-left: 6px;">
                    {{ d.estado }}
                  </span>
                </p>
                <p class="fila-subtitulo">
                  @if (d.ultima_sincronizacion) {
                    Última sincronización: {{ d.ultima_sincronizacion | date: 'dd/MM/yyyy, h:mm a' }}
                  } @else {
                    Sin sincronizaciones aún ({{ d.modo }})
                  }
                </p>
              </div>
              <div class="acciones-fila">
                @if (d.estado === 'conectado') {
                  <button
                    class="btn btn-primario btn-pequeno"
                    type="button"
                    [disabled]="sincronizando()"
                    (click)="sincronizar(d.proveedor)"
                  >
                    {{ sincronizando() ? 'Sincronizando...' : 'Sincronizar' }}
                  </button>
                  <button
                    class="btn btn-peligro btn-pequeno"
                    type="button"
                    (click)="desconectar(d.proveedor)"
                  >
                    Desconectar
                  </button>
                } @else {
                  <button
                    class="btn btn-secundario btn-pequeno"
                    type="button"
                    (click)="conectar(d.proveedor)"
                  >
                    Conectar
                  </button>
                }
              </div>
            </li>
          }
        </ul>
      </section>

      <section class="seccion-espaciada" aria-labelledby="titulo-mas-opciones">
        <h2 id="titulo-mas-opciones" class="titulo-seccion">Más opciones</h2>
        <nav aria-label="Accesos adicionales">
          <ul class="lista-enlaces">
            <li>
              <a class="fila" routerLink="/notificaciones">
                <span class="fila-titulo">Notificaciones</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </a>
            </li>
            <li>
              <a class="fila" routerLink="/recomendaciones">
                <span class="fila-titulo">Recomendaciones</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </a>
            </li>
            <li>
              <a class="fila" routerLink="/novedades">
                <span class="fila-titulo">Novedades</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </a>
            </li>
          </ul>
        </nav>
      </section>

      <button class="btn btn-peligro mt-20" type="button" (click)="auth.cerrarSesion()">
        Cerrar sesión
      </button>
    </main>
  `,
})
export class PerfilComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  protected readonly auth = inject(AuthService);
  private readonly suenoService = inject(SuenoService);

  protected readonly panel = signal<PanelActivo>('ninguno');
  protected readonly guardando = signal(false);
  protected readonly sincronizando = signal(false);
  protected readonly error = signal('');
  protected readonly mensajeOk = signal('');
  protected readonly wearables = signal<DispositivoWearable[]>([]);
  protected readonly meta = signal<MetaSueno>({
    id: null,
    horas_objetivo: 8,
    hora_dormir_objetivo: null,
    hora_despertar_objetivo: null,
  });

  protected readonly formPerfil = this.fb.group({
    nombre_completo: ['', [Validators.required, Validators.minLength(2)]],
    correo: ['', [Validators.required, Validators.email]],
    fecha_nacimiento: [''],
  });

  protected readonly formMeta = this.fb.group({
    horas_objetivo: [8, [Validators.required, Validators.min(4), Validators.max(12)]],
    hora_dormir_objetivo: [''],
    hora_despertar_objetivo: [''],
  });

  protected readonly formClave = this.fb.group(
    {
      contrasena_actual: ['', [Validators.required]],
      nueva_contrasena: ['', [Validators.required, Validators.minLength(8)]],
      confirmar_contrasena: ['', [Validators.required]],
    },
    { validators: coincidirNuevasClaves },
  );

  async ngOnInit(): Promise<void> {
    const estadoWearable = this.route.snapshot.queryParamMap.get('wearable');
    if (estadoWearable === 'conectado') {
      this.mensajeOk.set('Dispositivo wearable vinculado correctamente.');
    } else if (estadoWearable === 'cancelado') {
      this.error.set('Vinculación wearable cancelada.');
    }

    try {
      const [meta, dispositivos] = await Promise.all([
        this.suenoService.obtenerMetaActiva(),
        this.suenoService.listarWearables(),
      ]);
      this.meta.set(meta);
      this.wearables.set(dispositivos);
    } catch {
      // Mantiene valores por defecto si falla la carga inicial
    }
  }

  protected async conectar(proveedor: ProveedorWearable): Promise<void> {
    this.error.set('');
    this.mensajeOk.set('');
    try {
      const res = await this.suenoService.conectarWearable(proveedor);
      if (res.modo === 'oauth' && res.url_autorizacion) {
        window.location.href = res.url_autorizacion;
        return;
      }
      this.wearables.set(await this.suenoService.listarWearables());
      this.mensajeOk.set('Dispositivo vinculado. Ya puedes pulsar "Sincronizar".');
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo vincular el dispositivo.'));
    }
  }

  protected async sincronizar(proveedor: ProveedorWearable): Promise<void> {
    this.error.set('');
    this.mensajeOk.set('');
    this.sincronizando.set(true);
    try {
      const msg = await this.suenoService.sincronizarWearable(proveedor);
      this.wearables.set(await this.suenoService.listarWearables());
      this.mensajeOk.set(msg);
    } catch (err) {
      this.error.set(
        this.auth.extraerMensajeError(
          err,
          'No se pudo sincronizar el dispositivo. Puedes usar el registro manual.',
        ),
      );
    } finally {
      this.sincronizando.set(false);
    }
  }

  protected async desconectar(proveedor: ProveedorWearable): Promise<void> {
    this.error.set('');
    this.mensajeOk.set('');
    try {
      await this.suenoService.desconectarWearable(proveedor);
      this.wearables.set(await this.suenoService.listarWearables());
      this.mensajeOk.set('Dispositivo desconectado.');
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo desconectar el dispositivo.'));
    }
  }

  protected abrirPanel(destino: Exclude<PanelActivo, 'ninguno'>): void {
    this.error.set('');
    this.mensajeOk.set('');
    if (this.panel() === destino) {
      this.panel.set('ninguno');
      return;
    }

    if (destino === 'perfil') {
      const u = this.auth.usuario();
      this.formPerfil.setValue({
        nombre_completo: u?.nombre_completo ?? '',
        correo: u?.correo ?? '',
        fecha_nacimiento: u?.fecha_nacimiento ?? '',
      });
    } else if (destino === 'meta') {
      const m = this.meta();
      this.formMeta.setValue({
        horas_objetivo: m.horas_objetivo,
        hora_dormir_objetivo: m.hora_dormir_objetivo ?? '',
        hora_despertar_objetivo: m.hora_despertar_objetivo ?? '',
      });
    } else {
      this.formClave.reset();
    }

    this.panel.set(destino);
  }

  protected async guardarPerfil(): Promise<void> {
    if (this.formPerfil.invalid) {
      this.formPerfil.markAllAsTouched();
      return;
    }
    this.error.set('');
    this.guardando.set(true);
    try {
      const raw = this.formPerfil.getRawValue();
      const actualizado = await this.suenoService.actualizarPerfil({
        nombre_completo: raw.nombre_completo,
        correo: raw.correo,
        fecha_nacimiento: raw.fecha_nacimiento || null,
      });
      this.auth.actualizarUsuarioLocal(actualizado);
      this.panel.set('ninguno');
      this.mensajeOk.set('Información de perfil actualizada.');
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo actualizar el perfil.'));
    } finally {
      this.guardando.set(false);
    }
  }

  protected async guardarMeta(): Promise<void> {
    if (this.formMeta.invalid) {
      this.formMeta.markAllAsTouched();
      return;
    }
    this.error.set('');
    this.guardando.set(true);
    try {
      const raw = this.formMeta.getRawValue();
      const nuevaMeta = await this.suenoService.guardarMetaActiva({
        horas_objetivo: Number(raw.horas_objetivo),
        hora_dormir_objetivo: raw.hora_dormir_objetivo || null,
        hora_despertar_objetivo: raw.hora_despertar_objetivo || null,
      });
      this.meta.set(nuevaMeta);
      this.panel.set('ninguno');
      this.mensajeOk.set(`Meta diaria guardada en ${nuevaMeta.horas_objetivo} horas.`);
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo actualizar tu meta.'));
    } finally {
      this.guardando.set(false);
    }
  }

  protected async guardarContrasena(): Promise<void> {
    if (this.formClave.invalid) {
      this.formClave.markAllAsTouched();
      return;
    }
    this.error.set('');
    this.guardando.set(true);
    try {
      await this.suenoService.cambiarContrasena(this.formClave.getRawValue());
      this.formClave.reset();
      this.panel.set('ninguno');
      this.mensajeOk.set('Contraseña actualizada correctamente.');
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo cambiar la contraseña.'));
    } finally {
      this.guardando.set(false);
    }
  }
}
