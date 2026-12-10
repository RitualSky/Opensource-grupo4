package pe.edu.grupo4.carga.reportes.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pe.edu.grupo4.carga.dto.ReporteCargaAcademicaResponse;
import pe.edu.grupo4.carga.reportes.service.ReporteService;

@RestController
@RequestMapping("/api/v1/reportes")
@RequiredArgsConstructor
@Tag(name = "Reportes", description = "Métricas y exportaciones de carga académica")
public class ReporteController {
    private final ReporteService reporteService;

    @GetMapping("/carga-academica")
    @Operation(summary = "Consultar distribución de carga por ciclo, sede y docente")
    public ReporteCargaAcademicaResponse cargaAcademica(
            @RequestParam String ciclo,
            @RequestParam(required = false) Long sedeId,
            @RequestParam(required = false) Long docenteId) {
        return reporteService.obtenerCargaAcademica(ciclo, sedeId, docenteId);
    }

    @GetMapping(value = "/carga-academica/exportar", produces = "text/csv")
    @Operation(summary = "Exportar detalle de cargas activas a CSV")
    public ResponseEntity<byte[]> exportar(
            @RequestParam String ciclo,
            @RequestParam(required = false) Long sedeId,
            @RequestParam(required = false) Long docenteId) {
        byte[] content = reporteService.exportarCargaAcademicaCsv(ciclo, sedeId, docenteId)
                .getBytes(java.nio.charset.StandardCharsets.UTF_8);
        String safeCycle = ciclo.replaceAll("[^A-Za-z0-9_-]", "_");
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"carga-academica-" + safeCycle + ".csv\"")
                .contentType(new MediaType("text", "csv", java.nio.charset.StandardCharsets.UTF_8))
                .body(content);
    }
}
