import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { Catalogos, ReporteCargaAcademica } from '../../core/models/carga-academica.model';
import { ReporteCargaAcademicaService } from './reporte-carga-academica.service';

@Component({
  selector: 'app-reporte-carga-academica',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="card" aria-labelledby="reporte-titulo">
      <div class="list-heading">
        <div>
          <h2 id="reporte-titulo">Reporte de carga académica</h2>
          <p>Distribución de cursos y horas semanales por ciclo, sede y docente.</p>
        </div>
        <strong>{{ totalHoras }} h semanales · {{ totalCursos }} cursos</strong>
      </div>

      <div class="filters">
        <label>Ciclo
          <select [value]="filtros.ciclo ?? ''" (change)="cambiar('ciclo', $event)">
            <option value="">Todos</option>
            <option *ngFor="let ciclo of catalogos?.ciclos" [value]="ciclo.id">{{ ciclo.nombre }}</option>
          </select>
        </label>
        <label>Sede
          <select [value]="filtros.sedeId ?? ''" (change)="cambiar('sedeId', $event)">
            <option value="">Todas</option>
            <option *ngFor="let sede of catalogos?.sedes" [value]="sede.id">{{ sede.nombre }}</option>
          </select>
        </label>
        <label>Docente
          <select [value]="filtros.docenteId ?? ''" (change)="cambiar('docenteId', $event)">
            <option value="">Todos</option>
            <option *ngFor="let docente of catalogos?.docentes" [value]="docente.id">{{ docente.nombre }}</option>
          </select>
        </label>
      </div>

      <p *ngIf="error" role="alert" class="error-banner">{{ error }}</p>
      <p *ngIf="cargando" aria-live="polite">Generando reporte…</p>
      <div class="table-wrap" *ngIf="!cargando">
        <table>
          <thead><tr><th>Ciclo</th><th>Sede</th><th>Docente</th><th>Cursos</th><th>Horas semanales</th></tr></thead>
          <tbody>
            <tr *ngFor="let fila of filas">
              <td>{{ fila.cicloAcademico }}</td><td>{{ fila.sede }}</td><td>{{ fila.docente }}</td>
              <td>{{ fila.cantidadCursos }}</td><td>{{ fila.horasSemanales }} h</td>
            </tr>
            <tr *ngIf="!filas.length"><td colspan="5">No hay datos para los filtros seleccionados.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class ReporteCargaAcademicaComponent implements OnInit {
  private api = inject(ReporteCargaAcademicaService);
  private changeDetector = inject(ChangeDetectorRef);
  catalogos?: Catalogos;
  filas: ReporteCargaAcademica[] = [];
  filtros: { ciclo?: string; sedeId?: number; docenteId?: number } = {};
  error = '';
  cargando = false;

  get totalCursos(): number { return this.filas.reduce((total, fila) => total + fila.cantidadCursos, 0); }
  get totalHoras(): number { return this.filas.reduce((total, fila) => total + fila.horasSemanales, 0); }

  ngOnInit(): void {
    this.api.catalogos().subscribe({
      next: catalogos => {
        this.catalogos = catalogos;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.error = 'No se pudieron cargar los filtros del reporte.';
        this.changeDetector.markForCheck();
      }
    });
    this.cargar();
  }

  cambiar(campo: 'ciclo' | 'sedeId' | 'docenteId', event: Event): void {
    const valor = (event.target as HTMLSelectElement).value;
    this.filtros = { ...this.filtros, [campo]: valor ? (campo === 'ciclo' ? valor : Number(valor)) : undefined };
    this.cargar();
  }

  private cargar(): void {
    this.cargando = true;
    this.error = '';
    this.api.generar(this.filtros).subscribe({
      next: filas => {
        this.filas = filas;
        this.cargando = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.filas = [];
        this.error = 'No se pudo generar el reporte de carga académica.';
        this.cargando = false;
        this.changeDetector.markForCheck();
      }
    });
  }
}
