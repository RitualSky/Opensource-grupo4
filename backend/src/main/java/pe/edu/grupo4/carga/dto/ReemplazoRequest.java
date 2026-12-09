package pe.edu.grupo4.carga.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ReemplazoRequest(
        @NotNull @Positive Long cargaId,
        @NotNull @Positive Long docenteReemplazoId,
        @NotNull LocalDate fecha,
        @NotBlank @Size(max = 255) String motivo) {
}
