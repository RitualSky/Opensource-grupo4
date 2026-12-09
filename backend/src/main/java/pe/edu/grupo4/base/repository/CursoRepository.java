package pe.edu.grupo4.base.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.grupo4.base.entity.Curso;

public interface CursoRepository extends JpaRepository<Curso, Long> {
    boolean existsByCodigoIgnoreCase(String codigo);

    boolean existsByCodigoIgnoreCaseAndIdNot(String codigo, Long id);
}
