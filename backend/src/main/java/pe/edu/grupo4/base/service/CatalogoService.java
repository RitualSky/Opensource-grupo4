package pe.edu.grupo4.base.service;

import java.util.List;
import pe.edu.grupo4.base.dto.CursoRequest;
import pe.edu.grupo4.base.dto.CursoResponse;
import pe.edu.grupo4.base.dto.DocenteRequest;
import pe.edu.grupo4.base.dto.DocenteResponse;
import pe.edu.grupo4.base.dto.SedeRequest;
import pe.edu.grupo4.base.dto.SedeResponse;

public interface CatalogoService {
    List<SedeResponse> listarSedes();
    SedeResponse obtenerSede(Long id);
    SedeResponse crearSede(SedeRequest request);
    SedeResponse actualizarSede(Long id, SedeRequest request);
    void eliminarSede(Long id);

    List<DocenteResponse> listarDocentes();
    DocenteResponse obtenerDocente(Long id);
    DocenteResponse crearDocente(DocenteRequest request);
    DocenteResponse actualizarDocente(Long id, DocenteRequest request);
    void eliminarDocente(Long id);

    List<CursoResponse> listarCursos();
    CursoResponse obtenerCurso(Long id);
    CursoResponse crearCurso(CursoRequest request);
    CursoResponse actualizarCurso(Long id, CursoRequest request);
    void eliminarCurso(Long id);
}
