package pe.edu.grupo4.base.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.grupo4.base.entity.Docente;

public interface DocenteRepository extends JpaRepository<Docente, Long> {
    boolean existsByCorreoIgnoreCase(String correo);

    boolean existsByCorreoIgnoreCaseAndIdNot(String correo, Long id);
}
