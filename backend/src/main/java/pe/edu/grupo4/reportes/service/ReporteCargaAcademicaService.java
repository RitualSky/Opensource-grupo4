package pe.edu.grupo4.reportes.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import pe.edu.grupo4.carga.dto.CargaAcademicaResponse;
import pe.edu.grupo4.carga.service.CargaAcademicaService;
import pe.edu.grupo4.reportes.dto.ReporteCargaAcademicaResponse;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReporteCargaAcademicaService {
    private final CargaAcademicaService cargas;

    public List<ReporteCargaAcademicaResponse> generar(String ciclo, Long sedeId, Long docenteId) {
        return cargas.listar(ciclo, sedeId, docenteId).stream()
                .collect(Collectors.groupingBy(c -> new Clave(c.cicloAcademico(), c.sedeId(), c.sede(), c.docenteId(), c.docente())))
                .entrySet().stream()
                .map(entry -> resumir(entry.getKey(), entry.getValue()))
                .sorted(Comparator.comparing(ReporteCargaAcademicaResponse::cicloAcademico)
                        .thenComparing(ReporteCargaAcademicaResponse::sede)
                        .thenComparing(ReporteCargaAcademicaResponse::docente))
                .toList();
    }

    private ReporteCargaAcademicaResponse resumir(Clave clave, List<CargaAcademicaResponse> registros) {
        long horas = registros.stream().mapToLong(CargaAcademicaResponse::horasSemanales).sum();
        return new ReporteCargaAcademicaResponse(clave.ciclo(), clave.sedeId(), clave.sede(),
                clave.docenteId(), clave.docente(), registros.size(), horas);
    }

    private record Clave(String ciclo, Long sedeId, String sede, Long docenteId, String docente) {}
}
