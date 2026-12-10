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
});
