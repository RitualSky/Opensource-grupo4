import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CargaAcademicaComponent } from './features/carga-academica/carga-academica.component';
import { ReporteCargaAcademicaComponent } from './features/reportes/reporte-carga-academica.component';
import { CargaAcademicaService } from './core/services/carga-academica.service';
import { CargaAcademica, Catalogos, Disponibilidad, ReemplazoContingencia, Silabo } from './core/models/carga-academica.model';
import { LoadingService } from './core/services/loading.service';
import { NotificationService } from './core/services/notification.service';

type Modulo = 'inicio' | 'disponibilidad' | 'nueva' | 'consultar' | 'reemplazos' | 'silabos' | 'reportes';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, CargaAcademicaComponent, ReporteCargaAcademicaComponent],
  styleUrl: './app.component.css',
  template: `
    <div *ngIf="loading.loading()" class="loading-overlay" role="status" aria-live="polite" aria-label="Cargando, esperando respuesta del servidor">
      <div class="loading-panel">
        <div class="loading-logo-wrap"><img src="/assets/logo.jpg" alt="Logo de la UPC"></div>
        <span>Procesando solicitud...</span>
      </div>
    </div>

    <div *ngIf="notifications.current() as notification" class="toast"
      [class.toast-error]="notification.type==='error'"
      [class.toast-success]="notification.type==='success'"
      [attr.role]="notification.type==='error'?'alert':'status'" aria-live="polite">
      <span class="toast-icon" aria-hidden="true">{{notification.type==='error'?'!':'✓'}}</span>
      <span class="toast-message">{{notification.message}}</span>
      <button type="button" class="toast-close" aria-label="Cerrar notificación" (click)="notifications.dismiss()">×</button>
    </div>

    <div class="app-layout">
      <aside class="app-sidebar">
        <div class="sidebar-brand">
          <img src="/assets/logo.jpg" alt="Logo UPC">
          <div><strong>MI UPC</strong><span>Gestión académica</span></div>
        </div>
        <nav class="sidebar-nav" aria-label="Navegación principal">
          <button type="button" class="nav-link" [class.active]="tab==='inicio'" (click)="navigate('inicio')">
            <span class="nav-icon">⌂</span><span>Inicio</span>
          </button>
          <span class="nav-group">PROGRAMACIÓN</span>
          <button type="button" class="nav-link" [class.active]="tab==='disponibilidad'" (click)="navigate('disponibilidad')">
            <span class="nav-icon">◷</span><span>Disponibilidad</span>
          </button>
          <button type="button" class="nav-link" [class.active]="tab==='nueva'" (click)="navigate('nueva')">
            <span class="nav-icon">＋</span><span>Nueva asignación</span>
          </button>
          <button type="button" class="nav-link" [class.active]="tab==='consultar'" (click)="navigate('consultar')">
            <span class="nav-icon">▤</span><span>Cargas académicas</span>
          </button>
          <span class="nav-group">SEGUIMIENTO</span>
          <button type="button" class="nav-link" [class.active]="tab==='reemplazos'" (click)="navigate('reemplazos')">
            <span class="nav-icon">⇄</span><span>Reemplazos</span>
          </button>
          <button type="button" class="nav-link" [class.active]="tab==='silabos'" (click)="navigate('silabos')">
            <span class="nav-icon">▧</span><span>Sílabos</span>
          </button>
          <button type="button" class="nav-link" [class.active]="tab==='reportes'" (click)="navigate('reportes')">
            <span class="nav-icon">▥</span><span>Reportes</span>
          </button>
        </nav>
        <div class="sidebar-footer">
          <span>PERIODO ACADÉMICO</span>
          <strong>2026-2</strong>
        </div>
      </aside>

      <div class="main-panel">
        <header class="portal-topbar">
          <div class="portal-links">
            <span class="portal-brand-label">Portal académico</span>
            <span class="portal-divider"></span>
            <span>Gestión de carga docente</span>
          </div>
          <div class="portal-user"><span>Coordinación académica</span><span class="user-avatar">CA</span></div>
        </header>

        <main class="main-content">
          <section *ngIf="tab==='inicio'" class="dashboard">
            <div class="hero-banner">
              <div class="hero-copy">
                <span class="hero-kicker">CICLO ACADÉMICO 2026-2</span>
                <h1>Tu planificación empieza aquí</h1>
                <p>Organiza la carga docente y revisa que cada clase tenga disponibilidad y especialidad compatibles.</p>
                <button type="button" class="hero-action" (click)="navigate('nueva')">Crear asignación <span>›</span></button>
              </div>
              <div class="hero-art" aria-hidden="true">
                <div class="hero-orbit"></div><div class="hero-card">UPC<span>2026-2</span></div><div class="hero-spark">✦</div>
              </div>
            </div>

            <div class="welcome-row">
              <span class="welcome-sun" aria-hidden="true">☀</span>
              <div><h2>¡Hola, coordinación académica!</h2><p>Resumen del periodo: {{cargas.length}} cargas activas y {{silabosPendientes}} sílabos pendientes de revisión.</p></div>
              <span class="welcome-cycle">Periodo vigente <strong>2026-2</strong></span>
            </div>

            <div class="dashboard-grid">
              <article class="dashboard-card">
                <div class="dashboard-card-heading"><div><h3>Mis cargas</h3><span>{{cargas.length}} asignaciones activas</span></div><span class="dashboard-icon">▤</span></div>
                <button type="button" class="view-link" (click)="navigate('consultar')">Ver cargas <span>›</span></button>
              </article>
              <article class="dashboard-card">
                <div class="dashboard-card-heading"><div><h3>Disponibilidad docente</h3><span>{{disponibilidades.length}} bloques registrados</span></div><span class="dashboard-icon">◷</span></div>
                <button type="button" class="view-link" (click)="navigate('disponibilidad')">Gestionar horarios <span>›</span></button>
              </article>
              <article class="dashboard-card">
                <div class="dashboard-card-heading"><div><h3>Situación académica</h3><span>{{silabosPendientes}} sílabos requieren revisión</span></div><span class="dashboard-icon">☷</span></div>
                <button type="button" class="view-link" (click)="navigate('silabos')">Revisar sílabos <span>›</span></button>
              </article>
              <article class="dashboard-card">
                <div class="dashboard-card-heading"><div><h3>Contingencias</h3><span>{{reemplazosPendientes}} reemplazos por confirmar</span></div><span class="dashboard-icon">⇄</span></div>
                <button type="button" class="view-link" (click)="navigate('reemplazos')">Ver reemplazos <span>›</span></button>
              </article>
              <article class="dashboard-card quick-access-card">
                <div class="dashboard-card-heading"><div><h3>Accesos directos</h3><span>Ir rápidamente a una tarea</span></div><span class="dashboard-icon">☆</span></div>
                <div class="quick-actions">
                  <button type="button" (click)="navigate('nueva')"><span>＋</span>Nueva carga</button>
                  <button type="button" (click)="navigate('consultar')"><span>⌕</span>Consultar</button>
                  <button type="button" (click)="navigate('silabos')"><span>▧</span>Sílabos</button>
                </div>
              </article>
              <article class="dashboard-card">
                <div class="dashboard-card-heading"><div><h3>Planificación semanal</h3><span>Consulta los horarios asignados a docentes</span></div><span class="dashboard-icon">▦</span></div>
                <button type="button" class="view-link" (click)="navigate('consultar')">Ver horarios <span>›</span></button>
              </article>
            </div>
          </section>

          <header *ngIf="tab!=='inicio'" class="page-heading">
            <div><p class="eyebrow">PORTAL ACADÉMICO · CICLO 2026-2</p><h1>{{pageTitle}}</h1><p class="page-description">{{pageDescription}}</p></div>
          </header>

          <section *ngIf="tab==='disponibilidad'" class="card module-card">
            <div class="module-intro">
              <h2>Disponibilidad docente</h2>
              <p>Registra los días, horarios y sedes en los que cada docente puede dictar clases. Las asignaciones usarán esta información para validar horarios.</p>
            </div>
            <div class="form-grid">
              <label>Docente
                <select [(ngModel)]="disponibilidad.docenteId" (ngModelChange)="cargarDisponibilidad()">
                  <option [ngValue]="null">Todos los docentes</option>
                  <option *ngFor="let d of catalogos?.docentes" [ngValue]="d.id">{{d.nombre}}</option>
                </select>
              </label>
              <label>Día disponible
                <select [(ngModel)]="disponibilidad.diaSemana">
                  <option *ngFor="let d of dias" [value]="d.value">{{d.label}}</option>
                </select>
              </label>
              <label>Sede
                <select [(ngModel)]="disponibilidad.sedeId">
                  <option [ngValue]="null">Selecciona una sede</option>
                  <option *ngFor="let s of catalogos?.sedes" [ngValue]="s.id">{{s.nombre}}</option>
                </select>
              </label>
              <label>Desde <input type="time" [(ngModel)]="disponibilidad.horaInicio"></label>
              <label>Hasta <input type="time" [(ngModel)]="disponibilidad.horaFin"></label>
            </div>
            <div class="form-actions"><button type="button" (click)="guardarDisponibilidad()">Guardar disponibilidad</button></div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Docente</th><th>Día</th><th>Sede</th><th>Horario disponible</th><th>Acción</th></tr></thead>
                <tbody>
                  <tr *ngFor="let v of disponibilidades"><td>{{v.docente}}</td><td>{{diaLabel(v.diaSemana)}}</td><td>{{v.sede}}</td><td>{{v.horaInicio}}–{{v.horaFin}}</td><td><button class="danger" (click)="eliminarDisponibilidad(v)">Eliminar</button></td></tr>
                  <tr *ngIf="!disponibilidades.length"><td colspan="5" class="empty-state">No hay horarios de disponibilidad registrados para este filtro.</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          <app-carga-academica *ngIf="tab==='nueva'||tab==='consultar'" [modo]="tab==='consultar'?'consultar':'nueva'"/>
          <app-reporte-carga-academica *ngIf="tab==='reportes'" />

          <section *ngIf="tab==='reemplazos'" class="card module-card">
            <div class="module-intro">
              <h2>Registrar reemplazo docente</h2>
              <p>Selecciona una clase afectada, indica la fecha y el motivo de ausencia y asigna un reemplazante con la especialidad requerida.</p>
            </div>
            <div class="form-grid">
              <label>Clase afectada
                <select [(ngModel)]="reemplazo.cargaId">
                  <option [ngValue]="null">Selecciona una carga activa</option>
                  <option *ngFor="let c of cargas" [ngValue]="c.id">{{diaLabel(c.diaSemana)}} {{c.horaInicio}} · {{c.curso}} · {{c.docente}}</option>
                </select>
              </label>
              <label>Docente reemplazante
                <select [(ngModel)]="reemplazo.docenteReemplazoId">
                  <option [ngValue]="null">Selecciona un reemplazante</option>
                  <option *ngFor="let d of docentesReemplazo" [ngValue]="d.id">{{d.nombre}} · {{d.especialidad}}</option>
                </select>
              </label>
              <label>Fecha de ausencia <input type="date" [(ngModel)]="reemplazo.fecha"></label>
              <label>Motivo
                <select [(ngModel)]="reemplazo.motivo">
                  <option value="">Selecciona un motivo</option>
                  <option>Licencia médica</option><option>Viaje académico</option><option>Permiso personal</option><option>Otro</option>
                </select>
              </label>
            </div>
            <p *ngIf="reemplazo.cargaId && !docentesReemplazo.length" class="inline-warning">No hay docentes elegibles con la especialidad requerida para esta carga.</p>
            <div class="form-actions"><button type="button" [disabled]="!docentesReemplazo.length" (click)="guardarReemplazo()">Registrar reemplazo</button></div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Clase</th><th>Docente titular</th><th>Reemplazante</th><th>Fecha</th><th>Motivo</th><th>Estado</th><th>Acción</th></tr></thead>
                <tbody>
                  <tr *ngFor="let r of reemplazos">
                    <td>{{r.carga?.curso}}</td><td>{{r.docenteOriginal?.nombres}} {{r.docenteOriginal?.apellidos}}</td>
                    <td>{{r.docenteReemplazo?.nombres}} {{r.docenteReemplazo?.apellidos}}</td><td>{{r.fecha}}</td><td>{{r.motivo}}</td>
                    <td><span class="badge">{{estadoReemplazo(r.estado)}}</span></td>
                    <td><button *ngIf="r.estado==='REGISTRADO'" (click)="confirmarReemplazo(r)">Confirmar</button></td>
                  </tr>
                  <tr *ngIf="!reemplazos.length"><td colspan="7" class="empty-state">Aún no se han registrado reemplazos.</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          <section *ngIf="tab==='silabos'" class="card module-card">
            <div class="module-intro">
              <h2>Revisión y aprobación de sílabos</h2>
              <p>Revisa los sílabos presentados por los docentes, deja observaciones cuando requieran cambios y aprueba los documentos conformes.</p>
            </div>
            <div class="toolbar">
              <label class="search-field">Buscar por curso o docente<input [(ngModel)]="busquedaSilabo" placeholder="Escribe un nombre"></label>
              <div class="filter-pills" aria-label="Filtrar sílabos por estado">
                <button [class.active]="filtroSilabo===''" (click)="setFiltroSilabo('')">Todos</button>
                <button [class.active]="filtroSilabo==='PENDIENTE'" (click)="setFiltroSilabo('PENDIENTE')">Pendientes</button>
                <button [class.active]="filtroSilabo==='OBSERVADO'" (click)="setFiltroSilabo('OBSERVADO')">Observados</button>
                <button [class.active]="filtroSilabo==='APROBADO'" (click)="setFiltroSilabo('APROBADO')">Aprobados</button>
              </div>
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Curso</th><th>Docente</th><th>Versión</th><th>Estado</th><th>Observaciones</th><th>Acciones</th></tr></thead>
                <tbody>
                  <tr *ngFor="let s of silabosFiltrados">
                    <td>{{s.curso?.nombre}}</td><td>{{s.docente?.nombres}} {{s.docente?.apellidos}}</td><td>{{s.version}}</td>
                    <td><span class="badge" [class.aprobado]="s.estadoAprobacion==='APROBADO'">{{estadoSilabo(s.estadoAprobacion)}}</span></td>
                    <td>{{s.observaciones||'—'}}</td>
                    <td class="action-cell">
                      <ng-container *ngIf="s.estadoAprobacion!=='APROBADO'"><button class="secondary" (click)="observarSilabo(s)">Observar</button><button (click)="aprobarSilabo(s)">Aprobar</button></ng-container>
                      <a *ngIf="s.urlDocumento" [href]="s.urlDocumento" target="_blank" rel="noopener noreferrer">Ver documento</a>
                    </td>
                  </tr>
                  <tr *ngIf="!silabosFiltrados.length"><td colspan="6" class="empty-state">No hay sílabos que coincidan con el filtro seleccionado.</td></tr>
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  `
})
export class AppComponent implements OnInit {
  private readonly api = inject(CargaAcademicaService);
  protected readonly loading = inject(LoadingService);
  protected readonly notifications = inject(NotificationService);
  tab: Modulo = 'inicio';
  catalogos?: Catalogos;
  cargas: CargaAcademica[] = [];
  disponibilidades: Disponibilidad[] = [];
  reemplazos: ReemplazoContingencia[] = [];
  silabos: Silabo[] = [];
  dias = [
    { value: 'MONDAY', label: 'Lunes' }, { value: 'TUESDAY', label: 'Martes' },
    { value: 'WEDNESDAY', label: 'Miércoles' }, { value: 'THURSDAY', label: 'Jueves' },
    { value: 'FRIDAY', label: 'Viernes' }, { value: 'SATURDAY', label: 'Sábado' },
    { value: 'SUNDAY', label: 'Domingo' }
  ];
  disponibilidad = { docenteId: null as number | null, diaSemana: 'MONDAY', horaInicio: '08:00', horaFin: '10:00', sedeId: null as number | null };
  reemplazo = { cargaId: null as number | null, docenteReemplazoId: null as number | null, fecha: '', motivo: '' };
  busquedaSilabo = '';
  filtroSilabo = '';

  get pageTitle(): string {
    const titles: Record<Modulo, string> = {
      inicio: 'Inicio',
      disponibilidad: 'Disponibilidad docente',
      nueva: 'Nueva asignación de carga',
      consultar: 'Consulta de cargas académicas',
      reemplazos: 'Contingencias y reemplazos',
      silabos: 'Gestión de sílabos',
      reportes: 'Reportes de carga académica'
    };
    return titles[this.tab];
  }

  get pageDescription(): string {
    const descriptions: Record<Modulo, string> = {
      inicio: 'Resumen y accesos rápidos para el periodo académico vigente.',
      disponibilidad: 'Configura los horarios en que cada docente puede dictar clases.',
      nueva: 'Programa cursos con docentes disponibles y especialidades compatibles.',
      consultar: 'Busca, revisa y actualiza las cargas académicas registradas.',
      reemplazos: 'Gestiona ausencias y confirma quién cubrirá cada clase.',
      silabos: 'Revisa entregas, comunica observaciones y aprueba sílabos.',
      reportes: 'Analiza la distribución de cursos y horas por ciclo, sede y docente.'
    };
    return descriptions[this.tab];
  }

  get silabosPendientes(): number {
    return this.silabos.filter(s => s.estadoAprobacion !== 'APROBADO').length;
  }

  get reemplazosPendientes(): number {
    return this.reemplazos.filter(r => r.estado === 'REGISTRADO').length;
  }

  get docentesReemplazo() {
    const carga = this.cargas.find(c => c.id === this.reemplazo.cargaId);
    const curso = this.catalogos?.cursos.find(c => String(c.id) === String(carga?.cursoId));
    if (!carga || !curso?.especialidadRequerida) return [];
    return (this.catalogos?.docentes ?? []).filter(d =>
      Number(d.id) !== carga.docenteId &&
      d.especialidad?.trim().toLocaleLowerCase() === curso.especialidadRequerida?.trim().toLocaleLowerCase()
    );
  }

  get silabosFiltrados(): Silabo[] {
    const query = this.busquedaSilabo.trim().toLocaleLowerCase();
    return this.silabos.filter(s => !query ||
      s.curso?.nombre?.toLocaleLowerCase().includes(query) ||
      `${s.docente?.nombres} ${s.docente?.apellidos}`.toLocaleLowerCase().includes(query)
    );
  }

  ngOnInit(): void {
    this.api.catalogos().subscribe({ next: x => this.catalogos = x, error: e => this.notifications.showError(e.message) });
    this.api.list().subscribe({ next: x => this.cargas = x, error: e => this.notifications.showError(e.message) });
    this.cargarDisponibilidad();
    this.cargarReemplazos();
    this.cargarSilabos();
  }

  navigate(tab: Modulo): void {
    this.tab = tab;
  }

  cargarDisponibilidad(): void {
    this.api.disponibilidades(this.disponibilidad.docenteId || undefined).subscribe({
      next: x => this.disponibilidades = x,
      error: e => this.notifications.showError(e.message)
    });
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
      next: () => { this.notifications.showSuccess('Disponibilidad guardada.'); this.cargarDisponibilidad(); },
      error: e => this.notifications.showError(e.message)
    });
  }

  eliminarDisponibilidad(v: Disponibilidad): void {
    this.api.eliminarDisponibilidad(v.id).subscribe({
      next: () => { this.notifications.showSuccess('Disponibilidad eliminada.'); this.cargarDisponibilidad(); },
      error: e => this.notifications.showError(e.message)
    });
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
      next: () => this.cargarReemplazos('Reemplazo registrado.'),
      error: e => this.notifications.showError(e.message)
    });
  }

  confirmarReemplazo(r: ReemplazoContingencia): void {
    this.api.confirmarReemplazo(r.id).subscribe({
      next: () => this.cargarReemplazos('Reemplazo confirmado.'),
      error: e => this.notifications.showError(e.message)
    });
  }

  private cargarReemplazos(successMessage?: string): void {
    this.api.reemplazos().subscribe({
      next: x => { this.reemplazos = x; if (successMessage) this.notifications.showSuccess(successMessage); },
      error: e => this.notifications.showError(e.message)
    });
  }

  cargarSilabos(): void {
    this.api.silabos(this.cicloActual, this.filtroSilabo || undefined).subscribe({
      next: x => this.silabos = x,
      error: e => this.notifications.showError(e.message)
    });
  }

  setFiltroSilabo(estado: string): void {
    this.filtroSilabo = estado;
    this.cargarSilabos();
  }

  aprobarSilabo(s: Silabo): void {
    this.api.estadoSilabo(s.id, 'APROBADO', s.observaciones).subscribe({
      next: () => { this.notifications.showSuccess('Sílabo aprobado.'); this.cargarSilabos(); },
      error: e => this.notifications.showError(e.message)
    });
  }

  observarSilabo(s: Silabo): void {
    const observaciones = prompt('Escribe qué debe corregir el docente:', s.observaciones ?? '');
    if (observaciones === null) return;
    if (!observaciones.trim()) {
      this.notifications.showError('Escribe una observación para devolver el sílabo al docente.');
      return;
    }
    this.api.estadoSilabo(s.id, 'OBSERVADO', observaciones.trim()).subscribe({
      next: () => { this.notifications.showSuccess('Observaciones enviadas al docente.'); this.cargarSilabos(); },
      error: e => this.notifications.showError(e.message)
    });
  }

  diaLabel(dia: string): string {
    return this.dias.find(x => x.value === dia)?.label ?? dia;
  }

  estadoSilabo(estado: Silabo['estadoAprobacion']): string {
    const labels = { PENDIENTE: 'Pendiente de revisión', OBSERVADO: 'Requiere cambios', APROBADO: 'Aprobado' };
    return labels[estado];
  }

  estadoReemplazo(estado: ReemplazoContingencia['estado']): string {
    const labels = { REGISTRADO: 'Pendiente de confirmación', CONFIRMADO: 'Confirmado', DESCARTADO: 'Descartado' };
    return labels[estado];
  }

  private readonly cicloActual = '2026-2';
}
