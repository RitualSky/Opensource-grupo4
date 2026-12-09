package pe.edu.grupo4.base.controller;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import lombok.RequiredArgsConstructor;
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
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import pe.edu.grupo4.base.dto.DisponibilidadRequest;
import pe.edu.grupo4.base.dto.DisponibilidadResponse;
import pe.edu.grupo4.base.service.DisponibilidadService;

@RestController
@RequestMapping("/api/v1/disponibilidades")
@RequiredArgsConstructor
@Tag(name = "Disponibilidad", description = "CRUD de disponibilidad docente por ciclo académico")
public class DisponibilidadController {
    private final DisponibilidadService disponibilidadService;

    @GetMapping
    public List<DisponibilidadResponse> listar(
            @RequestParam(required = false) String ciclo,
            @RequestParam(required = false) Long docenteId) {
        return disponibilidadService.listar(ciclo, docenteId);
    }

    @GetMapping("/{id}")
    public DisponibilidadResponse obtener(@PathVariable Long id) {
        return disponibilidadService.obtener(id);
    }

    @PostMapping
    @Operation(summary = "Registrar disponibilidad", description = "Registra un horario disponible para un docente y ciclo.")
    public ResponseEntity<DisponibilidadResponse> crear(@Valid @RequestBody DisponibilidadRequest request) {
        DisponibilidadResponse disponibilidad = disponibilidadService.crear(request);
        return ResponseEntity.created(URI.create("/api/v1/disponibilidades/" + disponibilidad.id()))
                .body(disponibilidad);
    }

    @PutMapping("/{id}")
    public DisponibilidadResponse actualizar(
            @PathVariable Long id,
            @Valid @RequestBody DisponibilidadRequest request) {
        return disponibilidadService.actualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        disponibilidadService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
