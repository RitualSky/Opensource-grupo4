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
import pe.edu.grupo4.base.dto.DocenteRequest;
import pe.edu.grupo4.base.dto.DocenteResponse;
import pe.edu.grupo4.base.dto.DisponibilidadResponse;
import pe.edu.grupo4.base.service.CatalogoService;
import pe.edu.grupo4.base.service.DisponibilidadService;
import pe.edu.grupo4.carga.dto.HorarioDocenteResponse;
import pe.edu.grupo4.carga.service.HorarioDocenteService;

@RestController
@RequestMapping("/api/v1/docentes")
@RequiredArgsConstructor
@Tag(name = "Docentes", description = "Administración de docentes y sus perfiles")
public class DocenteController {
    private final CatalogoService catalogoService;
    private final DisponibilidadService disponibilidadService;
    private final HorarioDocenteService horarioDocenteService;

    @GetMapping
    public List<DocenteResponse> listar() {
        return catalogoService.listarDocentes();
    }

    @GetMapping("/{id}")
    public DocenteResponse obtener(@PathVariable Long id) {
        return catalogoService.obtenerDocente(id);
    }

    @GetMapping("/{id}/disponibilidades")
    public List<DisponibilidadResponse> disponibilidades(
            @PathVariable Long id,
            @RequestParam String ciclo) {
        catalogoService.obtenerDocente(id);
        return disponibilidadService.listar(ciclo, id);
    }

    @GetMapping("/{id}/horario")
    @Operation(summary = "Consultar horario semanal", description = "Devuelve las cargas activas de un docente ordenadas por día y hora.")
    public HorarioDocenteResponse horario(
            @PathVariable Long id,
            @RequestParam String ciclo) {
        return horarioDocenteService.obtener(id, ciclo);
    }

    @PostMapping
    @Operation(summary = "Registrar docente", description = "Registra el perfil y las restricciones semanales de un docente.")
    public ResponseEntity<DocenteResponse> crear(@Valid @RequestBody DocenteRequest request) {
        DocenteResponse docente = catalogoService.crearDocente(request);
        return ResponseEntity.created(URI.create("/api/v1/docentes/" + docente.id())).body(docente);
    }

    @PutMapping("/{id}")
    public DocenteResponse actualizar(@PathVariable Long id, @Valid @RequestBody DocenteRequest request) {
        return catalogoService.actualizarDocente(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        catalogoService.eliminarDocente(id);
        return ResponseEntity.noContent().build();
    }
}
