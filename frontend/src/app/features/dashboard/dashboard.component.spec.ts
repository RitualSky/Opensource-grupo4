import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { CargaAcademicaService } from '../../core/services/carga-academica.service';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let api: jasmine.SpyObj<CargaAcademicaService>;

  beforeEach(() => {
    api = jasmine.createSpyObj<CargaAcademicaService>('CargaAcademicaService', [
      'list', 'disponibilidades', 'reemplazos', 'silabos'
    ]);
    api.list.and.returnValue(of([]));
    api.disponibilidades.and.returnValue(of([]));
    api.reemplazos.and.returnValue(of([]));
    api.silabos.and.returnValue(of([]));
    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [{ provide: CargaAcademicaService, useValue: api }]
    });
  });

  it('derives dashboard summaries, search results and chart data', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    const component = fixture.componentInstance;
    component.cargas = Array.from({ length: 6 }, (_, index) => ({
      id: index + 1, cicloAcademico: '2026-2', docenteId: 1, docente: 'Ana Torres',
      cursoId: 1, curso: index === 0 ? 'Programación' : 'Base de datos',
      seccion: 'A', sedeId: 1, sede: index < 2 ? 'Sede A' : 'Sede B',
      diaSemana: 'MONDAY', horaInicio: '18:00', horaFin: '20:00',
      estado: index === 5 ? 'ANULADA' as const : 'ACTIVA' as const, horasAcumuladas: 4
    }));
    component.disponibilidades = [{
      id: 1, docenteId: 1, docente: 'Ana', diaSemana: 'MONDAY',
      horaInicio: '08:00', horaFin: '10:00', sedeId: 1, sede: 'Sede A'
    }];
    component.reemplazos = [
      { estado: 'REGISTRADO' }, { estado: 'CONFIRMADO' }
    ] as never;
    component.silabos = [
      { estadoAprobacion: 'PENDIENTE' }, { estadoAprobacion: 'OBSERVADO' }, { estadoAprobacion: 'APROBADO' }
    ] as never;

    expect(component.cargasActivas).toBe(5);
    expect(component.hayActividadSemanal).toBeTrue();
    expect(component.silabosPendientes).toBe(2);
    expect(component.reemplazosPendientes).toBe(1);
    expect(component.cargasPorDia[0]).toEqual(jasmine.objectContaining({ cargas: 5, disponibilidad: 1, cargasHeight: 100, disponibilidadHeight: 20 }));
    expect(component.cargasPoints.split(' ')).toHaveSize(7);
    expect(component.disponibilidadPoints.split(' ')).toHaveSize(7);
    expect(component.silabosPorEstado.map(row => row.width)).toEqual([100, 100, 100]);
    expect(component.reemplazosPorEstado.map(row => row.count)).toEqual([1, 1, 0]);
    expect(component.cargasDashboard).toHaveSize(5);
    expect(component.cargasDashboard[0].id).toBe(6);
    component.busqueda = '  PROGRAMACIÓN ';
    expect(component.cargasDashboard.map(load => load.id)).toEqual([1]);
    expect(component.cargasPorSede[0]).toEqual({ nombre: 'Sede B', count: 3, width: 100 });
    expect(component.diaLabel('MONDAY')).toBe('Lunes');
    expect(component.diaLabel('UNKNOWN')).toBe('UNKNOWN');
  });

  it('shows empty activity and the loading, success and error states', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    const component = fixture.componentInstance;
    expect(component.hayActividadSemanal).toBeFalse();
    expect(component.cargasPorSede).toEqual([]);
    expect(component.cargasPorDia.every(day => day.cargasHeight === 0 && day.disponibilidadHeight === 0)).toBeTrue();

    const states: string[] = [];
    component.estado$.subscribe(state => states.push(state.tipo));
    expect(states).toEqual(['cargando', 'exito']);

    api.list.and.returnValue(throwError(() => new Error('Backend fuera de servicio')));
    const failed = TestBed.createComponent(DashboardComponent).componentInstance;
    let message = '';
    failed.estado$.subscribe(state => {
      if (state.tipo === 'error') message = state.mensaje;
    });
    expect(message).toBe('Backend fuera de servicio');

    api.list.and.returnValue(throwError(() => ({})));
    const fallback = TestBed.createComponent(DashboardComponent).componentInstance;
    fallback.estado$.subscribe(state => {
      if (state.tipo === 'error') message = state.mensaje;
    });
    expect(message).toBe('No se pudo cargar el panel académico.');
  });
});
