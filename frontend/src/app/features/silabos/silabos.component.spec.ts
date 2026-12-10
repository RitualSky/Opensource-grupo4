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
    const pendingSyllabus = {
      estadoAprobacion: 'PENDIENTE'
    } as Silabo;
    api.silabos.and.returnValues(of([]), of([pendingSyllabus]), of([]), of([pendingSyllabus]));
    const pendingChanges: number[] = [];
    component.pendientesChange.subscribe(count => pendingChanges.push(count));
    component.estado$.subscribe();
    component.setFiltro('APROBADO');
    expect(api.silabos).toHaveBeenCalledWith('2026-2', 'APROBADO');
    expect(pendingChanges).toEqual([1, 1]);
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
    const prompt = spyOn(window, 'prompt').and.returnValue('');
    api.estadoSilabo.and.returnValue(throwError(() => ({ message: 'No se pudo actualizar' })));
    const fixture = TestBed.createComponent(SilabosComponent);
    const component = fixture.componentInstance;
    const silabo = { id: 1, observaciones: null } as never;
    component.observarSilabo(silabo);
    component.aprobarSilabo(silabo);
    prompt.and.returnValue('Validar datos');
    component.observarSilabo(silabo);
    expect(notifications.showError).toHaveBeenCalledWith('Escribe una observación para devolver el sílabo al docente.');
    expect(notifications.showError).toHaveBeenCalledWith('No se pudo actualizar');
  });

  it('supports syllabus search and cancelled observation prompts', () => {
    spyOn(window, 'prompt').and.returnValue(null);
    const fixture = TestBed.createComponent(SilabosComponent);
    const component = fixture.componentInstance;
    const syllabi = [
      { curso: { nombre: 'Programación' }, docente: { nombres: 'Ana', apellidos: 'Torres' } },
      { curso: { nombre: 'Gestión' }, docente: { nombres: 'Luis', apellidos: 'Mendoza' } },
      {}
    ] as never[];
    expect(component.filtrarSilabos(syllabi)).toHaveSize(3);
    component.busqueda = '  PROGRAMACIÓN ';
    expect(component.filtrarSilabos(syllabi)).toHaveSize(1);
    component.busqueda = 'mendoza';
    expect(component.filtrarSilabos(syllabi)).toHaveSize(1);
    component.observarSilabo({ id: 1 } as never);
    expect(api.estadoSilabo).not.toHaveBeenCalled();
  });

  it('uses the fallback message when syllabus loading fails without a message', () => {
    api.silabos.and.returnValue(throwError(() => ({})));
    const fixture = TestBed.createComponent(SilabosComponent);
    let errorMessage = '';
    fixture.componentInstance.estado$.subscribe(state => {
      if (state.tipo === 'error') errorMessage = state.mensaje;
    });
    expect(errorMessage).toBe('No se pudieron cargar los sílabos.');
  });
});
