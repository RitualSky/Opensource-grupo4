import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BehaviorSubject, catchError, map, Observable, of, startWith, switchMap } from 'rxjs';
import { Catalogos, Disponibilidad } from '../../core/models/carga-academica.model';
import { ViewState } from '../../core/models/view-state.model';
import { CargaAcademicaService } from '../../core/services/carga-academica.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-disponibilidad',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './disponibilidad.component.html',
  styleUrl: './disponibilidad.component.css'
})
export class DisponibilidadComponent {
  private readonly api = inject(CargaAcademicaService);
  private readonly notifications = inject(NotificationService);
  private readonly docenteFiltro = new BehaviorSubject<number | undefined>(undefined);
  docenteFiltroSeleccionado: number | null = null;
  formularioAbierto = false;

  readonly catalogos$: Observable<ViewState<Catalogos>> = this.api.catalogos().pipe(
    map(datos => ({ tipo: 'exito', datos }) as const),
    startWith({ tipo: 'cargando' } as const),
    catchError((error: { message?: string }) => of({
      tipo: 'error',
      mensaje: error.message ?? 'No se pudieron cargar los catálogos.'
    } as const))
  );

  readonly estado$: Observable<ViewState<Disponibilidad[]>> = this.docenteFiltro.pipe(
    switchMap(docenteId => this.api.disponibilidades(docenteId).pipe(
      map(datos => ({ tipo: 'exito', datos }) as const),
      startWith({ tipo: 'cargando' } as const),
      catchError((error: { message?: string }) => of({
        tipo: 'error',
        mensaje: error.message ?? 'No se pudo cargar la disponibilidad.'
      } as const))
    ))
  );

  readonly dias = [
    { value: 'MONDAY', label: 'Lunes' }, { value: 'TUESDAY', label: 'Martes' },
    { value: 'WEDNESDAY', label: 'Miércoles' }, { value: 'THURSDAY', label: 'Jueves' },
    { value: 'FRIDAY', label: 'Viernes' }, { value: 'SATURDAY', label: 'Sábado' },
    { value: 'SUNDAY', label: 'Domingo' }
  ];
  disponibilidad = {
    docenteId: null as number | null,
    diaSemana: 'MONDAY',
    horaInicio: '08:00',
    horaFin: '10:00',
    sedeId: null as number | null
  };

  abrirFormulario(): void {
    this.formularioAbierto = true;
  }

  cerrarFormulario(): void {
    this.formularioAbierto = false;
  }

  buscarDisponibilidad(): void {
    this.docenteFiltro.next(this.docenteFiltroSeleccionado ?? undefined);
  }

  guardarDisponibilidad(): void {
    if (!this.disponibilidad.docenteId || !this.disponibilidad.sedeId) {
      this.notifications.showError('Selecciona el docente y la sede para registrar su disponibilidad.');
      return;
    }
    if (this.disponibilidad.horaFin <= this.disponibilidad.horaInicio) {
      this.notifications.showError('La hora de término debe ser posterior a la hora de inicio.');
      return;
    }
    this.api.guardarDisponibilidad({
      docenteId: this.disponibilidad.docenteId,
      diaSemana: this.disponibilidad.diaSemana,
      horaInicio: this.disponibilidad.horaInicio,
      horaFin: this.disponibilidad.horaFin,
      sedeId: this.disponibilidad.sedeId
    }).subscribe({
      next: () => {
        this.notifications.showSuccess('Disponibilidad guardada.');
      this.disponibilidad = this.formularioInicial();
      this.cerrarFormulario();
      },
      error: (error: { message: string }) => this.notifications.showError(error.message)
    });
  }

  eliminarDisponibilidad(item: Disponibilidad): void {
    this.api.eliminarDisponibilidad(item.id).subscribe({
      next: () => {
        this.notifications.showSuccess('Disponibilidad eliminada.');
        this.buscarDisponibilidad();
      },
      error: (error: { message: string }) => this.notifications.showError(error.message)
    });
  }

  private formularioInicial(): typeof this.disponibilidad {
    return {
      docenteId: null,
      diaSemana: 'MONDAY',
      horaInicio: '08:00',
      horaFin: '10:00',
      sedeId: null
    };
  }

  diaLabel(dia: string): string {
    return this.dias.find(item => item.value === dia)?.label ?? dia;
  }
}
