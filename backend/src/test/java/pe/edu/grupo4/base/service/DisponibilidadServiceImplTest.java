package pe.edu.grupo4.base.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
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
import pe.edu.grupo4.base.dto.DisponibilidadRequest;
import pe.edu.grupo4.base.entity.DisponibilidadDocente;
import pe.edu.grupo4.base.entity.Docente;
import pe.edu.grupo4.base.entity.Sede;
import pe.edu.grupo4.base.repository.DisponibilidadDocenteRepository;
import pe.edu.grupo4.base.repository.DocenteRepository;
import pe.edu.grupo4.base.repository.SedeRepository;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;
import pe.edu.grupo4.shared.exception.SolicitudInvalidaException;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class DisponibilidadServiceImplTest {
    private static final String CICLO = "2026-2";

    @Mock
    private DisponibilidadDocenteRepository disponibilidades;

    @Mock
    private DocenteRepository docentes;

    @Mock
    private SedeRepository sedes;

    @InjectMocks
    private DisponibilidadServiceImpl service;

    private Docente docente;
    private Sede sede;

    @BeforeEach
    void setUp() {
        docente = new Docente(
                1L, "Ana", "Torres", "ana@example.edu.pe", "Programación",
                true, 20, Docente.EstadoDocente.ACTIVO);
        sede = new Sede(1L, "Monterrico", "Santiago de Surco", "Av. Primavera 2390");
        when(docentes.findById(1L)).thenReturn(Optional.of(docente));
        when(sedes.findById(1L)).thenReturn(Optional.of(sede));
        when(disponibilidades.save(any())).thenAnswer(invocation -> {
            DisponibilidadDocente disponibilidad = invocation.getArgument(0);
            disponibilidad.setId(8L);
            return disponibilidad;
        });
    }

    @Test
    void createsAndUpdatesCycleAvailability() {
        DisponibilidadRequest request = request(LocalTime.of(8, 0), LocalTime.of(12, 0));
        DisponibilidadDocente existing = entity();
        when(disponibilidades.findById(8L)).thenReturn(Optional.of(existing));

        assertEquals(CICLO, service.crear(request).cicloAcademico());
        assertEquals(8L, service.actualizar(8L, request).id());
        assertEquals("Ana Torres", service.obtener(8L).docente());
    }

    @Test
    void filtersAvailabilityByCycleAndLecturer() {
        DisponibilidadDocente availability = entity();
        when(disponibilidades.findByDocenteIdAndCicloAcademico(1L, CICLO))
                .thenReturn(List.of(availability));
        when(disponibilidades.findByCicloAcademico(CICLO)).thenReturn(List.of(availability));
        when(disponibilidades.findByDocenteId(1L)).thenReturn(List.of(availability));
        when(disponibilidades.findAll()).thenReturn(List.of(availability));

        assertEquals(1, service.listar(CICLO, 1L).size());
        assertEquals(0, service.listar("2026-1", 1L).size());
        assertEquals(0, service.listar(CICLO, 2L).size());
        assertEquals(1, service.listar(CICLO, null).size());
        assertEquals(1, service.listar(null, 1L).size());
        assertEquals(1, service.listar(null, null).size());
    }

    @Test
    void rejectsInvalidRangeAndMissingRelatedRecords() {
        assertThrows(
                SolicitudInvalidaException.class,
                () -> service.crear(request(LocalTime.NOON, LocalTime.NOON)));

        when(docentes.findById(2L)).thenReturn(Optional.empty());
        DisponibilidadRequest missingLecturer = new DisponibilidadRequest(
                CICLO, 2L, DayOfWeek.MONDAY, LocalTime.of(8, 0), LocalTime.of(12, 0), 1L);
        assertThrows(RecursoNoEncontradoException.class, () -> service.crear(missingLecturer));
    }

    @Test
    void missingAvailabilityReturnsNotFoundAndCanBeDeleted() {
        DisponibilidadDocente existing = entity();
        when(disponibilidades.findById(8L)).thenReturn(Optional.of(existing));
        when(disponibilidades.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RecursoNoEncontradoException.class, () -> service.obtener(99L));
        service.eliminar(8L);
        verify(disponibilidades).delete(existing);
    }

    private DisponibilidadRequest request(LocalTime start, LocalTime end) {
        return new DisponibilidadRequest(CICLO, 1L, DayOfWeek.MONDAY, start, end, 1L);
    }

    private DisponibilidadDocente entity() {
        return new DisponibilidadDocente(
                8L, CICLO, docente, DayOfWeek.MONDAY,
                LocalTime.of(8, 0), LocalTime.of(12, 0), sede);
    }
}
