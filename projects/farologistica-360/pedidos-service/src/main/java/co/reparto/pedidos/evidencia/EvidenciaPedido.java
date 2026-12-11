package co.reparto.pedidos.evidencia;

import co.reparto.pedidos.pedido.Pedido;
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
        name = "pedido_evidencias",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_evidencia_pedido_actor_idempotencia",
                columnNames = {"pedido_id", "actor_id", "idempotency_key"}))
public class EvidenciaPedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pedido_id", nullable = false)
    private Pedido pedido;

    @Column(name = "actor_id", nullable = false)
    private String actorId;

    @Column(name = "idempotency_key", nullable = false, length = 120)
    private String idempotencyKey;

    @Column(name = "object_key", nullable = false, unique = true)
    private String objectKey;

    @Column(name = "content_type", nullable = false)
    private String contentType;

    @Column(name = "content_sha256", nullable = false, length = 64)
    private String contentSha256;

    @Column(name = "size_bytes", nullable = false)
    private long sizeBytes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoEvidencia estado = EstadoEvidencia.RECIBIDA;

    @Column(name = "creado_en", nullable = false)
    private Instant creadoEn = Instant.now();

    protected EvidenciaPedido() {
    }

    public EvidenciaPedido(
            Pedido pedido,
            String actorId,
            String idempotencyKey,
            String objectKey,
            String contentType,
            String contentSha256,
            long sizeBytes) {
        this.pedido = pedido;
        this.actorId = actorId;
        this.idempotencyKey = idempotencyKey;
        this.objectKey = objectKey;
        this.contentType = contentType;
        this.contentSha256 = contentSha256;
        this.sizeBytes = sizeBytes;
    }

    public Long getId() {
        return id;
    }

    public String getActorId() {
        return actorId;
    }

    public String getIdempotencyKey() {
        return idempotencyKey;
    }

    public String getObjectKey() {
        return objectKey;
    }

    public String getContentSha256() {
        return contentSha256;
    }

    public EstadoEvidencia getEstado() {
        return estado;
    }

    public void marcarProcesada() {
        estado = EstadoEvidencia.PROCESADA;
    }
}
