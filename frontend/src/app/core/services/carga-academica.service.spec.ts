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
  });

  it('consulta reportes por ciclo y sede', () => {
    service.reporte('2026-2', 4).subscribe();
    const request = http.expectOne(
      req => req.url.endsWith('/reportes/carga-academica')
        && req.params.get('ciclo') === '2026-2'
        && req.params.get('sedeId') === '4'
    );

    expect(request.request.method).toBe('GET');
    request.flush({});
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
