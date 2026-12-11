package co.reparto.pedidos.conductor;

import java.util.Objects;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class ConductoresClient {

    private final RestClient conductores;

    public ConductoresClient(RestClient conductoresRestClient) {
        this.conductores = conductoresRestClient;
    }

    public Conductor buscar(long id) {
        Conductor conductor = conductores.get()
                .uri("/conductores/{id}", id)
                .retrieve()
                .body(Conductor.class);
        return Objects.requireNonNull(conductor, "conductores-service devolvió una respuesta vacía.");
    }
}
