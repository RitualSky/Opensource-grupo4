package pe.edu.grupo4.carga.dto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.DayOfWeek;
import java.time.LocalTime;

public record CargaAcademicaRequest(
        @NotBlank @Size(max = 20) String cicloAcademico,
        @NotNull @Positive Long docenteId,
        @NotNull @Positive Long cursoId,
        @NotBlank @Size(max = 20) String seccion,
        @NotNull @Positive Long sedeId,
        @NotNull DayOfWeek diaSemana,
        @NotNull LocalTime horaInicio,
        @NotNull LocalTime horaFin) {
}
