import { Component, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BehaviorSubject, catchError, forkJoin, map, Observable, of, startWith, switchMap } from 'rxjs';
import { CargaAcademica, CargaAcademicaRequest, Catalogos } from '../../core/models/carga-academica.model';
import { ViewState } from '../../core/models/view-state.model';
import { CargaAcademicaService } from '../../core/services/carga-academica.service';
import { CargaFormComponent } from './components/carga-form.component';
import { CargaListComponent, CargaFilters } from './components/carga-list.component';
import { NotificationService } from '../../core/services/notification.service';

interface CargaData {
  catalogos: Catalogos;
  cargas: CargaAcademica[];
}

@Component({
  selector: 'app-carga-academica',
  standalone: true,
  imports: [CommonModule, CargaFormComponent, CargaListComponent],
  templateUrl: './carga-academica.component.html'
})
export class CargaAcademicaComponent implements OnChanges {
  private readonly api = inject(CargaAcademicaService);
  private readonly notifications = inject(NotificationService);
  private readonly filtros$ = new BehaviorSubject<CargaFilters>({});

  @Input() modo: 'nueva' | 'consultar' = 'nueva';
  seleccionada?: CargaAcademica;
  filtros: CargaFilters = {};
  formResetToken = 0;
  formularioAbierto = false;

  readonly estado$: Observable<ViewState<CargaData>> = this.filtros$.pipe(
    switchMap(filtros => forkJoin({
      catalogos: this.api.catalogos(),
      cargas: this.api.list(filtros)
    }).pipe(
      map(datos => ({ tipo: 'exito', datos }) as const),
      startWith({ tipo: 'cargando' } as const),
      catchError((error: { message?: string }) => of({
        tipo: 'error',
        mensaje: error.message ?? 'No se pudieron cargar las cargas académicas.'
      } as const))
    ))
  );

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['modo'] || changes['modo'].firstChange) return;

    this.seleccionada = undefined;
    this.formularioAbierto = false;
    this.filtros$.next(this.filtros);
  }

  filtrar(filtros: CargaFilters): void {
    this.filtros = filtros;
    this.filtros$.next(filtros);
  }

  abrirFormulario(): void {
    this.formularioAbierto = true;
  }

  cerrarFormulario(): void {
    this.formularioAbierto = false;
  }

  seleccionar(carga: CargaAcademica): void {
    if (this.modo !== 'consultar') return;
    this.seleccionada = carga;
  }

  cancelarEdicion(): void {
    this.seleccionada = undefined;
  }

  guardar(request: CargaAcademicaRequest): void {
    const debeActualizarLista = this.modo === 'consultar';
    const idCarga = debeActualizarLista ? this.seleccionada?.id : undefined;
    this.api.save(request, idCarga).subscribe({
      next: () => {
        this.seleccionada = undefined;
        this.formResetToken++;
        this.formularioAbierto = false;
        this.notifications.showSuccess('Carga académica guardada.');
        if (debeActualizarLista) this.filtros$.next(this.filtros);
      },
      error: (error: { message: string }) => this.notifications.showError(error.message)
    });
  }

  anular(carga: CargaAcademica): void {
    if (!confirm(`¿Anular la carga de ${carga.curso}, sección ${carga.seccion}?`)) return;
    this.api.remove(carga.id).subscribe({
      next: () => {
        if (this.seleccionada?.id === carga.id) this.seleccionada = undefined;
        this.notifications.showSuccess('Carga académica anulada.');
        this.filtros$.next(this.filtros);
      },
      error: (error: { message: string }) => this.notifications.showError(error.message)
    });
  }
}
