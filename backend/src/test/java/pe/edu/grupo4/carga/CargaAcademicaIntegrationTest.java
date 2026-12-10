package pe.edu.grupo4.carga;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class CargaAcademicaIntegrationTest {
    @Autowired
    MockMvc mvc;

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
        mvc.perform(get("/api/v1/reemplazos").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
        mvc.perform(get("/api/v1/silabos").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(3));
    }
}
