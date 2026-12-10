package pe.edu.grupo4.carga;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.MediaType;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.test.web.servlet.MockMvc;

import javax.sql.DataSource;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class CargaAcademicaIntegrationTest {
    @Autowired
    MockMvc mvc;

    @Autowired
    DataSource dataSource;

    private static final String BODY = """
            {"cicloAcademico":"2026-2","docenteId":1,"cursoId":1,"seccion":"A",
            "sedeId":1,"diaSemana":"MONDAY","horaInicio":"18:00","horaFin":"20:00"}
            """;

    @Test
    void seedCatalogsExposeSpecialtiesAndPreventDuplicateSchedule() throws Exception {
        mvc.perform(get("/api/v1/catalogos").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sedes.length()").value(4))
                .andExpect(jsonPath("$.docentes.length()").value(8))
                .andExpect(jsonPath("$.docentes[0].especialidad").value("Programación"))
                .andExpect(jsonPath("$.cursos[0].especialidadRequerida").value("Programación"));

        mvc.perform(post("/api/v1/cargas-academicas")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.estado").value("ACTIVA"));

        mvc.perform(post("/api/v1/cargas-academicas")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("Cruce horario")));
    }

    @Test
    void apiRequiresAuthentication() throws Exception {
        mvc.perform(get("/api/v1/catalogos"))
                .andExpect(status().isUnauthorized());

        mvc.perform(get("/api/v1/catalogos").with(jwt()))
                .andExpect(status().isOk());
    }

    @Test
    void allowsAngularDevelopmentOriginsForCorsPreflight() throws Exception {
        mvc.perform(options("/api/v1/catalogos")
                        .header("Origin", "http://localhost:4200")
                        .header("Access-Control-Request-Method", "GET")
                        .header("Access-Control-Request-Headers", "authorization"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4200"))
                .andExpect(header().string("Access-Control-Allow-Methods", org.hamcrest.Matchers.containsString("GET")))
                .andExpect(header().string("Access-Control-Allow-Headers", org.hamcrest.Matchers.containsStringIgnoringCase("authorization")));

        mvc.perform(options("/api/v1/catalogos")
                        .header("Origin", "http://127.0.0.1:4210")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://127.0.0.1:4210"));
    }

    @Test
    void listsAvailabilityReplacementsAndSyllabiEndpoints() throws Exception {
        mvc.perform(get("/api/v1/disponibilidades").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
        mvc.perform(get("/api/v1/disponibilidades").param("docenteId", "1").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
        mvc.perform(get("/api/v1/reemplazos").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
        mvc.perform(get("/api/v1/silabos").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(3));
        mvc.perform(get("/api/v1/silabos").param("ciclo", "2026-2").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
        mvc.perform(get("/api/v1/silabos").param("estado", "PENDIENTE").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
        mvc.perform(get("/api/v1/silabos").param("ciclo", "otro").param("estado", "APROBADO").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void createsUpdatesAndDeletesAdditionalEndpoints() throws Exception {
        mvc.perform(post("/api/v1/disponibilidades")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"docenteId\":1,\"diaSemana\":\"TUESDAY\",\"horaInicio\":\"08:00\",\"horaFin\":\"12:00\",\"sedeId\":1}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.docente").value("Ana Torres"));
        mvc.perform(post("/api/v1/disponibilidades")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"docenteId\":1,\"diaSemana\":\"TUESDAY\",\"horaInicio\":\"12:00\",\"horaFin\":\"08:00\",\"sedeId\":1}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/v1/disponibilidades")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"docenteId\":999,\"diaSemana\":\"TUESDAY\",\"horaInicio\":\"08:00\",\"horaFin\":\"12:00\",\"sedeId\":1}"))
                .andExpect(status().isNotFound());
        mvc.perform(post("/api/v1/disponibilidades")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"docenteId\":1,\"diaSemana\":\"TUESDAY\",\"horaInicio\":\"08:00\",\"horaFin\":\"12:00\",\"sedeId\":999}"))
                .andExpect(status().isNotFound());

        mvc.perform(post("/api/v1/silabos")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"cicloAcademico\":\"2026-2\",\"cursoId\":1,\"docenteId\":1,\"version\":\"v1\",\"urlDocumento\":\"http://example.test/v1\",\"observaciones\":\"Inicial\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estadoAprobacion").value("PENDIENTE"));

        mvc.perform(put("/api/v1/silabos/1/estado")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"estado\":\"APROBADO\",\"observaciones\":\"Cumple\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estadoAprobacion").value("APROBADO"));
        mvc.perform(post("/api/v1/silabos")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"cicloAcademico\":\"2026-2\",\"cursoId\":999,\"docenteId\":1,\"version\":\"v1\"}"))
                .andExpect(status().isNotFound());
        mvc.perform(post("/api/v1/silabos")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"cicloAcademico\":\"2026-2\",\"cursoId\":1,\"docenteId\":999,\"version\":\"v1\"}"))
                .andExpect(status().isNotFound());
        mvc.perform(put("/api/v1/silabos/999/estado")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"estado\":\"APROBADO\",\"observaciones\":\"Ok\"}"))
                .andExpect(status().isNotFound());

        mvc.perform(post("/api/v1/cargas-academicas")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isCreated());

        mvc.perform(post("/api/v1/reemplazos")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"cargaId\":999,\"docenteReemplazoId\":5,\"fecha\":\"2026-12-10\",\"motivo\":\"Contingencia\"}"))
                .andExpect(status().isNotFound());
        mvc.perform(post("/api/v1/reemplazos")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"cargaId\":4,\"docenteReemplazoId\":999,\"fecha\":\"2026-12-10\",\"motivo\":\"Contingencia\"}"))
                .andExpect(status().isNotFound());
        mvc.perform(post("/api/v1/reemplazos")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"cargaId\":4,\"docenteReemplazoId\":2,\"fecha\":\"2026-12-10\",\"motivo\":\"Contingencia\"}"))
                .andExpect(status().isConflict());
        mvc.perform(post("/api/v1/reemplazos")
                        .with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"cargaId\":4,\"docenteReemplazoId\":5,\"fecha\":\"2026-12-10\",\"motivo\":\"Contingencia\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("REGISTRADO"));

        mvc.perform(put("/api/v1/reemplazos/1/confirmar").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("CONFIRMADO"));
        mvc.perform(put("/api/v1/reemplazos/999/confirmar").with(jwt()))
                .andExpect(status().isNotFound());

        mvc.perform(get("/api/v1/reportes/carga-academica")
                        .param("ciclo", "2026-2")
                        .with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        mvc.perform(delete("/api/v1/disponibilidades/1").with(jwt()))
                .andExpect(status().isOk());
        mvc.perform(delete("/api/v1/disponibilidades/999").with(jwt()))
                .andExpect(status().isNotFound());
    }

    @Test
    void initializationScriptsCanRunAgainWithoutDuplicatingSeedData() {
        new ResourceDatabasePopulator(
                new ClassPathResource("schema.sql"),
                new ClassPathResource("data.sql"))
                .execute(dataSource);

        assertEquals(4, countRows("sedes"));
        assertEquals(8, countRows("docentes"));
        assertEquals(4, countRows("cursos"));
        assertEquals(8, countRows("disponibilidades_docente"));
        assertEquals(3, countRows("silabos"));
    }

    private int countRows(String table) {
        return new org.springframework.jdbc.core.JdbcTemplate(dataSource)
                .queryForObject("SELECT COUNT(*) FROM " + table, Integer.class);
    }
}
