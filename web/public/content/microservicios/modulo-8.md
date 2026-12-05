# Módulo 8 · Comunicación entre servicios en Tienda Aurora

Cuando `catalog-service`, `orders-service` y `payments-service` pasan a correr como procesos independientes, cada llamada entre ellos cruza una red poco fiable: latencias variables, paquetes perdidos y caídas parciales. Este módulo te enseña a gobernar esa frontera en Java/Spring: REST síncrono protegido con timeouts reales (`RestClient`/`WebClient`), **gRPC + Protobuf** con compatibilidad binaria estricta, mensajería asíncrona con **Spring Cloud Stream** e idempotencia, criterio **sync vs async** e **HTTP Service Clients declarativos** (`@HttpExchange`) frente a RSocket.

## Objetivos del módulo

- Configurar clientes HTTP síncronos con timeouts explícitos (`connectTimeout`, `responseTimeout`) y presupuesto de espera.
- Evolucionar contratos Protobuf en gRPC sin corromper mensajes en producción mediante tags inmutables.
- Desacoplar efectos secundarios mediante mensajería asíncrona con consumidores idempotentes por `eventId`.
- Elegir entre comunicación síncrona, asíncrona, clientes HTTP declarativos (`@HttpExchange`) y streaming reactivo RSocket.

## Estructura multi-módulo en Gradle

```text
tienda-aurora/
├── settings.gradle.kts        # include("shared", "catalog-service", "orders-service")
├── build.gradle.kts           # Java 25, Spring Boot 3.5.0
├── shared/                    # Contratos DTOs, eventos y esquemas .proto
├── catalog-service/
└── orders-service/
```

## Aprende construyendo

### Tema 1: REST con Spring MVC y `WebClient` / `RestClient` con timeout real · Intermedio · 150 min

> **Problema real:** `orders-service` llama a `catalog-service` vía HTTP sin timeout configurado; un día `catalog-service` tarda 8 segundos por saturación de BD, bloquea todos los hilos de `orders-service` y tumba todo el checkout en cascada.

> **Modelo mental:** Una llamada HTTP síncrona sin timeout es esperar eternamente al teléfono aunque nadie conteste. Fija siempre dos límites: **connect timeout** (cuánto esperas a abrir conexión TCP) y **read/response timeout** (cuánto esperas a recibir bytes de respuesta), dentro de un **timeout budget** compartido.

<details>
<summary>Capa 1: Versión esencial — Simulación real de timeout HTTP y cliente Spring</summary>

Prueba en Java puro cómo un servidor lento dispara `HttpTimeoutException` en 100 ms:

```java
import com.sun.net.httpserver.HttpServer;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;

public class RestTimeoutExample {
  public static void main(String[] args) throws Exception {
    HttpServer server = HttpServer.create(new InetSocketAddress(0), 0);
    server.createContext("/slow", exchange -> {
      try { Thread.sleep(500); } catch (InterruptedException ignored) {}
      byte[] body = "{\"id\":\"A1\",\"price\":10}".getBytes();
      exchange.sendResponseHeaders(200, body.length);
      try (OutputStream os = exchange.getResponseBody()) { os.write(body); }
    });
    server.start();
    int port = server.getAddress().getPort();

    HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofMillis(200)).build();
    HttpRequest req = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/slow"))
        .timeout(Duration.ofMillis(100)).GET().build();

    try {
      client.send(req, HttpResponse.BodyHandlers.ofString());
      System.out.println("ok");
    } catch (HttpTimeoutException e) {
      System.out.println("timeout");
    } finally {
      server.stop(0);
    }
  }
}
```

En Spring Boot (`WebClient` o `RestClient` con `JdkClientHttpRequestFactory`), define timeouts y mapea errores `4xx`/`5xx`:

```java
@Service
public class CatalogClient {
  private final WebClient webClient;

  public CatalogClient(WebClient.Builder builder) {
    this.webClient = builder.baseUrl("http://catalog-service").build();
  }

  public Mono<ProductDto> getProduct(String id) {
    return webClient.get()
        .uri("/products/{id}", id)
        .retrieve()
        .onStatus(HttpStatusCode::isError, resp -> resp.createException().flatMap(Mono::error))
        .bodyToMono(ProductDto.class)
        .timeout(Duration.ofMillis(500));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Timeout Budget y Reactor Netty</summary>

1. En `WebClient` respaldado por Reactor Netty, `.timeout(...)` de Reactor cancela el flujo si excede el tiempo total, pero conviene además configurar `HttpClient.create().responseTimeout(...)` y `ChannelOption.CONNECT_TIMEOUT_MILLIS` en la capa TCP para liberar sockets rápido.
2. En llamadas encadenadas `Gateway -> Orders -> Catalog`, propaga un **deadline / timeout budget**: si al Gateway solo le quedan 200 ms, `Orders` no debe reintentar 3 veces de 500 ms contra `Catalog`.

</details>

> **Trampa común:** Reintentar automáticamente llamadas `POST /pagos` cuando ocurre un `ReadTimeoutException` sin clave de idempotencia: el primer request probablemente sí llegó al proveedor antes de perderse el ACK, duplicando el cobro.

#### Glosario del tema

- **Connect vs Read Timeout**: tiempo límite para establecer el handshake TCP frente al tiempo máximo esperando respuesta de datos tras conectar.
- **Timeout Budget**: presupuesto de tiempo restante asignado a toda la cadena de llamadas de una petición usuario para evitar trabajo inútil tras vencer el plazo global.

#### Ejercicio verificable

Si `Gateway` tiene timeout de 1.0 s hacia el usuario y `Orders` ya consumió 700 ms llamando a inventario, ¿qué tiempo máximo le queda a `Orders` para consultar a `Catalog`?

<details>
<summary>Ver solución comentada</summary>

Aproximadamente 250–300 ms como máximo (descontando margen de serialización y red). Continuar con un timeout fijo de 2 segundos solo desperdiciará recursos de `Catalog` para una respuesta que el `Gateway` ya habrá cerrado por timeout.

</details>

---

### Tema 2: gRPC y Protobuf para alto rendimiento interno · Avanzado · 120 min

> **Problema real:** Dos servicios internos intercambian miles de mensajes por segundo con JSON pesados que consumen mucha CPU en parsing, y un desarrollador reutiliza el número de campo `1` en un archivo `.proto` para un dato distinto, provocando corrupción silenciosa en servicios aún no desplegados.

> **Modelo mental:** Protobuf serializa mensajes binarios identificando cada campo únicamente por su **número de tag entero** (`= 1`, `= 2`), nunca por su nombre textual. Renombrar `price` no rompe binario; **reutilizar o cambiar el tipo de un tag existente corrompe datos silenciosamente**.

<details>
<summary>Capa 1: Versión esencial — Reglas binarias de tags Protobuf</summary>

```java
import java.util.*;

public class GrpcCompatibilityExample {
  static byte[] encodeVarintField(int fieldNumber, int value) {
    int tag = (fieldNumber << 3) | 0;
    return new byte[] { (byte) tag, (byte) value };
  }

  static Map<Integer, Integer> decodeMessage(byte[] payload) {
    Map<Integer, Integer> fields = new HashMap<>();
    for (int i = 0; i + 1 < payload.length; i += 2) {
      int field = (payload[i] & 0xFF) >> 3;
      int value = payload[i + 1] & 0xFF;
      fields.put(field, value);
    }
    return fields;
  }

  public static void main(String[] args) {
    byte[] badReuse = encodeVarintField(1, 42);
    System.out.println("reused-tag1=" + decodeMessage(badReuse).get(1));

    byte[] compatible = new byte[] { (byte) ((1 << 3) | 0), 7, (byte) ((2 << 3) | 0), 3 };
    Map<Integer, Integer> decoded = decodeMessage(compatible);
    System.out.println("compatible=" + decoded.get(1) + ":" + decoded.get(2));
  }
}
```

Regla de oro `.proto`: añade campos con tags nuevos nunca usados antes (`= 4;`) y, si retiras un campo obsoleto, decláralo con **`reserved 2, "old_field";`** para impedir que alguien lo reutilice en el futuro.

</details>

<details>
<summary>Capa 2: Profundización profesional — Balanceo HTTP/2 y deadlines gRPC</summary>

1. gRPC corre sobre **HTTP/2 multiplexado**: un balanceador L4 TCP tradicional puede enviar todas las peticiones HTTP/2 de una conexión persistente a una sola réplica nueva si no usas balanceo L7 HTTP/2 (Envoy, Linkerd, Cilium o DNS headless round-robin en cliente).
2. Usa siempre `withDeadlineAfter(300, TimeUnit.MILLISECONDS)` en clientes `ManagedChannel` / stubs gRPC para propagar expiraciones de llamada en red automáticamente entre servicios.

</details>

> **Trampa común:** Asumir que borrar una línea del archivo `.proto` basta para retirarla sin añadir `reserved <tag>`, dejando la puerta abierta a colisiones binarias meses después.

#### Glosario del tema

- **Protobuf Tag**: identificador numérico compacto (1..N) codificado en el stream binario que enlaza campos entre productor y consumidor sin enviar nombres JSON repetidos.
- **`reserved` (Protobuf)**: directiva que bloquea permanentemente números o nombres de campos retirados frente a futuras reutilizaciones.

#### Ejercicio verificable

¿Por qué un cambio de nombre `string user_name = 1;` a `string full_name = 1;` en un `.proto` mantiene compatibilidad binaria sobre gRPC (aunque rompe compilación si regeneras clases sin mapear), mientras que cambiar `string id = 1;` a `int64 price = 1;` es destructivo?

<details>
<summary>Ver solución comentada</summary>

En red sobre el cable solo viaja el tag `1` y su tipo cable (`wire type`). Manteniendo tag `1` y tipo compatible (`string`), emisores antiguos y nuevos se entienden; reutilizar tag `1` con un significado o wire-type distinto hace que el receptor decodifique bytes inválidos o asigne un precio como si fuera un identificador.

</details>

---

### Tema 3: Mensajería asíncrona y consumidores idempotentes · Avanzado · 150 min

![Procesamiento asíncrono: la API encola el trabajo y responde 202; un worker lo procesa después y confirma en la base de datos](content/figures/animados/procesamiento-asincrono.svg)

*Figura animada. La respuesta al cliente no depende de cuánto tarde el worker.*

> **Problema real:** Al confirmar un pedido, `orders-service` llama síncronamente por REST a inventario, facturación, email y analytics; cuando el servicio secundario de analytics se cae, ningún cliente puede comprar en la tienda.

> **Modelo mental:** La mensajería asíncrona desacopla disponibilidad y tiempo mediante un buzón intermedio (Kafka / RabbitMQ / Spring Cloud Stream). `orders-service` publica `OrderCreated` y responde al cliente sin esperar a analytics o emails — asumiendo que el broker puede **reentregar mensajes duplicados** y que todo consumidor debe ser **idempotente**.

<details>
<summary>Capa 1: Versión esencial — Deduplicación por `eventId`</summary>

```java
import java.util.*;
import java.util.concurrent.*;

public class MessagingIdempotencyExample {
  record OrderCreated(String eventId, String orderId, String email) {}

  static class IdempotentConsumer {
    private final Set<String> seen = ConcurrentHashMap.newKeySet();
    private final List<String> sideEffects = new CopyOnWriteArrayList<>();

    void consume(OrderCreated event) {
      if (!seen.add(event.eventId())) return;
      sideEffects.add("email:" + event.email() + ":" + event.orderId());
    }

    int sideEffectCount() { return sideEffects.size(); }
  }

  public static void main(String[] args) {
    IdempotentConsumer consumer = new IdempotentConsumer();
    OrderCreated event = new OrderCreated("evt-1", "ord-1", "ana@aurora.test");
    for (int i = 0; i < 3; i++) consumer.consume(event);
    System.out.println("side-effects=" + consumer.sideEffectCount()); // 1
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Bindings funcionales en Spring Cloud Stream e Inbox SQL</summary>

- Spring Cloud Stream moderno reemplaza las antiguas anotaciones deprecadas (`@EnableBinding`/`@StreamListener`) por **funciones Java puras** (`Consumer<OrderCreated>`, `Function<OrderCreated, FacturaEmitida>`) desacopladas del binder concreto (Kafka o RabbitMQ).
- En producción multi-réplica la deduplicación no va en un `Set` en RAM (se borra al reiniciar), sino en tabla **`inbox_events(event_id PRIMARY KEY)`** insertada en la misma transacción SQL que actualiza el estado del negocio.

</details>

> **Trampa común:** Guardar los `eventId` procesados únicamente en memoria local (`HashSet`) dentro de un microservicio con 4 pods: cuando el broker rebalancea y redespacha a otro pod tras un reinicio, el segundo pod no recuerda haber procesado el evento.

#### Glosario del tema

- **Spring Cloud Stream**: framework basado en funciones Java (`Function`/`Consumer`/`Supplier`) para conectar microservicios a Kafka o RabbitMQ sin acoplarse al cliente propietario.
- **At-least-once delivery**: garantía estándar donde el broker jamás pierde eventos confirmados pero puede entregar copias si un consumidor falla antes de confirmar ACK/offset.

#### Ejercicio verificable

Al recibir 3 copias idénticas del evento `evt-1`, ¿qué debe ocurrir en la base de datos de un consumidor idempotente?

<details>
<summary>Ver solución comentada</summary>

La primera inserción de `evt-1` en `inbox_events` tiene éxito y ejecuta el cambio de negocio en la misma transacción; la 2.ª y 3.ª detectan clave duplicada (`PK conflict`), omiten el efecto secundario y confirman ACK para avanzar la partición/cola.

</details>

---

### Tema 4: Criterio Sync vs Async, idempotencia e `Idempotency-Key` · Avanzado · 120 min

> **Problema real:** Para simplificar, todo se implementa con REST síncrono; un cobro tarda 15 segundos, el móvil reintenta al expirar su cliente HTTP y termina cargando dos veces la tarjeta del mismo pedido.

> **Modelo mental:** **Síncrono** cuando el cliente necesita inmediatamente la respuesta para decidir el siguiente paso en pantalla (autorizar reserva/pago); **Asíncrono** cuando el cliente puede seguir sin esperar (recibo por correo, actualización analítica). Si una operación mutante puede reintentarse tras un timeout, exige **`Idempotency-Key`**.

<details>
<summary>Capa 1: Versión esencial — Clave de idempotencia y timeout budget</summary>

```java
import java.util.*;
import java.util.concurrent.*;

public class SyncAsyncIdempotencyExample {
  record PaymentRequest(String idempotencyKey, String orderId, int amount) {}

  static class PaymentService {
    private final Map<String, String> processed = new ConcurrentHashMap<>();
    synchronized String charge(PaymentRequest req) {
      return processed.computeIfAbsent(req.idempotencyKey(),
          k -> "charged:" + req.orderId() + ":" + req.amount());
    }
  }

  static String syncWithTimeoutBudget(int budgetMs, int remoteMs) {
    return remoteMs <= budgetMs ? "ok" : "timeout";
  }

  public static void main(String[] args) {
    PaymentService payments = new PaymentService();
    PaymentRequest req = new PaymentRequest("idem-1", "ord-1", 100);
    System.out.println(payments.charge(req));
    System.out.println(payments.charge(req));
    System.out.println(syncWithTimeoutBudget(300, 200));
    System.out.println(syncWithTimeoutBudget(300, 800));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Validar payload con `Idempotency-Key`</summary>

Al implementar `Idempotency-Key` en endpoints `POST /payments`:
1. Persiste la clave en BD junto al **hash del payload** y el **status + body** de respuesta devuelto la primera vez.
2. Si el mismo `Idempotency-Key` llega de nuevo con **payload distinto**, devuelve **`422 Unprocessable Entity` / `409 Conflict`** en lugar de devolver silenciosamente la respuesta vieja a otra petición distinta.

</details>

> **Trampa común:** Reintentar ciegamente métodos HTTP no idempotentes (`POST`) sin cabecera `Idempotency-Key` ni respaldo en almacenamiento duradero.

#### Glosario del tema

- **`Idempotency-Key`**: identificador único generado por el cliente para una intención de escritura que permite al servidor devolver el mismo resultado ante reintentos de red sin duplicar efectos.
- **Desacoplamiento temporal**: propiedad de comunicaciones asíncronas donde el receptor no necesita estar disponible en el mismo instante que el emisor.

#### Ejercicio verificable

Clasifica qué estilo usarías en Tienda Aurora para (a) verificar stock en vivo al pulsar "Pagar" y (b) generar PDF de factura y enviarlo por email.

<details>
<summary>Ver solución comentada</summary>

(a) Síncrono con timeout estricto (`< 400 ms`) e `Idempotency-Key` si reserva estado. (b) Asíncrono mediante evento (`OrderPaid`) hacia worker de facturación/notificaciones para responder al cliente en milisegundos sin depender del servidor SMTP o generador PDF.

</details>

---

### Tema 5: Clientes HTTP declarativos (`@HttpExchange`) vs RSocket · Avanzado · 120 min

> **Problema real:** Un microservicio realiza llamadas a 15 endpoints internos repitiendo decenas de líneas idénticas de `WebClient` o `RestTemplate`; otro equipo adopta RSocket para peticiones REST simples sobrecargando proxies y debugging.

> **Modelo mental:** **`@HttpExchange`** declara una interfaz tipada de cliente HTTP (el runtime genera el proxy dinámicamente sobre `RestClient` o `WebClient`, eliminando boilerplate sin abandonar HTTP estándar). **RSocket** es para streaming bidireccional continuo con **backpressure** nativo cuando HTTP request-response no basta.

<details>
<summary>Capa 1: Versión esencial — Proxy declarativo en acción</summary>

```java
import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

@Retention(RetentionPolicy.RUNTIME) @interface HttpExchange { String value(); }
@Retention(RetentionPolicy.RUNTIME) @interface GetExchange { String value(); }

@HttpExchange("/orders")
interface OrdersApi { @GetExchange("/{id}") String byId(String id); }

public class DeclarativeClientExample {
  static <T> T create(Class<T> type, Map<String, String> routes) {
    InvocationHandler h = (proxy, method, args) -> {
      GetExchange get = method.getAnnotation(GetExchange.class);
      HttpExchange base = type.getAnnotation(HttpExchange.class);
      String resolved = (base.value() + get.value()).replace("{id}", String.valueOf(args[0]));
      return routes.get(resolved);
    };
    return type.cast(Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, h));
  }

  public static void main(String[] args) {
    OrdersApi api = create(OrdersApi.class, Map.of("/orders/A1", "order:A1"));
    System.out.println(api.byId("A1"));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Resiliencia fuera de la interfaz</summary>

Que `@HttpExchange` oculte el HTTP no significa que la llamada sea local ni gratuita: nunca olvides configurar en su cliente subyacente (`RestClient`/`WebClient`) timeouts, circuit breaker, trazabilidad distribuida (Micrometer Tracing) y manejo de errores `4xx`/`5xx`. Usa RSocket solo ante requisitos genuinos de streams reactivos con control de flujo (*backpressure*), no como sustituto por moda de REST/gRPC.

</details>

> **Trampa común:** Tratar una interfaz `@HttpExchange` como si fuera una llamada local en memoria (la "falacia de la latencia cero") ejecutándola en bucles `for` sin paginación ni timeouts.

#### Glosario del tema

- **`@HttpExchange` / `@GetExchange`**: anotaciones declarativas de Spring para generar proxies tipados de clientes HTTP.
- **Backpressure (Contrapresión)**: mecanismo de control en streaming reactivo (RSocket) donde el consumidor señala cuántos mensajes puede procesar sin desbordarse.

#### Ejercicio verificable

¿Por qué un proxy HTTP declarativo (`@HttpExchange`) jamás debe llamarse dentro de un bucle de 500 ítems sin endpoint batch o caché previa?

<details>
<summary>Ver solución comentada</summary>

Porque aunque en Java parezca una inocente llamada `api.byId(id)`, cada invocación serializa JSON y cruza red TCP/HTTP; 500 iteraciones producen un "N+1 de red" capaz de agotar conexiones y latencia p99.

</details>

---

## Cierre del módulo

Comunicar servicios en producción es diseñar bajo fallo de red: aplica timeouts estrictos con budget en REST/WebClient, protege compatibilidad binaria en gRPC con tags inmutables, desacopla procesos secundarios vía mensajería e idempotencia (`eventId`/`Idempotency-Key`) y simplifica tus integraciones HTTP con interfaces declarativas `@HttpExchange`.
