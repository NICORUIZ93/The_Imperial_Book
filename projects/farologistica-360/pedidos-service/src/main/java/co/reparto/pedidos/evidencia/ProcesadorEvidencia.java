package co.reparto.pedidos.evidencia;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.HeadObjectRequest;

@Service
public class ProcesadorEvidencia {

    private final EvidenciaPedidoRepository evidencias;
    private final S3Client s3;
    private final String bucket;

    public ProcesadorEvidencia(
            EvidenciaPedidoRepository evidencias,
            S3Client s3,
            @Value("${farologistica.aws.evidence-bucket}") String bucket) {
        this.evidencias = evidencias;
        this.s3 = s3;
        this.bucket = bucket;
    }

    @Transactional
    public void procesar(Long evidenciaId) {
        EvidenciaPedido evidencia = evidencias.findById(evidenciaId)
                .orElseThrow(() -> new IllegalStateException("No existe la evidencia " + evidenciaId));
        if (evidencia.getEstado() == EstadoEvidencia.PROCESADA) {
            return;
        }
        s3.headObject(HeadObjectRequest.builder()
                .bucket(bucket)
                .key(evidencia.getObjectKey())
                .build());
        evidencia.marcarProcesada();
    }
}
