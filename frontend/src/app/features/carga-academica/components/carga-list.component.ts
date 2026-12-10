import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Catalogos, CargaAcademica } from '../../../core/models/carga-academica.model';

export interface CargaFilters {
  ciclo?: string;
  sedeId?: number;
  docenteId?: number;
}

@Component({
  selector: 'app-carga-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './carga-list.component.html'
})
export class CargaListComponent implements OnChanges {
  @Input() catalogos?: Catalogos;
  @Input() cargas: CargaAcademica[] = [];
  @Input() filtros: CargaFilters = {};
  @Input() mostrarAcciones = true;
  filtrosPendientes: CargaFilters = {};
  @Output() aplicarFiltros = new EventEmitter<CargaFilters>();
  @Output() editar = new EventEmitter<CargaAcademica>();
  @Output() anular = new EventEmitter<CargaAcademica>();

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['filtros']) this.filtrosPendientes = { ...this.filtros };
  }

  get horasDocente(): number | string {
    if (this.filtros.docenteId === undefined) return '—';
    return this.cargas.filter(c => c.docenteId === this.filtros.docenteId)
      .reduce((hours, c) => Math.max(hours, c.horasAcumuladas), 0);
  }

  filter(key: keyof CargaFilters, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.filtrosPendientes = key === 'ciclo'
      ? { ...this.filtrosPendientes, ciclo: value || undefined }
      : { ...this.filtrosPendientes, [key]: value ? Number(value) : undefined };
  }

  diaLabel(day: string): string {
    const labels: Record<string, string> = {
      MONDAY: 'Lunes', TUESDAY: 'Martes', WEDNESDAY: 'Miércoles', THURSDAY: 'Jueves',
      FRIDAY: 'Viernes', SATURDAY: 'Sábado', SUNDAY: 'Domingo'
    };
    return labels[day] ?? day;
  }

  hora(time: string): string {
    return time.slice(0, 5);
  }
}
