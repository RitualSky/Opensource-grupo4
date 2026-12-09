package pe.edu.grupo4.carga.service;

import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.grupo4.base.entity.Curso;
import pe.edu.grupo4.base.entity.Docente;
import pe.edu.grupo4.base.repository.CursoRepository;
import pe.edu.grupo4.base.repository.DocenteRepository;
import pe.edu.grupo4.carga.auditoria.service.AuditoriaService;
import pe.edu.grupo4.carga.dto.SilaboEstadoRequest;
import pe.edu.grupo4.carga.dto.SilaboRequest;
import pe.edu.grupo4.carga.dto.SilaboResponse;
import pe.edu.grupo4.carga.entity.Silabo;
import pe.edu.grupo4.carga.repository.SilaboRepository;
import pe.edu.grupo4.shared.exception.ConflictoNegocioException;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;
import pe.edu.grupo4.shared.exception.SolicitudInvalidaException;

@Service
@RequiredArgsConstructor
@Transactional
public class SilaboServiceImpl implements SilaboService {
    private final SilaboRepository silabos;
    private final CursoRepository cursos;
    private final DocenteRepository docentes;
    private final AuditoriaService auditoria;

    @Override
    @Transactional(readOnly = true)
    public List<SilaboResponse> listar(String ciclo, String estado) {
        Silabo.EstadoAprobacion parsedState = parseState(estado);
        List<Silabo> items;
        if (ciclo != null && parsedState != null) {
            items = silabos.findByCicloAcademicoAndEstadoAprobacionOrderByFechaActualizacionDesc(
                    ciclo, parsedState);
        } else if (ciclo != null) {
            items = silabos.findByCicloAcademicoOrderByFechaActualizacionDesc(ciclo);
        } else if (parsedState != null) {
            items = silabos.findByEstadoAprobacionOrderByFechaActualizacionDesc(parsedState);
        } else {
            items = silabos.findAllByOrderByFechaActualizacionDesc();
        }
        return items.stream().map(this::toResponse).toList();
    }

    @Override
    public SilaboResponse crear(SilaboRequest request) {
        Curso curso = cursos.findById(request.cursoId())
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe el curso " + request.cursoId()));
        Docente docente = docentes.findById(request.docenteId())
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe el docente " + request.docenteId()));
        if (docente.getEstado() != Docente.EstadoDocente.ACTIVO) {
            throw new ConflictoNegocioException("No se puede registrar un sílabo para un docente inactivo");
        }

        Silabo silabo = new Silabo(
                null,
                request.cicloAcademico().trim(),
                curso,
                docente,
                request.version().trim(),
                request.urlDocumento(),
                Silabo.EstadoAprobacion.PENDIENTE,
                request.observaciones(),
                Instant.now());
        Silabo guardado = silabos.save(silabo);
        auditoria.registrar("SILABO", guardado.getId(), "REGISTRADO",
                "Se registró el sílabo " + curso.getCodigo() + " versión " + silabo.getVersion());
        return toResponse(guardado);
    }

    @Override
    public SilaboResponse cambiarEstado(Long id, SilaboEstadoRequest request) {
        Silabo silabo = silabos.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe el sílabo " + id));
        Silabo.EstadoAprobacion previous = silabo.getEstadoAprobacion();
        Silabo.EstadoAprobacion next = request.estado();

        if (previous == Silabo.EstadoAprobacion.APROBADO) {
            throw new ConflictoNegocioException("Un sílabo aprobado no puede cambiar de estado");
        }
        if (next == Silabo.EstadoAprobacion.OBSERVADO
                && (request.observaciones() == null || request.observaciones().isBlank())) {
            throw new SolicitudInvalidaException("Es obligatorio indicar las observaciones del sílabo");
        }
        if (previous == Silabo.EstadoAprobacion.PENDIENTE
                && next == Silabo.EstadoAprobacion.PENDIENTE) {
            throw new ConflictoNegocioException("El sílabo ya está pendiente de revisión");
        }

        silabo.setEstadoAprobacion(next);
        silabo.setObservaciones(request.observaciones());
        silabo.setFechaActualizacion(Instant.now());
        Silabo guardado = silabos.save(silabo);
        auditoria.registrar("SILABO", id, next.name(),
                "El estado cambió de " + previous + " a " + next
                        + (request.observaciones() == null || request.observaciones().isBlank()
                                ? "" : ": " + request.observaciones().trim()));
        return toResponse(guardado);
    }

    private Silabo.EstadoAprobacion parseState(String state) {
        if (state == null || state.isBlank()) {
            return null;
        }
        try {
            return Silabo.EstadoAprobacion.valueOf(state.trim().toUpperCase(java.util.Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            throw new SolicitudInvalidaException("Estado de sílabo inválido: " + state);
        }
    }

    private SilaboResponse toResponse(Silabo silabo) {
        return new SilaboResponse(
                silabo.getId(),
                silabo.getCicloAcademico(),
                new SilaboResponse.CursoResumen(
                        silabo.getCurso().getId(),
                        silabo.getCurso().getNombre()),
                new SilaboResponse.DocenteResumen(
                        silabo.getDocente().getId(),
                        silabo.getDocente().getNombres(),
                        silabo.getDocente().getApellidos()),
                silabo.getVersion(),
                silabo.getUrlDocumento(),
                silabo.getEstadoAprobacion(),
                silabo.getObservaciones(),
                silabo.getFechaActualizacion());
    }
}
