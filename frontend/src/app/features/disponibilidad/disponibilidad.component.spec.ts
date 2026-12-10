import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Catalogos, Disponibilidad } from '../../core/models/carga-academica.model';
import { CargaAcademicaService } from '../../core/services/carga-academica.service';
import { DisponibilidadComponent } from './disponibilidad.component';

const catalogos: Catalogos = {
  docentes: [{ id: 1, nombre: 'Ana Torres' }],
  cursos: [],
  sedes: [{ id: 3, nombre: 'Sede Los Olivos' }],
  ciclos: []
};

const savedAvailability: Disponibilidad = {
  id: 5,
  docenteId: 1,
  docente: 'Ana Torres',
  diaSemana: 'MONDAY',
  horaInicio: '08:00',
  horaFin: '10:00',
  sedeId: 3,
  sede: 'Sede Los Olivos'
};

describe('DisponibilidadComponent', () => {
  let api: jasmine.SpyObj<CargaAcademicaService>;

  beforeEach(() => {
    api = jasmine.createSpyObj<CargaAcademicaService>('CargaAcademicaService', [
      'catalogos',
      'disponibilidades',
      'guardarDisponibilidad',
      'eliminarDisponibilidad'
    ]);
    api.catalogos.and.returnValue(of(catalogos));
    api.disponibilidades.and.returnValue(of([savedAvailability]));
    api.guardarDisponibilidad.and.returnValue(of(savedAvailability));
    api.eliminarDisponibilidad.and.returnValue(of(void 0));

    TestBed.configureTestingModule({
      imports: [DisponibilidadComponent],
      providers: [{ provide: CargaAcademicaService, useValue: api }]
    });
  });

  it('loads all availabilities on entry and keeps the registration form closed', () => {
    const fixture = TestBed.createComponent(DisponibilidadComponent);
    fixture.detectChanges();

    expect(api.disponibilidades).toHaveBeenCalledOnceWith(undefined);
    expect(fixture.nativeElement.querySelector('.table-wrap table')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Ana Torres');
  });

  it('searches by the selected teacher only when Buscar is clicked', () => {
    const fixture = TestBed.createComponent(DisponibilidadComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.docenteFiltroSeleccionado = 1;
    component.buscarDisponibilidad();

    expect(api.disponibilidades).toHaveBeenCalledTimes(2);
    expect(api.disponibilidades).toHaveBeenCalledWith(1);
  });

  it('registers in the modal without refreshing the list automatically', () => {
    const fixture = TestBed.createComponent(DisponibilidadComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.abrirFormulario();
    component.disponibilidad.docenteId = 1;
    component.disponibilidad.sedeId = 3;
    component.guardarDisponibilidad();

    expect(api.guardarDisponibilidad).toHaveBeenCalledOnceWith({
      docenteId: 1,
      diaSemana: 'MONDAY',
      horaInicio: '08:00',
      horaFin: '10:00',
      sedeId: 3
    });
    expect(api.disponibilidades).toHaveBeenCalledOnceWith(undefined);
    expect(component.formularioAbierto).toBeFalse();
  });
});
