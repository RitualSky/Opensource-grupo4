import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin, Observable, of, startWith, Subject, switchMap, map, catchError } from 'rxjs';
import { AppTab } from '../../core/models/app-tab.model';
import { CargaAcademica, Disponibilidad, ReemplazoContingencia, Silabo } from '../../core/models/carga-academica.model';
import { ViewState } from '../../core/models/view-state.model';
import { CargaAcademicaService } from '../../core/services/carga-academica.service';

interface DashboardData {
  cargas: CargaAcademica[];
  disponibilidades: Disponibilidad[];
  reemplazos: ReemplazoContingencia[];
  silabos: Silabo[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  private readonly api = inject(CargaAcademicaService);
  private readonly refresh = new Subject<void>();

  @Input() busqueda = '';
  @Output() navigate = new EventEmitter<AppTab>();
  @Output() pendientesChange = new EventEmitter<number>();

  cargas: CargaAcademica[] = [];
  disponibilidades: Disponibilidad[] = [];
  reemplazos: ReemplazoContingencia[] = [];
  silabos: Silabo[] = [];

  readonly estado$: Observable<ViewState<DashboardData>> = this.refresh.pipe(
    startWith(void 0),
    switchMap(() => forkJoin({
      cargas: this.api.list(),
      disponibilidades: this.api.disponibilidades(),
      reemplazos: this.api.reemplazos(),
      silabos: this.api.silabos('2026-2')
    }).pipe(
      map(datos => {
        this.cargas = datos.cargas;
        this.disponibilidades = datos.disponibilidades;
        this.reemplazos = datos.reemplazos;
        this.silabos = datos.silabos;
        this.pendientesChange.emit(this.silabosPendientes);
        return { tipo: 'exito', datos } as const;
      }),
      startWith({ tipo: 'cargando' } as const),
      catchError((error: { message?: string }) => of({
        tipo: 'error',
        mensaje: error.message ?? 'No se pudo cargar el panel académico.'
      } as const))
    ))
  );

  get silabosPendientes(): number {
    return this.silabos.filter(s => s.estadoAprobacion !== 'APROBADO').length;
  }

  get reemplazosPendientes(): number {
    return this.reemplazos.filter(r => r.estado === 'REGISTRADO').length;
  }

  get cargasActivas(): number {
    return this.cargas.filter(c => c.estado === 'ACTIVA').length;
  }

  get hayActividadSemanal(): boolean {
    return this.cargasActivas > 0 || this.disponibilidades.length > 0;
  }

  get cargasPorDia(): { value: string; short: string; cargas: number; disponibilidad: number; cargasHeight: number; disponibilidadHeight: number }[] {
    const weekdays = [
      { value: 'MONDAY', short: 'Lun' }, { value: 'TUESDAY', short: 'Mar' },
      { value: 'WEDNESDAY', short: 'Mié' }, { value: 'THURSDAY', short: 'Jue' },
      { value: 'FRIDAY', short: 'Vie' }, { value: 'SATURDAY', short: 'Sáb' },
      { value: 'SUNDAY', short: 'Dom' }
    ];
    const counts = weekdays.map(day => ({
      ...day,
      cargas: this.cargas.filter(c => c.estado === 'ACTIVA' && c.diaSemana === day.value).length,
      disponibilidad: this.disponibilidades.filter(d => d.diaSemana === day.value).length
    }));
    const maxCount = Math.max(...counts.flatMap(day => [day.cargas, day.disponibilidad]), 1);
    return counts.map(day => ({
      ...day,
      cargasHeight: day.cargas ? Math.max(5, Math.round(day.cargas / maxCount * 100)) : 0,
      disponibilidadHeight: day.disponibilidad ? Math.max(5, Math.round(day.disponibilidad / maxCount * 100)) : 0
    }));
  }

  get cargasPoints(): string {
    return this.chartPoints(this.cargasPorDia.map(day => day.cargas));
  }

  get disponibilidadPoints(): string {
    return this.chartPoints(this.cargasPorDia.map(day => day.disponibilidad));
  }

  get silabosPorEstado(): { label: string; count: number; width: number; color: string }[] {
    const statuses = [
      { label: 'Pendientes', estado: 'PENDIENTE', color: 'status-purple' },
      { label: 'Observados', estado: 'OBSERVADO', color: 'status-orange' },
      { label: 'Aprobados', estado: 'APROBADO', color: 'status-green' }
    ];
    const counts = statuses.map(item => ({
      ...item,
      count: this.silabos.filter(s => s.estadoAprobacion === item.estado).length
    }));
    const maxCount = Math.max(...counts.map(item => item.count), 1);
    return counts.map(item => ({ ...item, width: Math.round(item.count / maxCount * 100) }));
  }

  get reemplazosPorEstado(): { label: string; count: number; width: number; color: string }[] {
    const statuses = [
      { label: 'Por confirmar', estado: 'REGISTRADO', color: 'status-orange' },
      { label: 'Confirmados', estado: 'CONFIRMADO', color: 'status-green' },
      { label: 'Descartados', estado: 'DESCARTADO', color: 'status-purple' }
    ];
    const counts = statuses.map(item => ({
      ...item,
      count: this.reemplazos.filter(r => r.estado === item.estado).length
    }));
    const maxCount = Math.max(...counts.map(item => item.count), 1);
    return counts.map(item => ({ ...item, width: Math.round(item.count / maxCount * 100) }));
  }

  get cargasDashboard(): CargaAcademica[] {
    const query = this.busqueda.trim().toLocaleLowerCase();
    return this.cargas
      .filter(c => !query || [c.curso, c.docente, c.sede, c.seccion, c.cicloAcademico]
        .some(value => value.toLocaleLowerCase().includes(query)))
      .slice()
      .sort((a, b) => b.id - a.id)
      .slice(0, 5);
  }

  get cargasPorSede(): { nombre: string; count: number; width: number }[] {
    const counts = new Map<string, number>();
    this.cargas.filter(c => c.estado === 'ACTIVA').forEach(c => {
      counts.set(c.sede, (counts.get(c.sede) ?? 0) + 1);
    });
    const rows = [...counts.entries()]
      .map(([nombre, count]) => ({ nombre, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
    const maxCount = Math.max(...rows.map(row => row.count), 1);
    return rows.map(row => ({ ...row, width: Math.round(row.count / maxCount * 100) }));
  }

  diaLabel(dia: string): string {
    const labels: Record<string, string> = {
      MONDAY: 'Lunes', TUESDAY: 'Martes', WEDNESDAY: 'Miércoles', THURSDAY: 'Jueves',
      FRIDAY: 'Viernes', SATURDAY: 'Sábado', SUNDAY: 'Domingo'
    };
    return labels[dia] ?? dia;
  }

  private chartPoints(values: number[]): string {
    const maxCount = Math.max(...values, 1);
    return values.map((value, index) => `${20 + index * 53},${128 - Math.round(value / maxCount * 96)}`).join(' ');
  }
}
