package pe.edu.grupo4.carga.service;

import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.grupo4.base.entity.Docente;
import pe.edu.grupo4.base.repository.DocenteRepository;
import pe.edu.grupo4.carga.auditoria.service.AuditoriaService;
import pe.edu.grupo4.carga.dto.CargaAcademicaRequest;
import pe.edu.grupo4.carga.dto.ReemplazoRequest;
import pe.edu.grupo4.carga.dto.ReemplazoResponse;
import pe.edu.grupo4.carga.entity.CargaAcademica;
import pe.edu.grupo4.carga.entity.ReemplazoContingencia;
import pe.edu.grupo4.carga.mapper.CargaAcademicaMapper;
import pe.edu.grupo4.carga.repository.CargaAcademicaRepository;
import pe.edu.grupo4.carga.repository.ReemplazoContingenciaRepository;
import pe.edu.grupo4.shared.exception.ConflictoNegocioException;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;
import pe.edu.grupo4.shared.exception.SolicitudInvalidaException;

@Service
@RequiredArgsConstructor
@Transactional
public class ReemplazoServiceImpl implements ReemplazoService {
    private final ReemplazoContingenciaRepository reemplazos;
    private final CargaAcademicaRepository cargas;
    private final DocenteRepository docentes;
    private final CargaAcademicaService cargaService;
    private final AuditoriaService auditoria;

    @Override
    @Transactional(readOnly = true)
    public List<ReemplazoResponse> listar() {
        return reemplazos.findAllByOrderByFechaDesc().stream().map(this::toResponse).toList();
    }

    @Override
    public ReemplazoResponse crear(ReemplazoRequest request) {
        CargaAcademica carga = buscarCarga(request.cargaId());
        if (carga.getEstado() != CargaAcademica.EstadoCarga.ACTIVA) {
            throw new ConflictoNegocioException("No se puede reemplazar una carga anulada");
        }
        if (request.fecha().getDayOfWeek() != carga.getDiaSemana()) {
            throw new SolicitudInvalidaException(
                    "La fecha de contingencia debe coincidir con el día semanal de la carga");
        }

        Docente reemplazante = docentes.findById(request.docenteReemplazoId())
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe el docente " + request.docenteReemplazoId()));
        if (reemplazante.getId().equals(carga.getDocente().getId())) {
            throw new ConflictoNegocioException("El docente titular no puede reemplazarse a sí mismo");
        }
        if (reemplazante.getEstado() != Docente.EstadoDocente.ACTIVO) {
            throw new ConflictoNegocioException("El docente reemplazante no está activo");
        }

        CargaAcademicaRequest asignacionTemporal = new CargaAcademicaRequest(
                carga.getCicloAcademico(),
                reemplazante.getId(),
                carga.getCurso().getId(),
                carga.getSeccion(),
                carga.getSede().getId(),
                carga.getDiaSemana(),
                carga.getHoraInicio(),
                carga.getHoraFin());
        cargaService.validarNuevaAsignacion(asignacionTemporal);
        validarAusenciaDuplicada(request, carga);

        ReemplazoContingencia reemplazo = new ReemplazoContingencia(
                null,
                carga,
                carga.getDocente(),
                reemplazante,
                request.fecha(),
                request.motivo().trim(),
                ReemplazoContingencia.Estado.REGISTRADO);
        ReemplazoContingencia guardado = reemplazos.save(reemplazo);
        auditoria.registrar("REEMPLAZO", guardado.getId(), "REGISTRADO",
                "Se registró el reemplazo para la carga " + carga.getId()
                        + " el " + request.fecha());
        return toResponse(guardado);
    }

    @Override
    public ReemplazoResponse confirmar(Long id) {
        ReemplazoContingencia reemplazo = buscar(id);
        if (reemplazo.getEstado() != ReemplazoContingencia.Estado.REGISTRADO) {
            throw new ConflictoNegocioException("Solo se puede confirmar un reemplazo registrado");
        }
        reemplazo.setEstado(ReemplazoContingencia.Estado.CONFIRMADO);
        ReemplazoContingencia guardado = reemplazos.save(reemplazo);
        auditoria.registrar("REEMPLAZO", id, "CONFIRMADO",
                "El docente reemplazante confirmó la contingencia");
        return toResponse(guardado);
    }

    @Override
    public ReemplazoResponse descartar(Long id) {
        ReemplazoContingencia reemplazo = buscar(id);
        if (reemplazo.getEstado() != ReemplazoContingencia.Estado.REGISTRADO) {
            throw new ConflictoNegocioException("Solo se puede descartar un reemplazo registrado");
        }
        reemplazo.setEstado(ReemplazoContingencia.Estado.DESCARTADO);
        ReemplazoContingencia guardado = reemplazos.save(reemplazo);
        auditoria.registrar("REEMPLAZO", id, "DESCARTADO",
                "Se descartó la solicitud de reemplazo");
        return toResponse(guardado);
    }

    private void validarAusenciaDuplicada(ReemplazoRequest request, CargaAcademica carga) {
        boolean conflict = reemplazos.findByFechaAndDocenteReemplazoIdAndEstadoNot(
                        request.fecha(),
                        request.docenteReemplazoId(),
                        ReemplazoContingencia.Estado.DESCARTADO)
                .stream()
                .anyMatch(existing -> {
                    CargaAcademica otra = existing.getCarga();
                    return request.fecha().equals(existing.getFecha())
                            && requestOverlap(carga, otra);
                });
        if (conflict) {
            throw new ConflictoNegocioException(
                    "El docente ya tiene un reemplazo asignado en un horario incompatible ese día");
        }
    }

    private boolean requestOverlap(CargaAcademica first, CargaAcademica second) {
        boolean overlaps = first.getHoraInicio().isBefore(second.getHoraFin())
                && first.getHoraFin().isAfter(second.getHoraInicio());
        if (overlaps) {
            return true;
        }
        if (first.getSede().getId().equals(second.getSede().getId())) {
            return false;
        }
        long gap = first.getHoraFin().isBefore(second.getHoraInicio())
                ? java.time.Duration.between(first.getHoraFin(), second.getHoraInicio()).toMinutes()
                : java.time.Duration.between(second.getHoraFin(), first.getHoraInicio()).toMinutes();
        return gap < 60;
    }

    private CargaAcademica buscarCarga(Long id) {
        return cargas.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe la carga " + id));
    }

    private ReemplazoContingencia buscar(Long id) {
        return reemplazos.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe el reemplazo " + id));
    }

    private ReemplazoResponse toResponse(ReemplazoContingencia reemplazo) {
        CargaAcademica carga = reemplazo.getCarga();
        int hours = carga.getCurso().getHorasSemanales();
        return new ReemplazoResponse(
                reemplazo.getId(),
                CargaAcademicaMapper.toResponse(carga, hours),
                persona(reemplazo.getDocenteOriginal()),
                persona(reemplazo.getDocenteReemplazo()),
                reemplazo.getFecha(),
                reemplazo.getMotivo(),
                reemplazo.getEstado());
    }

    private ReemplazoResponse.PersonaResponse persona(Docente docente) {
        return new ReemplazoResponse.PersonaResponse(
                docente.getId(),
                docente.getNombres(),
                docente.getApellidos(),
                docente.getEspecialidad());
    }
}
