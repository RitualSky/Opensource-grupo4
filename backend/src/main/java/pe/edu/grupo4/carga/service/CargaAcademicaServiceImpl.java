package pe.edu.grupo4.carga.service;

import java.time.Duration;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.grupo4.base.entity.Curso;
import pe.edu.grupo4.base.entity.DisponibilidadDocente;
import pe.edu.grupo4.base.entity.Docente;
import pe.edu.grupo4.base.entity.Sede;
import pe.edu.grupo4.base.repository.CursoRepository;
import pe.edu.grupo4.base.repository.DisponibilidadDocenteRepository;
import pe.edu.grupo4.base.repository.DocenteRepository;
import pe.edu.grupo4.base.repository.SedeRepository;
import pe.edu.grupo4.carga.dto.CargaAcademicaRequest;
import pe.edu.grupo4.carga.dto.CargaAcademicaAgrupadaResponse;
import pe.edu.grupo4.carga.dto.CargaAcademicaResponse;
import pe.edu.grupo4.carga.auditoria.service.AuditoriaService;
import pe.edu.grupo4.carga.entity.CargaAcademica;
import pe.edu.grupo4.carga.mapper.CargaAcademicaMapper;
import pe.edu.grupo4.carga.repository.CargaAcademicaRepository;
import pe.edu.grupo4.shared.exception.ConflictoNegocioException;
import pe.edu.grupo4.shared.exception.CruceHorarioException;
import pe.edu.grupo4.shared.exception.DocenteNoDisponibleException;
import pe.edu.grupo4.shared.exception.EspecialidadNoCompatibleException;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;
import pe.edu.grupo4.shared.exception.SolicitudInvalidaException;
import pe.edu.grupo4.shared.exception.TopeHorasExcedidoException;
import pe.edu.grupo4.shared.exception.TrasladoInsuficienteException;

@Service
@RequiredArgsConstructor
@Transactional
public class CargaAcademicaServiceImpl implements CargaAcademicaService {
    private static final long MINUTOS_TRASLADO = 60;
    private static final int MAX_HORAS_SEMANALES_PREDETERMINADO = 20;

    private final CargaAcademicaRepository cargas;
    private final DocenteRepository docentes;
    private final CursoRepository cursos;
    private final SedeRepository sedes;
    private final DisponibilidadDocenteRepository disponibilidades;
    private final AuditoriaService auditoria;

    @Override
    public CargaAcademicaResponse crear(CargaAcademicaRequest request) {
        CargaAcademica carga = from(request);
        validar(carga, null);
        CargaAcademica guardada = cargas.save(carga);
        auditoria.registrar("CARGA", guardada.getId(), "CREADA",
                "Se registró la carga " + guardada.getCurso().getCodigo()
                        + " sección " + guardada.getSeccion());
        return toDto(guardada);
    }

    @Override
    public CargaAcademicaResponse actualizar(Long id, CargaAcademicaRequest request) {
        CargaAcademica existente = buscar(id);
        if (existente.getEstado() != CargaAcademica.EstadoCarga.ACTIVA) {
            throw new ConflictoNegocioException("No se puede editar una carga anulada");
        }

        CargaAcademica carga = from(request);
        carga.setId(id);
        validar(carga, id);
        CargaAcademica actualizada = cargas.save(carga);
        auditoria.registrar("CARGA", id, "ACTUALIZADA",
                "Se actualizó la programación de " + actualizada.getCurso().getCodigo());
        return toDto(actualizada);
    }

    @Override
    @Transactional(readOnly = true)
    public CargaAcademicaResponse obtener(Long id) {
        return toDto(buscar(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<CargaAcademicaResponse> listar(String ciclo, Long sedeId, Long docenteId) {
        return cargas.findByEstado(CargaAcademica.EstadoCarga.ACTIVA).stream()
                .filter(carga -> ciclo == null || carga.getCicloAcademico().equals(ciclo))
                .filter(carga -> sedeId == null || carga.getSede().getId().equals(sedeId))
                .filter(carga -> docenteId == null || carga.getDocente().getId().equals(docenteId))
                .map(this::toDto)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CargaAcademicaAgrupadaResponse> listarAgrupada(
            String ciclo, Long sedeId, Long docenteId) {
        Map<GrupoKey, List<CargaAcademica>> grupos = cargas
                .findByEstado(CargaAcademica.EstadoCarga.ACTIVA).stream()
                .filter(carga -> ciclo == null || carga.getCicloAcademico().equals(ciclo))
                .filter(carga -> sedeId == null || carga.getSede().getId().equals(sedeId))
                .filter(carga -> docenteId == null || carga.getDocente().getId().equals(docenteId))
                .collect(Collectors.groupingBy(carga -> new GrupoKey(
                        carga.getCicloAcademico(),
                        carga.getSede().getId(),
                        carga.getDocente().getId())));

        return grupos.entrySet().stream()
                .map(entry -> {
                    List<CargaAcademica> cargasGrupo = entry.getValue();
                    CargaAcademica primera = cargasGrupo.get(0);
                    int horas = cargasGrupo.stream()
                            .mapToInt(carga -> carga.getCurso().getHorasSemanales())
                            .sum();
                    return new CargaAcademicaAgrupadaResponse(
                            primera.getCicloAcademico(),
                            primera.getSede().getId(),
                            primera.getSede().getNombre(),
                            primera.getDocente().getId(),
                            primera.getDocente().getNombreCompleto(),
                            horas,
                            cargasGrupo.stream()
                                    .sorted(Comparator.comparing(CargaAcademica::getDiaSemana)
                                            .thenComparing(CargaAcademica::getHoraInicio))
                                    .map(carga -> CargaAcademicaMapper.toResponse(carga, horas))
                                    .toList());
                })
                .sorted(Comparator.comparing(CargaAcademicaAgrupadaResponse::cicloAcademico)
                        .thenComparing(CargaAcademicaAgrupadaResponse::sede)
                        .thenComparing(CargaAcademicaAgrupadaResponse::docente))
                .toList();
    }

    @Override
    public void anular(Long id) {
        CargaAcademica carga = buscar(id);
        carga.setEstado(CargaAcademica.EstadoCarga.ANULADA);
        cargas.save(carga);
        auditoria.registrar("CARGA", id, "ANULADA",
                "Se anuló la carga " + carga.getCurso().getCodigo()
                        + " sección " + carga.getSeccion());
    }

    @Override
    @Transactional(readOnly = true)
    public void validarNuevaAsignacion(CargaAcademicaRequest request) {
        validar(from(request), null);
    }

    private CargaAcademica buscar(Long id) {
        return cargas.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe la carga académica " + id));
    }

    private CargaAcademica from(CargaAcademicaRequest request) {
        if (!request.horaFin().isAfter(request.horaInicio())) {
            throw new SolicitudInvalidaException("La hora fin debe ser posterior a la hora inicio");
        }

        Docente docente = docentes.findById(request.docenteId())
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe el docente " + request.docenteId()));
        Curso curso = cursos.findById(request.cursoId())
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe el curso " + request.cursoId()));
        Sede sede = sedes.findById(request.sedeId())
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe la sede " + request.sedeId()));

        return CargaAcademicaMapper.toEntity(request, docente, curso, sede);
    }

    private void validar(CargaAcademica carga, Long excludedId) {
        Docente docente = carga.getDocente();
        validarEspecialidad(carga);

        List<CargaAcademica> cargasDelDia = cargas.findByDocenteIdAndEstado(
                        docente.getId(), CargaAcademica.EstadoCarga.ACTIVA)
                .stream()
                .filter(existente -> existente.getEstado() == CargaAcademica.EstadoCarga.ACTIVA)
                .filter(existente -> excludedId == null || !existente.getId().equals(excludedId))
                .filter(existente -> existente.getCicloAcademico().equals(carga.getCicloAcademico()))
                .filter(existente -> existente.getDiaSemana() == carga.getDiaSemana())
                .toList();

        for (CargaAcademica existente : cargasDelDia) {
            validarCruceYTraslado(carga, existente);
        }

        validarDisponibilidad(carga);
        validarTopeSemanal(carga, excludedId);
    }

    private void validarEspecialidad(CargaAcademica carga) {
        String especialidadDocente = carga.getDocente().getEspecialidad();
        String especialidadCurso = carga.getCurso().getEspecialidadRequerida();
        if (!especialidadDocente.equalsIgnoreCase(especialidadCurso)) {
            throw new EspecialidadNoCompatibleException(
                    "Especialidad incompatible: el curso requiere " + especialidadCurso
                            + " y el docente tiene " + especialidadDocente);
        }
    }

    private void validarCruceYTraslado(CargaAcademica nueva, CargaAcademica existente) {
        boolean cruza = nueva.getHoraInicio().isBefore(existente.getHoraFin())
                && nueva.getHoraFin().isAfter(existente.getHoraInicio());
        if (cruza) {
            throw new CruceHorarioException(
                    "Cruce horario con " + existente.getCurso().getNombre()
                            + " (" + existente.getHoraInicio() + "–" + existente.getHoraFin()
                            + ") en " + existente.getSede().getNombre());
        }

        if (nueva.getSede().getId().equals(existente.getSede().getId())) {
            return;
        }

        long minutosEntreClases = nueva.getHoraFin().compareTo(existente.getHoraInicio()) <= 0
                ? Duration.between(nueva.getHoraFin(), existente.getHoraInicio()).toMinutes()
                : Duration.between(existente.getHoraFin(), nueva.getHoraInicio()).toMinutes();
        if (minutosEntreClases < MINUTOS_TRASLADO) {
            throw new TrasladoInsuficienteException(
                    "Tiempo de traslado insuficiente entre " + nueva.getSede().getNombre()
                            + " y " + existente.getSede().getNombre()
                            + ": se requieren " + MINUTOS_TRASLADO
                            + " minutos y hay " + Math.max(minutosEntreClases, 0) + " minutos");
        }
    }

    private void validarDisponibilidad(CargaAcademica carga) {
        List<DisponibilidadDocente> delCiclo = disponibilidades
                .findByDocenteIdAndCicloAcademicoAndDiaSemana(
                        carga.getDocente().getId(),
                        carga.getCicloAcademico(),
                        carga.getDiaSemana());

        boolean disponible = delCiclo.stream()
                .filter(item -> item.getCicloAcademico().equals(carga.getCicloAcademico()))
                .anyMatch(item -> item.getSede().getId().equals(carga.getSede().getId())
                        && !carga.getHoraInicio().isBefore(item.getHoraInicio())
                        && !carga.getHoraFin().isAfter(item.getHoraFin()));

        if (!disponible) {
            throw new DocenteNoDisponibleException(
                    "Horario fuera de disponibilidad del docente para " + carga.getDiaSemana()
                            + " en " + carga.getSede().getNombre());
        }
    }

    private void validarTopeSemanal(CargaAcademica carga, Long excludedId) {
        double horasAcumuladas = sumarHoras(carga.getDocente().getId(), carga.getCicloAcademico(), excludedId)
                + duration(carga);
        int maximo = carga.getDocente().getMaxHorasSemanales() > 0
                ? carga.getDocente().getMaxHorasSemanales()
                : MAX_HORAS_SEMANALES_PREDETERMINADO;

        if (horasAcumuladas > maximo) {
            throw new TopeHorasExcedidoException(
                    "Se excede el máximo de " + maximo
                            + " horas semanales del docente (resultado: " + horasAcumuladas + ")");
        }
    }

    private double sumarHoras(Long docenteId, String ciclo, Long excludedId) {
        return cargas.findByDocenteIdAndEstado(docenteId, CargaAcademica.EstadoCarga.ACTIVA).stream()
                .filter(carga -> carga.getEstado() == CargaAcademica.EstadoCarga.ACTIVA)
                .filter(carga -> excludedId == null || !carga.getId().equals(excludedId))
                .filter(carga -> carga.getCicloAcademico().equals(ciclo))
                .mapToDouble(this::duration)
                .sum();
    }

    private double duration(CargaAcademica carga) {
        return carga.getCurso().getHorasSemanales();
    }

    private record GrupoKey(String ciclo, Long sedeId, Long docenteId) {
    }

    private CargaAcademicaResponse toDto(CargaAcademica carga) {
        double acumulado = sumarHoras(carga.getDocente().getId(), carga.getCicloAcademico(), carga.getId());
        if (carga.getEstado() == CargaAcademica.EstadoCarga.ACTIVA) {
            acumulado += duration(carga);
        }
        return CargaAcademicaMapper.toResponse(carga, acumulado);
    }
}
