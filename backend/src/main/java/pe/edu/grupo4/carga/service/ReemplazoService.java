package pe.edu.grupo4.carga.service;

import java.util.List;
import pe.edu.grupo4.carga.dto.ReemplazoRequest;
import pe.edu.grupo4.carga.dto.ReemplazoResponse;

public interface ReemplazoService {
    List<ReemplazoResponse> listar();

    ReemplazoResponse crear(ReemplazoRequest request);

    ReemplazoResponse confirmar(Long id);

    ReemplazoResponse descartar(Long id);
}
