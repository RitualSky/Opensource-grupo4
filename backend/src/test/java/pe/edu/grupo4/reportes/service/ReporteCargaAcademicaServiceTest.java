package pe.edu.grupo4.reportes.service;

import org.junit.jupiter.api.Test;
import pe.edu.grupo4.carga.dto.CargaAcademicaResponse;
import pe.edu.grupo4.carga.entity.CargaAcademica;
import pe.edu.grupo4.carga.service.CargaAcademicaService;
import pe.edu.grupo4.reportes.dto.ReporteCargaAcademicaResponse;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ReporteCargaAcademicaServiceTest {
    @Test
    void groupsAndSortsLoadsByCycleSedeAndTeacher() {
        CargaAcademicaService cargas = mock(CargaAcademicaService.class);
        CargaAcademicaResponse first = response(1L, "2026-2", 1L, "Sede A", 1L, "Ana Torres", 4);
        CargaAcademicaResponse second = response(2L, "2026-2", 1L, "Sede A", 1L, "Ana Torres", 2);
        CargaAcademicaResponse third = response(3L, "2026-2", 2L, "Sede B", 2L, "Luis Pérez", 3);
        when(cargas.listar("2026-2", null, null)).thenReturn(List.of(third, first, second));

        List<ReporteCargaAcademicaResponse> result =
                new ReporteCargaAcademicaService(cargas).generar("2026-2", null, null);

        assertEquals(2, result.size());
        assertEquals("Sede A", result.get(0).sede());
        assertEquals(2, result.get(0).cantidadCursos());
        assertEquals(6, result.get(0).horasSemanales());
        assertEquals("Sede B", result.get(1).sede());
    }

    private CargaAcademicaResponse response(Long id, String ciclo, Long sedeId, String sede,
                                            Long docenteId, String docente, int horas) {
        return new CargaAcademicaResponse(id, ciclo, docenteId, docente, 1L, "POO", "A",
                sedeId, sede, DayOfWeek.MONDAY, LocalTime.of(18, 0), LocalTime.of(20, 0),
                CargaAcademica.EstadoCarga.ACTIVA, horas, horas);
    }
}
