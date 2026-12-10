package pe.edu.grupo4.carga.reportes.service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.grupo4.base.entity.Sede;
import pe.edu.grupo4.base.repository.SedeRepository;
import pe.edu.grupo4.carga.dto.ReporteCargaAcademicaResponse;
import pe.edu.grupo4.carga.entity.CargaAcademica;
import pe.edu.grupo4.carga.repository.CargaAcademicaRepository;
import pe.edu.grupo4.shared.exception.RecursoNoEncontradoException;
import pe.edu.grupo4.shared.exception.SolicitudInvalidaException;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReporteServiceImpl implements ReporteService {
    private final CargaAcademicaRepository cargas;
    private final SedeRepository sedes;

    @Override
    public ReporteCargaAcademicaResponse obtenerCargaAcademica(String ciclo, Long sedeId) {
        return obtenerCargaAcademica(ciclo, sedeId, null);
    }

    @Override
    public ReporteCargaAcademicaResponse obtenerCargaAcademica(
            String ciclo,
            Long sedeId,
            Long docenteId) {
        List<CargaAcademica> cargasActivas = cargarActivas(ciclo, sedeId, docenteId);
        String sedeNombre = sedeId == null ? null : buscarSede(sedeId).getNombre();

        List<ReporteCargaAcademicaResponse.DistribucionSede> porSede = cargasActivas.stream()
                .collect(Collectors.groupingBy(carga -> carga.getSede().getId()))
                .entrySet().stream()
                .map(entry -> new ReporteCargaAcademicaResponse.DistribucionSede(
                        entry.getKey(),
                        entry.getValue().get(0).getSede().getNombre(),
                        entry.getValue().size(),
                        sumarHoras(entry.getValue())))
                .sorted(Comparator.comparing(ReporteCargaAcademicaResponse.DistribucionSede::sede))
                .toList();

        List<ReporteCargaAcademicaResponse.DistribucionDocente> porDocente = cargasActivas.stream()
                .collect(Collectors.groupingBy(carga -> carga.getDocente().getId()))
                .entrySet().stream()
                .map(entry -> new ReporteCargaAcademicaResponse.DistribucionDocente(
                        entry.getKey(),
                        entry.getValue().get(0).getDocente().getNombreCompleto(),
                        entry.getValue().size(),
                        sumarHoras(entry.getValue())))
                .sorted(Comparator.comparing(ReporteCargaAcademicaResponse.DistribucionDocente::docente))
                .toList();

        return new ReporteCargaAcademicaResponse(
                ciclo,
                sedeId,
                sedeNombre,
                cargasActivas.size(),
                sumarHoras(cargasActivas),
                porSede,
                porDocente);
    }

    @Override
    public String exportarCargaAcademicaCsv(String ciclo, Long sedeId) {
        return exportarCargaAcademicaCsv(ciclo, sedeId, null);
    }

    @Override
    public String exportarCargaAcademicaCsv(String ciclo, Long sedeId, Long docenteId) {
        StringBuilder csv = new StringBuilder(
                "Ciclo,Sede,Distrito,Docente,Correo,Curso,Codigo,Seccion,Dia,Hora inicio,Hora fin,Horas semanales\r\n");
        for (CargaAcademica carga : cargarActivas(ciclo, sedeId, docenteId)) {
            csv.append(csv(carga.getCicloAcademico())).append(',')
                    .append(csv(carga.getSede().getNombre())).append(',')
                    .append(csv(carga.getSede().getDistrito())).append(',')
                    .append(csv(carga.getDocente().getNombreCompleto())).append(',')
                    .append(csv(carga.getDocente().getCorreo())).append(',')
                    .append(csv(carga.getCurso().getNombre())).append(',')
                    .append(csv(carga.getCurso().getCodigo())).append(',')
                    .append(csv(carga.getSeccion())).append(',')
                    .append(csv(carga.getDiaSemana().name())).append(',')
                    .append(csv(carga.getHoraInicio().toString())).append(',')
                    .append(csv(carga.getHoraFin().toString())).append(',')
                    .append(carga.getCurso().getHorasSemanales()).append("\r\n");
        }
        return csv.toString();
    }

    private List<CargaAcademica> cargarActivas(String ciclo, Long sedeId, Long docenteId) {
        if (ciclo == null || ciclo.isBlank()) {
            throw new SolicitudInvalidaException("El ciclo académico es obligatorio para el reporte");
        }
        if (sedeId != null) {
            buscarSede(sedeId);
        }
        return cargas.findByCicloAcademicoAndEstado(ciclo, CargaAcademica.EstadoCarga.ACTIVA).stream()
                .filter(carga -> sedeId == null || carga.getSede().getId().equals(sedeId))
                .filter(carga -> docenteId == null || carga.getDocente().getId().equals(docenteId))
                .sorted(Comparator.comparing(CargaAcademica::getDiaSemana)
                        .thenComparing(CargaAcademica::getHoraInicio))
                .toList();
    }

    private Sede buscarSede(Long id) {
        return sedes.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe la sede " + id));
    }

    private int sumarHoras(List<CargaAcademica> items) {
        return items.stream().mapToInt(carga -> carga.getCurso().getHorasSemanales()).sum();
    }

    private String csv(String value) {
        String escaped = value == null ? "" : value.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }
}
