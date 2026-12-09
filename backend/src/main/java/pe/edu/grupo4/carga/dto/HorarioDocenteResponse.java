package pe.edu.grupo4.carga.dto;

import java.util.List;

public record HorarioDocenteResponse(
        Long docenteId,
        String docente,
        String cicloAcademico,
        int horasSemanales,
        List<CargaAcademicaResponse> cargas) {
}
