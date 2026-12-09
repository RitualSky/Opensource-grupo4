import { Injectable,inject } from '@angular/core'; import { HttpClient,HttpParams } from '@angular/common/http'; import { Observable } from 'rxjs'; import { environment } from '../../../environments/environment'; import { Auditoria,CargaAcademica,CargaAcademicaRequest,Catalogos,Disponibilidad,HorarioDocente,ReemplazoContingencia,ReporteCargaAcademica,Silabo } from '../models/carga-academica.model';
@Injectable({providedIn:'root'})
export class CargaAcademicaService {
  private http=inject(HttpClient);
  private base=`${environment.apiUrl}/cargas-academicas`;
  list(f:{ciclo?:string;sedeId?:number;docenteId?:number}={}):Observable<CargaAcademica[]> { let p=new HttpParams(); Object.entries(f).forEach(([k,v])=>{if(v!==undefined&&v!=='')p=p.set(k,String(v))}); return this.http.get<CargaAcademica[]>(this.base,{params:p}); }
  catalogos():Observable<Catalogos>{return this.http.get<Catalogos>(`${environment.apiUrl}/catalogos`);}
  save(r:CargaAcademicaRequest,id?:number):Observable<CargaAcademica>{return id?this.http.put<CargaAcademica>(`${this.base}/${id}`,r):this.http.post<CargaAcademica>(this.base,r);}
  remove(id:number):Observable<void>{return this.http.delete<void>(`${this.base}/${id}`);}
  disponibilidades(docenteId?:number,ciclo?:string):Observable<Disponibilidad[]>{let p=new HttpParams();if(ciclo)p=p.set('ciclo',ciclo);const url=docenteId?`${environment.apiUrl}/docentes/${docenteId}/disponibilidades`:`${environment.apiUrl}/disponibilidades`;return this.http.get<Disponibilidad[]>(url,{params:p});}
  guardarDisponibilidad(r:{cicloAcademico:string;docenteId:number;diaSemana:string;horaInicio:string;horaFin:string;sedeId:number}):Observable<Disponibilidad>{return this.http.post<Disponibilidad>(`${environment.apiUrl}/disponibilidades`,r);}
  eliminarDisponibilidad(id:number):Observable<void>{return this.http.delete<void>(`${environment.apiUrl}/disponibilidades/${id}`);}
  reemplazos():Observable<ReemplazoContingencia[]>{return this.http.get<ReemplazoContingencia[]>(`${environment.apiUrl}/reemplazos`);}
  guardarReemplazo(r:{cargaId:number;docenteReemplazoId:number;fecha:string;motivo:string}):Observable<ReemplazoContingencia>{return this.http.post<ReemplazoContingencia>(`${environment.apiUrl}/reemplazos`,r);}
  confirmarReemplazo(id:number):Observable<ReemplazoContingencia>{return this.http.put<ReemplazoContingencia>(`${environment.apiUrl}/reemplazos/${id}/confirmar`,{});}
  descartarReemplazo(id:number):Observable<ReemplazoContingencia>{return this.http.put<ReemplazoContingencia>(`${environment.apiUrl}/reemplazos/${id}/descartar`,{});}
  silabos(ciclo?:string,estado?:string):Observable<Silabo[]>{let p=new HttpParams();if(ciclo)p=p.set('ciclo',ciclo);if(estado)p=p.set('estado',estado);return this.http.get<Silabo[]>(`${environment.apiUrl}/silabos`,{params:p});}
  guardarSilabo(r:{cicloAcademico:string;cursoId:number;docenteId:number;version:string;urlDocumento?:string;observaciones?:string}):Observable<Silabo>{return this.http.post<Silabo>(`${environment.apiUrl}/silabos`,r);}
  estadoSilabo(id:number,estado:'PENDIENTE'|'OBSERVADO'|'APROBADO',observaciones?:string):Observable<Silabo>{return this.http.put<Silabo>(`${environment.apiUrl}/silabos/${id}/estado`,{estado,observaciones});}
  reporte(ciclo:string,sedeId?:number):Observable<ReporteCargaAcademica>{let p=new HttpParams().set('ciclo',ciclo);if(sedeId)p=p.set('sedeId',sedeId);return this.http.get<ReporteCargaAcademica>(`${environment.apiUrl}/reportes/carga-academica`,{params:p});}
  exportarReporte(ciclo:string,sedeId?:number):Observable<Blob>{let p=new HttpParams().set('ciclo',ciclo);if(sedeId)p=p.set('sedeId',sedeId);return this.http.get(`${environment.apiUrl}/reportes/carga-academica/exportar`,{params:p,responseType:'blob'});}
  horarioDocente(docenteId:number,ciclo:string):Observable<HorarioDocente>{return this.http.get<HorarioDocente>(`${environment.apiUrl}/docentes/${docenteId}/horario`,{params:new HttpParams().set('ciclo',ciclo)});}
  auditoria(tipoEntidad?:string,entidadId?:number):Observable<Auditoria[]>{let p=new HttpParams();if(tipoEntidad)p=p.set('tipoEntidad',tipoEntidad);if(entidadId)p=p.set('entidadId',entidadId);return this.http.get<Auditoria[]>(`${environment.apiUrl}/auditoria`,{params:p});}
}
