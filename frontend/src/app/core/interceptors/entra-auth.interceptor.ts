import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { from, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { EntraAuthService } from '../services/entra-auth.service';

export const entraAuthInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(environment.apiUrl)) return next(request);

  const auth = inject(EntraAuthService);
  return from(auth.acquireAccessToken()).pipe(
    switchMap(accessToken => next(request.clone({
      setHeaders: { Authorization: `Bearer ${accessToken}` }
    })))
  );
};
