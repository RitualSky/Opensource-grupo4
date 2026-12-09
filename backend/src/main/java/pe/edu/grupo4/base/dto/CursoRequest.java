package pe.edu.grupo4.base.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record CursoRequest(
        @NotBlank @Size(max = 30) String codigo,
        @NotBlank @Size(max = 180) String nombre,
        @NotBlank @Size(max = 120) String especialidadRequerida,
        @NotNull @Positive Integer horasSemanales) {
}
