export interface CatalogOption { id:number|string; nombre:string; especialidad?:string; especialidadRequerida?:string }
export interface Catalogos { docentes:CatalogOption[]; cursos:CatalogOption[]; sedes:CatalogOption[]; ciclos:CatalogOption[] }
export interface Sede { id:number; nombre:string; distrito:string; direccion:string }
export interface Docente { id:number; nombres:string; apellidos:string; nombreCompleto:string; correo:string; especialidad:string; modalidadTiempoParcial:boolean; maxHorasSemanales:number; estado:'ACTIVO'|'INACTIVO' }
export interface Curso { id:number; codigo:string; nombre:string; especialidadRequerida:string; horasSemanales:number }
export interface SedeRequest { nombre:string; distrito:string; direccion:string }
export interface DocenteRequest { nombres:string; apellidos:string; correo:string; especialidad:string; modalidadTiempoParcial:boolean; maxHorasSemanales:number; estado:'ACTIVO'|'INACTIVO' }
export interface CursoRequest { codigo:string; nombre:string; especialidadRequerida:string; horasSemanales:number }
export interface CargaAcademica { id:number; cicloAcademico:string; docenteId:number; docente:string; cursoId:number; curso:string; seccion:string; sedeId:number; sede:string; diaSemana:string; horaInicio:string; horaFin:string; estado:'ACTIVA'|'ANULADA'; horasSemanales?:number; horasAcumuladas:number }
export interface CargaAcademicaRequest { cicloAcademico:string; docenteId:number; cursoId:number; seccion:string; sedeId:number; diaSemana:string; horaInicio:string; horaFin:string }
export interface Disponibilidad { id:number; cicloAcademico:string; docenteId:number; docente:string; diaSemana:string; horaInicio:string; horaFin:string; sedeId:number; sede:string }
export interface ReemplazoContingencia { id:number; carga:CargaAcademica; docenteOriginal:{id:number;nombres:string;apellidos:string;especialidad:string}; docenteReemplazo:{id:number;nombres:string;apellidos:string;especialidad:string}; fecha:string; motivo:string; estado:'REGISTRADO'|'CONFIRMADO'|'DESCARTADO' }
export interface Silabo { id:number; cicloAcademico:string; curso:{id:number;nombres?:string;nombre:string}; docente:{id:number;nombres:string;apellidos:string}; version:string; urlDocumento?:string; estadoAprobacion:'PENDIENTE'|'OBSERVADO'|'APROBADO'; observaciones?:string; fechaActualizacion:string }
export interface ReporteCargaAcademica {
  cicloAcademico:string;
  sedeId:number|null;
  sede:string|null;
  cargasActivas:number;
  horasAsignadas:number;
  porSede:{sedeId:number;sede:string;cargasActivas:number;horasAsignadas:number}[];
  porDocente:{docenteId:number;docente:string;cargasActivas:number;horasAsignadas:number}[];
}
export interface HorarioDocente {
  docenteId:number;
  docente:string;
  cicloAcademico:string;
  horasSemanales:number;
  cargas:CargaAcademica[];
}
export interface Auditoria {
  id:number;
  tipoEntidad:string;
  entidadId:number;
  accion:string;
  descripcion:string;
  fecha:string;
}
