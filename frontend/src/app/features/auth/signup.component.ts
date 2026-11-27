import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

function coincidirContrasenas(group: AbstractControl): ValidationErrors | null {
  const clave = group.get('contrasena')?.value;
  const confirmar = group.get('confirmar_contrasena')?.value;
  return clave && confirmar && clave !== confirmar ? { noCoincide: true } : null;
}

@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <a class="skip-link" href="#contenido-signup">Saltar al contenido principal</a>

    <main id="contenido-signup" class="pantalla-auth">
      <a class="btn-atras" routerLink="/login" aria-label="Volver a iniciar sesión">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </a>

      <h1>Crear cuenta</h1>
      <p class="subtitulo">Completa tus datos para comenzar</p>

      @if (errorServidor()) {
        <p class="alerta-error" role="alert">{{ errorServidor() }}</p>
      }

      <form [formGroup]="form" (ngSubmit)="enviar()" novalidate>
        <div class="campo" [class.con-error]="esInvalido('nombre_completo')">
          <label for="signup-nombre">Nombre completo</label>
          <input
            id="signup-nombre"
            type="text"
            formControlName="nombre_completo"
            placeholder="Laura Gómez"
            autocomplete="name"
            [attr.aria-invalid]="esInvalido('nombre_completo') || null"
          />
          <span class="mensaje-error">Ingresa tu nombre completo (mínimo 2 caracteres).</span>
        </div>

        <div class="campo" [class.con-error]="esInvalido('correo')">
          <label for="signup-correo">Correo electrónico</label>
          <input
            id="signup-correo"
            type="email"
            formControlName="correo"
            placeholder="correo@ejemplo.com"
            autocomplete="email"
            [attr.aria-invalid]="esInvalido('correo') || null"
          />
          <span class="mensaje-error">Ingresa un correo electrónico válido.</span>
        </div>

        <div class="campo" [class.con-error]="esInvalido('contrasena')">
          <label for="signup-contrasena">Contraseña</label>
          <input
            id="signup-contrasena"
            type="password"
            formControlName="contrasena"
            placeholder="••••••••"
            autocomplete="new-password"
            [attr.aria-invalid]="esInvalido('contrasena') || null"
          />
          <span class="mensaje-error">La contraseña debe tener al menos 8 caracteres.</span>
        </div>

        <div class="campo" [class.con-error]="confirmarInvalido()">
          <label for="signup-confirmar">Confirmar contraseña</label>
          <input
            id="signup-confirmar"
            type="password"
            formControlName="confirmar_contrasena"
            placeholder="••••••••"
            autocomplete="new-password"
            [attr.aria-invalid]="confirmarInvalido() || null"
          />
          <span class="mensaje-error">
            {{ form.hasError('noCoincide') ? 'Las contraseñas no coinciden.' : 'Confirma tu contraseña.' }}
          </span>
        </div>

        <button class="btn btn-primario" type="submit" [disabled]="cargando()">
          {{ cargando() ? 'Creando cuenta...' : 'Registrarme' }}
        </button>
      </form>

      <p class="enlace-secundario">¿Ya tienes cuenta? <a routerLink="/login">Inicia sesión</a></p>
    </main>
  `,
})
export class SignupComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly cargando = signal(false);
  protected readonly errorServidor = signal('');

  protected readonly form = this.fb.group(
    {
      nombre_completo: ['', [Validators.required, Validators.minLength(2)]],
      correo: ['', [Validators.required, Validators.email]],
      contrasena: ['', [Validators.required, Validators.minLength(8)]],
      confirmar_contrasena: ['', [Validators.required]],
    },
    { validators: coincidirContrasenas },
  );

  protected esInvalido(campo: 'nombre_completo' | 'correo' | 'contrasena'): boolean {
    const control = this.form.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }

  protected confirmarInvalido(): boolean {
    const control = this.form.controls.confirmar_contrasena;
    const tocado = control.touched || control.dirty;
    return tocado && (control.invalid || this.form.hasError('noCoincide'));
  }

  protected async enviar(): Promise<void> {
    this.errorServidor.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    try {
      await this.auth.registrar(this.form.getRawValue());
      await this.router.navigateByUrl('/dashboard');
    } catch (err) {
      this.errorServidor.set(
        this.auth.extraerMensajeError(err, 'No se pudo crear tu cuenta.'),
      );
    } finally {
      this.cargando.set(false);
    }
  }
}
