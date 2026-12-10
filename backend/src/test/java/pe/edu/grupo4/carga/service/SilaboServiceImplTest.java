package pe.edu.grupo4.carga.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import pe.edu.grupo4.base.entity.Curso;
import pe.edu.grupo4.base.entity.Docente;
import pe.edu.grupo4.base.repository.CursoRepository;
import pe.edu.grupo4.base.repository.DocenteRepository;
import pe.edu.grupo4.carga.auditoria.service.AuditoriaService;
import pe.edu.grupo4.carga.dto.SilaboEstadoRequest;
import pe.edu.grupo4.carga.dto.SilaboRequest;
import pe.edu.grupo4.carga.entity.Silabo;
import pe.edu.grupo4.carga.repository.SilaboRepository;
import pe.edu.grupo4.shared.exception.ConflictoNegocioException;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;
import pe.edu.grupo4.shared.exception.SolicitudInvalidaException;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class SilaboServiceImplTest {
    @Mock
    private SilaboRepository silabos;
    @Mock
    private CursoRepository cursos;
    @Mock
    private DocenteRepository docentes;
    @Mock
    private AuditoriaService auditoria;
    @InjectMocks
    private SilaboServiceImpl service;

    private Curso curso;
    private Docente docente;
    private Silabo silabo;

    @BeforeEach
    void setUp() {
        curso = new Curso(1L, "INF201", "POO", "Programación", 4);
        docente = new Docente(2L, "Ana", "Torres", "ana@example.edu.pe",
                "Programación", true, 20, Docente.EstadoDocente.ACTIVO);
        silabo = new Silabo(3L, "2026-2", curso, docente, "v1", null,
                Silabo.EstadoAprobacion.PENDIENTE, null, Instant.now());
        when(cursos.findById(1L)).thenReturn(Optional.of(curso));
        when(docentes.findById(2L)).thenReturn(Optional.of(docente));
        when(silabos.save(any())).thenAnswer(invocation -> {
            Silabo saved = invocation.getArgument(0);
            if (saved.getId() == null) saved.setId(3L);
            return saved;
        });
    }

    @Test
    void listsWithCycleAndStateFilters() {
        when(silabos.findByCicloAcademicoAndEstadoAprobacionOrderByFechaActualizacionDesc(
                "2026-2", Silabo.EstadoAprobacion.PENDIENTE)).thenReturn(List.of(silabo));
        when(silabos.findByCicloAcademicoOrderByFechaActualizacionDesc("2026-2"))
                .thenReturn(List.of(silabo));
        when(silabos.findByEstadoAprobacionOrderByFechaActualizacionDesc(
                Silabo.EstadoAprobacion.PENDIENTE)).thenReturn(List.of(silabo));
        when(silabos.findAllByOrderByFechaActualizacionDesc()).thenReturn(List.of(silabo));

        assertEquals(1, service.listar("2026-2", "pendiente").size());
        assertEquals(1, service.listar("2026-2", null).size());
        assertEquals(1, service.listar(null, "PENDIENTE").size());
        assertEquals(1, service.listar(null, null).size());
        assertThrows(SolicitudInvalidaException.class, () -> service.listar(null, "desconocido"));
    }

    @Test
    void createsPendingSyllabusAndAuditsIt() {
        var response = service.crear(new SilaboRequest(
                " 2026-2 ", 1L, 2L, " v1 ", null, null));
        assertEquals(Silabo.EstadoAprobacion.PENDIENTE, response.estadoAprobacion());
        assertEquals("2026-2", response.cicloAcademico());
        verify(auditoria).registrar("SILABO", 3L, "REGISTRADO",
                "Se registró el sílabo INF201 versión v1");
    }

    @Test
    void transitionsToObservedAndApproved() {
        when(silabos.findById(3L)).thenReturn(Optional.of(silabo));
        assertEquals(Silabo.EstadoAprobacion.OBSERVADO,
                service.cambiarEstado(3L, new SilaboEstadoRequest(
                        Silabo.EstadoAprobacion.OBSERVADO, "Completar bibliografía"))
                        .estadoAprobacion());
        assertEquals(Silabo.EstadoAprobacion.APROBADO,
                service.cambiarEstado(3L, new SilaboEstadoRequest(
                        Silabo.EstadoAprobacion.APROBADO, null))
                        .estadoAprobacion());
        verify(auditoria).registrar("SILABO", 3L, "OBSERVADO",
                "El estado cambió de PENDIENTE a OBSERVADO: Completar bibliografía");
    }

    @Test
    void rejectsInvalidTransitionsAndMissingResources() {
        when(silabos.findById(3L)).thenReturn(Optional.of(silabo));
        assertThrows(SolicitudInvalidaException.class,
                () -> service.cambiarEstado(3L, new SilaboEstadoRequest(
                        Silabo.EstadoAprobacion.OBSERVADO, " ")));
        assertThrows(ConflictoNegocioException.class,
                () -> service.cambiarEstado(3L, new SilaboEstadoRequest(
                        Silabo.EstadoAprobacion.PENDIENTE, null)));

        silabo.setEstadoAprobacion(Silabo.EstadoAprobacion.APROBADO);
        assertThrows(ConflictoNegocioException.class,
                () -> service.cambiarEstado(3L, new SilaboEstadoRequest(
                        Silabo.EstadoAprobacion.OBSERVADO, "Reabrir")));

        when(silabos.findById(99L)).thenReturn(Optional.empty());
        assertThrows(RecursoNoEncontradoException.class,
                () -> service.cambiarEstado(99L, new SilaboEstadoRequest(
                        Silabo.EstadoAprobacion.APROBADO, null)));
        when(docentes.findById(99L)).thenReturn(Optional.empty());
        assertThrows(RecursoNoEncontradoException.class,
                () -> service.crear(new SilaboRequest("2026-2", 1L, 99L, "v1", null, null)));
    }

    @Test
    void rejectsSyllabusCreationForInactiveLecturer() {
        docente.setEstado(Docente.EstadoDocente.INACTIVO);

        assertThrows(ConflictoNegocioException.class,
                () -> service.crear(new SilaboRequest("2026-2", 1L, 2L, "v1", null, null)));
    }
}
