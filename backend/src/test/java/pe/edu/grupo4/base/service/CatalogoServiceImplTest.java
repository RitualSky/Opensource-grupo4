package pe.edu.grupo4.base.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import pe.edu.grupo4.base.dto.CursoRequest;
import pe.edu.grupo4.base.dto.DocenteRequest;
import pe.edu.grupo4.base.dto.SedeRequest;
import pe.edu.grupo4.base.entity.Curso;
import pe.edu.grupo4.base.entity.Docente;
import pe.edu.grupo4.base.entity.Sede;
import pe.edu.grupo4.base.repository.CursoRepository;
import pe.edu.grupo4.base.repository.DocenteRepository;
import pe.edu.grupo4.base.repository.SedeRepository;
import pe.edu.grupo4.shared.exception.ConflictoNegocioException;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;

@ExtendWith(MockitoExtension.class)
class CatalogoServiceImplTest {
    @Mock
    private SedeRepository sedes;

    @Mock
    private DocenteRepository docentes;

    @Mock
    private CursoRepository cursos;

    @InjectMocks
    private CatalogoServiceImpl service;

    @Test
    void managesCampusCrudAndReturnsDtos() {
        Sede sede = new Sede(4L, "Monterrico", "Santiago de Surco", "Av. Primavera 2390");
        when(sedes.findAll()).thenReturn(List.of(sede));
        when(sedes.findById(4L)).thenReturn(Optional.of(sede));
        when(sedes.save(any(Sede.class))).thenAnswer(invocation -> {
            Sede saved = invocation.getArgument(0);
            saved.setId(4L);
            return saved;
        });

        assertEquals(1, service.listarSedes().size());
        assertEquals("Monterrico", service.obtenerSede(4L).nombre());
        assertEquals(4L, service.crearSede(new SedeRequest(
                "Monterrico", "Santiago de Surco", "Av. Primavera 2390")).id());

        service.actualizarSede(4L, new SedeRequest(
                "Monterrico Norte", "Santiago de Surco", "Av. Primavera 2390"));
        assertEquals("Monterrico Norte", sede.getNombre());

        service.eliminarSede(4L);
        verify(sedes).delete(sede);
    }

    @Test
    void managesLecturerCrudAndRejectsDuplicateEmail() {
        Docente docente = docente();
        DocenteRequest request = new DocenteRequest(
                "Ana", "Torres", "ana@example.edu.pe", "Programación",
                true, 20, Docente.EstadoDocente.ACTIVO);
        when(docentes.findAll()).thenReturn(List.of(docente));
        when(docentes.findById(1L)).thenReturn(Optional.of(docente));
        when(docentes.existsByCorreoIgnoreCase("ana@example.edu.pe")).thenReturn(false);
        when(docentes.existsByCorreoIgnoreCaseAndIdNot("ana@example.edu.pe", 1L)).thenReturn(false);
        when(docentes.save(any(Docente.class))).thenAnswer(invocation -> {
            Docente saved = invocation.getArgument(0);
            saved.setId(1L);
            return saved;
        });

        assertEquals(1, service.listarDocentes().size());
        assertEquals("ana@example.edu.pe", service.obtenerDocente(1L).correo());
        assertEquals(1L, service.crearDocente(request).id());

        DocenteRequest updated = new DocenteRequest(
                "Ana María", "Torres", "ana@example.edu.pe", "Programación",
                false, 18, Docente.EstadoDocente.INACTIVO);
        service.actualizarDocente(1L, updated);
        assertEquals("Ana María", docente.getNombres());
        assertEquals(Docente.EstadoDocente.INACTIVO, docente.getEstado());

        when(docentes.existsByCorreoIgnoreCase("taken@example.edu.pe")).thenReturn(true);
        DocenteRequest duplicate = new DocenteRequest(
                "Luis", "Pérez", "taken@example.edu.pe", "Gestión",
                true, 20, Docente.EstadoDocente.ACTIVO);
        assertThrows(ConflictoNegocioException.class, () -> service.crearDocente(duplicate));

        service.eliminarDocente(1L);
        verify(docentes).delete(docente);
    }

    @Test
    void managesCourseCrudAndRejectsDuplicateCode() {
        Curso curso = new Curso(2L, "INF201", "Programación", "Programación", 4);
        CursoRequest request = new CursoRequest("INF201", "Programación", "Programación", 4);
        when(cursos.findAll()).thenReturn(List.of(curso));
        when(cursos.findById(2L)).thenReturn(Optional.of(curso));
        when(cursos.existsByCodigoIgnoreCase("INF201")).thenReturn(false);
        when(cursos.existsByCodigoIgnoreCaseAndIdNot("INF201", 2L)).thenReturn(false);
        when(cursos.save(any(Curso.class))).thenAnswer(invocation -> {
            Curso saved = invocation.getArgument(0);
            saved.setId(2L);
            return saved;
        });

        assertEquals(1, service.listarCursos().size());
        assertEquals("INF201", service.obtenerCurso(2L).codigo());
        assertEquals(2L, service.crearCurso(request).id());

        service.actualizarCurso(2L, new CursoRequest(
                "INF201", "Programación avanzada", "Programación", 5));
        assertEquals(5, curso.getHorasSemanales());

        when(cursos.existsByCodigoIgnoreCase("INF201")).thenReturn(true);
        assertThrows(ConflictoNegocioException.class, () -> service.crearCurso(request));

        service.eliminarCurso(2L);
        verify(cursos).delete(curso);
    }

    @Test
    void missingCatalogItemsReturnNotFound() {
        when(sedes.findById(99L)).thenReturn(Optional.empty());
        when(docentes.findById(99L)).thenReturn(Optional.empty());
        when(cursos.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RecursoNoEncontradoException.class, () -> service.obtenerSede(99L));
        assertThrows(RecursoNoEncontradoException.class, () -> service.obtenerDocente(99L));
        assertThrows(RecursoNoEncontradoException.class, () -> service.obtenerCurso(99L));
    }

    private Docente docente() {
        return new Docente(
                1L, "Ana", "Torres", "ana@example.edu.pe", "Programación",
                true, 20, Docente.EstadoDocente.ACTIVO);
    }
}
