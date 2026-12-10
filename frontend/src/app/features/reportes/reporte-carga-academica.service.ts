import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Catalogos, ReporteCargaAcademica } from '../../core/models/carga-academica.model';

@Injectable({ providedIn: 'root' })
export class ReporteCargaAcademicaService {
  private http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/reportes/carga-academica`;

  catalogos(): Observable<Catalogos> {
    return this.http.get<Catalogos>(`${environment.apiUrl}/catalogos`);
  }

  generar(filtros: { ciclo?: string; sedeId?: number; docenteId?: number }): Observable<ReporteCargaAcademica[]> {
    let params = new HttpParams();
    Object.entries(filtros).forEach(([key, value]) => {
      if (value !== undefined && value !== '') params = params.set(key, value);
    });
    return this.http.get<ReporteCargaAcademica[]>(this.base, { params });
  }
}
