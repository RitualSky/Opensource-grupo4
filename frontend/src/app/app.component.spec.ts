import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { AppComponent } from './app.component';
import { CargaAcademicaService } from './core/services/carga-academica.service';
import { NotificationService } from './core/services/notification.service';
import {
  Auditoria,
  CargaAcademica,
  Catalogos,
  Disponibilidad,
  ReemplazoContingencia,
  ReporteCargaAcademica,
  Silabo
} from './core/models/carga-academica.model';

describe('AppComponent', () => {
  const catalogs: Catalogos = {
    docentes: [
      { id: 1, nombre: 'Ana Torres', especialidad: 'Programación' },
      { id: 2, nombre: 'Luis Mendoza', especialidad: 'Programación' }
    ],
    cursos: [{ id: 1, nombre: 'POO', especialidadRequerida: 'Programación' }],
    sedes: [{ id: 1, nombre: 'San Isidro' }],
    ciclos: [{ id: '2026-2', nombre: '2026-2' }]
  };
  const sede = { id: 1, nombre: 'San Isidro', distrito: 'San Isidro', direccion: 'Av. Principal 100' };
  const docente = {
    id: 1, nombres: 'Ana', apellidos: 'Torres', nombreCompleto: 'Ana Torres',
    correo: 'ana@example.edu.pe', especialidad: 'Programación',
    modalidadTiempoParcial: true, maxHorasSemanales: 20, estado: 'ACTIVO' as const
  };
  const docenteReemplazo = {
    id: 2, nombres: 'Luis', apellidos: 'Mendoza', nombreCompleto: 'Luis Mendoza',
    correo: 'luis@example.edu.pe', especialidad: 'Programación',
    modalidadTiempoParcial: true, maxHorasSemanales: 20, estado: 'ACTIVO' as const
  };
  const curso = {
    id: 1, codigo: 'INF201', nombre: 'POO',
    especialidadRequerida: 'Programación', horasSemanales: 4
  };
  const carga: CargaAcademica = {
    id: 1, cicloAcademico: '2026-2', docenteId: 1, docente: 'Ana Torres',
    cursoId: 1, curso: 'POO', seccion: 'A', sedeId: 1, sede: 'San Isidro',
    diaSemana: 'MONDAY', horaInicio: '08:00:00', horaFin: '12:00:00',
    estado: 'ACTIVA', horasAcumuladas: 4
  };
  const disponibilidad: Disponibilidad = {
    id: 1, cicloAcademico: '2026-2', docenteId: 1, docente: 'Ana Torres',
    diaSemana: 'MONDAY', horaInicio: '08:00:00', horaFin: '12:00:00',
    sedeId: 1, sede: 'San Isidro'
  };
  const replacement: ReemplazoContingencia = {
    id: 1, carga,
    docenteOriginal: { id: 1, nombres: 'Ana', apellidos: 'Torres', especialidad: 'Programación' },
    docenteReemplazo: { id: 2, nombres: 'Luis', apellidos: 'Mendoza', especialidad: 'Programación' },
    fecha: '2026-12-07', motivo: 'Licencia médica', estado: 'REGISTRADO'
  };
  const syllabus: Silabo = {
    id: 1, cicloAcademico: '2026-2',
    curso: { id: 1, nombre: 'POO' },
    docente: { id: 1, nombres: 'Ana', apellidos: 'Torres' },
    version: 'v1', estadoAprobacion: 'PENDIENTE', fechaActualizacion: '2026-12-01'
  };
  const report: ReporteCargaAcademica = {
    cicloAcademico: '2026-2', sedeId: null, sede: null,
    cargasActivas: 1, horasAsignadas: 4,
    porSede: [{ sedeId: 1, sede: 'San Isidro', cargasActivas: 1, horasAsignadas: 4 }],
    porDocente: [{ docenteId: 1, docente: 'Ana Torres', cargasActivas: 1, horasAsignadas: 4 }]
  };
  const event: Auditoria = {
    id: 1, tipoEntidad: 'CARGA', entidadId: 1, accion: 'CREADA',
    descripcion: 'Carga registrada', fecha: '2026-12-01T10:00:00'
  };

  let api: jasmine.SpyObj<CargaAcademicaService>;
  let notifications: NotificationService;
  let component: AppComponent;

  beforeEach(() => {
    api = jasmine.createSpyObj<CargaAcademicaService>('CargaAcademicaService', [
      'catalogos', 'sedes', 'guardarSede', 'eliminarSede',
      'docentes', 'guardarDocente', 'eliminarDocente',
      'cursos', 'guardarCurso', 'eliminarCurso',
      'list', 'disponibilidades', 'guardarDisponibilidad', 'eliminarDisponibilidad',
      'reemplazos', 'guardarReemplazo', 'confirmarReemplazo', 'descartarReemplazo',
      'silabos', 'guardarSilabo', 'estadoSilabo', 'reporte', 'exportarReporte',
      'horarioDocente', 'auditoria'
    ]);
    api.catalogos.and.returnValue(of(catalogs));
    api.sedes.and.returnValue(of([sede]));
    api.guardarSede.and.returnValue(of(sede));
    api.eliminarSede.and.returnValue(of(void 0));
    api.docentes.and.returnValue(of([docente, docenteReemplazo]));
    api.guardarDocente.and.returnValue(of(docente));
    api.eliminarDocente.and.returnValue(of(void 0));
    api.cursos.and.returnValue(of([curso]));
    api.guardarCurso.and.returnValue(of(curso));
    api.eliminarCurso.and.returnValue(of(void 0));
    api.list.and.returnValue(of([carga]));
    api.disponibilidades.and.returnValue(of([disponibilidad]));
    api.guardarDisponibilidad.and.returnValue(of(disponibilidad));
    api.eliminarDisponibilidad.and.returnValue(of(void 0));
    api.reemplazos.and.returnValue(of([replacement]));
    api.guardarReemplazo.and.returnValue(of(replacement));
    api.confirmarReemplazo.and.returnValue(of({ ...replacement, estado: 'CONFIRMADO' }));
    api.descartarReemplazo.and.returnValue(of({ ...replacement, estado: 'DESCARTADO' }));
    api.silabos.and.returnValue(of([syllabus]));
    api.guardarSilabo.and.returnValue(of(syllabus));
    api.estadoSilabo.and.returnValue(of({ ...syllabus, estadoAprobacion: 'APROBADO' }));
    api.reporte.and.returnValue(of(report));
    api.exportarReporte.and.returnValue(of(new Blob(['csv'])));
    api.horarioDocente.and.returnValue(of({
      docenteId: 1, docente: 'Ana Torres', cicloAcademico: '2026-2',
      horasSemanales: 4, cargas: [carga]
    }));
    api.auditoria.and.returnValue(of([event]));

    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [{ provide: CargaAcademicaService, useValue: api }]
    });
    notifications = TestBed.inject(NotificationService);
    const fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => notifications.dismiss());

  it('loads initial datasets and exposes module titles, summaries and filters', () => {
    expect(api.catalogos).toHaveBeenCalled();
    expect(api.sedes).toHaveBeenCalled();
    expect(api.docentes).toHaveBeenCalled();
    expect(api.cursos).toHaveBeenCalled();
    expect(component.cargas).toEqual([carga]);
    expect(component.silabosPendientes).toBe(1);
    expect(component.reemplazosPendientes).toBe(1);
    component.reemplazo.cargaId = null;
    expect(component.docentesReemplazo).toEqual([]);
    component.reemplazo.cargaId = 1;
    expect(component.docentesReemplazo.map(item => item.nombre)).toEqual(['Luis Mendoza']);
    expect(component.silabosFiltrados).toEqual([syllabus]);

    component.busquedaSilabo = 'no existe';
    expect(component.silabosFiltrados).toEqual([]);
    component.busquedaSilabo = 'ana';
    expect(component.silabosFiltrados).toEqual([syllabus]);
    for (const tab of ['inicio', 'catalogos', 'disponibilidad', 'nueva', 'consultar', 'horario', 'reportes', 'reemplazos', 'silabos', 'historial'] as const) {
      component.tab = tab;
      expect(component.pageTitle.length).toBeGreaterThan(0);
      expect(component.pageDescription.length).toBeGreaterThan(0);
    }
  });

  it('surfaces failures while loading the initial application datasets', () => {
    api.catalogos.and.returnValue(throwError(() => new Error('falló catálogo')));
    api.sedes.and.returnValue(throwError(() => new Error('falló sedes')));
    api.docentes.and.returnValue(throwError(() => new Error('falló docentes')));
    api.cursos.and.returnValue(throwError(() => new Error('falló cursos')));
    api.list.and.returnValue(throwError(() => new Error('falló cargas')));
    api.disponibilidades.and.returnValue(throwError(() => new Error('falló disponibilidad')));
    api.reemplazos.and.returnValue(throwError(() => new Error('falló reemplazos')));
    api.silabos.and.returnValue(throwError(() => new Error('falló sílabos')));
    const showError = spyOn(notifications, 'showError').and.callThrough();

    component.ngOnInit();

    const messages = showError.calls.allArgs().map(([message]) => message);
    expect(messages).toEqual([
      'falló catálogo',
      'falló sedes',
      'falló docentes',
      'falló cursos',
      'falló cargas',
      'falló disponibilidad',
      'falló reemplazos',
      'falló sílabos'
    ]);
  });

  it('reloads module data when navigating and handles empty teacher schedule selection', () => {
    component.navigate('disponibilidad');
    component.navigate('reportes');
    component.navigate('historial');
    expect(api.disponibilidades).toHaveBeenCalledTimes(2);
    expect(api.reporte).toHaveBeenCalled();
    expect(api.auditoria).toHaveBeenCalled();

    component.docenteHorarioId = null;
    component.horarioDocente = { docenteId: 1, docente: 'Ana', cicloAcademico: '2026-2', horasSemanales: 4, cargas: [] };
    component.cargarHorario();
    expect(component.horarioDocente).toBeUndefined();
    expect(api.horarioDocente).not.toHaveBeenCalled();
  });

  it('validates, saves and reloads teacher availability', () => {
    component.guardarDisponibilidad();
    expect(api.guardarDisponibilidad).not.toHaveBeenCalled();
    expect(notifications.current()?.type).toBe('error');

    component.disponibilidad.docenteId = 1;
    component.disponibilidad.sedeId = 1;
    component.disponibilidad.horaInicio = '12:00';
    component.disponibilidad.horaFin = '10:00';
    component.guardarDisponibilidad();
    expect(api.guardarDisponibilidad).not.toHaveBeenCalled();

    component.disponibilidad.horaInicio = '08:00';
    component.disponibilidad.horaFin = '10:00';
    component.guardarDisponibilidad();
    expect(api.guardarDisponibilidad).toHaveBeenCalledWith({
      cicloAcademico: '2026-2', docenteId: 1, diaSemana: 'MONDAY',
      horaInicio: '08:00', horaFin: '10:00', sedeId: 1
    }, undefined);

    component.editarDisponibilidad(disponibilidad);
    expect(component.disponibilidadEditandoId).toBe(1);
    expect(component.disponibilidad.horaInicio).toBe('08:00');
    component.guardarDisponibilidad();
    expect(api.guardarDisponibilidad).toHaveBeenCalledWith({
      cicloAcademico: '2026-2', docenteId: 1, diaSemana: 'MONDAY',
      horaInicio: '08:00', horaFin: '12:00', sedeId: 1
    }, 1);
    expect(component.disponibilidadEditandoId).toBeUndefined();

    component.disponibilidad.cicloAcademico = '2026-1';
    component.limpiarDisponibilidad();
    expect(component.disponibilidad.cicloAcademico).toBe('2026-1');
  });

  it('shows API errors when availability cannot be saved or removed', () => {
    api.guardarDisponibilidad.and.returnValue(throwError(() => new Error('servidor no disponible')));
    component.disponibilidad.docenteId = 1;
    component.disponibilidad.sedeId = 1;
    component.guardarDisponibilidad();
    expect(notifications.current()?.message).toContain('servidor no disponible');

    api.eliminarDisponibilidad.and.returnValue(throwError(() => new Error('no se puede eliminar')));
    component.eliminarDisponibilidad(disponibilidad);
    expect(notifications.current()?.message).toContain('no se puede eliminar');
  });

  it('deletes availability and reports success', () => {
    component.editarDisponibilidad(disponibilidad);
    component.eliminarDisponibilidad(disponibilidad);
    expect(api.eliminarDisponibilidad).toHaveBeenCalledWith(1);
    expect(component.disponibilidadEditandoId).toBeUndefined();
    expect(notifications.current()?.message).toContain('Disponibilidad eliminada');
  });

  it('validates replacement submissions and handles register, confirm and discard', () => {
    component.guardarReemplazo();
    expect(api.guardarReemplazo).not.toHaveBeenCalled();

    component.reemplazo = { cargaId: 1, docenteReemplazoId: 2, fecha: '2026-12-07', motivo: 'Licencia médica' };
    component.guardarReemplazo();
    component.confirmarReemplazo(replacement);
    component.descartarReemplazo(replacement);
    expect(api.guardarReemplazo).toHaveBeenCalled();
    expect(api.confirmarReemplazo).toHaveBeenCalledWith(1);
    expect(api.descartarReemplazo).toHaveBeenCalledWith(1);
    expect(notifications.current()?.message).toContain('descartada');
  });

  it('surfaces errors from replacement actions', () => {
    api.guardarReemplazo.and.returnValue(throwError(() => new Error('error al registrar')));
    component.reemplazo = { cargaId: 1, docenteReemplazoId: 2, fecha: '2026-12-07', motivo: 'Licencia médica' };
    component.guardarReemplazo();
    expect(notifications.current()?.message).toContain('error al registrar');

    api.confirmarReemplazo.and.returnValue(throwError(() => new Error('error al confirmar')));
    component.confirmarReemplazo(replacement);
    expect(notifications.current()?.message).toContain('error al confirmar');

    api.descartarReemplazo.and.returnValue(throwError(() => new Error('error al descartar')));
    component.descartarReemplazo(replacement);
    expect(notifications.current()?.message).toContain('error al descartar');
  });

  it('loads schedules, reports and audit records and handles their errors', () => {
    component.docenteHorarioId = 1;
    component.cargarHorario();
    expect(component.horarioDocente?.docente).toBe('Ana Torres');
    component.cargarReporte();
    expect(component.reporte).toEqual(report);
    component.cargarAuditoria();
    expect(component.historial).toEqual([event]);
    expect(component.porcentaje(3, 0)).toBe(0);
    expect(component.porcentaje(3, 2)).toBe(100);
    expect(component.diaLabel('MONDAY')).toBe('Lunes');
    expect(component.diaLabel('UNKNOWN')).toBe('UNKNOWN');

    api.horarioDocente.and.returnValue(throwError(() => new Error('falló el horario')));
    component.cargarHorario();
    expect(notifications.current()?.message).toContain('falló el horario');
    api.reporte.and.returnValue(throwError(() => new Error('falló el reporte')));
    component.cargarReporte();
    expect(notifications.current()?.message).toContain('falló el reporte');
    api.auditoria.and.returnValue(throwError(() => new Error('falló auditoría')));
    component.cargarAuditoria();
    expect(notifications.current()?.message).toContain('falló auditoría');
  });

  it('downloads the filtered report and reports download errors', () => {
    spyOn(URL, 'createObjectURL').and.returnValue('blob:report');
    spyOn(URL, 'revokeObjectURL');
    const click = spyOn(HTMLAnchorElement.prototype, 'click');
    component.descargarReporte();
    expect(api.exportarReporte).toHaveBeenCalledWith('2026-2', undefined, undefined);

    component.sedeReporteId = 1;
    component.docenteReporteId = 1;
    component.descargarReporte();
    expect(api.exportarReporte).toHaveBeenCalledWith('2026-2', 1, 1);
    expect(click).toHaveBeenCalled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:report');

    api.exportarReporte.and.returnValue(throwError(() => new Error('falló exportación')));
    component.descargarReporte();
    expect(notifications.current()?.message).toContain('falló exportación');
  });

  it('creates, edits and deletes catalog entries through the REST service', () => {
    component.guardarSede();
    component.editarSede(sede);
    component.guardarSede();
    expect(api.guardarSede).toHaveBeenCalledWith(jasmine.objectContaining({ nombre: sede.nombre }), 1);
    const confirmation = spyOn(window, 'confirm').and.returnValue(false);
    component.eliminarSede(sede);
    expect(api.eliminarSede).not.toHaveBeenCalled();
    confirmation.and.returnValue(true);
    component.eliminarSede(sede);
    expect(api.eliminarSede).toHaveBeenCalledWith(1);
    component.limpiarSede();
    expect(component.sedeEditandoId).toBeUndefined();

    component.guardarDocente();
    component.editarDocente(docente);
    component.guardarDocente();
    expect(api.guardarDocente).toHaveBeenCalledWith(jasmine.objectContaining({ correo: docente.correo }), 1);
    component.eliminarDocente(docente);
    expect(api.eliminarDocente).toHaveBeenCalledWith(1);
    component.limpiarDocente();

    component.guardarCurso();
    component.editarCurso(curso);
    component.guardarCurso();
    expect(api.guardarCurso).toHaveBeenCalledWith(jasmine.objectContaining({ codigo: curso.codigo }), 1);
    component.eliminarCurso(curso);
    expect(api.eliminarCurso).toHaveBeenCalledWith(1);
    component.limpiarCurso();
  });

  it('reports catalog API errors and refreshes the catalog lists', () => {
    api.guardarSede.and.returnValue(throwError(() => new Error('sede inválida')));
    component.guardarSede();
    expect(notifications.current()?.message).toContain('sede inválida');

    api.guardarDocente.and.returnValue(throwError(() => new Error('docente inválido')));
    component.guardarDocente();
    expect(notifications.current()?.message).toContain('docente inválido');

    api.guardarCurso.and.returnValue(throwError(() => new Error('curso inválido')));
    component.guardarCurso();
    expect(notifications.current()?.message).toContain('curso inválido');

    api.eliminarSede.and.returnValue(throwError(() => new Error('sede referenciada')));
    spyOn(window, 'confirm').and.returnValue(true);
    component.eliminarSede(sede);
    expect(notifications.current()?.message).toContain('sede referenciada');
  });

  it('honors cancelled catalog deletions and reports lecturer and course API errors', () => {
    const confirmation = spyOn(window, 'confirm').and.returnValue(false);
    component.eliminarDocente(docente);
    component.eliminarCurso(curso);
    expect(api.eliminarDocente).not.toHaveBeenCalled();
    expect(api.eliminarCurso).not.toHaveBeenCalled();

    confirmation.and.returnValue(true);
    api.eliminarDocente.and.returnValue(throwError(() => new Error('docente referenciado')));
    api.eliminarCurso.and.returnValue(throwError(() => new Error('curso referenciado')));
    component.eliminarDocente(docente);
    expect(notifications.current()?.message).toContain('docente referenciado');
    component.eliminarCurso(curso);
    expect(notifications.current()?.message).toContain('curso referenciado');
  });

  it('registers syllabus submissions and handles review and observation states', () => {
    component.guardarSilabo();
    expect(api.guardarSilabo).not.toHaveBeenCalled();
    component.silaboNuevo.cursoId = 1;
    component.silaboNuevo.docenteId = 1;
    component.silaboNuevo.version = ' v2 ';
    component.silaboNuevo.urlDocumento = ' https://example.edu/silabo.pdf ';
    component.guardarSilabo();
    expect(api.guardarSilabo).toHaveBeenCalledWith({
      cicloAcademico: '2026-2', cursoId: 1, docenteId: 1,
      version: 'v2', urlDocumento: 'https://example.edu/silabo.pdf'
    });
    component.aprobarSilabo(syllabus);
    expect(api.estadoSilabo).toHaveBeenCalledWith(1, 'APROBADO', undefined);
    expect(component.estadoSilabo('PENDIENTE')).toBe('Pendiente de revisión');
    expect(component.estadoSilabo('OBSERVADO')).toBe('Requiere cambios');
    expect(component.estadoSilabo('APROBADO')).toBe('Aprobado');

    spyOn(window, 'prompt').and.returnValue(null);
    component.observarSilabo(syllabus);
    expect(api.estadoSilabo).toHaveBeenCalledTimes(1);
    (window.prompt as jasmine.Spy).and.returnValue('  ');
    component.observarSilabo(syllabus);
    expect(notifications.current()?.message).toContain('Escribe una observación');
    (window.prompt as jasmine.Spy).and.returnValue(' Corregir bibliografía ');
    component.observarSilabo(syllabus);
    expect(api.estadoSilabo).toHaveBeenCalledWith(1, 'OBSERVADO', 'Corregir bibliografía');
    expect(component.estadoReemplazo('REGISTRADO')).toBe('Pendiente de confirmación');
    expect(component.estadoReemplazo('CONFIRMADO')).toBe('Confirmado');
    expect(component.estadoReemplazo('DESCARTADO')).toBe('Descartado');
  });

  it('shows errors when syllabus creation or review fails and reloads on filter changes', () => {
    component.silaboNuevo.cursoId = 1;
    component.silaboNuevo.docenteId = 1;
    api.guardarSilabo.and.returnValue(throwError(() => new Error('silabo duplicado')));
    component.guardarSilabo();
    expect(notifications.current()?.message).toContain('duplicado');

    api.estadoSilabo.and.returnValue(throwError(() => new Error('no autorizado')));
    component.aprobarSilabo(syllabus);
    expect(notifications.current()?.message).toContain('no autorizado');

    spyOn(window, 'prompt').and.returnValue('Falta el cronograma');
    component.observarSilabo(syllabus);
    expect(notifications.current()?.message).toContain('no autorizado');
    component.setFiltroSilabo('OBSERVADO');
    expect(api.silabos).toHaveBeenCalledWith('2026-2', 'OBSERVADO');
  });
});
