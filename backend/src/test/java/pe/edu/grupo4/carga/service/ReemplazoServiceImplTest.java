package pe.edu.grupo4.carga.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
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
import pe.edu.grupo4.base.entity.Sede;
import pe.edu.grupo4.base.repository.DocenteRepository;
import pe.edu.grupo4.carga.auditoria.service.AuditoriaService;
import pe.edu.grupo4.carga.dto.ReemplazoRequest;
import pe.edu.grupo4.carga.entity.CargaAcademica;
import pe.edu.grupo4.carga.entity.ReemplazoContingencia;
import pe.edu.grupo4.carga.repository.CargaAcademicaRepository;
import pe.edu.grupo4.carga.repository.ReemplazoContingenciaRepository;
import pe.edu.grupo4.shared.exception.ConflictoNegocioException;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;
import pe.edu.grupo4.shared.exception.SolicitudInvalidaException;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ReemplazoServiceImplTest {
    private static final LocalDate CLASS_DATE = LocalDate.of(2026, 12, 7);

    @Mock
    private ReemplazoContingenciaRepository reemplazos;
    @Mock
    private CargaAcademicaRepository cargas;
    @Mock
    private DocenteRepository docentes;
    @Mock
    private CargaAcademicaService cargaService;
    @Mock
    private AuditoriaService auditoria;
    @InjectMocks
    private ReemplazoServiceImpl service;

    private Docente original;
    private Docente substitute;
    private CargaAcademica carga;

    @BeforeEach
    void setUp() {
        original = new Docente(1L, "Ana", "Torres", "ana@example.edu.pe",
                "Programación", true, 20, Docente.EstadoDocente.ACTIVO);
        substitute = new Docente(2L, "Luis", "Pérez", "luis@example.edu.pe",
                "Programación", true, 20, Docente.EstadoDocente.ACTIVO);
        Curso curso = new Curso(1L, "INF201", "POO", "Programación", 4);
        Sede sede = new Sede(1L, "Monterrico", "Surco", "Av. Primavera 100");
        carga = createLoad(5L, original, curso, sede, "A",
                LocalTime.of(14, 0), LocalTime.of(16, 0));
        when(cargas.findById(5L)).thenReturn(Optional.of(carga));
        when(docentes.findById(2L)).thenReturn(Optional.of(substitute));
        when(reemplazos.findByFechaAndDocenteReemplazoIdAndEstadoNot(
                CLASS_DATE, 2L, ReemplazoContingencia.Estado.DESCARTADO))
                .thenReturn(List.of());
        when(reemplazos.save(any())).thenAnswer(invocation -> {
            ReemplazoContingencia saved = invocation.getArgument(0);
            if (saved.getId() == null) saved.setId(9L);
            return saved;
        });
    }

    @Test
    void createsAndAuditsReplacementThenConfirmsIt() {
        var created = service.crear(request(5L, 2L, CLASS_DATE));
        assertEquals(ReemplazoContingencia.Estado.REGISTRADO, created.estado());
        assertEquals("Luis", created.docenteReemplazo().nombres());
        verify(auditoria).registrar("REEMPLAZO", 9L, "REGISTRADO",
                "Se registró el reemplazo para la carga 5 el " + CLASS_DATE);

        ReemplazoContingencia entity = entity(carga, substitute, CLASS_DATE);
        entity.setId(9L);
        when(reemplazos.findById(9L)).thenReturn(Optional.of(entity));
        assertEquals(ReemplazoContingencia.Estado.CONFIRMADO, service.confirmar(9L).estado());
        verify(auditoria).registrar("REEMPLAZO", 9L, "CONFIRMADO",
                "El docente reemplazante confirmó la contingencia");
    }

    @Test
    void rejectsMissingInactiveSelfAndCancelledReplacementRequests() {
        when(cargas.findById(99L)).thenReturn(Optional.empty());
        assertThrows(RecursoNoEncontradoException.class,
                () -> service.crear(request(99L, 2L, CLASS_DATE)));

        carga.setEstado(CargaAcademica.EstadoCarga.ANULADA);
        assertThrows(ConflictoNegocioException.class,
                () -> service.crear(request(5L, 2L, CLASS_DATE)));
        carga.setEstado(CargaAcademica.EstadoCarga.ACTIVA);
        assertThrows(SolicitudInvalidaException.class,
                () -> service.crear(request(5L, 2L, CLASS_DATE.plusDays(1))));
        when(docentes.findById(1L)).thenReturn(Optional.of(original));
        assertThrows(ConflictoNegocioException.class,
                () -> service.crear(request(5L, 1L, CLASS_DATE)));

        substitute.setEstado(Docente.EstadoDocente.INACTIVO);
        assertThrows(ConflictoNegocioException.class,
                () -> service.crear(request(5L, 2L, CLASS_DATE)));
        when(docentes.findById(99L)).thenReturn(Optional.empty());
        assertThrows(RecursoNoEncontradoException.class,
                () -> service.crear(request(5L, 99L, CLASS_DATE)));
    }

    @Test
    void rejectsDuplicateOverlappingReplacement() {
        CargaAcademica conflictingLoad = createLoad(6L, original, carga.getCurso(), carga.getSede(),
                "B", LocalTime.of(15, 0), LocalTime.of(17, 0));
        ReemplazoContingencia existing = entity(conflictingLoad, substitute, CLASS_DATE);
        when(reemplazos.findByFechaAndDocenteReemplazoIdAndEstadoNot(
                CLASS_DATE, 2L, ReemplazoContingencia.Estado.DESCARTADO))
                .thenReturn(List.of(existing));

        assertThrows(ConflictoNegocioException.class,
                () -> service.crear(request(5L, 2L, CLASS_DATE)));
    }

    @Test
    void allowsSameCampusConsecutiveClassesButRejectsInsufficientTransferTime() {
        CargaAcademica adjacentSameCampus = createLoad(6L, original, carga.getCurso(),
                carga.getSede(), "B", LocalTime.of(16, 0), LocalTime.of(18, 0));
        when(reemplazos.findByFechaAndDocenteReemplazoIdAndEstadoNot(
                CLASS_DATE, 2L, ReemplazoContingencia.Estado.DESCARTADO))
                .thenReturn(List.of(entity(adjacentSameCampus, substitute, CLASS_DATE)));
        assertEquals(ReemplazoContingencia.Estado.REGISTRADO,
                service.crear(request(5L, 2L, CLASS_DATE)).estado());

        Sede otherCampus = new Sede(2L, "Villa", "Villa El Salvador", "Av. Central 200");
        CargaAcademica shortTransfer = createLoad(7L, original, carga.getCurso(),
                otherCampus, "C", LocalTime.of(16, 59), LocalTime.of(18, 0));
        when(reemplazos.findByFechaAndDocenteReemplazoIdAndEstadoNot(
                CLASS_DATE, 2L, ReemplazoContingencia.Estado.DESCARTADO))
                .thenReturn(List.of(entity(shortTransfer, substitute, CLASS_DATE)));
        assertThrows(ConflictoNegocioException.class,
                () -> service.crear(request(5L, 2L, CLASS_DATE)));
    }

    @Test
    void allowsExactlySixtyMinutesWhenTheOtherCampusClassIsEarlier() {
        Sede otherCampus = new Sede(2L, "Villa", "Villa El Salvador", "Av. Central 200");
        CargaAcademica earlierClass = createLoad(6L, original, carga.getCurso(),
                otherCampus, "B", LocalTime.of(12, 0), LocalTime.of(13, 0));
        when(reemplazos.findByFechaAndDocenteReemplazoIdAndEstadoNot(
                CLASS_DATE, 2L, ReemplazoContingencia.Estado.DESCARTADO))
                .thenReturn(List.of(entity(earlierClass, substitute, CLASS_DATE)));

        assertEquals(ReemplazoContingencia.Estado.REGISTRADO,
                service.crear(request(5L, 2L, CLASS_DATE)).estado());
    }

    @Test
    void rejectsInvalidStateChangesAndSupportsDiscard() {
        ReemplazoContingencia entity = entity(carga, substitute, CLASS_DATE);
        entity.setId(9L);
        when(reemplazos.findById(9L)).thenReturn(Optional.of(entity));
        when(reemplazos.findById(99L)).thenReturn(Optional.empty());

        assertEquals(ReemplazoContingencia.Estado.DESCARTADO, service.descartar(9L).estado());
        assertThrows(ConflictoNegocioException.class, () -> service.confirmar(9L));
        assertThrows(RecursoNoEncontradoException.class, () -> service.confirmar(99L));
        when(reemplazos.findAllByOrderByFechaDesc()).thenReturn(List.of(entity));
        assertEquals(1, service.listar().size());
    }

    private ReemplazoRequest request(Long loadId, Long substituteId, LocalDate date) {
        return new ReemplazoRequest(loadId, substituteId, date, "Contingencia médica");
    }

    private CargaAcademica createLoad(
            Long id, Docente owner, Curso course, Sede campus,
            String section, LocalTime start, LocalTime end) {
        CargaAcademica load = new CargaAcademica();
        load.setId(id);
        load.setDocente(owner);
        load.setCurso(course);
        load.setSede(campus);
        load.setCicloAcademico("2026-2");
        load.setSeccion(section);
        load.setDiaSemana(DayOfWeek.MONDAY);
        load.setHoraInicio(start);
        load.setHoraFin(end);
        load.setEstado(CargaAcademica.EstadoCarga.ACTIVA);
        return load;
    }

    private ReemplazoContingencia entity(
            CargaAcademica load, Docente docente, LocalDate date) {
        return new ReemplazoContingencia(
                null, load, original, docente, date, "Contingencia médica",
                ReemplazoContingencia.Estado.REGISTRADO);
    }
}
