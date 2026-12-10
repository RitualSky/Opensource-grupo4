import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppTab } from './core/models/app-tab.model';
import { LoadingService } from './core/services/loading.service';
import { NotificationService } from './core/services/notification.service';
import { EntraAuthService } from './core/services/entra-auth.service';
import { CargaAcademicaComponent } from './features/carga-academica/carga-academica.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { DisponibilidadComponent } from './features/disponibilidad/disponibilidad.component';
import { ReemplazosComponent } from './features/reemplazos/reemplazos.component';
import { SilabosComponent } from './features/silabos/silabos.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CargaAcademicaComponent,
    DashboardComponent,
    DisponibilidadComponent,
    ReemplazosComponent,
    SilabosComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  encapsulation: ViewEncapsulation.None
})
export class AppComponent implements OnInit {
  protected readonly loading = inject(LoadingService);
  protected readonly notifications = inject(NotificationService);
  protected readonly auth = inject(EntraAuthService);

  tab: AppTab = 'inicio';
  busquedaDashboard = '';
  silabosPendientes = 0;

  ngOnInit(): void {
    void this.auth.initialize();
  }

  cerrarSesion(): void {
    this.auth.signOut().catch((error: unknown) => {
      this.notifications.showError(error instanceof Error ? error.message : 'No se pudo cerrar la sesión.');
    });
  }

  get pageTitle(): string {
    const titles: Record<AppTab, string> = {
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
    const descriptions: Record<AppTab, string> = {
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

  navigate(tab: AppTab): void {
    this.tab = tab;
  }
}

