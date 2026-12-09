package pe.edu.grupo4.carga.dto;

import java.util.List;

public record CargaAcademicaAgrupadaResponse(
        String cicloAcademico,
        Long sedeId,
        String sede,
        Long docenteId,
        String docente,
        int horasAsignadas,
        List<CargaAcademicaResponse> cargas) {
}
