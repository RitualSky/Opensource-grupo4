import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CargaAcademica, CargaAcademicaRequest, Catalogos } from '../../core/models/carga-academica.model';
import { CargaAcademicaService } from '../../core/services/carga-academica.service';
import { CargaAcademicaComponent } from './carga-academica.component';

const request: CargaAcademicaRequest = {
  cicloAcademico: '2026-2',
  docenteId: 1,
  cursoId: 1,
  seccion: 'A',
  sedeId: 1,
  diaSemana: 'MONDAY',
  horaInicio: '18:00',
  horaFin: '20:00'
};

const existingLoad: CargaAcademica = {
  id: 12,
  cicloAcademico: '2026-2',
  docenteId: 1,
  docente: 'Ana Torres',
  cursoId: 1,
  curso: 'Programación',
  seccion: 'A',
  sedeId: 1,
  sede: 'Miraflores',
  diaSemana: 'MONDAY',
  horaInicio: '18:00',
  horaFin: '20:00',
  estado: 'ACTIVA',
  horasAcumuladas: 2
};

describe('CargaAcademicaComponent', () => {
  let api: jasmine.SpyObj<CargaAcademicaService>;

  beforeEach(() => {
    api = jasmine.createSpyObj<CargaAcademicaService>('CargaAcademicaService', ['catalogos', 'list', 'save', 'remove']);
    api.catalogos.and.returnValue(of({ docentes: [], cursos: [], sedes: [], ciclos: [] } satisfies Catalogos));
    api.list.and.returnValue(of([]));
    api.save.and.returnValue(of({
      id: 1,
      cicloAcademico: '2026-2',
      docenteId: 1,
      docente: 'Ana Torres',
      cursoId: 1,
      curso: 'Programación',
      seccion: 'A',
      sedeId: 1,
      sede: 'Miraflores',
      diaSemana: 'MONDAY',
      horaInicio: '18:00',
      horaFin: '20:00',
      estado: 'ACTIVA',
      horasAcumuladas: 2
    } satisfies CargaAcademica));

    TestBed.configureTestingModule({
      imports: [CargaAcademicaComponent],
      providers: [{ provide: CargaAcademicaService, useValue: api }]
    });
  });

  it('shows the list on load and does not refresh it automatically after saving', () => {
    const fixture = TestBed.createComponent(CargaAcademicaComponent);
    fixture.detectChanges();

    expect(api.list).toHaveBeenCalledOnceWith({});
    expect(fixture.nativeElement.querySelector('app-carga-form')).toBeNull();
    expect(fixture.nativeElement.querySelector('app-carga-list')).toBeTruthy();

    const registerButton = fixture.nativeElement.querySelector('.assignment-page-actions button') as HTMLButtonElement;
    registerButton.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('app-carga-form')).toBeTruthy();

    fixture.componentInstance.guardar(request);
    fixture.detectChanges();

    expect(api.save).toHaveBeenCalledOnceWith(request, undefined);
    expect(api.list).toHaveBeenCalledOnceWith({});
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('app-carga-list')).toBeTruthy();
  });

  it('refreshes the list when Buscar is selected on the new-assignment page', () => {
    const fixture = TestBed.createComponent(CargaAcademicaComponent);
    fixture.detectChanges();

    const searchButton = fixture.nativeElement.querySelector('.filter-search-actions button') as HTMLButtonElement;
    searchButton.click();
    fixture.detectChanges();

    expect(api.list).toHaveBeenCalledTimes(2);
    expect(api.list).toHaveBeenCalledWith({});
    expect(fixture.nativeElement.querySelector('app-carga-list')).toBeTruthy();
  });

  it('loads the list directly in consultation mode', () => {
    const fixture = TestBed.createComponent(CargaAcademicaComponent);
    fixture.componentInstance.modo = 'consultar';
    fixture.detectChanges();

    expect(api.list).toHaveBeenCalledOnceWith({});
    expect(fixture.nativeElement.querySelector('app-carga-list')).toBeTruthy();
  });

  it('keeps the new-assignment list read-only and always creates a new load', () => {
    const fixture = TestBed.createComponent(CargaAcademicaComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-carga-list thead th').length).toBe(6);

    fixture.componentInstance.seleccionar(existingLoad);
    fixture.componentInstance.guardar(request);

    expect(api.save).toHaveBeenCalledOnceWith(request, undefined);
  });

  it('updates the selected load only in consultation mode', () => {
    const fixture = TestBed.createComponent(CargaAcademicaComponent);
    fixture.componentInstance.modo = 'consultar';
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-carga-list thead th').length).toBe(7);
    fixture.componentInstance.seleccionar(existingLoad);
    fixture.componentInstance.guardar(request);

    expect(api.save).toHaveBeenCalledOnceWith(request, existingLoad.id);
  });

  it('clears the edit selection after annulling that load', () => {
    const fixture = TestBed.createComponent(CargaAcademicaComponent);
    fixture.componentInstance.modo = 'consultar';
    fixture.detectChanges();
    fixture.componentInstance.seleccionar(existingLoad);
    api.remove.and.returnValue(of(void 0));
    spyOn(window, 'confirm').and.returnValue(true);

    fixture.componentInstance.anular(existingLoad);

    expect(fixture.componentInstance.seleccionada).toBeUndefined();
  });
});
