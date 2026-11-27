import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

/**
 * Vista genérica temporal para los módulos planificados en los Sprints 2–4.
 */
@Component({
  selector: 'app-modulo-pendiente',
  imports: [RouterLink],
  template: `
    <header class="topbar">
      <h1>{{ titulo }}</h1>
    </header>
    <main id="contenido-principal" class="contenido">
      <section class="tarjeta">
        <span class="insignia">{{ sprint }}</span>
        <h2 class="titulo-tarjeta mt-12">Módulo listo para conectar</h2>
        <p class="texto-secundario mt-12">{{ descripcion }}</p>
        <a class="btn btn-secundario mt-20" routerLink="/dashboard">Volver al panel principal</a>
      </section>
    </main>
  `,
})
export class ModuloPendienteComponent {
  private readonly data = inject(ActivatedRoute).snapshot.data;
  protected readonly titulo = (this.data['titulo'] as string) ?? 'Módulo';
  protected readonly sprint = (this.data['sprint'] as string) ?? 'Próximo Sprint';
  protected readonly descripcion =
    (this.data['descripcion'] as string) ??
    'Esta sección se implementará en el siguiente sprint sobre la API REST.';
}
