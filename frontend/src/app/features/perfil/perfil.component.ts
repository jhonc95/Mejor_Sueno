import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-perfil',
  imports: [DatePipe, RouterLink],
  template: `
    <header class="topbar"><h1>Perfil</h1></header>

    <main id="contenido-principal" class="contenido">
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
          <p class="etiqueta">Fecha de registro</p>
          <p class="valor">{{ u.fecha_registro | date: 'dd/MM/yyyy' }}</p>
        </div>
      }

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
export class PerfilComponent {
  protected readonly auth = inject(AuthService);
}
