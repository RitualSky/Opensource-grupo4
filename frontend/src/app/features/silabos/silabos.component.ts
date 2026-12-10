import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BehaviorSubject, catchError, forkJoin, map, Observable, of, startWith, switchMap } from 'rxjs';
import { Silabo } from '../../core/models/carga-academica.model';
import { ViewState } from '../../core/models/view-state.model';
import { CargaAcademicaService } from '../../core/services/carga-academica.service';
import { NotificationService } from '../../core/services/notification.service';

interface SilabosData {
  silabos: Silabo[];
  pendientes: number;
}

@Component({
  selector: 'app-silabos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './silabos.component.html',
  styleUrl: './silabos.component.css'
})
export class SilabosComponent {
  private readonly api = inject(CargaAcademicaService);
  private readonly notifications = inject(NotificationService);
  private readonly estadoFiltro = new BehaviorSubject('');
  @Output() pendientesChange = new EventEmitter<number>();

  readonly estado$: Observable<ViewState<SilabosData>> = this.estadoFiltro.pipe(
    switchMap(estado => forkJoin({
      silabos: this.api.silabos('2026-2', estado || undefined),
      todos: this.api.silabos('2026-2')
    }).pipe(
      map(({ silabos, todos }) => {
        const pendientes = todos.filter(silabo => silabo.estadoAprobacion !== 'APROBADO').length;
        this.pendientesChange.emit(pendientes);
        return { tipo: 'exito', datos: { silabos, pendientes } } as const;
      }),
      startWith({ tipo: 'cargando' } as const),
      catchError((error: { message?: string }) => of({
        tipo: 'error',
        mensaje: error.message ?? 'No se pudieron cargar los sílabos.'
      } as const))
    ))
  );

  busqueda = '';
  filtro = '';

  setFiltro(estado: string): void {
    this.filtro = estado;
    this.estadoFiltro.next(estado);
  }

  filtrarSilabos(silabos: Silabo[]): Silabo[] {
    const query = this.busqueda.trim().toLocaleLowerCase();
    return silabos.filter(s => !query ||
      s.curso?.nombre?.toLocaleLowerCase().includes(query) ||
      `${s.docente?.nombres} ${s.docente?.apellidos}`.toLocaleLowerCase().includes(query)
    );
  }

  aprobarSilabo(silabo: Silabo): void {
    this.api.estadoSilabo(silabo.id, 'APROBADO', silabo.observaciones).subscribe({
      next: () => {
        this.notifications.showSuccess('Sílabo aprobado.');
        this.setFiltro(this.filtro);
      },
      error: (error: { message: string }) => this.notifications.showError(error.message)
    });
  }

  observarSilabo(silabo: Silabo): void {
    const observaciones = prompt('Escribe qué debe corregir el docente:', silabo.observaciones ?? '');
    if (observaciones === null) return;
    if (!observaciones.trim()) {
      this.notifications.showError('Escribe una observación para devolver el sílabo al docente.');
      return;
    }
    this.api.estadoSilabo(silabo.id, 'OBSERVADO', observaciones.trim()).subscribe({
      next: () => {
        this.notifications.showSuccess('Observaciones enviadas al docente.');
        this.setFiltro(this.filtro);
      },
      error: (error: { message: string }) => this.notifications.showError(error.message)
    });
  }

  estadoSilabo(estado: Silabo['estadoAprobacion']): string {
    const labels = { PENDIENTE: 'Pendiente de revisión', OBSERVADO: 'Requiere cambios', APROBADO: 'Aprobado' };
    return labels[estado];
  }
}
