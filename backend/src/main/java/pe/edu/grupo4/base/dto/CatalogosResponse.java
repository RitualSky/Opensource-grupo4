package pe.edu.grupo4.base.dto;

import java.util.List;

public record CatalogosResponse(
        List<DocenteOption> docentes,
        List<CursoOption> cursos,
        List<SedeOption> sedes,
        List<PeriodoOption> ciclos) {
    public record DocenteOption(Long id, String nombre, String especialidad) {
    }

    public record CursoOption(Long id, String nombre, String especialidadRequerida) {
    }

    public record SedeOption(Long id, String nombre) {
    }

    public record PeriodoOption(String id, String nombre) {
    }
}
