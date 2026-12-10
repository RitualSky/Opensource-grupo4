package pe.edu.grupo4.reportes.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pe.edu.grupo4.reportes.dto.ReporteCargaAcademicaResponse;
import pe.edu.grupo4.reportes.service.ReporteCargaAcademicaService;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reportes/carga-academica")
@RequiredArgsConstructor
public class ReporteCargaAcademicaController {
    private final ReporteCargaAcademicaService reportes;

    @GetMapping
    public List<ReporteCargaAcademicaResponse> generar(
            @RequestParam(required = false) String ciclo,
            @RequestParam(required = false) Long sedeId,
            @RequestParam(required = false) Long docenteId) {
        return reportes.generar(ciclo, sedeId, docenteId);
    }
}
