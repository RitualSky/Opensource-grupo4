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
import org.springframework.web.bind.annotation.RestController;
import pe.edu.grupo4.carga.dto.ReemplazoRequest;
import pe.edu.grupo4.carga.dto.ReemplazoResponse;
import pe.edu.grupo4.carga.service.ReemplazoService;

@RestController
@RequestMapping("/api/v1/reemplazos")
@RequiredArgsConstructor
@Tag(name = "Reemplazos", description = "Registro y confirmación de contingencias docentes")
public class ReemplazoController {
    private final ReemplazoService reemplazoService;

    @GetMapping
    public List<ReemplazoResponse> listar() {
        return reemplazoService.listar();
    }

    @PostMapping
    @Operation(summary = "Registrar reemplazo", description = "Valida disponibilidad, perfil y conflictos del docente reemplazante.")
    public ResponseEntity<ReemplazoResponse> crear(@Valid @RequestBody ReemplazoRequest request) {
        ReemplazoResponse response = reemplazoService.crear(request);
        return ResponseEntity.created(URI.create("/api/v1/reemplazos/" + response.id()))
                .body(response);
    }

    @PutMapping("/{id}/confirmar")
    public ReemplazoResponse confirmar(@PathVariable Long id) {
        return reemplazoService.confirmar(id);
    }

    @PutMapping("/{id}/descartar")
    public ReemplazoResponse descartar(@PathVariable Long id) {
        return reemplazoService.descartar(id);
    }
}
