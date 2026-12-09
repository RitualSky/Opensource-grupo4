package pe.edu.grupo4.base.service;

import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.grupo4.base.dto.CursoRequest;
import pe.edu.grupo4.base.dto.CursoResponse;
import pe.edu.grupo4.base.dto.DocenteRequest;
import pe.edu.grupo4.base.dto.DocenteResponse;
import pe.edu.grupo4.base.dto.SedeRequest;
import pe.edu.grupo4.base.dto.SedeResponse;
import pe.edu.grupo4.base.entity.Curso;
import pe.edu.grupo4.base.entity.Docente;
import pe.edu.grupo4.base.entity.Sede;
import pe.edu.grupo4.base.repository.CursoRepository;
import pe.edu.grupo4.base.repository.DocenteRepository;
import pe.edu.grupo4.base.repository.SedeRepository;
import pe.edu.grupo4.shared.exception.ConflictoNegocioException;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;

@Service
@RequiredArgsConstructor
@Transactional
public class CatalogoServiceImpl implements CatalogoService {
    private final SedeRepository sedes;
    private final DocenteRepository docentes;
    private final CursoRepository cursos;

    @Override
    @Transactional(readOnly = true)
    public List<SedeResponse> listarSedes() {
        return sedes.findAll().stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public SedeResponse obtenerSede(Long id) {
        return toResponse(buscarSede(id));
    }

    @Override
    public SedeResponse crearSede(SedeRequest request) {
        Sede sede = new Sede(null, request.nombre().trim(), request.distrito().trim(), request.direccion().trim());
        return toResponse(sedes.save(sede));
    }

    @Override
    public SedeResponse actualizarSede(Long id, SedeRequest request) {
        Sede sede = buscarSede(id);
        sede.setNombre(request.nombre().trim());
        sede.setDistrito(request.distrito().trim());
        sede.setDireccion(request.direccion().trim());
        return toResponse(sedes.save(sede));
    }

    @Override
    public void eliminarSede(Long id) {
        sedes.delete(buscarSede(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<DocenteResponse> listarDocentes() {
        return docentes.findAll().stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public DocenteResponse obtenerDocente(Long id) {
        return toResponse(buscarDocente(id));
    }

    @Override
    public DocenteResponse crearDocente(DocenteRequest request) {
        validarCorreo(request.correo(), null);
        Docente docente = new Docente(
                null,
                request.nombres().trim(),
                request.apellidos().trim(),
                request.correo().trim(),
                request.especialidad().trim(),
                request.modalidadTiempoParcial(),
                request.maxHorasSemanales(),
                request.estado());
        return toResponse(docentes.save(docente));
    }

    @Override
    public DocenteResponse actualizarDocente(Long id, DocenteRequest request) {
        Docente docente = buscarDocente(id);
        validarCorreo(request.correo(), id);
        docente.setNombres(request.nombres().trim());
        docente.setApellidos(request.apellidos().trim());
        docente.setCorreo(request.correo().trim());
        docente.setEspecialidad(request.especialidad().trim());
        docente.setModalidadTiempoParcial(request.modalidadTiempoParcial());
        docente.setMaxHorasSemanales(request.maxHorasSemanales());
        docente.setEstado(request.estado());
        return toResponse(docentes.save(docente));
    }

    @Override
    public void eliminarDocente(Long id) {
        docentes.delete(buscarDocente(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<CursoResponse> listarCursos() {
        return cursos.findAll().stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CursoResponse obtenerCurso(Long id) {
        return toResponse(buscarCurso(id));
    }

    @Override
    public CursoResponse crearCurso(CursoRequest request) {
        validarCodigo(request.codigo(), null);
        Curso curso = new Curso(
                null,
                request.codigo().trim(),
                request.nombre().trim(),
                request.especialidadRequerida().trim(),
                request.horasSemanales());
        return toResponse(cursos.save(curso));
    }

    @Override
    public CursoResponse actualizarCurso(Long id, CursoRequest request) {
        Curso curso = buscarCurso(id);
        validarCodigo(request.codigo(), id);
        curso.setCodigo(request.codigo().trim());
        curso.setNombre(request.nombre().trim());
        curso.setEspecialidadRequerida(request.especialidadRequerida().trim());
        curso.setHorasSemanales(request.horasSemanales());
        return toResponse(cursos.save(curso));
    }

    @Override
    public void eliminarCurso(Long id) {
        cursos.delete(buscarCurso(id));
    }

    private Sede buscarSede(Long id) {
        return sedes.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe la sede " + id));
    }

    private Docente buscarDocente(Long id) {
        return docentes.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe el docente " + id));
    }

    private Curso buscarCurso(Long id) {
        return cursos.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe el curso " + id));
    }

    private void validarCorreo(String correo, Long excludedId) {
        boolean duplicate = excludedId == null
                ? docentes.existsByCorreoIgnoreCase(correo.trim())
                : docentes.existsByCorreoIgnoreCaseAndIdNot(correo.trim(), excludedId);
        if (duplicate) {
            throw new ConflictoNegocioException("Ya existe un docente con el correo " + correo);
        }
    }

    private void validarCodigo(String codigo, Long excludedId) {
        boolean duplicate = excludedId == null
                ? cursos.existsByCodigoIgnoreCase(codigo.trim())
                : cursos.existsByCodigoIgnoreCaseAndIdNot(codigo.trim(), excludedId);
        if (duplicate) {
            throw new ConflictoNegocioException("Ya existe un curso con el código " + codigo);
        }
    }

    private SedeResponse toResponse(Sede sede) {
        return new SedeResponse(sede.getId(), sede.getNombre(), sede.getDistrito(), sede.getDireccion());
    }

    private DocenteResponse toResponse(Docente docente) {
        return new DocenteResponse(
                docente.getId(),
                docente.getNombres(),
                docente.getApellidos(),
                docente.getNombreCompleto(),
                docente.getCorreo(),
                docente.getEspecialidad(),
                docente.isModalidadTiempoParcial(),
                docente.getMaxHorasSemanales(),
                docente.getEstado());
    }

    private CursoResponse toResponse(Curso curso) {
        return new CursoResponse(
                curso.getId(),
                curso.getCodigo(),
                curso.getNombre(),
                curso.getEspecialidadRequerida(),
                curso.getHorasSemanales());
    }
}
