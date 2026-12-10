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
  template: `
    <main class="shell">
      <p class="workflow-note">{{modo==='nueva'?'Completa el formulario; el sistema validará disponibilidad, especialidad, cruces, traslado y horas semanales antes de guardar.':'Filtra por ciclo, sede o docente. Edita una asignación para corregirla o anúlala si ya no corresponde.'}}</p>
      <ng-container *ngIf="estado$ | async as estado">
        <p *ngIf="estado.tipo==='cargando'" class="empty-state" role="status">Cargando cargas académicas...</p>
        <p *ngIf="estado.tipo==='error'" class="error-banner" role="alert">{{estado.mensaje}}</p>
        <div *ngIf="modo==='nueva'" class="assignment-page-actions">
          <button type="button" [disabled]="estado.tipo!=='exito'" (click)="abrirFormulario()">Registrar asignación</button>
        </div>
        <ng-container *ngIf="estado.tipo==='exito'">
          <div
            *ngIf="modo==='nueva'&&formularioAbierto"
            class="assignment-modal-backdrop"
            (click)="cerrarFormulario()">
            <section
              class="assignment-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="registro-carga-titulo"
              tabindex="-1"
              (click)="$event.stopPropagation()"
              (keydown.escape)="cerrarFormulario()">
              <div class="assignment-modal-header">
                <h2 id="registro-carga-titulo">Registrar asignación</h2>
                <button type="button" class="assignment-modal-close" aria-label="Cerrar formulario" autofocus (click)="cerrarFormulario()">×</button>
              </div>
              <app-carga-form
                [catalogos]="estado.datos.catalogos"
                [mostrarCancelar]="true"
                [resetToken]="formResetToken"
                (guardar)="guardar($event)"
                (cancelar)="cerrarFormulario()">
              </app-carga-form>
            </section>
          </div>
          <app-carga-form
            *ngIf="modo==='consultar'&&seleccionada"
            [catalogos]="estado.datos.catalogos"
            [editando]="seleccionada"
            [resetToken]="formResetToken"
            (guardar)="guardar($event)"
            (cancelar)="cancelarEdicion()">
          </app-carga-form>
          <app-carga-list
            [catalogos]="estado.datos.catalogos"
            [cargas]="estado.datos.cargas"
            [filtros]="filtros"
            [mostrarAcciones]="modo==='consultar'"
            (aplicarFiltros)="filtrar($event)"
            (editar)="seleccionar($event)"
            (anular)="anular($event)">
          </app-carga-list>
        </ng-container>
      </ng-container>
    </main>
  `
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
