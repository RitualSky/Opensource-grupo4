package pe.edu.grupo4.carga.auditoria.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.grupo4.carga.auditoria.entity.Auditoria;

public interface AuditoriaRepository extends JpaRepository<Auditoria, Long> {
    List<Auditoria> findTop200ByOrderByFechaDesc();

    List<Auditoria> findTop200ByTipoEntidadIgnoreCaseOrderByFechaDesc(String tipoEntidad);

    List<Auditoria> findByTipoEntidadIgnoreCaseAndEntidadIdOrderByFechaDesc(
            String tipoEntidad,
            Long entidadId);
}
