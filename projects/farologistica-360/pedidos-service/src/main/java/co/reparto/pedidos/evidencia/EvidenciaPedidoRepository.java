package co.reparto.pedidos.evidencia;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EvidenciaPedidoRepository extends JpaRepository<EvidenciaPedido, Long> {

    Optional<EvidenciaPedido> findByPedidoIdAndActorIdAndIdempotencyKey(
            Long pedidoId,
            String actorId,
            String idempotencyKey);
}
