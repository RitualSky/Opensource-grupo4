package pe.edu.grupo4.carga.dto;

import java.time.LocalDate;
import pe.edu.grupo4.carga.entity.ReemplazoContingencia;

public record ReemplazoResponse(
        Long id,
        CargaAcademicaResponse carga,
        PersonaResponse docenteOriginal,
        PersonaResponse docenteReemplazo,
        LocalDate fecha,
        String motivo,
        ReemplazoContingencia.Estado estado) {
    public record PersonaResponse(Long id, String nombres, String apellidos, String especialidad) {
    }
}
