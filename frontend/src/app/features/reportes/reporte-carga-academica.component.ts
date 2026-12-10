import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { Catalogos, ReporteCargaAcademica } from '../../core/models/carga-academica.model';
import { ReporteCargaAcademicaService } from './reporte-carga-academica.service';

@Component({
  selector: 'app-reporte-carga-academica',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reporte-carga-academica.component.html'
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
