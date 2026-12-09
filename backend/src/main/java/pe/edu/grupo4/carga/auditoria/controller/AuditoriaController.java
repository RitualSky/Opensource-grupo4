package pe.edu.grupo4.carga.auditoria.controller;

import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pe.edu.grupo4.carga.auditoria.dto.AuditoriaResponse;
import pe.edu.grupo4.carga.auditoria.service.AuditoriaService;

@RestController
@RequestMapping("/api/v1/auditoria")
@RequiredArgsConstructor
public class AuditoriaController {
    private final AuditoriaService auditoriaService;

    @GetMapping
    public List<AuditoriaResponse> listar(
            @RequestParam(required = false) String tipoEntidad,
            @RequestParam(required = false) Long entidadId) {
        return auditoriaService.listar(tipoEntidad, entidadId);
    }
}
