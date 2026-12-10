import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { CargaAcademicaService } from '../../core/services/carga-academica.service';
import { NotificationService } from '../../core/services/notification.service';
import { ReemplazoContingencia } from '../../core/models/carga-academica.model';
import { ReemplazosComponent } from './reemplazos.component';

describe('ReemplazosComponent', () => {
  let api: jasmine.SpyObj<CargaAcademicaService>;
  let notifications: jasmine.SpyObj<NotificationService>;

  beforeEach(() => {
    api = jasmine.createSpyObj<CargaAcademicaService>('CargaAcademicaService', [
      'catalogos', 'list', 'reemplazos', 'guardarReemplazo', 'confirmarReemplazo'
    ]);
    api.catalogos.and.returnValue(of({ docentes: [], cursos: [], sedes: [], ciclos: [] }));
    api.list.and.returnValue(of([]));
    api.reemplazos.and.returnValue(of([]));
    notifications = jasmine.createSpyObj<NotificationService>('NotificationService', ['showError', 'showSuccess']);
    TestBed.configureTestingModule({
      imports: [ReemplazosComponent],
      providers: [
        { provide: CargaAcademicaService, useValue: api },
        { provide: NotificationService, useValue: notifications }
      ]
    });
  });

  it('filters compatible replacement teachers and validates required fields', () => {
    const fixture = TestBed.createComponent(ReemplazosComponent);
    const component = fixture.componentInstance;
    const carga = { id: 1, docenteId: 2, cursoId: 4 } as never;
    const catalogos = {
      docentes: [
        { id: 2, nombre: 'Original', especialidad: 'Programación' },
        { id: 3, nombre: 'Reemplazo', especialidad: 'Programación' }
      ],
      cursos: [{ id: 4, nombre: 'POO', especialidadRequerida: 'Programación' }],
      sedes: [], ciclos: []
    };
    component.reemplazo.cargaId = 1;
    expect(component.docentesReemplazo([carga], catalogos).map(d => d.id)).toEqual([3]);

    component.reemplazo = { cargaId: null, docenteReemplazoId: null, fecha: '', motivo: '' };
    component.guardarReemplazo();
    expect(notifications.showError).toHaveBeenCalled();
  });

  it('registers and confirms replacements', () => {
    api.guardarReemplazo.and.returnValue(of({ id: 1 } as ReemplazoContingencia));
    api.confirmarReemplazo.and.returnValue(of({ id: 1 } as ReemplazoContingencia));
    const fixture = TestBed.createComponent(ReemplazosComponent);
    const component = fixture.componentInstance;
    component.reemplazo = { cargaId: 1, docenteReemplazoId: 3, fecha: '2026-12-10', motivo: 'Enfermedad' };
    component.guardarReemplazo();
    component.confirmarReemplazo({ id: 1 } as never);
    expect(api.guardarReemplazo).toHaveBeenCalled();
    expect(api.confirmarReemplazo).toHaveBeenCalledWith(1);
  });

  it('handles replacement API errors and labels states and weekdays', () => {
    api.guardarReemplazo.and.returnValue(throwError(() => ({ message: 'Error al guardar' })));
    api.confirmarReemplazo.and.returnValue(throwError(() => ({ message: 'Error al confirmar' })));
    const fixture = TestBed.createComponent(ReemplazosComponent);
    const component = fixture.componentInstance;
    component.reemplazo = { cargaId: 1, docenteReemplazoId: 3, fecha: '2026-12-10', motivo: 'Enfermedad' };
    component.guardarReemplazo();
    component.confirmarReemplazo({ id: 1 } as never);
    expect(notifications.showError).toHaveBeenCalledWith('Error al guardar');
    expect(notifications.showError).toHaveBeenCalledWith('Error al confirmar');
    expect(component.diaLabel('MONDAY')).toBe('Lunes');
    expect(component.diaLabel('OTHER')).toBe('OTHER');
    expect(component.estadoReemplazo('CONFIRMADO')).toBe('Confirmado');
  });

  it('handles missing course metadata and exposes load errors', () => {
    api.catalogos.and.returnValue(throwError(() => ({})));
    const fixture = TestBed.createComponent(ReemplazosComponent);
    const component = fixture.componentInstance;
    const carga = { id: 1, docenteId: 2, cursoId: 4 } as never;
    expect(component.docentesReemplazo([], { docentes: [], cursos: [], sedes: [], ciclos: [] })).toEqual([]);
    expect(component.docentesReemplazo([carga], { docentes: [], cursos: [], sedes: [], ciclos: [] })).toEqual([]);
    let errorMessage = '';
    component.estado$.subscribe(state => {
      if (state.tipo === 'error') errorMessage = state.mensaje;
    });
    expect(errorMessage).toBe('No se pudieron cargar los reemplazos.');

    api.catalogos.and.returnValue(of({ docentes: [], cursos: [], sedes: [], ciclos: [] }));
    const loaded = TestBed.createComponent(ReemplazosComponent).componentInstance;
    loaded.estado$.subscribe();
    expect(api.list).toHaveBeenCalled();
  });
});
