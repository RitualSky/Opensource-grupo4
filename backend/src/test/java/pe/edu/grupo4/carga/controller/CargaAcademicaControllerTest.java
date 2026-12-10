package pe.edu.grupo4.carga.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.web.servlet.MockMvc;
import pe.edu.grupo4.carga.dto.CargaAcademicaResponse;
import pe.edu.grupo4.carga.service.CargaAcademicaService;
import pe.edu.grupo4.shared.config.CorsConfig;
import pe.edu.grupo4.shared.config.SecurityConfig;
import pe.edu.grupo4.shared.exception.ConflictoNegocioException;
import pe.edu.grupo4.shared.exception.GlobalExceptionHandler;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CargaAcademicaController.class)
@Import({GlobalExceptionHandler.class, SecurityConfig.class, CorsConfig.class})
class CargaAcademicaControllerTest {
    @Autowired
    MockMvc mvc;

    @MockBean
    CargaAcademicaService service;

    @MockBean
    JwtDecoder jwtDecoder;

    private static final String BODY = """
            {"cicloAcademico":"2026-2","docenteId":1,"cursoId":1,"seccion":"A",
            "sedeId":1,"diaSemana":"MONDAY","horaInicio":"18:00","horaFin":"20:00"}
            """;

    @Test
    void returns200ForListAndGet() throws Exception {
        when(service.listar(null, null, null)).thenReturn(List.of());
        mvc.perform(get("/api/v1/cargas-academicas").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
        mvc.perform(get("/api/v1/cargas-academicas/1").with(jwt()))
                .andExpect(status().isOk());
    }

    @Test
    void returns201ForCreate() throws Exception {
        when(service.crear(any())).thenReturn(response());
        mvc.perform(post("/api/v1/cargas-academicas")
                        .with(jwt())
                        .contentType("application/json")
                        .content(BODY))
                .andExpect(status().isCreated());
    }

    @Test
    void updatesAndAnnulsAnAssignment() throws Exception {
        when(service.actualizar(eq(1L), any())).thenReturn(response());
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put("/api/v1/cargas-academicas/1")
                        .with(jwt())
                        .contentType("application/json")
                        .content(BODY))
                .andExpect(status().isOk());

        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete("/api/v1/cargas-academicas/1")
                        .with(jwt()))
                .andExpect(status().isNoContent());
        verify(service).anular(1L);
    }

    @Test
    void handlesIllegalArgumentsAndUnexpectedServiceErrors() throws Exception {
        when(service.crear(any())).thenThrow(new IllegalArgumentException("Horario inválido"));
        mvc.perform(post("/api/v1/cargas-academicas")
                        .with(jwt())
                        .contentType("application/json")
                        .content(BODY))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Horario inválido"));

        when(service.obtener(91L)).thenThrow(new IllegalStateException("Fallo inesperado"));
        mvc.perform(get("/api/v1/cargas-academicas/91").with(jwt()))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.message").value("Error interno del servidor"));
    }

    @Test
    void returns400ForInvalidBody() throws Exception {
        mvc.perform(post("/api/v1/cargas-academicas")
                        .with(jwt())
                        .contentType("application/json")
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.path").value("/api/v1/cargas-academicas"));
    }

    @Test
    void returns404ForMissingItem() throws Exception {
        when(service.obtener(90L)).thenThrow(new RecursoNoEncontradoException("No existe"));
        mvc.perform(get("/api/v1/cargas-academicas/90").with(jwt()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("No existe"));
    }

    @Test
    void returns409ForBusinessConflict() throws Exception {
        when(service.crear(any())).thenThrow(new ConflictoNegocioException("Cruce horario detectado"));
        mvc.perform(post("/api/v1/cargas-academicas")
                        .with(jwt())
                        .contentType("application/json")
                        .content(BODY))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Cruce horario detectado"));
    }

    @Test
    void rejectsRequestsWithoutBearerAuthentication() throws Exception {
        mvc.perform(get("/api/v1/cargas-academicas"))
                .andExpect(status().isUnauthorized());
    }

    private CargaAcademicaResponse response() {
        return new CargaAcademicaResponse(
                1L, "2026-2", 1L, "Ana Torres", 1L, "POO", "A", 1L, "Miraflores",
                DayOfWeek.MONDAY, LocalTime.of(18, 0), LocalTime.of(20, 0),
                pe.edu.grupo4.carga.entity.CargaAcademica.EstadoCarga.ACTIVA, 2);
    }
}
