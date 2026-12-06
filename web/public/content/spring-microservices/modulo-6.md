# Módulo 6: Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker

> **De dónde venimos:** En el [Módulo 5: Discovery y Config](/curso/spring-microservices/5) dejaste listo en `~/labs/spring-microservices/aurora-spring-ms`: *Configuración externalizada centralizada por perfil y resolución lógica de catalogo-service sin IPs fijas*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-microservices/aurora-spring-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Spring · Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker**.

## Aprende construyendo

### Tema 1: Circuit Breaker con Resilience4j: estados CLOSED, OPEN y HALF_OPEN · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- proteger la llamada `pedidos -> catalogo` con `@CircuitBreaker(name = "catalogo", fallbackMethod = ...)`
- entender la máquina de estados `CLOSED -> OPEN -> HALF_OPEN` y cuándo abre el circuito
- evitar que un `catalogo-service` lento agote todos los hilos de `pedidos-service`

> **Antes de empezar:** Si `catalogo-service` tarda 10 segundos en responder o devuelve 80 % de errores `500`, seguir golpeándolo empeora su recuperación y paraliza también a `pedidos-service`.

> **Problema real:** Una degradación en `catalogo-service` provoca un efecto dominó que tumba `pedidos-service` y `gateway-service` en menos de 60 segundos.

> **Modelo mental:** Un **Circuit Breaker** es el taco eléctrico de tu casa: mientras todo va bien está cerrado (`CLOSED`); si detecta cortocircuito (>50 % de fallos), se abre (`OPEN`) y corta el paso de inmediato (fail-fast en 1 ms) protegiendo la casa; tras 15 s deja pasar unas pocas pruebas (`HALF_OPEN`) para ver si ya se reparó.

#### Cómo funciona

```mermaid
stateDiagram-v2
  [*] --> CLOSED
  CLOSED --> OPEN: tasa fallos >= 50%
  OPEN --> HALF_OPEN: tras waitDurationInOpenState
  HALF_OPEN --> CLOSED: pruebas exitosas
  HALF_OPEN --> OPEN: pruebas siguen fallando
```

1. **Añadir `resilience4j-spring-boot3` y `spring-boot-starter-aop`:** Habilita anotaciones y métricas automáticas en Actuator.
2. **Configurar ventana deslizante en `application.yml`:** `slidingWindowSize: 10`, `failureRateThreshold: 50`, `waitDurationInOpenState: 15s`.
3. **Ignorar errores `4xx` de negocio:** Un `404` porque el cliente escribió mal un SKU NO significa que `catalogo-service` esté caído; exclúyelo con `ignoreExceptions`.

#### Glosario del tema
- **Circuit Breaker:** Patrón de resiliencia que detiene temporalmente llamadas hacia una dependencia degradada para fallar rápido y darle respiro para recuperarse.
- **Fallo en cascada:** Propagación de la lentitud o caída de un servicio hacia todos los servicios que dependen de él.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/main/java/com/aurora/pedidos/CatalogoResilienteService.java` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/main/java/com/aurora/pedidos/CatalogoResilienteService.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class CatalogoResilienteService {
    private static final Logger log = LoggerFactory.getLogger(CatalogoResilienteService.class);
    private final CatalogoRestClient cliente;

    public CatalogoResilienteService(CatalogoRestClient cliente) { this.cliente = cliente; }

    @CircuitBreaker(name = "catalogo", fallbackMethod = "fallbackProducto")
    public Optional<CatalogoRestClient.ProductoCatalogo> obtenerSeguro(String sku) {
        return cliente.buscarProducto(sku);
    }

    @SuppressWarnings("unused")
    private Optional<CatalogoRestClient.ProductoCatalogo> fallbackProducto(String sku, Throwable causa) {
        log.warn("CircuitBreaker activo para catalogo sku={} causa={}", sku, causa.getMessage());
        return Optional.empty();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

El método `fallbackProducto` recibe exactamente los mismos parámetros que `obtenerSeguro` más `Throwable` al final, permitiendo degradar limpiamente cuando el circuito está `OPEN`.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Contabilizar errores `400 Bad Request` o `404 Not Found` como fallos del Circuit Breaker: un cliente enviando SKUs inválidos abriría el circuito bloqueando a todos los usuarios sanos.

> **Si algo falla:**
> - **`NoSuchMethodException` en `fallbackMethod`:** El fallback debe devolver exactamente el mismo tipo (`Optional<ProductoCatalogo>`) y aceptar los mismos parámetros + `Throwable`.

> **Dudas frecuentes:**
> - *¿Cómo veo el estado actual del Circuit Breaker en vivo?* En `/actuator/circuitbreakers` y en métricas Micrometer `resilience4j_circuitbreaker_state`.

#### Ejercicio verificable 1
¿Por qué debemos excluir excepciones de negocio (`404 Not Found` / `400 Bad Request`) del conteo de fallos de un Circuit Breaker?

**Respuesta esperada:** Porque son errores del cliente y no indican que el servicio destino esté caído; contarlos abriría el circuito innecesariamente

</details>

### Tema 2: Presupuesto de timeouts (Timeout Budget) y reintentos sin tormentas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- calcular el presupuesto de timeout de extremo a extremo (`Gateway > Pedidos > Catalogo`)
- respetar el orden correcto de decoradores Resilience4j (`Retry` envuelve a `CircuitBreaker` o viceversa según estrategia)
- evitar amplificación de reintentos multiplicando `3 x 3 x 3 = 27` llamadas en cascada

> **Antes de empezar:** Si `gateway` tiene timeout de `2 s` y `pedidos` configura timeout de `5 s` con `3` reintentos, el usuario ya vio error hace 13 segundos mientras el backend sigue malgastando CPU.

> **Problema real:** Cada capa de 3 microservicios configura 3 reintentos sin límite: un pequeño fallo en la capa 3 genera `3 * 3 * 3 = 27x` tráfico simultáneo rematando el servicio.

> **Modelo mental:** El **Timeout Budget** es un reloj de ajedrez compartido: el tiempo del servicio externo (`Gateway: 3 s`) siempre debe ser MAYOR que la suma de intentos internos (`Pedidos -> Catalogo: 800 ms x 2 intentos`).

#### Cómo funciona

```mermaid
flowchart LR
  GW["Gateway (budget 3.0 s)"] --> Ped["Pedidos (timeout 1.5 s)"]
  Ped -->|"max 2 intentos x 500ms"| Cat["Catalogo (timeout 500 ms)"]
```

1. **Fijar timeouts decrecientes hacia adentro:** Gateway (3 s) > Pedidos (1.5 s) > Catalogo (500 ms).
2. **Reintentar solo en el borde más cercano al fallo:** Nunca apiles reintentos automáticos en todas las capas de una cadena.
3. **Exigir backoff + jitter:** `enableExponentialBackoff: true` + `enableRandomizedWait: true` en `resilience4j.retry`.

#### Glosario del tema
- **Timeout Budget:** Asignación decreciente de tiempos máximos a lo largo de una cadena de llamadas para no desperdiciar trabajo después de que el cliente ya canceló.
- **Retry Storm:** Amplificación exponencial de tráfico producida cuando múltiples capas reintentan simultáneamente contra un servicio degradado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/main/resources/application-resiliencia.yml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `cat pedidos-service/src/main/resources/application-resiliencia.yml`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/resources
```

**Paso 2 — Escribe `pedidos-service/src/main/resources/application-resiliencia.yml`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```yaml
resilience4j:
  circuitbreaker:
    instances:
      catalogo:
        slidingWindowSize: 10
        failureRateThreshold: 50
        waitDurationInOpenState: 15s
        permittedNumberOfCallsInHalfOpenState: 3
  retry:
    instances:
      catalogo:
        maxAttempts: 2
        waitDuration: 200ms
        enableExponentialBackoff: true
        enableRandomizedWait: true
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat pedidos-service/src/main/resources/application-resiliencia.yml
```

Limitar `maxAttempts: 2` (1 llamada + 1 reintento con jitter) sobre `GET` idempotente recupera microcortes sin multiplicar el tráfico.

> **Salida esperada:**
> ```text
> Configuración Resilience4j acotada con backoff y jitter
> ```

> **Trampa común:** Poner `maxAttempts: 5` con `waitDuration: 3s` en un endpoint síncrono: el usuario espera 15 segundos congelado antes de recibir respuesta.

> **Si algo falla:**
> - **El orden de `Retry` y `CircuitBreaker` importa:** Por defecto en Resilience4j `Retry` es externo a `CircuitBreaker`, pero si abres el circuito quieres fallar rápido sin reintentar sobre `CallNotPermittedException` (configura `ignoreExceptions: [io.github.resilience4j.circuitbreaker.CallNotPermittedException]`).

> **Dudas frecuentes:**
> - *¿Debo poner `@Retry` sobre un `POST` sin idempotencia?* Nunca: solo sobre lecturas o mutaciones con `Idempotency-Key`.

#### Ejercicio verificable 2
Si `Gateway` tiene un timeout de 2 segundos y `Pedidos -> Catalogo` tiene 3 intentos de 2 segundos cada uno, ¿qué problema ocurre?

**Respuesta esperada:** El Gateway cancela y responde error al cliente a los 2 s mientras Pedidos sigue haciendo trabajo inútil y saturando a Catalogo

</details>

### Tema 3: Aislamiento con Bulkhead y estrategias reales de Fallback · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aislar llamadas a dependencias lentas con `@Bulkhead` (mamparo estanco) para proteger el resto de endpoints
- clasificar los 4 fallbacks válidos: caché degradada, valor por defecto seguro, encolado diferido o error rápido `503`
- saber cuándo NO inventar un fallback falso (nunca inventar un precio ni aprobar un pago a ciegas)

> **Antes de empezar:** Si `pedidos-service` tiene un endpoint de reportes que llama a un proveedor lento, ese proveedor podría consumir todos los hilos disponibles impidiendo crear pedidos normales.

> **Problema real:** Un servicio secundario de recomendaciones se vuelve lento y deja sin hilos al endpoint principal de checkout.

> **Modelo mental:** Un **Bulkhead** es como los compartimentos estancos de un barco: si entra agua en el compartimento de «recomendaciones» (límite máximo `10` llamadas concurrentes), el resto del barco («checkout y pedidos») sigue navegando intacto.

#### Cómo funciona

```mermaid
flowchart LR
  Req["Tráfico pedidos-service"] --> B1["Bulkhead recomendaciones (maxConcurrentCalls=5)"]
  Req --> B2["Checkout principal (100% protegido)"]
```

1. **Aplicar `@Bulkhead(name = "recomendaciones")`:** Acota cuántas llamadas simultáneas pueden esperar a ese servicio secundario.
2. **Elegir fallback honesto según criticidad:** Recomendaciones caídas -> lista vacía `[]`. Precio de pago caído -> fallar rápido con `503` (jamás inventar un precio `$0`).
3. **Emitir métrica cuando se activa un fallback:** Si un fallback es silencioso, puedes pasar días degradado sin enterarte.

#### Glosario del tema
- **Bulkhead:** Patrón que limita la concurrencia o hilos dedicados a una dependencia para contener fallos en un solo compartimento.
- **Degradación silenciosa:** Error operativo de devolver un fallback sin emitir métricas ni alertas visibles.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/main/java/com/aurora/pedidos/RecomendacionesClient.java` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/main/java/com/aurora/pedidos/RecomendacionesClient.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import io.github.resilience4j.bulkhead.annotation.Bulkhead;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class RecomendacionesClient {
    @Bulkhead(name = "recomendaciones", fallbackMethod = "sinRecomendaciones")
    public List<String> sugerirSkus(String sku) {
        return List.of("TAZ-002");
    }

    @SuppressWarnings("unused")
    private List<String> sinRecomendaciones(String sku, Throwable ex) {
        return List.of(); // degradación válida: el checkout sigue sin sugerencias
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Si el servicio de recomendaciones se satura, el Bulkhead rechaza el exceso y devuelve `List.of()` sin afectar jamás la creación de pedidos.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Devolver un fallback que aprueba una operación crítica (como un pago o validación de fraude) cuando el servicio remoto no respondió.

> **Si algo falla:**
> - **`BulkheadFullException` en carga normal:** Mide la concurrencia p95 real antes de ajustar `maxConcurrentCalls`.

> **Dudas frecuentes:**
> - *¿Semaphore Bulkhead o ThreadPool Bulkhead?* Con Spring MVC + Virtual Threads, `SemaphoreBulkhead` (por defecto en `@Bulkhead`) es liviano y suficiente.

#### Ejercicio verificable 3
¿Por qué devolver lista vacía `[]` es un buen fallback para recomendaciones, pero devolver `true` sería un error crítico para una verificación antifraude?

**Respuesta esperada:** Porque las recomendaciones son opcionales, mientras aprobar fraude sin verificar compromete la seguridad y las finanzas

</details>

> **Hacia dónde vamos:** Ya tienes listo *Llamada pedidos -> catalogo protegida con Circuit Breaker, Bulkhead, Timeout Budget y fallback controlado* dentro de `~/labs/spring-microservices/aurora-spring-ms`. En el [Módulo 7: Seguridad](/curso/spring-microservices/7) continuaremos sobre estos mismos archivos para avanzar a **Ruta Spring · Seguridad en microservicios: JWT, JWKS, BOLA y mTLS**.
