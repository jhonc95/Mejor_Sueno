import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './core/auth.guards';
import { NavLayoutComponent } from './shared/nav-layout.component';

export const routes: Routes = [
  // Rutas públicas (solo visitantes sin sesión)
  {
    path: '',
    pathMatch: 'full',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/bienvenida.component').then((m) => m.BienvenidaComponent),
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'signup',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/signup.component').then((m) => m.SignupComponent),
  },
  {
    path: 'forgot-password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/forgot-password.component').then((m) => m.ForgotPasswordComponent),
  },

  // Rutas privadas dentro del layout compartido (menú único)
  {
    path: '',
    component: NavLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'perfil',
        loadComponent: () =>
          import('./features/perfil/perfil.component').then((m) => m.PerfilComponent),
      },
      {
        path: 'registro',
        loadComponent: () =>
          import('./features/registro/registro.component').then((m) => m.RegistroComponent),
      },
      {
        path: 'estadisticas',
        loadComponent: () =>
          import('./features/estadisticas/estadisticas.component').then(
            (m) => m.EstadisticasComponent,
          ),
      },
      {
        path: 'alarmas',
        loadComponent: () =>
          import('./shared/modulo-pendiente.component').then((m) => m.ModuloPendienteComponent),
        data: {
          titulo: 'Alarmas',
          sprint: 'Sprint 3',
          descripcion: 'Creación, edición, activación y eliminación de alarmas persistidas en PostgreSQL.',
        },
      },
      {
        path: 'notificaciones',
        loadComponent: () =>
          import('./shared/modulo-pendiente.component').then((m) => m.ModuloPendienteComponent),
        data: {
          titulo: 'Notificaciones',
          sprint: 'Sprint 3',
          descripcion: 'Centro de alertas de metas, recomendaciones y novedades con lectura persistente.',
        },
      },
      {
        path: 'recomendaciones',
        loadComponent: () =>
          import('./shared/modulo-pendiente.component').then((m) => m.ModuloPendienteComponent),
        data: {
          titulo: 'Recomendaciones',
          sprint: 'Sprint 3',
          descripcion: 'Consejos publicados de higiene del sueño con filtro por categoría.',
        },
      },
      {
        path: 'novedades',
        loadComponent: () =>
          import('./shared/modulo-pendiente.component').then((m) => m.ModuloPendienteComponent),
        data: {
          titulo: 'Novedades',
          sprint: 'Sprint 3',
          descripcion: 'Actualizaciones y avisos generales publicados por el administrador.',
        },
      },
      {
        path: 'admin',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./shared/modulo-pendiente.component').then((m) => m.ModuloPendienteComponent),
        data: {
          titulo: 'Panel administrativo',
          sprint: 'Sprints 3–4',
          descripcion: 'Gestión CRUD de recomendaciones, novedades y cuentas de usuario.',
        },
      },
    ],
  },

  { path: '**', redirectTo: '' },
];
