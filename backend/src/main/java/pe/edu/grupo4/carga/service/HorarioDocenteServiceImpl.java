package pe.edu.grupo4.carga.service;

import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.grupo4.base.entity.Docente;
import pe.edu.grupo4.base.repository.DocenteRepository;
import pe.edu.grupo4.carga.dto.CargaAcademicaResponse;
import pe.edu.grupo4.carga.dto.HorarioDocenteResponse;
import pe.edu.grupo4.carga.entity.CargaAcademica;
import pe.edu.grupo4.carga.mapper.CargaAcademicaMapper;
import pe.edu.grupo4.carga.repository.CargaAcademicaRepository;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;
import pe.edu.grupo4.shared.exception.SolicitudInvalidaException;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class HorarioDocenteServiceImpl implements HorarioDocenteService {
    private final DocenteRepository docentes;
    private final CargaAcademicaRepository cargas;

    @Override
    public HorarioDocenteResponse obtener(Long docenteId, String cicloAcademico) {
        if (cicloAcademico == null || cicloAcademico.isBlank()) {
            throw new SolicitudInvalidaException("El ciclo académico es obligatorio");
        }
        Docente docente = docentes.findById(docenteId)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe el docente " + docenteId));
        List<CargaAcademica> cargasDocente = cargas
                .findByDocenteIdAndCicloAcademicoAndEstadoOrderByDiaSemanaAscHoraInicioAsc(
                        docenteId,
                        cicloAcademico,
                        CargaAcademica.EstadoCarga.ACTIVA);
        int horas = cargasDocente.stream()
                .mapToInt(carga -> carga.getCurso().getHorasSemanales())
                .sum();
        List<CargaAcademicaResponse> responses = cargasDocente.stream()
                .map(carga -> CargaAcademicaMapper.toResponse(carga, horas))
                .toList();
        return new HorarioDocenteResponse(
                docente.getId(),
                docente.getNombreCompleto(),
                cicloAcademico,
                horas,
                responses);
    }
}
