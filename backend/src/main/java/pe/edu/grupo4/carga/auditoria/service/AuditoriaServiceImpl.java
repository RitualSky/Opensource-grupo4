package pe.edu.grupo4.carga.auditoria.service;

import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.grupo4.carga.auditoria.dto.AuditoriaResponse;
import pe.edu.grupo4.carga.auditoria.entity.Auditoria;
import pe.edu.grupo4.carga.auditoria.repository.AuditoriaRepository;

@Service
@RequiredArgsConstructor
@Transactional
public class AuditoriaServiceImpl implements AuditoriaService {
    private final AuditoriaRepository auditorias;

    @Override
    public void registrar(String tipoEntidad, Long entidadId, String accion, String descripcion) {
        auditorias.save(new Auditoria(tipoEntidad, entidadId, accion, descripcion));
    }

    @Override
    @Transactional(readOnly = true)
    public List<AuditoriaResponse> listar(String tipoEntidad, Long entidadId) {
        List<Auditoria> items;
        if (tipoEntidad != null && entidadId != null) {
            items = auditorias.findByTipoEntidadIgnoreCaseAndEntidadIdOrderByFechaDesc(
                    tipoEntidad, entidadId);
        } else if (tipoEntidad != null) {
            items = auditorias.findTop200ByTipoEntidadIgnoreCaseOrderByFechaDesc(tipoEntidad);
        } else {
            items = auditorias.findTop200ByOrderByFechaDesc();
        }
        return items.stream().map(AuditoriaResponse::from).toList();
    }
}
