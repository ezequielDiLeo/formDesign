import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';
import { ResponseNotificationsService } from './response-notifications.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const responseNotifications = inject(ResponseNotificationsService);

  if (auth.currentUser()) {
    responseNotifications.start();
    return true;
  }

  return auth.getCurrentUser().pipe(
    map(() => {
      responseNotifications.start();
      return true;
    }),
    catchError(error => {
      if (error.status !== 401) {
        return of(router.createUrlTree(['/login'], { queryParams: { error: 'api' } }));
      }
      return of(router.createUrlTree(['/setup']));
    })
  );
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.currentUser()) {
    return router.createUrlTree(['/dashboard']);
  }

  return auth.getCurrentUser().pipe(
    map(() => router.createUrlTree(['/dashboard'])),
    catchError(() => of(true))
  );
};

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.currentUser()) {
    return auth.isAdmin() ? true : router.createUrlTree(['/dashboard']);
  }

  return auth.getCurrentUser().pipe(
    map(({ user }) => (user.role === 'ADMIN' ? true : router.createUrlTree(['/dashboard']))),
    catchError(() => of(router.createUrlTree(['/setup'])))
  );
};