package pe.edu.grupo4.carga.service;

import pe.edu.grupo4.carga.dto.HorarioDocenteResponse;

public interface HorarioDocenteService {
    HorarioDocenteResponse obtener(Long docenteId, String cicloAcademico);
}
