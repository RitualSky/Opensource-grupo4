package pe.edu.grupo4.base.repository;

import java.time.DayOfWeek;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.grupo4.base.entity.DisponibilidadDocente;

public interface DisponibilidadDocenteRepository extends JpaRepository<DisponibilidadDocente, Long> {
    List<DisponibilidadDocente> findByDocenteId(Long docenteId);

    List<DisponibilidadDocente> findByCicloAcademico(String cicloAcademico);

    List<DisponibilidadDocente> findByDocenteIdAndCicloAcademico(
            Long docenteId,
            String cicloAcademico);

    List<DisponibilidadDocente> findByDocenteIdAndCicloAcademicoAndDiaSemana(
            Long docenteId,
            String cicloAcademico,
            DayOfWeek diaSemana);
}
