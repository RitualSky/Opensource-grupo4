package pe.edu.grupo4.carga.reportes.service;

import pe.edu.grupo4.carga.dto.ReporteCargaAcademicaResponse;

public interface ReporteService {
    ReporteCargaAcademicaResponse obtenerCargaAcademica(String ciclo, Long sedeId, Long docenteId);

    String exportarCargaAcademicaCsv(String ciclo, Long sedeId, Long docenteId);

    default ReporteCargaAcademicaResponse obtenerCargaAcademica(String ciclo, Long sedeId) {
        return obtenerCargaAcademica(ciclo, sedeId, null);
    }

    default String exportarCargaAcademicaCsv(String ciclo, Long sedeId) {
        return exportarCargaAcademicaCsv(ciclo, sedeId, null);
    }
}
