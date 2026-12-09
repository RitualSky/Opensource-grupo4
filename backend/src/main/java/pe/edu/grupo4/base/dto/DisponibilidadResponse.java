package pe.edu.grupo4.base.dto;

import java.time.DayOfWeek;
import java.time.LocalTime;

public record DisponibilidadResponse(
        Long id,
        String cicloAcademico,
        Long docenteId,
        String docente,
        DayOfWeek diaSemana,
        LocalTime horaInicio,
        LocalTime horaFin,
        Long sedeId,
        String sede) {
}
