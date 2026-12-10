import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { CargaAcademicaService } from './carga-academica.service';

describe('CargaAcademicaService', () => {
  let service: CargaAcademicaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(CargaAcademicaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('aplica filtros de consulta', () => {
    service.list({ ciclo: '2026-2', docenteId: 3 }).subscribe();
    const request = http.expectOne(
      req => req.url.endsWith('/cargas-academicas')
        && req.params.get('ciclo') === '2026-2'
        && req.params.get('docenteId') === '3'
    );

    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('omits empty filters and selects teacher-specific availability routes', () => {
    service.list().subscribe();
    const defaults = http.expectOne(req => req.url.endsWith('/cargas-academicas'));
    expect(defaults.request.params.keys()).toEqual([]);
    defaults.flush([]);

    service.list({ ciclo: '', docenteId: undefined }).subscribe();
    const unfiltered = http.expectOne(req => req.url.endsWith('/cargas-academicas'));
    expect(unfiltered.request.params.keys()).toEqual([]);
    unfiltered.flush([]);

    service.disponibilidades(5, '2026-2').subscribe();
    const teacherAvailability = http.expectOne(
      req => req.url.endsWith('/docentes/5/disponibilidades')
        && req.params.get('ciclo') === '2026-2'
    );
    teacherAvailability.flush([]);

    service.disponibilidades(undefined, '2026-2').subscribe();
    const allAvailability = http.expectOne(
      req => req.url.endsWith('/disponibilidades')
        && req.params.get('ciclo') === '2026-2'
    );
    allAvailability.flush([]);
    service.eliminarDisponibilidad(3).subscribe();
    http.expectOne(req => req.url.endsWith('/disponibilidades/3') && req.method === 'DELETE').flush(null);
  });

  it('crea carga', () => {
    service.save({
      cicloAcademico: '2026-2',
      docenteId: 1,
      cursoId: 1,
      seccion: 'A',
      sedeId: 1,
      diaSemana: 'MONDAY',
      horaInicio: '18:00',
      horaFin: '20:00'
    }).subscribe();
    const request = http.expectOne(req => req.url.endsWith('/cargas-academicas'));

    expect(request.request.method).toBe('POST');
    request.flush({});

    service.save({
      cicloAcademico: '2026-2',
      docenteId: 1,
      cursoId: 1,
      seccion: 'A',
      sedeId: 1,
      diaSemana: 'MONDAY',
      horaInicio: '18:00',
      horaFin: '20:00'
    }, 7).subscribe();
    const update = http.expectOne(req => req.url.endsWith('/cargas-academicas/7'));
    expect(update.request.method).toBe('PUT');
    update.flush({});
  });

  it('envía el ciclo al guardar disponibilidad', () => {
    const requestBody = {
      cicloAcademico: '2026-2',
      docenteId: 1,
      diaSemana: 'MONDAY',
      horaInicio: '08:00',
      horaFin: '12:00',
      sedeId: 1
    };
    service.guardarDisponibilidad(requestBody).subscribe();
    const request = http.expectOne(req => req.url.endsWith('/disponibilidades'));

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(requestBody);
    request.flush({});

    service.guardarDisponibilidad(requestBody, 4).subscribe();
    const update = http.expectOne(req => req.url.endsWith('/disponibilidades/4'));
    expect(update.request.method).toBe('PUT');
    expect(update.request.body).toEqual(requestBody);
    update.flush({});
  });

  it('consulta reportes por ciclo, sede y docente', () => {
    service.reporte('2026-2', 4, 2).subscribe();
    const request = http.expectOne(
      req => req.url.endsWith('/reportes/carga-academica')
        && req.params.get('ciclo') === '2026-2'
        && req.params.get('sedeId') === '4'
        && req.params.get('docenteId') === '2'
    );

    expect(request.request.method).toBe('GET');
    request.flush({});
  });

  it('envía filtros de reporte al exportar CSV', () => {
    service.exportarReporte('2026-2', 4, 2).subscribe();
    const request = http.expectOne(
      req => req.url.endsWith('/reportes/carga-academica/exportar')
        && req.params.get('ciclo') === '2026-2'
        && req.params.get('sedeId') === '4'
        && req.params.get('docenteId') === '2'
    );

    expect(request.request.method).toBe('GET');
    expect(request.request.responseType).toBe('blob');
    request.flush(new Blob(['csv']));
  });

  it('calls catalog, replacement, syllabus, and unfiltered report endpoints', () => {
    service.catalogos().subscribe();
    http.expectOne(req => req.url.endsWith('/catalogos')).flush({});

    service.reporte('2026-2').subscribe();
    const report = http.expectOne(
      req => req.url.endsWith('/reportes/carga-academica')
        && req.params.get('ciclo') === '2026-2'
        && !req.params.has('sedeId')
        && !req.params.has('docenteId')
    );
    report.flush({});

    service.exportarReporte('2026-2').subscribe();
    http.expectOne(
      req => req.url.endsWith('/reportes/carga-academica/exportar')
        && !req.params.has('sedeId')
        && !req.params.has('docenteId')
    ).flush(new Blob(['csv']));

    service.reemplazos().subscribe();
    http.expectOne(req => req.url.endsWith('/reemplazos')).flush([]);
    const replacement = { cargaId: 1, docenteReemplazoId: 2, fecha: '2026-12-07', motivo: 'Ausencia' };
    service.guardarReemplazo(replacement).subscribe();
    http.expectOne(req => req.url.endsWith('/reemplazos') && req.method === 'POST').flush({});
    service.confirmarReemplazo(7).subscribe();
    http.expectOne(req => req.url.endsWith('/reemplazos/7/confirmar') && req.method === 'PUT').flush({});

    service.silabos('2026-2', 'PENDIENTE').subscribe();
    http.expectOne(
      req => req.url.endsWith('/silabos')
        && req.params.get('ciclo') === '2026-2'
        && req.params.get('estado') === 'PENDIENTE'
    ).flush([]);
    service.guardarSilabo({
      cicloAcademico: '2026-2', cursoId: 1, docenteId: 2, version: 'v1'
    }).subscribe();
    http.expectOne(req => req.url.endsWith('/silabos') && req.method === 'POST').flush({});
    service.estadoSilabo(3, 'OBSERVADO', 'Agregar bibliografía').subscribe();
    const status = http.expectOne(req => req.url.endsWith('/silabos/3/estado') && req.method === 'PUT');
    expect(status.request.body).toEqual({ estado: 'OBSERVADO', observaciones: 'Agregar bibliografía' });
    status.flush({});
  });

  it('supports CRUD requests for campuses, teachers and courses', () => {
    service.sedes().subscribe();
    http.expectOne(req => req.url.endsWith('/sedes')).flush([]);
    service.guardarSede({ nombre: 'Villa', distrito: 'Villa', direccion: 'Av. Central 1' }).subscribe();
    expect(http.expectOne(req => req.url.endsWith('/sedes') && req.method === 'POST').request.body.nombre)
      .toBe('Villa');
    service.guardarSede({ nombre: 'Villa', distrito: 'Villa', direccion: 'Av. Central 1' }, 3).subscribe();
    expect(http.expectOne(req => req.url.endsWith('/sedes/3') && req.method === 'PUT').request.method)
      .toBe('PUT');
    service.eliminarSede(3).subscribe();
    http.expectOne(req => req.url.endsWith('/sedes/3') && req.method === 'DELETE').flush(null);

    service.docentes().subscribe();
    http.expectOne(req => req.url.endsWith('/docentes')).flush([]);
    const teacher = {
      nombres: 'Ana', apellidos: 'Torres', correo: 'ana@example.edu.pe',
      especialidad: 'Programación', modalidadTiempoParcial: true,
      maxHorasSemanales: 20, estado: 'ACTIVO' as const
    };
    service.guardarDocente(teacher).subscribe();
    http.expectOne(req => req.url.endsWith('/docentes') && req.method === 'POST').flush({});
    service.guardarDocente(teacher, 2).subscribe();
    http.expectOne(req => req.url.endsWith('/docentes/2') && req.method === 'PUT').flush({});
    service.eliminarDocente(2).subscribe();
    http.expectOne(req => req.url.endsWith('/docentes/2') && req.method === 'DELETE').flush(null);

    service.cursos().subscribe();
    http.expectOne(req => req.url.endsWith('/cursos')).flush([]);
    const course = {
      codigo: 'INF201', nombre: 'POO',
      especialidadRequerida: 'Programación', horasSemanales: 4
    };
    service.guardarCurso(course).subscribe();
    http.expectOne(req => req.url.endsWith('/cursos') && req.method === 'POST').flush({});
    service.guardarCurso(course, 4).subscribe();
    http.expectOne(req => req.url.endsWith('/cursos/4') && req.method === 'PUT').flush({});
    service.eliminarCurso(4).subscribe();
    http.expectOne(req => req.url.endsWith('/cursos/4') && req.method === 'DELETE').flush(null);
  });

  it('consulta el horario semanal de un docente', () => {
    service.horarioDocente(2, '2026-2').subscribe();
    const request = http.expectOne(
      req => req.url.endsWith('/docentes/2/horario')
        && req.params.get('ciclo') === '2026-2'
    );

    expect(request.request.method).toBe('GET');
    request.flush({});
  });

  it('consulta el historial filtrado por tipo', () => {
    service.auditoria('SILABO').subscribe();
    const request = http.expectOne(
      req => req.url.endsWith('/auditoria')
        && req.params.get('tipoEntidad') === 'SILABO'
    );

    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('filters audit history by entity id', () => {
    service.auditoria(undefined, 9).subscribe();
    const request = http.expectOne(
      req => req.url.endsWith('/auditoria')
        && req.params.get('entidadId') === '9'
        && !req.params.has('tipoEntidad')
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('entidadId')).toBe('9');
    request.flush([]);
  });

  it('descarta una solicitud de reemplazo', () => {
    service.descartarReemplazo(7).subscribe();
    const request = http.expectOne(
      req => req.url.endsWith('/reemplazos/7/descartar')
    );

    expect(request.request.method).toBe('PUT');
    request.flush({});
  });

  it('anula carga', () => {
    service.remove(4).subscribe();
    const request = http.expectOne(req => req.url.endsWith('/cargas-academicas/4'));

    expect(request.request.method).toBe('DELETE');
    request.flush(null);
  });
});
