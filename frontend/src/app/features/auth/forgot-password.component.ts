import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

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

        <button class="btn btn-primario" type="submit">Enviar instrucciones</button>

        @if (enviado()) {
          <p class="confirmacion-envio" role="status">
            Si el correo está registrado, recibirás instrucciones cuando el servicio SMTP esté activo (Sprint 3).
          </p>
        }
      </form>

      <p class="enlace-secundario"><a routerLink="/login">Volver a iniciar sesión</a></p>
    </main>
  `,
})
export class ForgotPasswordComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly enviado = signal(false);

  protected readonly form = this.fb.group({
    correo: ['', [Validators.required, Validators.email]],
  });

  protected correoInvalido(): boolean {
    const c = this.form.controls.correo;
    return c.invalid && (c.touched || c.dirty);
  }

  protected enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviado.set(true);
    this.form.reset();
  }
}
