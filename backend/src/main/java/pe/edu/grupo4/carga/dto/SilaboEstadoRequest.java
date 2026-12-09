package pe.edu.grupo4.carga.dto;

import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;
import pe.edu.grupo4.carga.entity.Silabo;

public record SilaboEstadoRequest(
        @NotNull Silabo.EstadoAprobacion estado,
        @Size(max = 2000) String observaciones) {
}
