package co.reparto.pedidos.pedido;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventoPedidoRepository extends JpaRepository<EventoPedido, Long> {

    List<EventoPedido> findAllByPedidoIdOrderByCreadoEnAsc(Long pedidoId);

    Optional<EventoPedido> findByPedidoIdAndIdempotencyKey(Long pedidoId, String idempotencyKey);
}
