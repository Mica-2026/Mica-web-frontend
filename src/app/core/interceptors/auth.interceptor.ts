import { HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError, BehaviorSubject, filter, take } from 'rxjs';
import { AuthPublicService } from '../services/auth-public.service';

// Éviter les refresh en boucle
let isRefreshing = false;
const refreshSubject = new BehaviorSubject<string | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth  = inject(AuthPublicService);
  const token = auth.getAccess();

  const authReq = addToken(req, token);

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status !== 401 || req.url.includes('/auth/')) {
        return throwError(() => err);
      }

      if (isRefreshing) {
        // Attendre que le refresh en cours se termine
        return refreshSubject.pipe(
          filter(t => t !== null),
          take(1),
          switchMap(newToken => next(addToken(req, newToken)))
        );
      }

      isRefreshing = true;
      refreshSubject.next(null);

      return auth.refreshTokens().pipe(
        switchMap(() => {
          isRefreshing = false;
          const newToken = auth.getAccess();
          refreshSubject.next(newToken);
          return next(addToken(req, newToken));
        }),
        catchError(refreshErr => {
          isRefreshing = false;
          refreshSubject.next(null);
          auth.logout();
          return throwError(() => refreshErr);
        })
      );
    })
  );
};

function addToken(req: HttpRequest<any>, token: string | null) {
  if (!token) return req;
  return req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}