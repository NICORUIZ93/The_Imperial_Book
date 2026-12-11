package co.reparto.pedidos.pedido;

public enum EstadoPedido {
    CREADO,
    ASIGNADO,
    EN_RUTA,
    ENTREGADO,
    INCIDENCIA;

    public boolean permite(EstadoPedido siguiente) {
        return switch (this) {
            case ASIGNADO -> siguiente == EN_RUTA;
            case EN_RUTA -> siguiente == ENTREGADO || siguiente == INCIDENCIA;
            case INCIDENCIA -> siguiente == EN_RUTA;
            case CREADO, ENTREGADO -> false;
        };
    }
}
