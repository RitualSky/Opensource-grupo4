package pe.edu.grupo4.carga.reportes.service;

import pe.edu.grupo4.carga.dto.ReporteCargaAcademicaResponse;

public interface ReporteService {
    ReporteCargaAcademicaResponse obtenerCargaAcademica(String ciclo, Long sedeId);

    String exportarCargaAcademicaCsv(String ciclo, Long sedeId);
}
