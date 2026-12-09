package pe.edu.grupo4.carga.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import pe.edu.grupo4.base.entity.Curso;
import pe.edu.grupo4.base.entity.Docente;
import pe.edu.grupo4.base.entity.Sede;
import pe.edu.grupo4.base.repository.DocenteRepository;
import pe.edu.grupo4.carga.entity.CargaAcademica;
import pe.edu.grupo4.carga.repository.CargaAcademicaRepository;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;
import pe.edu.grupo4.shared.exception.SolicitudInvalidaException;

@ExtendWith(MockitoExtension.class)
class HorarioDocenteServiceImplTest {
    @Mock
    private DocenteRepository docentes;
    @Mock
    private CargaAcademicaRepository cargas;
    @InjectMocks
    private HorarioDocenteServiceImpl service;

    private Docente docente;
    private CargaAcademica carga;

    @BeforeEach
    void setUp() {
        docente = new Docente(1L, "Ana", "Torres", "ana@example.edu.pe",
                "Programación", true, 20, Docente.EstadoDocente.ACTIVO);
        Curso curso = new Curso(1L, "INF201", "POO", "Programación", 4);
        Sede sede = new Sede(1L, "Monterrico", "Surco", "Av. Primavera 100");
        carga = new CargaAcademica();
        carga.setId(1L);
        carga.setDocente(docente);
        carga.setCurso(curso);
        carga.setSede(sede);
        carga.setCicloAcademico("2026-2");
        carga.setSeccion("A");
        carga.setDiaSemana(DayOfWeek.MONDAY);
        carga.setHoraInicio(LocalTime.of(18, 0));
        carga.setHoraFin(LocalTime.of(20, 0));
        carga.setEstado(CargaAcademica.EstadoCarga.ACTIVA);
    }

    @Test
    void returnsSortedScheduleAndWeeklyHours() {
        when(docentes.findById(1L)).thenReturn(Optional.of(docente));
        when(cargas.findByDocenteIdAndCicloAcademicoAndEstadoOrderByDiaSemanaAscHoraInicioAsc(
                1L, "2026-2", CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(carga));

        var schedule = service.obtener(1L, "2026-2");
        assertEquals("Ana Torres", schedule.docente());
        assertEquals(4, schedule.horasSemanales());
        assertEquals(1, schedule.cargas().size());
    }

    @Test
    void handlesEmptyScheduleAndInvalidInputs() {
        when(docentes.findById(1L)).thenReturn(Optional.of(docente));
        when(cargas.findByDocenteIdAndCicloAcademicoAndEstadoOrderByDiaSemanaAscHoraInicioAsc(
                1L, "2026-2", CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of());
        assertEquals(0, service.obtener(1L, "2026-2").horasSemanales());
        assertThrows(SolicitudInvalidaException.class, () -> service.obtener(1L, " "));
        when(docentes.findById(99L)).thenReturn(Optional.empty());
        assertThrows(RecursoNoEncontradoException.class, () -> service.obtener(99L, "2026-2"));
    }
}
