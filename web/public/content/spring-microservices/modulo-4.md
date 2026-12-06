# Módulo 4: Comunicación entre servicios: RestClient, gRPC y Kafka

> **De dónde venimos:** En el [Módulo 3: Caché y locks Redis](/curso/spring-microservices/3) dejaste listo en `~/labs/spring-microservices/aurora-spring-ms`: *Caché Redis con serialización JSON, TTL con jitter y lock distribuido seguro con token de propiedad*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-microservices/aurora-spring-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Spring · Comunicación entre servicios: RestClient, gRPC y Kafka**.

## Aprende construyendo

### Tema 1: Comunicación síncrona pedidos -> catalogo con RestClient y timeouts estrictos · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conectar `pedidos-service` (:8082) con `catalogo-service` (:8081) usando `RestClient`
- traducir un `404 Not Found` de `catalogo-service` en un `Optional.empty()` limpio sin lanzar `500`
- entender cuándo conviene una llamada síncrona (validar precio vigente al instante) frente a un evento asíncrono

> **Antes de empezar:** Cuando llega `POST /api/v1/pedidos`, `pedidos-service` necesita confirmar que el SKU existe y obtener el precio real desde `catalogo-service` (nunca confiar en el precio que manda el navegador).

> **Problema real:** Un frontend manipula el JSON enviando `"precioUnitarioCentavos": 1` y `pedidos-service` lo acepta sin consultar la fuente de verdad (`catalogo-service`).

> **Modelo mental:** La llamada síncrona `pedidos -> catalogo` es una consulta rápida al mostrador oficial de precios antes de imprimir la factura; debe llevar timeout corto (1–2 s) para no colgar a los clientes.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["POST /api/v1/pedidos {sku:'CAF-001', unidades:2}"] --> Ped["pedidos-service :8082"]
  Ped -->|"GET /api/v1/productos/CAF-001 (timeout 2s)"| Cat["catalogo-service :8081"]
  Cat -->|"precio=1490"| Ped
```

1. **Externalizar URL del vecino:** `aurora.catalogo.base-url: http://localhost:8081` en `application.yml` (nunca `localhost` fijo en código Java).
2. **Fijar `connectTimeout` y `readTimeout` cortos:** Un servicio vecino lento jamás debe secuestrar todos tus hilos.
3. **Mapear `404` a `Optional.empty()`:** Permite responder `404` limpio al usuario si pidió un SKU inexistente.

#### Glosario del tema
- **Comunicación síncrona:** Patrón petición-respuesta donde el llamador espera activamente la respuesta del servicio destino antes de continuar.
- **Fuente de verdad (*Source of Truth*):** Único servicio propietario autorizado para definir el valor oficial de un dato (ej. `catalogo-service` para precios).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/main/java/com/aurora/pedidos/CatalogoRestClient.java` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/main/java/com/aurora/pedidos/CatalogoRestClient.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class CatalogoRestClient {
    public record ProductoCatalogo(String sku, String nombre, long precioCentavos, boolean activo) {}
    private final RestClient client;

    public CatalogoRestClient(RestClient.Builder builder, @Value("${aurora.catalogo.base-url:http://localhost:8081}") String baseUrl) {
        HttpClient jdk = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).build();
        JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(jdk);
        factory.setReadTimeout(Duration.ofSeconds(2));
        this.client = builder.baseUrl(baseUrl).requestFactory(factory).build();
    }

    public Optional<ProductoCatalogo> buscarProducto(String sku) {
        return client.get().uri("/api/v1/productos/{sku}", sku)
            .exchange((req, res) -> res.getStatusCode() == HttpStatus.NOT_FOUND
                ? Optional.empty()
                : Optional.ofNullable(res.bodyTo(ProductoCatalogo.class)));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Usar `.exchange(...)` permite manejar `404 Not Found` limpiamente como `Optional.empty()` sin lanzar excepciones de control de flujo.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Aceptar el precio total enviado por el cliente web/móvil en vez de consultarlo a `catalogo-service`: vulnerabilidad crítica de manipulación de precios.

> **Si algo falla:**
> - **`ResourceAccessException: Connection refused`:** Comprueba que `catalogo-service` está levantado en `:8081` y `aurora.catalogo.base-url` apunta al host correcto (en Docker Compose usa `http://catalogo-service:8081`).

> **Dudas frecuentes:**
> - *¿Qué pasa si `catalogo-service` está caído?* En el Módulo 12 protegerás exactamente esta llamada con Resilience4j (`CircuitBreaker`, `Timeout` y `Fallback`).

#### Ejercicio verificable 1
¿Por qué `pedidos-service` debe consultar el precio a `catalogo-service` en lugar de confiar en el `precioUnitarioCentavos` enviado desde el navegador?

**Respuesta esperada:** Porque catalogo-service es la fuente de verdad y el cliente podría manipular el precio en la petición HTTP

</details>

### Tema 2: gRPC y Protocol Buffers para comunicación interna de alta velocidad · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir un contrato binario compacto `.proto` con campos numerados
- entender por qué gRPC sobre HTTP/2 reduce latencia y consumo de CPU frente a JSON en llamadas internas intensivas
- respetar las reglas de evolución de Protobuf (nunca reutilizar un número de campo eliminado)

> **Antes de empezar:** JSON es excelente para clientes web/móviles y APIs públicas, pero en comunicación interna de miles de llamadas por segundo entre microservicios, serializar texto consume mucha CPU y ancho de banda.

> **Problema real:** Un cálculo de precios llama 30 veces por segundo entre dos servicios internos enviando JSON pesados; los costes de red y CPU de Jackson dominan el consumo.

> **Modelo mental:** Protobuf es un formulario numerado binario (`1 = sku`, `2 = precioCentavos`): en vez de enviar las palabras `"precioCentavos":1490` millones de veces, envía solo el número de etiqueta `2` y el entero compacto sobre HTTP/2 multiplexado.

#### Cómo funciona

```mermaid
flowchart LR
  Proto["catalogo.proto (contrato único)"] --> Gen["Stubs Java generados en cliente y servidor"]
  Gen -->|"HTTP/2 binario (Protobuf)"| Fast["Latencia mínima + tipado estricto"]
```

1. **Declarar servicio y mensajes en `catalogo.proto`:** Los números de campo (`= 1`, `= 2`) son la identidad real en el cable.
2. **Usar `reserved` al retirar campos:** `reserved 3;` impide que otro ingeniero reutilice el índice `3` y corrompa mensajes viejos.
3. **Configurar `Deadline` siempre:** En gRPC nunca hagas una llamada sin `.withDeadlineAfter(2, TimeUnit.SECONDS)`.

#### Glosario del tema
- **Protobuf (Protocol Buffers):** Formato de serialización binario tipado con esquema `.proto` independiente del lenguaje.
- **gRPC Deadline:** Presupuesto de tiempo absoluto que se propaga automáticamente entre saltos de microservicios gRPC.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `catalogo-service/src/main/proto/catalogo.proto` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p catalogo-service/src/main/proto
```

**Paso 2 — Escribe `catalogo-service/src/main/proto/catalogo.proto`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```protobuf
syntax = "proto3";
package com.aurora.catalogo.grpc;

option java_multiple_files = true;

service CatalogoGrpcService {
  rpc ObtenerProducto (ProductoRequest) returns (ProductoResponse);
}

message ProductoRequest {
  string sku = 1;
}

message ProductoResponse {
  string sku = 1;
  string nombre = 2;
  int64 precio_centavos = 3;
  bool activo = 4;
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Este único archivo `.proto` genera automáticamente el servidor en `catalogo-service` y el cliente tipado en `pedidos-service` (o incluso en Go/Python/Node).

> **Salida esperada:**
> ```text
> Contrato Protobuf listo para generación de stubs gRPC
> ```

> **Trampa común:** Cambiar el número `= 3` de `precio_centavos` a otro campo: rompe silenciosamente la deserialización de todos los servicios ya desplegados.

> **Si algo falla:**
> - **¿REST o gRPC?** Usa REST/JSON en el borde público y para servicios con tráfico moderado; usa gRPC en comunicación interna de muy alto volumen o streaming bidireccional.

> **Dudas frecuentes:**
> - *¿Spring tiene soporte oficial para gRPC?* Sí: `spring-grpc` (y `grpc-spring-boot-starter`) integran gRPC directamente con Spring Boot, Actuator y Micrometer.

#### Ejercicio verificable 2
En un archivo `.proto` de Protobuf, ¿qué ocurre si eliminas un campo con índice `3` y luego reutilizas el índice `3` para otro campo de distinto tipo?

**Respuesta esperada:** Corrompe la deserialización de mensajes enviados por versiones anteriores (por eso debe marcarse como reserved 3)

</details>

### Tema 3: Desacoplar flujos de negocio con eventos asíncronos (pedidos -> pagos) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- decidir qué pasos van síncronos (validar precio) y cuáles asíncronos (cobrar, facturar, enviar email)
- publicar `PedidoCreadoEvent` desde `pedidos-service` hacia Kafka sin conocer cuántos consumidores existen
- evitar cadenas síncronas largas (`A -> B -> C -> D`) que multiplican la probabilidad de caída

> **Antes de empezar:** Si `pedidos-service` llama síncronamente a `catalogo`, luego a `pagos`, luego a `inventario` y luego a `email`, basta que `email` esté caído para impedir todas las ventas.

> **Problema real:** Se cae el proveedor de correo SMTP y la tienda deja de aceptar pedidos porque `POST /api/v1/pedidos` esperaba una respuesta HTTP de `notificaciones-service`.

> **Modelo mental:** La comunicación asíncrona por eventos rompe la cadena de dominó: `pedidos-service` confirma la orden y anuncia `PedidoCreadoEvent` en Kafka; `pagos-service` y `notificaciones-service` reaccionan a su propio ritmo aunque alguno se reinicie.

#### Cómo funciona

```mermaid
flowchart LR
  Ped["pedidos-service"] -->|"Publica PedidoCreadoEvent"| K["Kafka: aurora.pedidos"]
  K --> Pag["pagos-service (:8083)"]
  K --> Not["notificaciones-service (si cae, procesa al volver)"]
```

1. **Nombrar eventos en pasado:** `PedidoCreadoEvent`, `PagoAprobadoEvent` (son hechos ocurridos, no órdenes).
2. **Incluir metadatos estándar:** `eventId`, `occurredAt`, `pedidoId`, `version` del esquema.
3. **Mantener payloads autocontenidos pero acotados:** Incluye los datos clave para evitar que cada consumidor llame de vuelta por HTTP.

#### Glosario del tema
- **Evento de dominio:** Registro inmutable en pasado (`PedidoCreadoEvent`) que notifica a otros servicios que ocurrió un hecho relevante.
- **Acoplamiento temporal:** Dependencia donde el servicio emisor no puede terminar su trabajo si el receptor no está vivo en ese mismo instante.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/main/java/com/aurora/pedidos/PedidoCreadoEvent.java` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/main/java/com/aurora/pedidos/PedidoCreadoEvent.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import java.time.Instant;
import java.util.UUID;

public record PedidoCreadoEvent(
    UUID eventId,
    int schemaVersion,
    UUID pedidoId,
    String sku,
    int unidades,
    long totalCentavos,
    Instant ocurridoEn
) {}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Llevar `eventId` habilita idempotencia en `pagos-service`, `schemaVersion` facilita evolución controlada y `pedidoId` sirve como clave de partición Kafka.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Poner lógica de control del tipo `EjecutarCobroCommand` dirigido a un servicio específico cuando en realidad querías publicar un evento de dominio desacoplado.

> **Si algo falla:**
> - **Un consumidor nuevo necesita eventos de ayer:** En Kafka configura `auto-offset-reset: earliest` en su nuevo `groupId` para leer desde el inicio de la retención.

> **Dudas frecuentes:**
> - *¿Cómo garantizo que `PedidoCreadoEvent` nunca se pierda si Kafka cae?* En el Módulo 21 conectarás este evento con Transactional Outbox + Debezium CDC.

#### Ejercicio verificable 3
¿Por qué un fallo temporal en `notificaciones-service` NO debería hacer fallar `POST /api/v1/pedidos` cuando ambos se comunican por eventos?

**Respuesta esperada:** Porque el broker elimina el acoplamiento temporal y notificaciones-service procesará los eventos pendientes al recuperarse

</details>

> **Hacia dónde vamos:** Ya tienes listo *Llamada pedidos -> catalogo vía RestClient con timeouts, contrato .proto y evento PedidoCreado en Kafka* dentro de `~/labs/spring-microservices/aurora-spring-ms`. En el [Módulo 5: Discovery y Config](/curso/spring-microservices/5) continuaremos sobre estos mismos archivos para avanzar a **Ruta Spring · Service Discovery y configuración centralizada**.
