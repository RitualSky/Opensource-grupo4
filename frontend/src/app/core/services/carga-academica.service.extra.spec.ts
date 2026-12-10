import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CargaAcademicaService } from './carga-academica.service';

describe('CargaAcademicaService additional endpoints', () => {
  let service: CargaAcademicaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(CargaAcademicaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends updates and retrieves catalogues and availability', () => {
    service.list().subscribe();
    const defaultList = http.expectOne(request => request.url.endsWith('/cargas-academicas') && !request.params.keys().length);
    expect(defaultList.request.method).toBe('GET');
    defaultList.flush([]);
    service.save({} as never, 8).subscribe();
    const update = http.expectOne(request => request.url.endsWith('/cargas-academicas/8') && request.method === 'PUT');
    expect(update.request.method).toBe('PUT');
    update.flush({});
    service.catalogos().subscribe();
    const catalogos = http.expectOne(request => request.url.endsWith('/catalogos'));
    expect(catalogos.request.method).toBe('GET');
    catalogos.flush({});
    service.disponibilidades().subscribe();
    const allAvailability = http.expectOne(request => request.url.endsWith('/disponibilidades') && !request.params.has('docenteId'));
    expect(allAvailability.request.method).toBe('GET');
    allAvailability.flush([]);
    service.disponibilidades(3).subscribe();
    const filteredAvailability = http.expectOne(request => request.url.endsWith('/disponibilidades') && request.params.get('docenteId') === '3');
    expect(filteredAvailability.request.method).toBe('GET');
    filteredAvailability.flush([]);
  });

  it('supports all availability, replacement and syllabus endpoints', () => {
    service.guardarDisponibilidad({} as never).subscribe();
    const saveAvailability = http.expectOne(request => request.url.endsWith('/disponibilidades') && request.method === 'POST');
    expect(saveAvailability.request.method).toBe('POST');
    saveAvailability.flush({});
    service.eliminarDisponibilidad(3).subscribe();
    const deleteAvailability = http.expectOne(request => request.url.endsWith('/disponibilidades/3'));
    expect(deleteAvailability.request.method).toBe('DELETE');
    deleteAvailability.flush(null);
    service.reemplazos().subscribe();
    const replacements = http.expectOne(request => request.url.endsWith('/reemplazos'));
    expect(replacements.request.method).toBe('GET');
    replacements.flush([]);
    service.guardarReemplazo({} as never).subscribe();
    const saveReplacement = http.expectOne(request => request.url.endsWith('/reemplazos') && request.method === 'POST');
    expect(saveReplacement.request.method).toBe('POST');
    saveReplacement.flush({});
    service.confirmarReemplazo(7).subscribe();
    const confirmReplacement = http.expectOne(request => request.url.endsWith('/reemplazos/7/confirmar') && request.method === 'PUT');
    expect(confirmReplacement.request.method).toBe('PUT');
    confirmReplacement.flush({});
    service.silabos().subscribe();
    const allSyllabi = http.expectOne(request => request.url.endsWith('/silabos') && !request.params.has('ciclo'));
    expect(allSyllabi.request.method).toBe('GET');
    allSyllabi.flush([]);
    service.silabos('2026-2', 'OBSERVADO').subscribe();
    const filteredSyllabi = http.expectOne(request => request.url.endsWith('/silabos') && request.params.get('ciclo') === '2026-2' && request.params.get('estado') === 'OBSERVADO');
    expect(filteredSyllabi.request.method).toBe('GET');
    filteredSyllabi.flush([]);
    service.guardarSilabo({} as never).subscribe();
    const saveSyllabus = http.expectOne(request => request.url.endsWith('/silabos') && request.method === 'POST');
    expect(saveSyllabus.request.method).toBe('POST');
    saveSyllabus.flush({});
    service.estadoSilabo(7, 'APROBADO', 'Ok').subscribe();
    const update = http.expectOne(request => request.url.endsWith('/silabos/7/estado'));
    expect(update.request.body).toEqual({ estado: 'APROBADO', observaciones: 'Ok' });
    update.flush({});
  });
});
