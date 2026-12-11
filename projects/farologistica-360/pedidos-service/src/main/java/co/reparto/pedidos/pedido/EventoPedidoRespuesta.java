package co.reparto.pedidos.pedido;

import java.time.Instant;

public record EventoPedidoRespuesta(String estado, Instant creadoEn) {

    public static EventoPedidoRespuesta desde(EventoPedido evento) {
        return new EventoPedidoRespuesta(evento.getEstado().name(), evento.getCreadoEn());
    }
}
