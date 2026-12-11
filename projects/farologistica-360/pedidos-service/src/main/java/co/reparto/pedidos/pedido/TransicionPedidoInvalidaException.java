package co.reparto.pedidos.pedido;

public class TransicionPedidoInvalidaException extends RuntimeException {

    public TransicionPedidoInvalidaException(EstadoPedido actual, EstadoPedido siguiente) {
        super("Transición no permitida: " + actual + " -> " + siguiente);
    }
}
