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
import org.springframework.web.bind.annotation.RestController;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import pe.edu.grupo4.base.dto.SedeRequest;
import pe.edu.grupo4.base.dto.SedeResponse;
import pe.edu.grupo4.base.service.CatalogoService;

@RestController
@RequestMapping("/api/v1/sedes")
@RequiredArgsConstructor
@Tag(name = "Sedes", description = "Administración de sedes académicas")
public class SedeController {
    private final CatalogoService catalogoService;

    @GetMapping
    public List<SedeResponse> listar() {
        return catalogoService.listarSedes();
    }

    @GetMapping("/{id}")
    public SedeResponse obtener(@PathVariable Long id) {
        return catalogoService.obtenerSede(id);
    }

    @PostMapping
    @Operation(summary = "Registrar sede", description = "Crea una sede académica con dirección y distrito.")
    public ResponseEntity<SedeResponse> crear(@Valid @RequestBody SedeRequest request) {
        SedeResponse sede = catalogoService.crearSede(request);
        return ResponseEntity.created(URI.create("/api/v1/sedes/" + sede.id())).body(sede);
    }

    @PutMapping("/{id}")
    public SedeResponse actualizar(@PathVariable Long id, @Valid @RequestBody SedeRequest request) {
        return catalogoService.actualizarSede(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        catalogoService.eliminarSede(id);
        return ResponseEntity.noContent().build();
    }
}
