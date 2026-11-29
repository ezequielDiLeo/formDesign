import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../environments/environment';

const apiOrigin = new URL(environment.apiUrl, window.location.origin).origin;

export const apiCredentialsInterceptor: HttpInterceptorFn = (request, next) => {
  if (new URL(request.url, window.location.origin).origin === apiOrigin) {
    return next(request.clone({ withCredentials: true }));
  }
  return next(request);
};
