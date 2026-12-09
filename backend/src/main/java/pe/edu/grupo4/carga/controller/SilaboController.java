package pe.edu.grupo4.carga.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pe.edu.grupo4.carga.dto.SilaboEstadoRequest;
import pe.edu.grupo4.carga.dto.SilaboRequest;
import pe.edu.grupo4.carga.dto.SilaboResponse;
import pe.edu.grupo4.carga.service.SilaboService;

@RestController
@RequestMapping("/api/v1/silabos")
@RequiredArgsConstructor
@Tag(name = "Sílabos", description = "Registro, revisión y aprobación de sílabos")
public class SilaboController {
    private final SilaboService silaboService;

    @GetMapping
    public List<SilaboResponse> listar(
            @RequestParam(required = false) String ciclo,
            @RequestParam(required = false) String estado) {
        return silaboService.listar(ciclo, estado);
    }

    @PostMapping
    @Operation(summary = "Registrar sílabo", description = "Crea una entrega pendiente de revisión.")
    public ResponseEntity<SilaboResponse> crear(@Valid @RequestBody SilaboRequest request) {
        SilaboResponse response = silaboService.crear(request);
        return ResponseEntity.created(URI.create("/api/v1/silabos/" + response.id()))
                .body(response);
    }

    @PutMapping("/{id}/estado")
    public SilaboResponse cambiarEstado(
            @PathVariable Long id,
            @Valid @RequestBody SilaboEstadoRequest request) {
        return silaboService.cambiarEstado(id, request);
    }
}
