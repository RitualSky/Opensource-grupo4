package pe.edu.grupo4.base.dto;

import pe.edu.grupo4.base.entity.Docente;

public record DocenteResponse(
        Long id,
        String nombres,
        String apellidos,
        String nombreCompleto,
        String correo,
        String especialidad,
        boolean modalidadTiempoParcial,
        int maxHorasSemanales,
        Docente.EstadoDocente estado) {
}
