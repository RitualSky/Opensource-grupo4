package pe.edu.grupo4.carga.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pe.edu.grupo4.carga.dto.CargaAcademicaRequest;
import pe.edu.grupo4.carga.dto.CargaAcademicaAgrupadaResponse;
import pe.edu.grupo4.carga.dto.CargaAcademicaResponse;
import pe.edu.grupo4.carga.service.CargaAcademicaService;

@RestController
@RequestMapping("/api/v1/cargas-academicas")
@RequiredArgsConstructor
@Tag(name = "Cargas académicas", description = "Programación, consulta y anulación de cargas")
public class CargaAcademicaController {
    private final CargaAcademicaService service;

    @GetMapping
    public List<CargaAcademicaResponse> listar(
            @RequestParam(required = false) String ciclo,
            @RequestParam(required = false) Long sedeId,
            @RequestParam(required = false) Long docenteId) {
        return service.listar(ciclo, sedeId, docenteId);
    }

    @GetMapping("/agrupadas")
    @Operation(summary = "Consultar cargas agrupadas por ciclo, sede y docente")
    public List<CargaAcademicaAgrupadaResponse> listarAgrupada(
            @RequestParam(required = false) String ciclo,
            @RequestParam(required = false) Long sedeId,
            @RequestParam(required = false) Long docenteId) {
        return service.listarAgrupada(ciclo, sedeId, docenteId);
    }

    @GetMapping("/{id}")
    public CargaAcademicaResponse obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    @PostMapping
    @Operation(
            summary = "Registrar carga académica",
            description = "Registra una carga luego de validar disponibilidad, especialidad, horas, cruces y traslados.")
    public ResponseEntity<CargaAcademicaResponse> crear(
            @Valid @RequestBody CargaAcademicaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crear(request));
    }

    @PutMapping("/{id}")
    public CargaAcademicaResponse actualizar(
            @PathVariable Long id,
            @Valid @RequestBody CargaAcademicaRequest request) {
        return service.actualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> anular(@PathVariable Long id) {
        service.anular(id);
        return ResponseEntity.noContent().build();
    }
}
