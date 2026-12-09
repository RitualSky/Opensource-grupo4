package pe.edu.grupo4.carga.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.grupo4.carga.entity.ReemplazoContingencia;
import java.time.LocalDate;
import java.util.List;

public interface ReemplazoContingenciaRepository extends JpaRepository<ReemplazoContingencia, Long> {
    List<ReemplazoContingencia> findAllByOrderByFechaDesc();

    boolean existsByFechaAndDocenteReemplazoIdAndEstado(
            LocalDate fecha,
            Long docenteReemplazoId,
            ReemplazoContingencia.Estado estado);

    List<ReemplazoContingencia> findByFechaAndDocenteReemplazoIdAndEstadoNot(
            LocalDate fecha,
            Long docenteReemplazoId,
            ReemplazoContingencia.Estado estado);
}
