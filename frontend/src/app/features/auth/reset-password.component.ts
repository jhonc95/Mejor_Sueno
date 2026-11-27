import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

function coincidirClaves(group: AbstractControl): ValidationErrors | null {
  const a = group.get('nueva_contrasena')?.value;
  const b = group.get('confirmar_contrasena')?.value;
  return a && b && a !== b ? { noCoincide: true } : null;
}

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <a class="skip-link" href="#contenido-restablecer">Saltar al contenido principal</a>

    <main id="contenido-restablecer" class="pantalla-auth">
      <h1>Nueva contraseña</h1>
      <p class="subtitulo">Define una contraseña nueva para tu cuenta</p>

      @if (!token) {
        <p class="alerta-error" role="alert">El enlace no contiene un token válido.</p>
        <a class="btn btn-secundario" routerLink="/forgot-password">Solicitar un nuevo enlace</a>
      } @else {
        @if (error()) {
          <p class="alerta-error" role="alert">{{ error() }}</p>
        }

        @if (mensajeOk()) {
          <p class="confirmacion-envio mb-16" role="status">{{ mensajeOk() }}</p>
          <a class="btn btn-primario" routerLink="/login">Ir a iniciar sesión</a>
        } @else {
          <form [formGroup]="form" (ngSubmit)="enviar()" novalidate>
            <div class="campo" [class.con-error]="form.controls.nueva_contrasena.invalid && form.controls.nueva_contrasena.touched">
              <label for="reset-clave">Nueva contraseña</label>
              <input id="reset-clave" type="password" formControlName="nueva_contrasena" autocomplete="new-password" placeholder="••••••••" />
              <span class="mensaje-error">Debe tener al menos 8 caracteres.</span>
            </div>

            <div class="campo" [class.con-error]="form.controls.confirmar_contrasena.touched && (form.controls.confirmar_contrasena.invalid || form.hasError('noCoincide'))">
              <label for="reset-confirmar">Confirmar contraseña</label>
              <input id="reset-confirmar" type="password" formControlName="confirmar_contrasena" autocomplete="new-password" placeholder="••••••••" />
              <span class="mensaje-error">Las contraseñas no coinciden.</span>
            </div>

            <button class="btn btn-primario" type="submit" [disabled]="guardando()">
              {{ guardando() ? 'Actualizando...' : 'Guardar nueva contraseña' }}
            </button>
          </form>
        }
      }
    </main>
  `,
})
export class ResetPasswordComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);

  protected readonly token = this.route.snapshot.queryParamMap.get('token') ?? '';
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly mensajeOk = signal('');

  protected readonly form = this.fb.group(
    {
      nueva_contrasena: ['', [Validators.required, Validators.minLength(8)]],
      confirmar_contrasena: ['', [Validators.required]],
    },
    { validators: coincidirClaves },
  );

  protected async enviar(): Promise<void> {
    this.error.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    try {
      const msg = await this.auth.restablecerContrasena({
        token: this.token,
        ...this.form.getRawValue(),
      });
      this.mensajeOk.set(msg);
    } catch (err) {
      this.error.set(this.auth.extraerMensajeError(err, 'No se pudo restablecer la contraseña.'));
    } finally {
      this.guardando.set(false);
    }
  }
}
