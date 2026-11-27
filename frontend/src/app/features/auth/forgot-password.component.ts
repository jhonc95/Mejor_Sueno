import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <a class="skip-link" href="#contenido-recuperar">Saltar al contenido principal</a>

    <main id="contenido-recuperar" class="pantalla-auth">
      <a class="btn-atras" routerLink="/login" aria-label="Volver a iniciar sesión">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </a>

      <h1>Recuperar contraseña</h1>
      <p class="subtitulo">Ingresa tu correo y te enviaremos instrucciones</p>

      @if (error()) {
        <p class="alerta-error" role="alert">{{ error() }}</p>
      }

      <form [formGroup]="form" (ngSubmit)="enviar()" novalidate>
        <div class="campo" [class.con-error]="correoInvalido()">
          <label for="recuperar-correo">Correo electrónico</label>
          <input
            id="recuperar-correo"
            type="email"
            formControlName="correo"
            placeholder="correo@ejemplo.com"
            autocomplete="email"
            [attr.aria-invalid]="correoInvalido() || null"
          />
          <span class="mensaje-error">Ingresa tu correo electrónico registrado.</span>
        </div>

        <button class="btn btn-primario" type="submit" [disabled]="enviando()">
          {{ enviando() ? 'Enviando...' : 'Enviar instrucciones' }}
        </button>

        @if (mensajeOk()) {
          <p class="confirmacion-envio" role="status">{{ mensajeOk() }}</p>
        }
      </form>

      <p class="enlace-secundario"><a routerLink="/login">Volver a iniciar sesión</a></p>
    </main>
  `,
})
export class ForgotPasswordComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);

  protected readonly enviando = signal(false);
  protected readonly mensajeOk = signal('');
  protected readonly error = signal('');

  protected readonly form = this.fb.group({
    correo: ['', [Validators.required, Validators.email]],
  });

  protected correoInvalido(): boolean {
    const c = this.form.controls.correo;
    return c.invalid && (c.touched || c.dirty);
  }

  protected async enviar(): Promise<void> {
    this.error.set('');
    this.mensajeOk.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    try {
      const msg = await this.auth.solicitarRecuperacion(this.form.controls.correo.value);
      this.mensajeOk.set(msg);
      this.form.reset();
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo procesar la solicitud.'));
    } finally {
      this.enviando.set(false);
    }
  }
}
