package pe.edu.grupo4.base.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SedeRequest(
        @NotBlank @Size(max = 140) String nombre,
        @NotBlank @Size(max = 120) String distrito,
        @NotBlank @Size(max = 180) String direccion) {
}
