package pe.edu.grupo4.carga.dto;

import java.util.List;

public record ReporteCargaAcademicaResponse(
        String cicloAcademico,
        Long sedeId,
        String sede,
        int cargasActivas,
        int horasAsignadas,
        List<DistribucionSede> porSede,
        List<DistribucionDocente> porDocente) {
    public record DistribucionSede(
            Long sedeId,
            String sede,
            int cargasActivas,
            int horasAsignadas) {
    }

    public record DistribucionDocente(
            Long docenteId,
            String docente,
            int cargasActivas,
            int horasAsignadas) {
    }
}
