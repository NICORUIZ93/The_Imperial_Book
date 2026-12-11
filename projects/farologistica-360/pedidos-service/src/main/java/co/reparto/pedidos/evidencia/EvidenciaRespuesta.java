package co.reparto.pedidos.evidencia;

public record EvidenciaRespuesta(Long id, String estado, String tipoContenido, long bytes) {

    public static EvidenciaRespuesta desde(EvidenciaPedido evidencia, String tipoContenido, long bytes) {
        return new EvidenciaRespuesta(evidencia.getId(), evidencia.getEstado().name(), tipoContenido, bytes);
    }
}
