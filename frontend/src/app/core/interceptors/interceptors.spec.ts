import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { entraAuthInterceptor } from './entra-auth.interceptor';
import { errorInterceptor } from './error.interceptor';
import { loadingInterceptor } from './loading.interceptor';
import { EntraAuthService } from '../services/entra-auth.service';
import { LoadingService } from '../services/loading.service';

describe('HTTP interceptors', () => {
  it('only adds a bearer token to API requests', async () => {
    const auth = jasmine.createSpyObj<EntraAuthService>('EntraAuthService', ['acquireAccessToken']);
    auth.acquireAccessToken.and.resolveTo('sample-token');
    TestBed.configureTestingModule({ providers: [{ provide: EntraAuthService, useValue: auth }] });
    const handler = jasmine.createSpy('next').and.returnValue(of(new HttpResponse()));
    const apiRequest = new HttpRequest('GET', `${environment.apiUrl}/cargas-academicas`);

    await new Promise<void>((resolve, reject) => {
      TestBed.runInInjectionContext(() => entraAuthInterceptor(apiRequest, handler)).subscribe({
        complete: resolve,
        error: reject
      });
    });

    expect(auth.acquireAccessToken).toHaveBeenCalled();
    const authorized = handler.calls.mostRecent().args[0] as HttpRequest<unknown>;
    expect(authorized.headers.get('Authorization')).toBe('Bearer sample-token');

    const outsideApi = new HttpRequest('GET', 'https://example.test/data');
    const passThrough = jasmine.createSpy('passThrough').and.returnValue(of(new HttpResponse()));
    entraAuthInterceptor(outsideApi, passThrough).subscribe();
    expect(passThrough).toHaveBeenCalledOnceWith(outsideApi);
    expect(auth.acquireAccessToken).toHaveBeenCalledTimes(1);
  });

  it('maps HTTP failures to actionable messages and preserves server messages', () => {
    const cases: Array<[number, string]> = [
      [0, 'No se pudo conectar'],
      [401, 'token de Entra ID'],
      [403, 'no tiene permisos'],
      [503, 'Error interno del servidor'],
      [404, 'falló (HTTP 404)']
    ];

    for (const [status, expected] of cases) {
      const request = new HttpRequest('GET', '/test');
      let actual = '';
      errorInterceptor(request, () => throwError(() => new HttpErrorResponse({ status }))).subscribe({
        error: (error: { message: string }) => actual = error.message
      });
      expect(actual).toContain(expected);
    }

    let serverMessage = '';
    errorInterceptor(new HttpRequest('GET', '/test'), () =>
      throwError(() => new HttpErrorResponse({ status: 409, error: { message: 'Conflicto de horario', error: 'Conflict' } }))
    ).subscribe({ error: (error: { message: string }) => serverMessage = error.message });
    expect(serverMessage).toBe('Conflicto de horario');
  });

  it('balances loading state on both successful and failed requests', () => {
    const loading = new LoadingService();
    TestBed.configureTestingModule({ providers: [{ provide: LoadingService, useValue: loading }] });
    const request = new HttpRequest('GET', '/test');

    TestBed.runInInjectionContext(() => loadingInterceptor(request, () => of(new HttpResponse()))).subscribe();
    expect(loading.loading()).toBeFalse();

    TestBed.runInInjectionContext(() =>
      loadingInterceptor(request, () => throwError(() => new Error('failed')))
    ).subscribe({ error: () => undefined });
    expect(loading.loading()).toBeFalse();
  });
});
