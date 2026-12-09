package pe.edu.grupo4.carga.auditoria.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "auditoria", indexes = {
        @Index(name = "idx_auditoria_entidad_fecha", columnList = "tipo_entidad,entidad_id,fecha")
})
@Getter
@Setter
@NoArgsConstructor
public class Auditoria {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tipo_entidad", nullable = false, length = 40)
    private String tipoEntidad;

    @Column(name = "entidad_id", nullable = false)
    private Long entidadId;

    @Column(nullable = false, length = 40)
    private String accion;

    @Column(nullable = false, length = 1000)
    private String descripcion;

    @Column(nullable = false)
    private Instant fecha = Instant.now();

    public Auditoria(String tipoEntidad, Long entidadId, String accion, String descripcion) {
        this.tipoEntidad = tipoEntidad;
        this.entidadId = entidadId;
        this.accion = accion;
        this.descripcion = descripcion;
        this.fecha = Instant.now();
    }
}
