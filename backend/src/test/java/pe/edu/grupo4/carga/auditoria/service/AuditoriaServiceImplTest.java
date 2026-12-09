package pe.edu.grupo4.carga.auditoria.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import pe.edu.grupo4.carga.auditoria.entity.Auditoria;
import pe.edu.grupo4.carga.auditoria.repository.AuditoriaRepository;

@ExtendWith(MockitoExtension.class)
class AuditoriaServiceImplTest {
    @Mock
    private AuditoriaRepository auditorias;
    @InjectMocks
    private AuditoriaServiceImpl service;

    @Test
    void recordsEventsAndListsByFilters() {
        service.registrar("CARGA", 3L, "CREADA", "Carga registrada");
        verify(auditorias).save(any(Auditoria.class));

        Auditoria event = new Auditoria("SILABO", 4L, "APROBADO", "Aprobado");
        when(auditorias.findByTipoEntidadIgnoreCaseAndEntidadIdOrderByFechaDesc("SILABO", 4L))
                .thenReturn(List.of(event));
        when(auditorias.findTop200ByTipoEntidadIgnoreCaseOrderByFechaDesc("CARGA"))
                .thenReturn(List.of(event));
        when(auditorias.findTop200ByOrderByFechaDesc()).thenReturn(List.of(event));

        assertEquals(1, service.listar("SILABO", 4L).size());
        assertEquals("SILABO", service.listar("SILABO", 4L).get(0).tipoEntidad());
        assertEquals(1, service.listar("CARGA", null).size());
        assertEquals(1, service.listar(null, null).size());
    }
}
