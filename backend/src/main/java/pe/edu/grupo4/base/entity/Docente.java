package pe.edu.grupo4.base.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "docentes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Docente {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String nombres;

    @Column(nullable = false, length = 120)
    private String apellidos;

    @Column(nullable = false, unique = true, length = 180)
    private String correo;

    @Column(nullable = false, length = 120)
    private String especialidad;

    @Column(name = "modalidad_tiempo_parcial", nullable = false)
    private boolean modalidadTiempoParcial;

    @Column(name = "max_horas_semanales", nullable = false)
    private int maxHorasSemanales;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoDocente estado = EstadoDocente.ACTIVO;

    public String getNombreCompleto() {
        return nombres + " " + apellidos;
    }

    public enum EstadoDocente {
        ACTIVO,
        INACTIVO
    }
}
