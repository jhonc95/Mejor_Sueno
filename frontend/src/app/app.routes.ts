import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './core/auth.guards';
import { NavLayoutComponent } from './shared/nav-layout.component';

export const routes: Routes = [
  // Rutas públicas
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
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./features/auth/reset-password.component').then((m) => m.ResetPasswordComponent),
  },

  // Rutas privadas dentro del layout compartido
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
          import('./features/alarmas/alarmas.component').then((m) => m.AlarmasComponent),
      },
      {
        path: 'perfil',
        loadComponent: () =>
          import('./features/perfil/perfil.component').then((m) => m.PerfilComponent),
      },
      {
        path: 'notificaciones',
        loadComponent: () =>
          import('./features/notificaciones/notificaciones.component').then(
            (m) => m.NotificacionesComponent,
          ),
      },
      {
        path: 'recomendaciones',
        loadComponent: () =>
          import('./features/recomendaciones/recomendaciones.component').then(
            (m) => m.RecomendacionesComponent,
          ),
      },
      {
        path: 'novedades',
        loadComponent: () =>
          import('./features/novedades/novedades.component').then((m) => m.NovedadesComponent),
      },

      // Panel administrativo (rol admin)
      {
        path: 'admin',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/admin-panel.component').then((m) => m.AdminPanelComponent),
      },
      {
        path: 'admin/recomendaciones',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/admin-recomendaciones.component').then(
            (m) => m.AdminRecomendacionesComponent,
          ),
      },
      {
        path: 'admin/novedades',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/admin-novedades.component').then(
            (m) => m.AdminNovedadesComponent,
          ),
      },
      {
        path: 'admin/usuarios',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./shared/modulo-pendiente.component').then((m) => m.ModuloPendienteComponent),
        data: {
          titulo: 'Gestión de usuarios',
          sprint: 'Sprint 4',
          descripcion: 'Búsqueda de usuarios, activación/inactivación de cuentas y cambio de roles.',
        },
      },
    ],
  },

  { path: '**', redirectTo: '' },
];
