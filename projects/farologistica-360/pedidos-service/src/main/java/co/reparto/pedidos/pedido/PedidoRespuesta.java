package co.reparto.pedidos.pedido;

public record PedidoRespuesta(
        Long id,
        String cliente,
        String direccion,
        long valor,
        String estado,
        Long conductorId,
        String conductor) {

    public static PedidoRespuesta desde(Pedido pedido) {
        return new PedidoRespuesta(
                pedido.getId(),
                pedido.getCliente(),
                pedido.getDireccion(),
                pedido.getValor(),
                pedido.getEstado().name(),
                pedido.getConductorId(),
                pedido.getConductor());
    }
}
