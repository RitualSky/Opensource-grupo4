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
import pe.edu.grupo4.base.dto.CursoRequest;
import pe.edu.grupo4.base.dto.CursoResponse;
import pe.edu.grupo4.base.service.CatalogoService;

@RestController
@RequestMapping("/api/v1/cursos")
@RequiredArgsConstructor
@Tag(name = "Cursos", description = "Administración de cursos y especialidades requeridas")
public class CursoController {
    private final CatalogoService catalogoService;

    @GetMapping
    public List<CursoResponse> listar() {
        return catalogoService.listarCursos();
    }

    @GetMapping("/{id}")
    public CursoResponse obtener(@PathVariable Long id) {
        return catalogoService.obtenerCurso(id);
    }

    @PostMapping
    @Operation(summary = "Registrar curso", description = "Crea un curso con código único y horas semanales.")
    public ResponseEntity<CursoResponse> crear(@Valid @RequestBody CursoRequest request) {
        CursoResponse curso = catalogoService.crearCurso(request);
        return ResponseEntity.created(URI.create("/api/v1/cursos/" + curso.id())).body(curso);
    }

    @PutMapping("/{id}")
    public CursoResponse actualizar(@PathVariable Long id, @Valid @RequestBody CursoRequest request) {
        return catalogoService.actualizarCurso(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        catalogoService.eliminarCurso(id);
        return ResponseEntity.noContent().build();
    }
}
