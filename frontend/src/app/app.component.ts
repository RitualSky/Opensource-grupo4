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
        <div class="sidebar-cycle-card">
          <span class="cycle-card-icon" aria-hidden="true">✦</span>
          <strong>Periodo académico</strong>
          <span>Ciclo vigente 2026-2</span>
          <button type="button" (click)="navigate('consultar')">Ver programación</button>
        </div>
      </aside>

      <div class="main-panel">
        <header class="portal-topbar">
          <div class="topbar-page-title">{{tab==='inicio'?'Panel académico':pageTitle}}</div>
          <label *ngIf="tab==='inicio'" class="topbar-search">
            <span aria-hidden="true">⌕</span>
            <input [(ngModel)]="busquedaDashboard" aria-label="Buscar cargas" placeholder="Buscar curso, docente o sede">
          </label>
          <div class="topbar-actions">
            <span class="cycle-label">ES <span aria-hidden="true">⌄</span></span>
            <button type="button" class="topbar-notifications" aria-label="Ver sílabos pendientes" (click)="navigate('silabos')">
              <span aria-hidden="true">♧</span><b *ngIf="silabosPendientes">{{silabosPendientes}}</b>
            </button>
            <div class="portal-user"><span class="user-avatar">CA</span><span class="user-name">Coordinación<small>Académica</small></span></div>
          </div>
        </header>

        <main class="main-content">
          <section *ngIf="tab==='inicio'" class="dashboard">
            <div class="dashboard-grid">
              <article class="dashboard-card overview-card">
                <div class="panel-heading">
                  <div><h2>Resumen académico</h2><p>Indicadores principales · Ciclo 2026-2</p></div>
                  <button type="button" class="dashboard-create" (click)="navigate('nueva')">＋ Nueva asignación</button>
                </div>
                <div class="overview-stats">
                  <button type="button" class="stat-tile stat-rose" (click)="navigate('consultar')">
                    <span class="stat-icon">▤</span><strong>{{cargasActivas}}</strong><span>Cargas activas</span><small>Asignaciones vigentes</small>
                  </button>
                  <button type="button" class="stat-tile stat-amber" (click)="navigate('disponibilidad')">
                    <span class="stat-icon">◷</span><strong>{{disponibilidades.length}}</strong><span>Disponibilidades</span><small>Bloques registrados</small>
                  </button>
                  <button type="button" class="stat-tile stat-green" (click)="navigate('silabos')">
                    <span class="stat-icon">☷</span><strong>{{silabosPendientes}}</strong><span>Sílabos pendientes</span><small>Revisión requerida</small>
                  </button>
                  <button type="button" class="stat-tile stat-lilac" (click)="navigate('reemplazos')">
                    <span class="stat-icon">⇄</span><strong>{{reemplazosPendientes}}</strong><span>Reemplazos</span><small>Por confirmar</small>
                  </button>
                </div>
              </article>

              <article class="dashboard-card trend-card">
                <div class="panel-heading">
                  <div><h2>Actividad semanal</h2><p>Cargas y disponibilidades</p></div>
                  <button type="button" class="panel-more" aria-label="Ver cargas académicas" (click)="navigate('consultar')">⋮</button>
                </div>
                <svg class="trend-chart" viewBox="0 0 360 160" role="img" aria-label="Cargas y disponibilidades registradas por día">
                  <line *ngFor="let y of [32,64,96,128]" x1="20" [attr.y1]="y" x2="340" [attr.y2]="y"></line>
                  <polyline *ngIf="cargasActivas" class="trend-line trend-loads" [attr.points]="cargasPoints"></polyline>
                  <polyline *ngIf="disponibilidades.length" class="trend-line trend-availability" [attr.points]="disponibilidadPoints"></polyline>
                  <text *ngIf="!hayActividadSemanal" class="trend-empty" x="180" y="86">Sin datos disponibles</text>
                  <text *ngFor="let day of cargasPorDia; let i = index" [attr.x]="20 + i * 53" y="151">{{day.short}}</text>
                </svg>
                <div class="chart-legend"><span><i class="legend-blue"></i>Cargas</span><span><i class="legend-green"></i>Disponibilidad</span></div>
              </article>

              <article class="dashboard-card daily-card">
                <div class="panel-heading">
                  <div><h2>Cargas por día</h2><p>Asignaciones y disponibilidad</p></div>
                  <button type="button" class="panel-more" aria-label="Consultar cargas" (click)="navigate('consultar')">⋮</button>
                </div>
                <div *ngIf="hayActividadSemanal; else noWeekdayActivity" class="weekday-chart">
                  <div class="weekday-column" *ngFor="let day of cargasPorDia">
                    <div class="weekday-bars">
                      <span class="weekday-bar bar-blue" [style.height.%]="day.cargasHeight" [attr.title]="day.cargas + ' cargas'"></span>
                      <span class="weekday-bar bar-green" [style.height.%]="day.disponibilidadHeight" [attr.title]="day.disponibilidad + ' disponibilidades'"></span>
                    </div>
                    <small>{{day.short}}</small>
                  </div>
                </div>
                <ng-template #noWeekdayActivity><div class="chart-empty">Sin datos disponibles</div></ng-template>
                <div *ngIf="hayActividadSemanal" class="chart-legend"><span><i class="legend-blue"></i>Cargas activas</span><span><i class="legend-green"></i>Disponibilidad</span></div>
              </article>

              <article class="dashboard-card syllabus-card">
                <div class="panel-heading">
                  <div><h2>Estado de sílabos</h2><p>Revisión académica</p></div>
                  <button type="button" class="panel-more" aria-label="Gestionar sílabos" (click)="navigate('silabos')">⋮</button>
                </div>
                <div class="status-chart">
                  <div class="status-row" *ngFor="let item of silabosPorEstado">
                    <span class="status-dot" [ngClass]="item.color"></span>
                    <span class="status-name">{{item.label}}</span>
                    <strong>{{item.count}}</strong>
                    <div class="status-track"><span [ngClass]="item.color" [style.width.%]="item.width"></span></div>
                  </div>
                </div>
                <button type="button" class="text-action" (click)="navigate('silabos')">Abrir revisión <span>›</span></button>
              </article>

              <article class="dashboard-card replacement-card">
                <div class="panel-heading">
                  <div><h2>Reemplazos</h2><p>Estado de contingencias</p></div>
                  <button type="button" class="panel-more" aria-label="Ver reemplazos" (click)="navigate('reemplazos')">⋮</button>
                </div>
                <div class="replacement-total">{{reemplazos.length}}<small>registrados</small></div>
                <div class="replacement-bars">
                  <div *ngFor="let item of reemplazosPorEstado" class="replacement-item">
                    <div><span>{{item.label}}</span><strong>{{item.count}}</strong></div>
                    <div class="replacement-track"><span [ngClass]="item.color" [style.width.%]="item.width"></span></div>
                  </div>
                </div>
                <button type="button" class="text-action" (click)="navigate('reemplazos')">Gestionar <span>›</span></button>
              </article>

              <article class="dashboard-card table-card">
                <div class="panel-heading">
                  <div><h2>Cargas recientes</h2><p>Programación académica actual</p></div>
                  <button type="button" class="text-action" (click)="navigate('consultar')">Ver todas <span>›</span></button>
                </div>
                <div class="dashboard-table-wrap">
                  <table class="dashboard-table">
                    <thead><tr><th>#</th><th>Curso / sección</th><th>Docente</th><th>Horario</th><th>Estado</th></tr></thead>
                    <tbody>
                      <tr *ngFor="let carga of cargasDashboard; let i = index">
                        <td>{{i + 1}}</td><td><strong>{{carga.curso}}</strong><small>Sección {{carga.seccion}}</small></td>
                        <td>{{carga.docente}}</td><td>{{diaLabel(carga.diaSemana)}} · {{carga.horaInicio}}</td>
                        <td><span class="status-pill" [class.status-inactive]="carga.estado==='ANULADA'">{{carga.estado==='ACTIVA'?'Activa':'Anulada'}}</span></td>
                      </tr>
                      <tr *ngIf="!cargasDashboard.length"><td colspan="5" class="table-empty">No se encontraron cargas.</td></tr>
                    </tbody>
                  </table>
                </div>
              </article>

              <article class="dashboard-card campus-card">
                <div class="panel-heading">
                  <div><h2>Cargas por sede</h2><p>Distribución de asignaciones activas</p></div>
                  <button type="button" class="panel-more" aria-label="Ver cargas por sede" (click)="navigate('consultar')">⋮</button>
                </div>
                <div *ngIf="cargasPorSede.length; else noCampusData" class="campus-list">
                  <div class="campus-row" *ngFor="let sede of cargasPorSede">
                    <div><span>{{sede.nombre}}</span><strong>{{sede.count}}</strong></div>
                    <div class="campus-track"><span [style.width.%]="sede.width"></span></div>
                  </div>
                </div>
                <ng-template #noCampusData><div class="compact-empty">Aún no hay cargas activas.</div></ng-template>
                <button type="button" class="text-action" (click)="navigate('consultar')">Ver programación <span>›</span></button>
              </article>

              <article class="dashboard-card tasks-card">
                <div class="panel-heading">
                  <div><h2>Seguimiento</h2><p>Pendientes de gestión</p></div>
                  <span class="task-mark" aria-hidden="true">✓</span>
                </div>
                <button type="button" class="task-row" (click)="navigate('silabos')">
                  <span class="task-icon task-purple">▧</span><span><strong>Sílabos por revisar</strong><small>Revisión y aprobación</small></span><b>{{silabosPendientes}}</b>
                </button>
                <button type="button" class="task-row" (click)="navigate('reemplazos')">
                  <span class="task-icon task-orange">⇄</span><span><strong>Reemplazos pendientes</strong><small>Confirmación requerida</small></span><b>{{reemplazosPendientes}}</b>
                </button>
                <button type="button" class="task-row" (click)="navigate('disponibilidad')">
                  <span class="task-icon task-blue">◷</span><span><strong>Disponibilidad docente</strong><small>Bloques registrados</small></span><b>{{disponibilidades.length}}</b>
                </button>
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
  busquedaDashboard = '';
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
    const query = this.busquedaDashboard.trim().toLocaleLowerCase();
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

  private chartPoints(values: number[]): string {
    const maxCount = Math.max(...values, 1);
    return values.map((value, index) => `${20 + index * 53},${128 - Math.round(value / maxCount * 96)}`).join(' ');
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
