package co.reparto.pedidos.evidencia;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "outbox_eventos")
public class EventoOutbox {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "evidencia_id", nullable = false, unique = true)
    private Long evidenciaId;

    @Column(name = "creado_en", nullable = false)
    private Instant creadoEn = Instant.now();

    @Column(name = "publicado_en")
    private Instant publicadoEn;

    protected EventoOutbox() {
    }

    public EventoOutbox(Long evidenciaId) {
        this.evidenciaId = evidenciaId;
    }

    public Long getId() {
        return id;
    }

    public Long getEvidenciaId() {
        return evidenciaId;
    }

    public void marcarPublicado() {
        publicadoEn = Instant.now();
    }

    public boolean estaPublicado() {
        return publicadoEn != null;
    }
}
