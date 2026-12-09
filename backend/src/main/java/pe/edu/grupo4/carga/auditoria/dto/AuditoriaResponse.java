package pe.edu.grupo4.carga.auditoria.dto;

import java.time.Instant;
import pe.edu.grupo4.carga.auditoria.entity.Auditoria;

public record AuditoriaResponse(
        Long id,
        String tipoEntidad,
        Long entidadId,
        String accion,
        String descripcion,
        Instant fecha) {
    public static AuditoriaResponse from(Auditoria auditoria) {
        return new AuditoriaResponse(
                auditoria.getId(),
                auditoria.getTipoEntidad(),
                auditoria.getEntidadId(),
                auditoria.getAccion(),
                auditoria.getDescripcion(),
                auditoria.getFecha());
    }
}
