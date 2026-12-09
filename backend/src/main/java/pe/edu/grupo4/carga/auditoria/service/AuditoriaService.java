package pe.edu.grupo4.carga.auditoria.service;

import java.util.List;
import pe.edu.grupo4.carga.auditoria.dto.AuditoriaResponse;

public interface AuditoriaService {
    void registrar(String tipoEntidad, Long entidadId, String accion, String descripcion);

    List<AuditoriaResponse> listar(String tipoEntidad, Long entidadId);
}
