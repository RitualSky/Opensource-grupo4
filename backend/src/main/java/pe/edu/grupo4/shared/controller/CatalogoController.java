package pe.edu.grupo4.shared.controller;

import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.edu.grupo4.base.dto.CatalogosResponse;
import pe.edu.grupo4.base.entity.Docente;
import pe.edu.grupo4.base.repository.CursoRepository;
import pe.edu.grupo4.base.repository.DocenteRepository;
import pe.edu.grupo4.base.repository.SedeRepository;

@RestController
@RequestMapping("/api/v1/catalogos")
@RequiredArgsConstructor
public class CatalogoController {
    private final DocenteRepository docentes;
    private final CursoRepository cursos;
    private final SedeRepository sedes;

    @GetMapping
    public CatalogosResponse listar() {
        return new CatalogosResponse(
                docentes.findAll().stream()
                        .filter(docente -> docente.getEstado() == Docente.EstadoDocente.ACTIVO)
                        .map(docente -> new CatalogosResponse.DocenteOption(
                                docente.getId(),
                                docente.getNombreCompleto(),
                                docente.getEspecialidad()))
                        .toList(),
                cursos.findAll().stream()
                        .map(curso -> new CatalogosResponse.CursoOption(
                                curso.getId(),
                                curso.getNombre(),
                                curso.getEspecialidadRequerida()))
                        .toList(),
                sedes.findAll().stream()
                        .map(sede -> new CatalogosResponse.SedeOption(
                                sede.getId(),
                                sede.getNombre()))
                        .toList(),
                List.of(new CatalogosResponse.PeriodoOption("2026-2", "2026-2")));
    }
}
