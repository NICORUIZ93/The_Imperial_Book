package co.reparto.pedidos.evidencia;

import co.reparto.pedidos.pedido.Pedido;
import java.io.IOException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

@Service
public class EvidenciaService {

    private static final String JPEG = "image/jpeg";
    private static final String PNG = "image/png";
    private final EvidenciaPedidoRepository evidencias;
    private final EventoOutboxRepository outbox;
    private final S3Client s3;
    private final String bucket;
    private final long maxBytes;

    public EvidenciaService(
            EvidenciaPedidoRepository evidencias,
            EventoOutboxRepository outbox,
            S3Client s3,
            @Value("${farologistica.aws.evidence-bucket}") String bucket,
            @Value("${farologistica.aws.max-evidence-bytes:10485760}") long maxBytes) {
        this.evidencias = evidencias;
        this.outbox = outbox;
        this.s3 = s3;
        this.bucket = bucket;
        this.maxBytes = maxBytes;
    }

    @Transactional
    public EvidenciaRespuesta registrar(
            Pedido pedido,
            String actorId,
            String idempotencyKey,
            MultipartFile archivo) {
        validar(idempotencyKey, archivo);
        byte[] bytes = leer(archivo);
        String contentType = validarTipoReal(archivo, bytes);
        String sha256 = sha256(bytes);
        Optional<EvidenciaPedido> existente = evidencias.findByPedidoIdAndActorIdAndIdempotencyKey(
                pedido.getId(), actorId, idempotencyKey);
        if (existente.isPresent()) {
            EvidenciaPedido evidencia = existente.get();
            if (!evidencia.getContentSha256().equals(sha256)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Idempotency-Key ya fue usada con otro archivo.");
            }
            return new EvidenciaRespuesta(evidencia.getId(), evidencia.getEstado().name(), contentType, bytes.length);
        }

        String extension = PNG.equals(contentType) ? "png" : "jpg";
        String objectKey = "pedidos/%d/evidencias/%s.%s".formatted(
                pedido.getId(), sha256(actorId + "|" + idempotencyKey), extension);
        try {
            s3.putObject(
                    PutObjectRequest.builder()
                            .bucket(bucket)
                            .key(objectKey)
                            .contentType(contentType)
                            .metadata(java.util.Map.of("sha256", sha256))
                            .build(),
                    RequestBody.fromBytes(bytes));
        } catch (SdkException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "No fue posible guardar la evidencia local.", exception);
        }

        EvidenciaPedido evidencia = evidencias.save(new EvidenciaPedido(
                pedido,
                actorId,
                idempotencyKey,
                objectKey,
                contentType,
                sha256,
                bytes.length));
        outbox.save(new EventoOutbox(evidencia.getId()));
        return EvidenciaRespuesta.desde(evidencia, contentType, bytes.length);
    }

    private void validar(String idempotencyKey, MultipartFile archivo) {
        if (idempotencyKey == null || idempotencyKey.isBlank() || idempotencyKey.length() > 120) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Idempotency-Key debe tener entre 1 y 120 caracteres.");
        }
        if (archivo.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La evidencia no puede estar vacía.");
        }
        if (archivo.getSize() > maxBytes) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "La evidencia supera el límite permitido.");
        }
        if (!JPEG.equals(archivo.getContentType()) && !PNG.equals(archivo.getContentType())) {
            throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Solo se aceptan imágenes JPEG o PNG.");
        }
    }

    private String validarTipoReal(MultipartFile archivo, byte[] bytes) {
        boolean png = bytes.length >= 8
                && (bytes[0] & 0xff) == 0x89
                && bytes[1] == 'P'
                && bytes[2] == 'N'
                && bytes[3] == 'G'
                && bytes[4] == 0x0d
                && bytes[5] == 0x0a
                && bytes[6] == 0x1a
                && bytes[7] == 0x0a;
        boolean jpeg = bytes.length >= 3
                && (bytes[0] & 0xff) == 0xff
                && (bytes[1] & 0xff) == 0xd8
                && (bytes[2] & 0xff) == 0xff;
        String contentType = png ? PNG : jpeg ? JPEG : null;
        if (contentType == null || !contentType.equals(archivo.getContentType())) {
            throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "El contenido no coincide con JPEG o PNG.");
        }
        return contentType;
    }

    private byte[] leer(MultipartFile archivo) {
        try {
            return archivo.getBytes();
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No fue posible leer la evidencia enviada.", exception);
        }
    }

    private String sha256(String value) {
        return sha256(value.getBytes(java.nio.charset.StandardCharsets.UTF_8));
    }

    private String sha256(byte[] value) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 debe estar disponible en el runtime.", exception);
        }
    }
}
