import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) return throwError(() => err);
      const msg = typeof err.error?.message === 'string'
        ? err.error.message
        : Array.isArray(err.error?.message) ? err.error.message[0]
        : 'Une erreur est survenue';
      if (err.status !== 404) toast.error(msg);
      return throwError(() => err);
    })
  );
};