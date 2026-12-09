package pe.edu.grupo4.carga.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.URL;

public record SilaboRequest(
        @NotBlank @Size(max = 20) String cicloAcademico,
        @NotNull @Positive Long cursoId,
        @NotNull @Positive Long docenteId,
        @NotBlank @Size(max = 30) String version,
        @URL @Size(max = 255) String urlDocumento,
        @Size(max = 2000) String observaciones) {
}
