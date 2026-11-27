import { HttpInterceptorFn } from '@angular/common/http';

/**
 * Envía automáticamente la cookie HttpOnly de sesión en cada petición hacia /api.
 */
export const credentialsInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api')) {
    return next(req);
  }
  return next(req.clone({ withCredentials: true }));
};
