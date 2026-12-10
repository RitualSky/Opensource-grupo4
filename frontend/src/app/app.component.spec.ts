import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { AppComponent } from './app.component';
import { EntraAuthService } from './core/services/entra-auth.service';
import { LoadingService } from './core/services/loading.service';
import { NotificationService } from './core/services/notification.service';
import { CargaAcademicaService } from './core/services/carga-academica.service';

describe('AppComponent', () => {
  const auth = jasmine.createSpyObj<EntraAuthService>('EntraAuthService', ['initialize', 'signOut', 'signIn'], {
    status: signal('authenticated'),
    displayName: 'Ana Torres',
    initials: 'AT',
    errorMessage: signal('')
  });

  beforeEach(() => {
    auth.initialize.and.returnValue(Promise.resolve());
    auth.signOut.and.returnValue(Promise.resolve());

    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        { provide: EntraAuthService, useValue: auth },
        { provide: LoadingService, useValue: { loading: signal(false) } },
        { provide: NotificationService, useValue: jasmine.createSpyObj<NotificationService>('NotificationService', ['showError', 'showSuccess', 'dismiss', 'current']) },
        {
          provide: CargaAcademicaService,
          useValue: jasmine.createSpyObj<CargaAcademicaService>('CargaAcademicaService', ['list', 'catalogos', 'disponibilidades', 'reemplazos', 'silabos'])
        }
      ]
    });

    const api = TestBed.inject(CargaAcademicaService) as jasmine.SpyObj<CargaAcademicaService>;
    api.list.and.returnValue(of([]));
    api.catalogos.and.returnValue(of({ docentes: [], cursos: [], sedes: [], ciclos: [] }));
    api.disponibilidades.and.returnValue(of([]));
    api.reemplazos.and.returnValue(of([]));
    api.silabos.and.returnValue(of([]));
  });

  it('initializes auth, navigates, and exposes titles for every tab', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    expect(auth.initialize).toHaveBeenCalled();
    for (const tab of ['inicio', 'disponibilidad', 'nueva', 'consultar', 'reemplazos', 'silabos'] as const) {
      component.navigate(tab);
      expect(component.pageTitle).toBeTruthy();
      expect(component.pageDescription).toBeTruthy();
    }
  });

  it('reports sign-out failures through notifications', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const notifications = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;
    auth.signOut.and.returnValue(Promise.reject(new Error('Sesión expirada')));

    fixture.componentInstance.cerrarSesion();
    await Promise.resolve();

    expect(notifications.showError).toHaveBeenCalledWith('Sesión expirada');

    auth.signOut.and.returnValue(Promise.reject('unknown error'));
    fixture.componentInstance.cerrarSesion();
    await Promise.resolve();
    expect(notifications.showError).toHaveBeenCalledWith('No se pudo cerrar la sesión.');
  });
});
