import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <a class="skip-link" href="#contenido-login">Saltar al contenido principal</a>

    <main id="contenido-login" class="pantalla-auth">
      <a class="btn-atras" routerLink="/" aria-label="Volver a la bienvenida">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </a>

      <h1>Iniciar sesión</h1>
      <p class="subtitulo">Bienvenido de nuevo, ingresa tus datos</p>

      @if (errorServidor()) {
        <p class="alerta-error" role="alert">{{ errorServidor() }}</p>
      }

      <form [formGroup]="form" (ngSubmit)="enviar()" novalidate>
        <div class="campo" [class.con-error]="esInvalido('correo')">
          <label for="login-correo">Correo electrónico</label>
          <input
            id="login-correo"
            type="email"
            formControlName="correo"
            placeholder="correo@ejemplo.com"
            autocomplete="email"
            [attr.aria-invalid]="esInvalido('correo') || null"
          />
          <span class="mensaje-error">Ingresa un correo electrónico válido.</span>
        </div>

        <div class="campo" [class.con-error]="esInvalido('contrasena')">
          <label for="login-contrasena">Contraseña</label>
          <input
            id="login-contrasena"
            type="password"
            formControlName="contrasena"
            placeholder="••••••••"
            autocomplete="current-password"
            [attr.aria-invalid]="esInvalido('contrasena') || null"
          />
          <span class="mensaje-error">Ingresa tu contraseña.</span>
        </div>

        <a class="olvide" routerLink="/forgot-password">¿Olvidaste tu contraseña?</a>

        <button class="btn btn-primario" type="submit" [disabled]="cargando()">
          {{ cargando() ? 'Ingresando...' : 'Iniciar sesión' }}
        </button>
      </form>

      <p class="enlace-secundario">¿No tienes cuenta? <a routerLink="/signup">Regístrate</a></p>
    </main>
  `,
})
export class LoginComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly cargando = signal(false);
  protected readonly errorServidor = signal('');

  protected readonly form = this.fb.group({
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', [Validators.required]],
  });

  protected esInvalido(campo: 'correo' | 'contrasena'): boolean {
    const control = this.form.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }

  protected async enviar(): Promise<void> {
    this.errorServidor.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    try {
      const usuario = await this.auth.login(this.form.getRawValue());
      await this.router.navigateByUrl(usuario.rol === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      this.errorServidor.set(
        this.auth.extraerMensajeError(err, 'No se pudo iniciar sesión. Verifica tus credenciales.'),
      );
    } finally {
      this.cargando.set(false);
    }
  }
}
