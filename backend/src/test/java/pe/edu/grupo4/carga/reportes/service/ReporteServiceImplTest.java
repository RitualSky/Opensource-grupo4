package pe.edu.grupo4.carga.reportes.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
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
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import pe.edu.grupo4.base.entity.Curso;
import pe.edu.grupo4.base.entity.Docente;
import pe.edu.grupo4.base.entity.Sede;
import pe.edu.grupo4.base.repository.SedeRepository;
import pe.edu.grupo4.carga.entity.CargaAcademica;
import pe.edu.grupo4.carga.repository.CargaAcademicaRepository;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;
import pe.edu.grupo4.shared.exception.SolicitudInvalidaException;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ReporteServiceImplTest {
    @Mock
    private CargaAcademicaRepository cargas;
    @Mock
    private SedeRepository sedes;
    @InjectMocks
    private ReporteServiceImpl service;

    private Sede sede;
    private CargaAcademica carga;

    @BeforeEach
    void setUp() {
        sede = new Sede(1L, "San Isidro", "San Isidro", "Av. Principal 100");
        Docente docente = new Docente(2L, "Ana", "Torres", "ana@example.edu.pe",
                "Programación", true, 20, Docente.EstadoDocente.ACTIVO);
        Curso curso = new Curso(3L, "INF201", "POO, \"avanzado\"", "Programación", 4);
        carga = new CargaAcademica();
        carga.setId(4L);
        carga.setDocente(docente);
        carga.setCurso(curso);
        carga.setSede(sede);
        carga.setCicloAcademico("2026-2");
        carga.setSeccion("A");
        carga.setDiaSemana(DayOfWeek.MONDAY);
        carga.setHoraInicio(LocalTime.of(18, 0));
        carga.setHoraFin(LocalTime.of(20, 0));
        carga.setEstado(CargaAcademica.EstadoCarga.ACTIVA);
        when(cargas.findByCicloAcademicoAndEstado("2026-2", CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(carga));
        when(sedes.findById(1L)).thenReturn(Optional.of(sede));
        when(sedes.findById(2L)).thenReturn(Optional.of(
                new Sede(2L, "Villa", "Villa El Salvador", "Av. Central 200")));
    }

    @Test
    void aggregatesHoursAndFiltersByCampus() {
        var report = service.obtenerCargaAcademica("2026-2", 1L);
        assertEquals(1, report.cargasActivas());
        assertEquals(4, report.horasAsignadas());
        assertEquals("San Isidro", report.porSede().get(0).sede());
        assertEquals("Ana Torres", report.porDocente().get(0).docente());
        assertEquals(0, service.obtenerCargaAcademica("2026-2", 2L).cargasActivas());
    }

    @Test
    void filtersReportAndCsvByLecturer() {
        Docente otherDocente = new Docente(8L, "Luis", "Mendoza", "luis@example.edu.pe",
                "Programación", true, 20, Docente.EstadoDocente.ACTIVO);
        CargaAcademica otherCarga = new CargaAcademica();
        otherCarga.setId(9L);
        otherCarga.setDocente(otherDocente);
        otherCarga.setCurso(carga.getCurso());
        otherCarga.setSede(sede);
        otherCarga.setCicloAcademico("2026-2");
        otherCarga.setSeccion("B");
        otherCarga.setDiaSemana(DayOfWeek.TUESDAY);
        otherCarga.setHoraInicio(LocalTime.of(18, 0));
        otherCarga.setHoraFin(LocalTime.of(20, 0));
        otherCarga.setEstado(CargaAcademica.EstadoCarga.ACTIVA);
        when(cargas.findByCicloAcademicoAndEstado("2026-2", CargaAcademica.EstadoCarga.ACTIVA))
                .thenReturn(List.of(carga, otherCarga));

        var report = service.obtenerCargaAcademica("2026-2", null, 2L);

        assertEquals(1, report.cargasActivas());
        assertEquals(4, report.horasAsignadas());
        assertEquals("Ana Torres", report.porDocente().get(0).docente());
        assertEquals(0, service.obtenerCargaAcademica("2026-2", null, 99L).cargasActivas());

        String csv = service.exportarCargaAcademicaCsv("2026-2", null, 2L);
        assertTrue(csv.contains("\"Ana Torres\""));
        assertFalse(csv.contains("\"Luis Mendoza\""));
    }

    @Test
    void rejectsBlankCycleAndUnknownCampus() {
        assertThrows(SolicitudInvalidaException.class,
                () -> service.obtenerCargaAcademica(" ", null));
        assertThrows(SolicitudInvalidaException.class,
                () -> service.obtenerCargaAcademica(null, null));
        when(sedes.findById(99L)).thenReturn(Optional.empty());
        assertThrows(RecursoNoEncontradoException.class,
                () -> service.obtenerCargaAcademica("2026-2", 99L));
    }

    @Test
    void exportsCsvWithEscapedValuesAndHeader() {
        String csv = service.exportarCargaAcademicaCsv("2026-2", null);
        assertTrue(csv.startsWith("Ciclo,Sede,Distrito,Docente,Correo,Curso,Codigo"));
        assertTrue(csv.contains("\"POO, \"\"avanzado\"\"\""));
        assertTrue(csv.contains("\"Ana Torres\""));
        assertTrue(csv.endsWith("\r\n"));
    }
}
