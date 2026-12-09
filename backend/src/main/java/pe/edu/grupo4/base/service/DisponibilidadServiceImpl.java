package pe.edu.grupo4.base.service;

import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.grupo4.base.dto.DisponibilidadRequest;
import pe.edu.grupo4.base.dto.DisponibilidadResponse;
import pe.edu.grupo4.base.entity.DisponibilidadDocente;
import pe.edu.grupo4.base.entity.Docente;
import pe.edu.grupo4.base.entity.Sede;
import pe.edu.grupo4.base.repository.DisponibilidadDocenteRepository;
import pe.edu.grupo4.base.repository.DocenteRepository;
import pe.edu.grupo4.base.repository.SedeRepository;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;
import pe.edu.grupo4.shared.exception.SolicitudInvalidaException;

@Service
@RequiredArgsConstructor
@Transactional
public class DisponibilidadServiceImpl implements DisponibilidadService {
    private final DisponibilidadDocenteRepository disponibilidades;
    private final DocenteRepository docentes;
    private final SedeRepository sedes;

    @Override
    @Transactional(readOnly = true)
    public List<DisponibilidadResponse> listar(String cicloAcademico, Long docenteId) {
        List<DisponibilidadDocente> items;
        if (cicloAcademico != null && docenteId != null) {
            items = disponibilidades.findByDocenteIdAndCicloAcademico(docenteId, cicloAcademico);
        } else if (cicloAcademico != null) {
            items = disponibilidades.findByCicloAcademico(cicloAcademico);
        } else if (docenteId != null) {
            items = disponibilidades.findByDocenteId(docenteId);
        } else {
            items = disponibilidades.findAll();
        }
        return items.stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public DisponibilidadResponse obtener(Long id) {
        return toResponse(buscar(id));
    }

    @Override
    public DisponibilidadResponse crear(DisponibilidadRequest request) {
        validarHorario(request);
        DisponibilidadDocente disponibilidad = new DisponibilidadDocente();
        actualizarDatos(disponibilidad, request);
        return toResponse(disponibilidades.save(disponibilidad));
    }

    @Override
    public DisponibilidadResponse actualizar(Long id, DisponibilidadRequest request) {
        validarHorario(request);
        DisponibilidadDocente disponibilidad = buscar(id);
        actualizarDatos(disponibilidad, request);
        return toResponse(disponibilidades.save(disponibilidad));
    }

    @Override
    public void eliminar(Long id) {
        disponibilidades.delete(buscar(id));
    }

    private void actualizarDatos(DisponibilidadDocente disponibilidad, DisponibilidadRequest request) {
        Docente docente = docentes.findById(request.docenteId())
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe el docente " + request.docenteId()));
        Sede sede = sedes.findById(request.sedeId())
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe la sede " + request.sedeId()));
        disponibilidad.setCicloAcademico(request.cicloAcademico().trim());
        disponibilidad.setDocente(docente);
        disponibilidad.setDiaSemana(request.diaSemana());
        disponibilidad.setHoraInicio(request.horaInicio());
        disponibilidad.setHoraFin(request.horaFin());
        disponibilidad.setSede(sede);
    }

    private void validarHorario(DisponibilidadRequest request) {
        if (!request.horaFin().isAfter(request.horaInicio())) {
            throw new SolicitudInvalidaException("La hora fin debe ser posterior a la hora inicio");
        }
    }

    private DisponibilidadDocente buscar(Long id) {
        return disponibilidades.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe la disponibilidad " + id));
    }

    private DisponibilidadResponse toResponse(DisponibilidadDocente disponibilidad) {
        return new DisponibilidadResponse(
                disponibilidad.getId(),
                disponibilidad.getCicloAcademico(),
                disponibilidad.getDocente().getId(),
                disponibilidad.getDocente().getNombreCompleto(),
                disponibilidad.getDiaSemana(),
                disponibilidad.getHoraInicio(),
                disponibilidad.getHoraFin(),
                disponibilidad.getSede().getId(),
                disponibilidad.getSede().getNombre());
    }
}
