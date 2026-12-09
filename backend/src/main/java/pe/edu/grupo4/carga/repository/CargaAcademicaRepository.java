package pe.edu.grupo4.carga.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.grupo4.carga.entity.CargaAcademica;

public interface CargaAcademicaRepository extends JpaRepository<CargaAcademica, Long> {
    List<CargaAcademica> findByEstado(CargaAcademica.EstadoCarga estado);

    List<CargaAcademica> findByDocenteIdAndEstado(Long docenteId, CargaAcademica.EstadoCarga estado);

    List<CargaAcademica> findByCicloAcademicoAndEstado(
            String cicloAcademico,
            CargaAcademica.EstadoCarga estado);

    List<CargaAcademica> findByDocenteIdAndCicloAcademicoAndEstadoOrderByDiaSemanaAscHoraInicioAsc(
            Long docenteId,
            String cicloAcademico,
            CargaAcademica.EstadoCarga estado);
}
