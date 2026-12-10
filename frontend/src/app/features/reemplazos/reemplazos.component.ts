import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, map, Observable, of, startWith, Subject, switchMap, catchError } from 'rxjs';
import { CargaAcademica, Catalogos, ReemplazoContingencia } from '../../core/models/carga-academica.model';
import { ViewState } from '../../core/models/view-state.model';
import { CargaAcademicaService } from '../../core/services/carga-academica.service';
import { NotificationService } from '../../core/services/notification.service';

interface ReemplazosData {
  catalogos: Catalogos;
  cargas: CargaAcademica[];
  reemplazos: ReemplazoContingencia[];
}

@Component({
  selector: 'app-reemplazos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reemplazos.component.html',
  styleUrl: './reemplazos.component.css'
})
export class ReemplazosComponent {
  private readonly api = inject(CargaAcademicaService);
  private readonly notifications = inject(NotificationService);
  private readonly refresh = new Subject<void>();

  readonly estado$: Observable<ViewState<ReemplazosData>> = this.refresh.pipe(
    startWith(void 0),
    switchMap(() => forkJoin({
      catalogos: this.api.catalogos(),
      cargas: this.api.list(),
      reemplazos: this.api.reemplazos()
    }).pipe(
      map(datos => ({ tipo: 'exito', datos }) as const),
      startWith({ tipo: 'cargando' } as const),
      catchError((error: { message?: string }) => of({
        tipo: 'error',
        mensaje: error.message ?? 'No se pudieron cargar los reemplazos.'
      } as const))
    ))
  );

  reemplazo = { cargaId: null as number | null, docenteReemplazoId: null as number | null, fecha: '', motivo: '' };

  docentesReemplazo(cargas: CargaAcademica[], catalogos: Catalogos) {
    const carga = cargas.find(item => item.id === this.reemplazo.cargaId);
    const curso = catalogos.cursos.find(item => String(item.id) === String(carga?.cursoId));
    const especialidadRequerida = curso?.especialidadRequerida;
    if (!carga || !especialidadRequerida) return [];
    return catalogos.docentes.filter(docente =>
      Number(docente.id) !== carga.docenteId &&
      docente.especialidad?.trim().toLocaleLowerCase() === especialidadRequerida.trim().toLocaleLowerCase()
    );
  }

  guardarReemplazo(): void {
    if (!this.reemplazo.cargaId || !this.reemplazo.docenteReemplazoId || !this.reemplazo.fecha || !this.reemplazo.motivo) {
      this.notifications.showError('Completa la clase, reemplazante, fecha y motivo antes de registrar.');
      return;
    }
    this.api.guardarReemplazo({
      cargaId: this.reemplazo.cargaId,
      docenteReemplazoId: this.reemplazo.docenteReemplazoId,
      fecha: this.reemplazo.fecha,
      motivo: this.reemplazo.motivo
    }).subscribe({
      next: () => {
        this.notifications.showSuccess('Reemplazo registrado.');
        this.refresh.next();
      },
      error: (error: { message: string }) => this.notifications.showError(error.message)
    });
  }

  confirmarReemplazo(reemplazo: ReemplazoContingencia): void {
    this.api.confirmarReemplazo(reemplazo.id).subscribe({
      next: () => {
        this.notifications.showSuccess('Reemplazo confirmado.');
        this.refresh.next();
      },
      error: (error: { message: string }) => this.notifications.showError(error.message)
    });
  }

  diaLabel(dia: string): string {
    const labels: Record<string, string> = {
      MONDAY: 'Lunes', TUESDAY: 'Martes', WEDNESDAY: 'Miércoles', THURSDAY: 'Jueves',
      FRIDAY: 'Viernes', SATURDAY: 'Sábado', SUNDAY: 'Domingo'
    };
    return labels[dia] ?? dia;
  }

  estadoReemplazo(estado: ReemplazoContingencia['estado']): string {
    const labels = { REGISTRADO: 'Pendiente de confirmación', CONFIRMADO: 'Confirmado', DESCARTADO: 'Descartado' };
    return labels[estado];
  }
}
