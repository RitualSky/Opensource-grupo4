import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (request, next) => next(request).pipe(
  catchError((error: HttpErrorResponse) => {
    const serverMessage = typeof error.error?.message === 'string'
      ? error.error.message
      : undefined;
    const message = serverMessage ?? getErrorMessage(error);

    return throwError(() => ({
      status: error.status,
      message,
      error: error.error?.error ?? 'Error'
    }));
  })
);

function getErrorMessage(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'No se pudo conectar con el servidor. Verifica que el backend esté iniciado e inténtalo de nuevo.';
  }
  if (error.status === 401) {
    return 'La API rechazó el token de Entra ID (401). Verifica el permiso access_as_user, la audiencia y el tenant configurados.';
  }
  if (error.status === 403) {
    return 'La cuenta autenticada no tiene permisos para realizar esta solicitud (403).';
  }
  if (error.status >= 500) {
    return `Error interno del servidor (HTTP ${error.status}).`;
  }

  return `La solicitud al servidor falló (HTTP ${error.status}).`;
}
