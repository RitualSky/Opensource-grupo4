package pe.edu.grupo4.carga.dto;

import java.time.Instant;
import pe.edu.grupo4.carga.entity.Silabo;

public record SilaboResponse(
        Long id,
        String cicloAcademico,
        CursoResumen curso,
        DocenteResumen docente,
        String version,
        String urlDocumento,
        Silabo.EstadoAprobacion estadoAprobacion,
        String observaciones,
        Instant fechaActualizacion) {
    public record CursoResumen(Long id, String nombre) {
    }

    public record DocenteResumen(Long id, String nombres, String apellidos) {
    }
}
