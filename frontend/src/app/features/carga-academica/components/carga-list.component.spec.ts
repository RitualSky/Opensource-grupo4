import { TestBed } from '@angular/core/testing';
import { Catalogos } from '../../../core/models/carga-academica.model';
import { CargaListComponent, CargaFilters } from './carga-list.component';

describe('CargaListComponent', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [CargaListComponent] }));

  it('calculates the selected teacher hours without double counting', () => {
    const fixture = TestBed.createComponent(CargaListComponent);
    fixture.componentInstance.filtros = { docenteId: 1 };
    fixture.componentInstance.cargas = [
      {
        id: 1, cicloAcademico: '2026-2', docenteId: 1, docente: 'Ana', cursoId: 1,
        curso: 'POO', seccion: 'A', sedeId: 1, sede: 'Miraflores', diaSemana: 'MONDAY',
        horaInicio: '18:00', horaFin: '20:00', estado: 'ACTIVA', horasAcumuladas: 8
      },
      {
        id: 2, cicloAcademico: '2026-2', docenteId: 1, docente: 'Ana', cursoId: 2,
        curso: 'DB', seccion: 'B', sedeId: 1, sede: 'Miraflores', diaSemana: 'TUESDAY',
        horaInicio: '18:00', horaFin: '20:00', estado: 'ACTIVA', horasAcumuladas: 8
      }
    ];

    expect(fixture.componentInstance.horasDocente).toBe(8);
  });

  it('applies selected filters only after Buscar is clicked', () => {
    const fixture = TestBed.createComponent(CargaListComponent);
    fixture.componentInstance.catalogos = {
      ciclos: [{ id: '2026-2', nombre: '2026-2' }],
      sedes: [{ id: 3, nombre: 'Sede Los Olivos' }],
      docentes: [{ id: 2, nombre: 'Luis Mendoza' }],
      cursos: []
    } satisfies Catalogos;
    fixture.detectChanges();

    const appliedFilters: CargaFilters[] = [];
    fixture.componentInstance.aplicarFiltros.subscribe(filters => appliedFilters.push(filters));
    const selects = fixture.nativeElement.querySelectorAll('.filters select') as NodeListOf<HTMLSelectElement>;
    selects[0].value = '2026-2';
    selects[0].dispatchEvent(new Event('change'));
    selects[2].value = '2';
    selects[2].dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(appliedFilters).toEqual([]);

    (fixture.nativeElement.querySelector('.filter-search-actions button') as HTMLButtonElement).click();

    expect(appliedFilters).toEqual([{ ciclo: '2026-2', docenteId: 2 }]);
  });

  it('handles empty filters, unknown weekdays and row actions', () => {
    const fixture = TestBed.createComponent(CargaListComponent);
    const component = fixture.componentInstance;
    expect(component.horasDocente).toBe('—');
    const load = {
      id: 8, cicloAcademico: '2026-2', docenteId: 2, docente: 'Luis', cursoId: 3,
      curso: 'Gestión', seccion: 'B', sedeId: 4, sede: 'Sede Centro',
      diaSemana: 'UNKNOWN', horaInicio: '08:30:00', horaFin: '10:30:00',
      estado: 'ACTIVA', horasAcumuladas: 10
    } as const;
    component.cargas = [load];
    component.filtros = { docenteId: 2 };
    component.ngOnChanges({ filtros: { currentValue: component.filtros, previousValue: {}, firstChange: false, isFirstChange: () => false } });
    const edit = jasmine.createSpy('edit');
    const annul = jasmine.createSpy('annul');
    component.editar.subscribe(edit);
    component.anular.subscribe(annul);
    fixture.detectChanges();

    expect(component.horasDocente).toBe(10);
    expect(component.diaLabel('UNKNOWN')).toBe('UNKNOWN');
    expect(component.hora('08:30:00')).toBe('08:30');
    const select = fixture.nativeElement.querySelectorAll('.filters select')[1] as HTMLSelectElement;
    select.value = '';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(component.filtrosPendientes.sedeId).toBeUndefined();
    const cycle = fixture.nativeElement.querySelectorAll('.filters select')[0] as HTMLSelectElement;
    cycle.value = '';
    cycle.dispatchEvent(new Event('change'));
    expect(component.filtrosPendientes.ciclo).toBeUndefined();
    (fixture.nativeElement.querySelector('.load-actions button') as HTMLButtonElement).click();
    (fixture.nativeElement.querySelector('.load-actions .danger') as HTMLButtonElement).click();
    expect(edit).toHaveBeenCalledOnceWith(load);
    expect(annul).toHaveBeenCalledOnceWith(load);
  });
});
