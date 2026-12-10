package pe.edu.grupo4.carga;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class CargaAcademicaIntegrationTest {
    @Autowired
    private MockMvc mvc;

    private static final String LOAD_BODY = """
            {"cicloAcademico":"2026-2","docenteId":1,"cursoId":1,"seccion":"A",
             "sedeId":1,"diaSemana":"MONDAY","horaInicio":"18:00","horaFin":"20:00"}
            """;

    @Test
    void seedCatalogsExposeSpecialtiesAndPreventDuplicateSchedule() throws Exception {
        mvc.perform(get("/api/v1/catalogos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sedes.length()").value(greaterThanOrEqualTo(4)))
                .andExpect(jsonPath("$.docentes.length()").value(greaterThanOrEqualTo(4)))
                .andExpect(jsonPath("$.docentes[0].especialidad").value("Programaci\u00f3n"))
                .andExpect(jsonPath("$.cursos[0].especialidadRequerida").value("Programaci\u00f3n"));

        mvc.perform(post("/api/v1/cargas-academicas")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(LOAD_BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.estado").value("ACTIVA"));
        mvc.perform(post("/api/v1/cargas-academicas")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(LOAD_BODY))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(containsString("Cruce horario")));
    }

    @Test
    void catalogEndpointsSupportCreateReadUpdateAndDelete() throws Exception {
        String sedeLocation = createAndGetLocation(
                "/api/v1/sedes",
                """
                {"nombre":"Sede temporal","distrito":"San Miguel","direccion":"Av. La Marina 100"}
                """);
        mvc.perform(get(sedeLocation))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.direccion").value("Av. La Marina 100"));
        mvc.perform(put(sedeLocation)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nombre":"Sede temporal","distrito":"San Miguel","direccion":"Av. La Marina 200"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.direccion").value("Av. La Marina 200"));
        mvc.perform(delete(sedeLocation)).andExpect(status().isNoContent());
        mvc.perform(get(sedeLocation)).andExpect(status().isNotFound());

        String docenteLocation = createAndGetLocation(
                "/api/v1/docentes",
                """
                {"nombres":"María","apellidos":"Prueba","correo":"maria.prueba@example.edu.pe",
                 "especialidad":"Programación","modalidadTiempoParcial":true,
                 "maxHorasSemanales":16,"estado":"ACTIVO"}
                """);
        mvc.perform(get(docenteLocation))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.correo").value("maria.prueba@example.edu.pe"));
        mvc.perform(delete(docenteLocation)).andExpect(status().isNoContent());

        String cursoLocation = createAndGetLocation(
                "/api/v1/cursos",
                """
                {"codigo":"TST999","nombre":"Curso temporal",
                 "especialidadRequerida":"Pruebas","horasSemanales":2}
                """);
        mvc.perform(get(cursoLocation))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.codigo").value("TST999"));
        mvc.perform(delete(cursoLocation)).andExpect(status().isNoContent());
    }

    @Test
    void rejectsInvalidCatalogInputAndDuplicateCourseCode() throws Exception {
        mvc.perform(post("/api/v1/sedes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensaje").exists());

        String body = """
                {"codigo":"DUP100","nombre":"Curso duplicado",
                 "especialidadRequerida":"Pruebas","horasSemanales":2}
                """;
        mvc.perform(post("/api/v1/cursos").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/v1/cursos").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.mensaje").value(containsString("DUP100")));
    }

    @Test
    void availabilityCrudIsScopedToAcademicCycle() throws Exception {
        mvc.perform(get("/api/v1/disponibilidades")
                        .param("ciclo", "2026-2")
                        .param("docenteId", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].cicloAcademico").value("2026-2"));

        String location = createAndGetLocation(
                "/api/v1/disponibilidades",
                """
                {"cicloAcademico":"2026-2","docenteId":1,"diaSemana":"SUNDAY",
                 "horaInicio":"08:00","horaFin":"10:00","sedeId":1}
                """);
        mvc.perform(get("/api/v1/disponibilidades").param("ciclo", "2026-2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.cicloAcademico == '2026-2')]").isNotEmpty());
        mvc.perform(put(location)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"cicloAcademico":"2026-2","docenteId":1,"diaSemana":"SUNDAY",
                                 "horaInicio":"10:00","horaFin":"12:00","sedeId":1}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.horaInicio").value("10:00:00"));
        mvc.perform(delete(location)).andExpect(status().isNoContent());
    }

    @Test
    void loadRuleFailuresUseUnprocessableEntityAndBadRequestContracts() throws Exception {
        String unavailable = """
                {"cicloAcademico":"2026-2","docenteId":4,"cursoId":4,"seccion":"Z",
                 "sedeId":3,"diaSemana":"MONDAY","horaInicio":"12:00","horaFin":"14:00"}
                """;
        mvc.perform(post("/api/v1/cargas-academicas")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(unavailable))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensaje").value(containsString("disponibilidad")));

        mvc.perform(post("/api/v1/cargas-academicas")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"cicloAcademico":"2026-2","docenteId":1,"cursoId":1,"seccion":"A",
                                 "sedeId":1,"diaSemana":"MONDAY","horaInicio":"20:00","horaFin":"18:00"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensaje").value(containsString("posterior")));
    }

    @Test
    void allowsAngularDevelopmentOriginForCorsPreflight() throws Exception {
        mvc.perform(options("/api/v1/catalogos")
                        .header("Origin", "http://localhost:4200")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4200"))
                .andExpect(header().string("Access-Control-Allow-Methods", containsString("GET")));
    }

    @Test
    void listsAvailabilityReplacementsAndSyllabiEndpoints() throws Exception {
        mvc.perform(get("/api/v1/disponibilidades"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
        mvc.perform(get("/api/v1/reemplazos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(1));
        mvc.perform(get("/api/v1/silabos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(3));
        mvc.perform(get("/api/v1/auditoria").param("tipoEntidad", "CARGA"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3));
        mvc.perform(get("/api/v1/docentes/5/disponibilidades").param("ciclo", "2026-2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void exposesTeacherAvailabilityScheduleAndCycleReports() throws Exception {
        mvc.perform(get("/api/v1/docentes/1/disponibilidades").param("ciclo", "2026-2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].cicloAcademico").value("2026-2"));
        mvc.perform(get("/api/v1/docentes/1/horario").param("ciclo", "2026-2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.horasSemanales").value(4))
                .andExpect(jsonPath("$.cargas[0].curso")
                        .value("Programaci\u00f3n Orientada a Objetos"));
        mvc.perform(get("/api/v1/reportes/carga-academica").param("ciclo", "2026-2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cargasActivas").value(3))
                .andExpect(jsonPath("$.horasAsignadas").value(11))
                .andExpect(jsonPath("$.porSede.length()").value(2));
        mvc.perform(get("/api/v1/reportes/carga-academica")
                        .param("ciclo", "2026-2")
                        .param("docenteId", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cargasActivas").value(1))
                .andExpect(jsonPath("$.horasAsignadas").value(4))
                .andExpect(jsonPath("$.porDocente[0].docente").value("Ana Torres"));
        mvc.perform(get("/api/v1/cargas-academicas/agrupadas").param("ciclo", "2026-2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].cargas.length()").value(1));
        mvc.perform(get("/api/v1/reportes/carga-academica/exportar").param("ciclo", "2026-2"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", containsString(".csv")))
                .andExpect(header().string("Content-Type", containsString("text/csv")))
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.content()
                        .string(containsString("Programaci\u00f3n Orientada a Objetos")));
    }

    @Test
    void servesOpenApiDocumentation() throws Exception {
        mvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.openapi").isNotEmpty())
                .andExpect(jsonPath("$.paths['/api/v1/reportes/carga-academica']").exists());
    }

    @Test
    void completesSyllabusReviewAndReplacementWithAuditTrail() throws Exception {
        String syllabusLocation = createAndGetLocation(
                "/api/v1/silabos",
                """
                {"cicloAcademico":"2026-2","cursoId":1,"docenteId":1,"version":"v3",
                 "urlDocumento":"https://example.com/silabo-v3.pdf","observaciones":null}
                """);
        mvc.perform(put(syllabusLocation + "/estado")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"estado":"APROBADO","observaciones":null}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estadoAprobacion").value("APROBADO"));

        String teacherLocation = createAndGetLocation(
                "/api/v1/docentes",
                """
                {"nombres":"Jorge","apellidos":"Prueba","correo":"jorge.reemplazo@example.edu.pe",
                 "especialidad":"Programación","modalidadTiempoParcial":true,
                 "maxHorasSemanales":16,"estado":"ACTIVO"}
                """);
        long substituteId = Long.parseLong(
                teacherLocation.substring(teacherLocation.lastIndexOf('/') + 1));
        createAndGetLocation(
                "/api/v1/disponibilidades",
                """
                {"cicloAcademico":"2026-2","docenteId":%d,"diaSemana":"MONDAY",
                 "horaInicio":"08:00","horaFin":"22:00","sedeId":1}
                """.formatted(substituteId));
        String replacementLocation = createAndGetLocation(
                "/api/v1/reemplazos",
                """
                {"cargaId":1,"docenteReemplazoId":%d,"fecha":"2026-12-07",
                 "motivo":"Contingencia médica"}
                """.formatted(substituteId));
        mvc.perform(put(replacementLocation + "/confirmar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("CONFIRMADO"));
        mvc.perform(get("/api/v1/auditoria").param("tipoEntidad", "SILABO"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].accion").value("APROBADO"));
        mvc.perform(get("/api/v1/auditoria").param("tipoEntidad", "REEMPLAZO"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].accion").value("CONFIRMADO"));
    }

    private String createAndGetLocation(String path, String json) throws Exception {
        MvcResult result = mvc.perform(post(path)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andReturn();
        org.junit.jupiter.api.Assertions.assertEquals(
                201, result.getResponse().getStatus(), result.getResponse().getContentAsString());
        return result.getResponse().getHeader("Location");
    }
}
