package pe.edu.grupo4.carga.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.grupo4.carga.entity.Silabo;
import java.util.List;

public interface SilaboRepository extends JpaRepository<Silabo, Long> {
    List<Silabo> findByCicloAcademicoOrderByFechaActualizacionDesc(String cicloAcademico);

    List<Silabo> findByCicloAcademicoAndEstadoAprobacionOrderByFechaActualizacionDesc(
            String cicloAcademico,
            Silabo.EstadoAprobacion estado);

    List<Silabo> findByEstadoAprobacionOrderByFechaActualizacionDesc(Silabo.EstadoAprobacion estado);

    List<Silabo> findAllByOrderByFechaActualizacionDesc();
}
