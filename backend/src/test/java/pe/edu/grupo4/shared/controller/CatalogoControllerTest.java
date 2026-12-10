package pe.edu.grupo4.shared.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import pe.edu.grupo4.base.entity.Curso;
import pe.edu.grupo4.base.entity.Docente;
import pe.edu.grupo4.base.entity.Sede;
import pe.edu.grupo4.base.repository.CursoRepository;
import pe.edu.grupo4.base.repository.DocenteRepository;
import pe.edu.grupo4.base.repository.SedeRepository;

@ExtendWith(MockitoExtension.class)
class CatalogoControllerTest {
    @Mock
    private DocenteRepository docentes;

    @Mock
    private CursoRepository cursos;

    @Mock
    private SedeRepository sedes;

    @InjectMocks
    private CatalogoController controller;

    @Test
    void catalogOnlyIncludesActiveLecturers() {
        Docente activo = new Docente(
                1L, "Ana", "Torres", "ana@example.edu.pe", "Programación",
                true, 20, Docente.EstadoDocente.ACTIVO);
        Docente inactivo = new Docente(
                2L, "Luis", "Mendoza", "luis@example.edu.pe", "Programación",
                true, 20, Docente.EstadoDocente.INACTIVO);
        when(docentes.findAll()).thenReturn(List.of(activo, inactivo));
        when(cursos.findAll()).thenReturn(List.of(
                new Curso(1L, "INF201", "POO", "Programación", 4)));
        when(sedes.findAll()).thenReturn(List.of(
                new Sede(1L, "San Isidro", "San Isidro", "Av. Principal 100")));

        var catalogos = controller.listar();

        assertEquals(1, catalogos.docentes().size());
        assertEquals(1L, catalogos.docentes().get(0).id());
        assertEquals(1, catalogos.cursos().size());
        assertEquals(1, catalogos.sedes().size());
    }
}
