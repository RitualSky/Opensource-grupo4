package pe.edu.grupo4.carga.service;

import java.util.List;
import pe.edu.grupo4.carga.dto.SilaboEstadoRequest;
import pe.edu.grupo4.carga.dto.SilaboRequest;
import pe.edu.grupo4.carga.dto.SilaboResponse;

public interface SilaboService {
    List<SilaboResponse> listar(String ciclo, String estado);

    SilaboResponse crear(SilaboRequest request);

    SilaboResponse cambiarEstado(Long id, SilaboEstadoRequest request);
}
