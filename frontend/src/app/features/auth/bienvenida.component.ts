import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-bienvenida',
  imports: [RouterLink],
  template: `
    <a class="skip-link" href="#contenido-bienvenida">Saltar al contenido principal</a>

    <main id="contenido-bienvenida" class="pantalla-auth">
      <div class="marca-decorativa">
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#DCEAFB" stroke-width="1.6"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />
        </svg>
        <span class="visualmente-oculto">Ícono decorativo de luna</span>
      </div>

      <h1>Mejor Sueño</h1>
      <p class="subtitulo">Descansa mejor, vive mejor</p>

      <nav aria-label="Acceso a la aplicación">
        <a class="btn btn-primario mb-14" routerLink="/login">Iniciar sesión</a>
        <a class="btn btn-secundario" routerLink="/signup">Crear una cuenta</a>
      </nav>
    </main>
  `,
})
export class BienvenidaComponent {}
