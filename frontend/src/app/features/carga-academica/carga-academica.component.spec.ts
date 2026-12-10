import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { CargaAcademicaComponent } from './carga-academica.component';
import { CargaAcademicaService } from '../../core/services/carga-academica.service';
import { NotificationService } from '../../core/services/notification.service';
import { Catalogos, CargaAcademica, CargaAcademicaRequest } from '../../core/models/carga-academica.model';

describe('CargaAcademicaComponent', () => {
  const catalogs: Catalogos = {
    docentes: [{ id: 1, nombre: 'Ana Torres', especialidad: 'Programación' }],
    cursos: [{ id: 1, nombre: 'POO', especialidadRequerida: 'Programación' }],
    sedes: [{ id: 1, nombre: 'San Isidro' }],
    ciclos: [{ id: '2026-2', nombre: '2026-2' }]
  };
  const carga: CargaAcademica = {
    id: 1, cicloAcademico: '2026-2', docenteId: 1, docente: 'Ana Torres',
    cursoId: 1, curso: 'POO', seccion: 'A', sedeId: 1, sede: 'San Isidro',
    diaSemana: 'MONDAY', horaInicio: '18:00', horaFin: '20:00',
    estado: 'ACTIVA', horasAcumuladas: 4
  };
  const request: CargaAcademicaRequest = {
    cicloAcademico: '2026-2', docenteId: 1, cursoId: 1, seccion: 'A',
    sedeId: 1, diaSemana: 'MONDAY', horaInicio: '18:00', horaFin: '20:00'
  };

  let api: jasmine.SpyObj<CargaAcademicaService>;
  let notifications: NotificationService;

  beforeEach(() => {
    api = jasmine.createSpyObj<CargaAcademicaService>(
      'CargaAcademicaService',
      ['catalogos', 'list', 'save', 'remove']
    );
    api.catalogos.and.returnValue(of(catalogs));
    api.list.and.returnValue(of([carga]));
    api.save.and.returnValue(of(carga));
    api.remove.and.returnValue(of(void 0));
    TestBed.configureTestingModule({
      imports: [CargaAcademicaComponent],
      providers: [{ provide: CargaAcademicaService, useValue: api }]
    });
    notifications = TestBed.inject(NotificationService);
  });

  afterEach(() => notifications.dismiss());

  it('creates the module with the assignment form and list', () => {
    const fixture = TestBed.createComponent(CargaAcademicaComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.workflow-note').textContent).toContain('disponibilidad');
    expect(fixture.nativeElement.querySelector('app-carga-form')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('app-carga-list')).toBeTruthy();
    expect(fixture.componentInstance.catalogos).toEqual(catalogs);
    expect(fixture.componentInstance.cargas).toEqual([carga]);
  });

  it('loads by cycle and updates the list when filters change', () => {
    const fixture = TestBed.createComponent(CargaAcademicaComponent);
    fixture.detectChanges();
    const filters = { ciclo: '2026-2', docenteId: 1 };
    fixture.componentInstance.filtrar(filters);

    expect(api.list).toHaveBeenCalledWith(filters);
    expect(fixture.componentInstance.filtros).toEqual(filters);
  });

  it('reports catalog and load failures', () => {
    api.catalogos.and.returnValue(throwError(() => new Error('catálogo no disponible')));
    const fixture = TestBed.createComponent(CargaAcademicaComponent);
    fixture.detectChanges();

    expect(notifications.current()?.message).toContain('catálogo no disponible');
    api.list.and.returnValue(throwError(() => new Error('cargas no disponibles')));
    fixture.componentInstance.load();
    expect(notifications.current()?.message).toContain('cargas no disponibles');
  });

  it('saves a new assignment, refreshes the list and reports success', () => {
    const fixture = TestBed.createComponent(CargaAcademicaComponent);
    fixture.detectChanges();
    fixture.componentInstance.guardar(request);

    expect(api.save).toHaveBeenCalledWith(request, undefined);
    expect(notifications.current()?.message).toContain('Carga académica guardada');
    expect(api.list).toHaveBeenCalledTimes(2);
  });

  it('updates the selected assignment and clears edit state after success', () => {
    const fixture = TestBed.createComponent(CargaAcademicaComponent);
    fixture.detectChanges();
    fixture.componentInstance.seleccionar(carga);
    fixture.componentInstance.guardar(request);

    expect(api.save).toHaveBeenCalledWith(request, carga.id);
    expect(fixture.componentInstance.seleccionada).toBeUndefined();
  });

  it('reports assignment save failures', () => {
    api.save.and.returnValue(throwError(() => new Error('validación rechazada')));
    const fixture = TestBed.createComponent(CargaAcademicaComponent);
    fixture.detectChanges();
    fixture.componentInstance.guardar(request);

    expect(notifications.current()?.message).toContain('validación rechazada');
  });

  it('anuls only after confirmation and refreshes the list', () => {
    const fixture = TestBed.createComponent(CargaAcademicaComponent);
    fixture.detectChanges();
    const confirmation = spyOn(window, 'confirm').and.returnValue(false);
    fixture.componentInstance.anular(carga);
    expect(api.remove).not.toHaveBeenCalled();

    confirmation.and.returnValue(true);
    fixture.componentInstance.anular(carga);
    expect(api.remove).toHaveBeenCalledWith(carga.id);
    expect(notifications.current()?.message).toContain('Carga académica anulada');
    expect(api.list).toHaveBeenCalledTimes(2);
  });

  it('reports cancellation failures', () => {
    api.remove.and.returnValue(throwError(() => new Error('no se puede anular')));
    spyOn(window, 'confirm').and.returnValue(true);
    const fixture = TestBed.createComponent(CargaAcademicaComponent);
    fixture.detectChanges();
    fixture.componentInstance.anular(carga);

    expect(notifications.current()?.message).toContain('no se puede anular');
  });
});
