import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';

/**
 * Shell compartido para las vistas autenticadas: barra inferior en móvil (<900px)
 * y barra lateral fija en escritorio (>=900px), evitando duplicar el menú.
 */
@Component({
  selector: 'app-nav-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <a class="skip-link" href="#contenido-principal">Saltar al contenido principal</a>

    <div class="app-shell">
      <nav class="nav-principal" aria-label="Navegación principal">
        <ul>
          <li>
            <a routerLink="/dashboard" routerLinkActive="activo" ariaCurrentWhenActive="page">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M4 11.5 12 4l8 7.5" />
                <path d="M6 10v9a1 1 0 0 0 1 1h4v-5h2v5h4a1 1 0 0 0 1-1v-9" />
              </svg>
              <span>Inicio</span>
            </a>
          </li>
          <li>
            <a routerLink="/registro" routerLinkActive="activo" ariaCurrentWhenActive="page">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />
              </svg>
              <span>Registro</span>
            </a>
          </li>
          <li>
            <a routerLink="/estadisticas" routerLinkActive="activo" ariaCurrentWhenActive="page">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 19V10" /><path d="M12 19V5" /><path d="M19 19v-7" />
              </svg>
              <span>Estadísticas</span>
            </a>
          </li>
          <li>
            <a routerLink="/alarmas" routerLinkActive="activo" ariaCurrentWhenActive="page">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="13" r="7.5" /><path d="M12 9v4l3 2" /><path d="M9 2h6" />
              </svg>
              <span>Alarmas</span>
            </a>
          </li>
          <li>
            <a routerLink="/perfil" routerLinkActive="activo" ariaCurrentWhenActive="page">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="8" r="3.2" /><path d="M5 20c1.2-3.6 4-5.4 7-5.4s5.8 1.8 7 5.4" />
              </svg>
              <span>Perfil</span>
            </a>
          </li>
          @if (auth.esAdmin()) {
            <li>
              <a routerLink="/admin" routerLinkActive="activo" ariaCurrentWhenActive="page">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                </svg>
                <span>Admin</span>
              </a>
            </li>
          }
        </ul>
      </nav>

      <div class="app-columna">
        <router-outlet />
      </div>
    </div>
  `,
})
export class NavLayoutComponent {
  protected readonly auth = inject(AuthService);
}
