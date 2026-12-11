package co.reparto.pedidos.evidencia;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventoOutboxRepository extends JpaRepository<EventoOutbox, Long> {

    List<EventoOutbox> findTop20ByPublicadoEnIsNullOrderByIdAsc();
}
