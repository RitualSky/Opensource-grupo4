package pe.edu.grupo4.base.service;

import java.util.List;
import pe.edu.grupo4.base.dto.DisponibilidadRequest;
import pe.edu.grupo4.base.dto.DisponibilidadResponse;

public interface DisponibilidadService {
    List<DisponibilidadResponse> listar(String cicloAcademico, Long docenteId);
    DisponibilidadResponse obtener(Long id);
    DisponibilidadResponse crear(DisponibilidadRequest request);
    DisponibilidadResponse actualizar(Long id, DisponibilidadRequest request);
    void eliminar(Long id);
}
