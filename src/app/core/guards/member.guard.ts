import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthPublicService } from '../services/auth-public.service';

export const memberGuard: CanActivateFn = () => {
  const auth   = inject(AuthPublicService);
  const router = inject(Router);
  if (auth.isLoggedIn()) return true;
  return router.createUrlTree(['/auth/connexion'], { queryParams: { redirect: location.pathname } });
};