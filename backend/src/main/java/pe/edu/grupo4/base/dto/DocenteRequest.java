package pe.edu.grupo4.base.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import pe.edu.grupo4.base.entity.Docente;

public record DocenteRequest(
        @NotBlank @Size(max = 120) String nombres,
        @NotBlank @Size(max = 120) String apellidos,
        @NotBlank @Email @Size(max = 180) String correo,
        @NotBlank @Size(max = 120) String especialidad,
        boolean modalidadTiempoParcial,
        @NotNull @Positive Integer maxHorasSemanales,
        @NotNull Docente.EstadoDocente estado) {
}
