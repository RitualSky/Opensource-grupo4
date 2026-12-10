import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { CargaAcademicaService } from '../../core/services/carga-academica.service';
import { NotificationService } from '../../core/services/notification.service';
import { Silabo } from '../../core/models/carga-academica.model';
import { SilabosComponent } from './silabos.component';

describe('SilabosComponent', () => {
  let api: jasmine.SpyObj<CargaAcademicaService>;
  let notifications: jasmine.SpyObj<NotificationService>;

  beforeEach(() => {
    api = jasmine.createSpyObj<CargaAcademicaService>('CargaAcademicaService', ['silabos', 'estadoSilabo']);
    api.silabos.and.returnValue(of([]));
    notifications = jasmine.createSpyObj<NotificationService>('NotificationService', ['showError', 'showSuccess']);
    TestBed.configureTestingModule({
      imports: [SilabosComponent],
      providers: [
        { provide: CargaAcademicaService, useValue: api },
        { provide: NotificationService, useValue: notifications }
      ]
    });
  });

  it('loads, filters and labels syllabi', () => {
    const fixture = TestBed.createComponent(SilabosComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.setFiltro('APROBADO');
    fixture.detectChanges();
    expect(api.silabos).toHaveBeenCalledWith('2026-2', 'APROBADO');
    expect(component.estadoSilabo('APROBADO')).toBe('Aprobado');
    expect(component.estadoSilabo('OBSERVADO')).toBe('Requiere cambios');
    expect(component.estadoSilabo('PENDIENTE')).toBe('Pendiente de revisión');
  });

  it('approves a syllabus and observes with required comments', () => {
    api.estadoSilabo.and.returnValue(of({} as Silabo));
    spyOn(window, 'prompt').and.returnValue('Corregir competencias');
    const fixture = TestBed.createComponent(SilabosComponent);
    const component = fixture.componentInstance;
    const silabo = { id: 1, observaciones: '', curso: { nombre: 'POO' }, docente: { nombres: 'Ana', apellidos: 'Torres' } } as never;
    component.aprobarSilabo(silabo);
    component.observarSilabo(silabo);
    expect(api.estadoSilabo).toHaveBeenCalledWith(1, 'APROBADO', '');
    expect(api.estadoSilabo).toHaveBeenCalledWith(1, 'OBSERVADO', 'Corregir competencias');
  });

  it('rejects empty observations and handles API failures', () => {
    spyOn(window, 'prompt').and.returnValue('');
    api.estadoSilabo.and.returnValue(throwError(() => ({ message: 'No se pudo actualizar' })));
    const fixture = TestBed.createComponent(SilabosComponent);
    const component = fixture.componentInstance;
    const silabo = { id: 1, observaciones: null } as never;
    component.observarSilabo(silabo);
    component.aprobarSilabo(silabo);
    expect(notifications.showError).toHaveBeenCalledWith('Escribe una observación para devolver el sílabo al docente.');
    expect(notifications.showError).toHaveBeenCalledWith('No se pudo actualizar');
  });
});
