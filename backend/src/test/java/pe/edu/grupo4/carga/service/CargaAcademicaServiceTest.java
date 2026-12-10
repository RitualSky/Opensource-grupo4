package pe.edu.grupo4.carga.service;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.ArrayList;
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
import pe.edu.grupo4.base.entity.DisponibilidadDocente;
import pe.edu.grupo4.base.entity.Docente;
import pe.edu.grupo4.base.entity.Sede;
import pe.edu.grupo4.base.repository.CursoRepository;
import pe.edu.grupo4.base.repository.DisponibilidadDocenteRepository;
import pe.edu.grupo4.base.repository.DocenteRepository;
import pe.edu.grupo4.base.repository.SedeRepository;
import pe.edu.grupo4.carga.dto.CargaAcademicaRequest;
import pe.edu.grupo4.carga.auditoria.service.AuditoriaService;
import pe.edu.grupo4.carga.entity.CargaAcademica;
import pe.edu.grupo4.carga.repository.CargaAcademicaRepository;
import pe.edu.grupo4.shared.exception.ConflictoNegocioException;
import pe.edu.grupo4.shared.exception.CruceHorarioException;
import pe.edu.grupo4.shared.exception.DocenteNoDisponibleException;
import pe.edu.grupo4.shared.exception.EspecialidadNoCompatibleException;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;
import pe.edu.grupo4.shared.exception.TopeHorasExcedidoException;
import pe.edu.grupo4.shared.exception.TrasladoInsuficienteException;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class CargaAcademicaServiceTest {
    private static final String CICLO = "2026-2";

    @Mock
    private CargaAcademicaRepository cargas;

    @Mock
    private DocenteRepository docentes;

    @Mock
    private CursoRepository cursos;

    @Mock
    private SedeRepository sedes;

    @Mock
    private DisponibilidadDocenteRepository disponibilidades;

    @Mock
    private AuditoriaService auditoria;

    @InjectMocks
    private CargaAcademicaServiceImpl service;

    private Docente docente;
    private Curso curso;
    private Sede sede;
    private Sede sede2;
    private CargaAcademicaRequest request;

    @BeforeEach
    void setUp() {
        docente = new Docente(
                1L, "Ana", "Torres", "ana.torres@example.edu.pe", "Programación",
                true, 20, Docente.EstadoDocente.ACTIVO);
        curso = new Curso(1L, "INF201", "POO", "Programación", 4);
        sede = new Sede(1L, "Miraflores", "Miraflores", "Av. Benavides 1234");
        sede2 = new Sede(2L, "San Isidro", "San Isidro", "Av. Camino Real 456");
        request = new CargaAcademicaRequest(
                CICLO, 1L, 1L, " A ", 1L, DayOfWeek.MONDAY,
                LocalTime.of(18, 0), LocalTime.of(20, 0));

        when(docentes.findById(1L)).thenReturn(Optional.of(docente));
        when(cursos.findById(1L)).thenReturn(Optional.of(curso));
        when(sedes.findById(1L)).thenReturn(Optional.of(sede));
        when(cargas.findByDocenteIdAndEstado(1L, CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(new ArrayList<>());
        when(disponibilidades.findByDocenteIdAndCicloAcademicoAndDiaSemana(1L, CICLO, DayOfWeek.MONDAY))
                .thenReturn(List.of(availability(CICLO, sede)));
        when(cargas.save(any())).thenAnswer(invocation -> {
            CargaAcademica carga = invocation.getArgument(0);
            if (carga.getId() == null) {
                carga.setId(10L);
            }
            return carga;
        });
    }

    @Test
    void createsLoadAndReportsWeeklyHours() {
        var response = service.crear(request);

        assertEquals("A", response.seccion());
        assertEquals(4, response.horasAcumuladas());
        assertEquals(CICLO, response.cicloAcademico());
    }

    @Test
    void rejectsNonPositiveRange() {
        CargaAcademicaRequest invalid = request(LocalTime.NOON, LocalTime.NOON);

        assertThrows(IllegalArgumentException.class, () -> service.crear(invalid));
    }

    @Test
    void rejectsExactOverlap() {
        when(cargas.findByDocenteIdAndEstado(1L, CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(existing(sede, LocalTime.of(18, 0), LocalTime.of(20, 0))));

        assertThrows(CruceHorarioException.class, () -> service.crear(request));
    }

    @Test
    void rejectsPartialOverlap() {
        when(cargas.findByDocenteIdAndEstado(1L, CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(existing(sede, LocalTime.of(19, 0), LocalTime.of(21, 0))));

        assertThrows(CruceHorarioException.class, () -> service.crear(request));
    }

    @Test
    void rejectsDifferentCampusWithLessThanHour() {
        when(cargas.findByDocenteIdAndEstado(1L, CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(existing(sede2, LocalTime.of(17, 15), LocalTime.of(18, 0))));

        assertThrows(TrasladoInsuficienteException.class, () -> service.crear(request));
    }

    @Test
    void rejectsInsufficientTransferWhenTheExistingClassIsLater() {
        when(cargas.findByDocenteIdAndEstado(1L, CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(existing(sede2, LocalTime.of(20, 30), LocalTime.of(21, 30))));

        assertThrows(TrasladoInsuficienteException.class, () -> service.crear(request));
    }

    @Test
    void permitsExactlySixtyMinutesBetweenCampuses() {
        when(cargas.findByDocenteIdAndEstado(1L, CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(existing(sede2, LocalTime.of(16, 0), LocalTime.of(17, 0))));

        assertDoesNotThrow(() -> service.crear(request));
    }

    @Test
    void permitsBackToBackClassesAtTheSameCampus() {
        when(cargas.findByDocenteIdAndEstado(1L, CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(existing(sede, LocalTime.of(16, 0), LocalTime.of(18, 0))));

        assertDoesNotThrow(() -> service.crear(request));
    }

    @Test
    void cancelledLoadDoesNotBlockOrCountTowardWeeklyHours() {
        CargaAcademica cancelled = existing(sede, LocalTime.of(18, 0), LocalTime.of(20, 0));
        cancelled.setEstado(CargaAcademica.EstadoCarga.ANULADA);
        when(cargas.findByDocenteIdAndEstado(1L, CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(cancelled));

        assertEquals(4, service.crear(request).horasAcumuladas());
    }

    @Test
    void rejectsWhenNoAvailabilityExistsForTheRequestedCycle() {
        when(disponibilidades.findByDocenteIdAndCicloAcademicoAndDiaSemana(1L, CICLO, DayOfWeek.MONDAY))
                .thenReturn(List.of());

        assertThrows(DocenteNoDisponibleException.class, () -> service.crear(request));
    }

    @Test
    void rejectsAvailabilityFromAnotherCycle() {
        when(disponibilidades.findByDocenteIdAndCicloAcademicoAndDiaSemana(1L, CICLO, DayOfWeek.MONDAY))
                .thenReturn(List.of(availability("2026-1", sede)));

        assertThrows(DocenteNoDisponibleException.class, () -> service.crear(request));
    }

    @Test
    void rejectsAvailabilityThatDoesNotContainTheRequestedInterval() {
        when(disponibilidades.findByDocenteIdAndCicloAcademicoAndDiaSemana(1L, CICLO, DayOfWeek.MONDAY))
                .thenReturn(List.of(new DisponibilidadDocente(
                        2L, CICLO, docente, DayOfWeek.MONDAY,
                        LocalTime.of(19, 0), LocalTime.of(22, 0), sede)));
        assertThrows(DocenteNoDisponibleException.class, () -> service.crear(request));

        when(disponibilidades.findByDocenteIdAndCicloAcademicoAndDiaSemana(1L, CICLO, DayOfWeek.MONDAY))
                .thenReturn(List.of(new DisponibilidadDocente(
                        3L, CICLO, docente, DayOfWeek.MONDAY,
                        LocalTime.of(16, 0), LocalTime.of(19, 0), sede)));
        assertThrows(DocenteNoDisponibleException.class, () -> service.crear(request));
    }

    @Test
    void rejectsWrongSpecialty() {
        curso.setEspecialidadRequerida("Biología");

        assertThrows(EspecialidadNoCompatibleException.class, () -> service.crear(request));
    }

    @Test
    void rejectsWeeklyLimit() {
        docente.setMaxHorasSemanales(1);

        assertThrows(TopeHorasExcedidoException.class, () -> service.crear(request));
    }

    @Test
    void editsAndExcludesCurrentAssignmentFromRules() {
        CargaAcademica existing = existing(sede, LocalTime.of(18, 0), LocalTime.of(20, 0));
        existing.setId(10L);
        when(cargas.findById(10L)).thenReturn(Optional.of(existing));
        when(cargas.findByDocenteIdAndEstado(1L, CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(existing));

        assertEquals(10L, service.actualizar(10L, request).id());
    }

    @Test
    void editStillDetectsAConflictWithAnotherAssignment() {
        CargaAcademica current = existing(sede, LocalTime.of(18, 0), LocalTime.of(20, 0));
        current.setId(10L);
        CargaAcademica other = existing(sede, LocalTime.of(18, 0), LocalTime.of(20, 0));
        other.setId(11L);
        when(cargas.findById(10L)).thenReturn(Optional.of(current));
        when(cargas.findByDocenteIdAndEstado(1L, CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(current, other));

        assertThrows(CruceHorarioException.class, () -> service.actualizar(10L, request));
    }

    @Test
    void cannotEditCancelledLoad() {
        CargaAcademica existing = existing(sede, LocalTime.of(18, 0), LocalTime.of(20, 0));
        existing.setId(10L);
        existing.setEstado(CargaAcademica.EstadoCarga.ANULADA);
        when(cargas.findById(10L)).thenReturn(Optional.of(existing));

        assertThrows(ConflictoNegocioException.class, () -> service.actualizar(10L, request));
    }

    @Test
    void annulsLoad() {
        CargaAcademica existing = existing(sede, LocalTime.of(18, 0), LocalTime.of(20, 0));
        existing.setId(10L);
        when(cargas.findById(10L)).thenReturn(Optional.of(existing));

        service.anular(10L);

        assertEquals(CargaAcademica.EstadoCarga.ANULADA, existing.getEstado());
        verify(cargas).save(existing);
    }

    @Test
    void missingLoadReturnsNotFound() {
        when(cargas.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RecursoNoEncontradoException.class, () -> service.obtener(99L));
    }

    @Test
    void loadsExistingAndFilters() {
        CargaAcademica existing = existing(sede, LocalTime.of(18, 0), LocalTime.of(20, 0));
        existing.setId(10L);
        when(cargas.findById(10L)).thenReturn(Optional.of(existing));
        when(cargas.findByEstado(CargaAcademica.EstadoCarga.ACTIVA)).thenReturn(List.of(existing));

        assertEquals(10L, service.obtener(10L).id());
        assertEquals(1, service.listar(CICLO, 1L, 1L).size());
        assertTrue(service.listar("other", 2L, 2L).isEmpty());
    }

    @Test
    void appliesEachOptionalLoadFilterIndependently() {
        CargaAcademica currentCycle = existing(sede, LocalTime.of(18, 0), LocalTime.of(20, 0));
        CargaAcademica previousCycle = existing(sede, LocalTime.of(16, 0), LocalTime.of(18, 0));
        previousCycle.setCicloAcademico("2026-1");
        CargaAcademica otherCampus = existing(sede2, LocalTime.of(14, 0), LocalTime.of(16, 0));
        when(cargas.findByEstado(CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(currentCycle, previousCycle, otherCampus));

        assertEquals(3, service.listar(null, null, null).size());
        assertEquals(2, service.listar(CICLO, null, null).size());
        assertEquals(2, service.listar(null, sede.getId(), null).size());
        assertEquals(3, service.listar(null, null, docente.getId()).size());
        assertTrue(service.listar(null, 99L, null).isEmpty());
        assertTrue(service.listar(null, null, 99L).isEmpty());
    }

    @Test
    void groupsActiveLoadsByCycleCampusAndLecturer() {
        when(cargas.findByEstado(CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(existing(sede, LocalTime.of(18, 0), LocalTime.of(20, 0))));

        var groups = service.listarAgrupada(CICLO, null, null);

        assertEquals(1, groups.size());
        assertEquals(CICLO, groups.get(0).cicloAcademico());
        assertEquals(sede.getId(), groups.get(0).sedeId());
        assertEquals(docente.getId(), groups.get(0).docenteId());
        assertEquals(4, groups.get(0).horasAsignadas());
        assertEquals(1, groups.get(0).cargas().size());
        assertTrue(service.listarAgrupada("2026-1", null, null).isEmpty());
    }

    @Test
    void appliesOptionalFiltersToGroupedLoads() {
        CargaAcademica currentCycle = existing(sede, LocalTime.of(18, 0), LocalTime.of(20, 0));
        CargaAcademica previousCycle = existing(sede2, LocalTime.of(16, 0), LocalTime.of(18, 0));
        previousCycle.setCicloAcademico("2026-1");
        when(cargas.findByEstado(CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(currentCycle, previousCycle));

        assertEquals(1, service.listarAgrupada(null, sede2.getId(), docente.getId()).size());
        assertEquals(1, service.listarAgrupada("2026-1", null, null).size());
        assertTrue(service.listarAgrupada(null, sede.getId(), 99L).isEmpty());
    }

    @Test
    void annulledLoadHasNoAccumulatedActiveHours() {
        CargaAcademica cancelled = existing(sede, LocalTime.of(18, 0), LocalTime.of(20, 0));
        cancelled.setId(12L);
        cancelled.setEstado(CargaAcademica.EstadoCarga.ANULADA);
        when(cargas.findById(12L)).thenReturn(Optional.of(cancelled));

        assertEquals(0, service.obtener(12L).horasAcumuladas());
    }

    @Test
    void rejectsMissingCourse() {
        when(cursos.findById(1L)).thenReturn(Optional.empty());

        assertThrows(RecursoNoEncontradoException.class, () -> service.crear(request));
    }

    @Test
    void rejectsMissingCampus() {
        when(sedes.findById(1L)).thenReturn(Optional.empty());

        assertThrows(RecursoNoEncontradoException.class, () -> service.crear(request));
    }

    private CargaAcademicaRequest request(LocalTime start, LocalTime end) {
        return new CargaAcademicaRequest(CICLO, 1L, 1L, "A", 1L, DayOfWeek.MONDAY, start, end);
    }

    private DisponibilidadDocente availability(String ciclo, Sede campus) {
        return new DisponibilidadDocente(
                1L, ciclo, docente, DayOfWeek.MONDAY,
                LocalTime.of(8, 0), LocalTime.of(22, 0), campus);
    }

    private CargaAcademica existing(Sede campus, LocalTime start, LocalTime end) {
        CargaAcademica carga = new CargaAcademica();
        carga.setId(4L);
        carga.setCicloAcademico(CICLO);
        carga.setDocente(docente);
        carga.setCurso(curso);
        carga.setSeccion("X");
        carga.setSede(campus);
        carga.setDiaSemana(DayOfWeek.MONDAY);
        carga.setHoraInicio(start);
        carga.setHoraFin(end);
        carga.setEstado(CargaAcademica.EstadoCarga.ACTIVA);
        return carga;
    }
}
