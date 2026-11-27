import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return (await auth.verificarSesion()) ? true : router.createUrlTree(['/login']);
};

export const adminGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!(await auth.verificarSesion())) {
    return router.createUrlTree(['/login']);
  }
  return auth.esAdmin() ? true : router.createUrlTree(['/dashboard']);
};

export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!(await auth.verificarSesion())) {
    return true;
  }
  return router.createUrlTree([auth.esAdmin() ? '/admin' : '/dashboard']);
};
