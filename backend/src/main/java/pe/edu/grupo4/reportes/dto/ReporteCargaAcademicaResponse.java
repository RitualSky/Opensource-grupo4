package pe.edu.grupo4.reportes.dto;

public record ReporteCargaAcademicaResponse(
        String cicloAcademico,
        Long sedeId,
        String sede,
        Long docenteId,
        String docente,
        long cantidadCursos,
        long horasSemanales) {}
