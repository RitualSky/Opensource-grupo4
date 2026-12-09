package pe.edu.grupo4.base.dto;

public record CursoResponse(
        Long id,
        String codigo,
        String nombre,
        String especialidadRequerida,
        int horasSemanales) {
}
