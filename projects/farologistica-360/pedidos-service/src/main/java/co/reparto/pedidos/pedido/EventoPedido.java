package co.reparto.pedidos.pedido;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;

@Entity
@Table(
        name = "pedido_eventos",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_pedido_evento_idempotencia",
                columnNames = {"pedido_id", "idempotency_key"}))
public class EventoPedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pedido_id", nullable = false)
    private Pedido pedido;

    @Column(name = "actor_id", nullable = false)
    private String actorId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoPedido estado;

    @Column(name = "idempotency_key", length = 120)
    private String idempotencyKey;

    @Column(name = "creado_en", nullable = false)
    private Instant creadoEn = Instant.now();

    protected EventoPedido() {
    }

    public EventoPedido(Pedido pedido, String actorId, EstadoPedido estado, String idempotencyKey) {
        this.pedido = pedido;
        this.actorId = actorId;
        this.estado = estado;
        this.idempotencyKey = idempotencyKey;
    }

    public String getActorId() {
        return actorId;
    }

    public EstadoPedido getEstado() {
        return estado;
    }

    public Instant getCreadoEn() {
        return creadoEn;
    }
}
