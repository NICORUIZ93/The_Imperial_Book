package co.reparto.pedidos.pedido;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    List<Pedido> findAllByClienteIdOrderById(String clienteId);

    Optional<Pedido> findByIdAndClienteId(Long id, String clienteId);

    List<Pedido> findAllByConductorIdOrderById(Long conductorId);
}
