# Módulo 6: Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Circuit Breaker con Resilience4j: estados CLOSED, OPEN y HALF_OPEN**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker**.

**Ficha conceptual (las 5 preguntas clave para Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker**. |


### Tema 1: Circuit Breaker con Resilience4j: estados CLOSED, OPEN y HALF_OPEN · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- proteger la llamada `pedidos -> catalogo` con `@CircuitBreaker(name = "catalogo", fallbackMethod = ...)`
- entender la máquina de estados `CLOSED -> OPEN -> HALF_OPEN` y cuándo abre el circuito
- evitar que un `catalogo-service` lento agote todos los hilos de `pedidos-service`

**Problema real:** Una degradación en `catalogo-service` provoca un efecto dominó que tumba `pedidos-service` y `gateway-service` en menos de 60 segundos.

**Modelo mental:** Un **Circuit Breaker** es el taco eléctrico de tu casa: mientras todo va bien está cerrado (`CLOSED`); si detecta cortocircuito (>50 % de fallos), se abre (`OPEN`) y corta el paso de inmediato (fail-fast en 1 ms) protegiendo la casa; tras 15 s deja pasar unas pocas pruebas (`HALF_OPEN`) para ver si ya se reparó.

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

#### Conceptos clave
- **Circuit Breaker:** Patrón de resiliencia que detiene temporalmente llamadas hacia una dependencia degradada para fallar rápido y darle respiro para recuperarse.
- **Fallo en cascada:** Propagación de la lentitud o caída de un servicio hacia todos los servicios que dependen de él.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Contabilizar errores `400 Bad Request` o `404 Not Found` como fallos del Circuit Breaker: un cliente enviando SKUs inválidos abriría el circuito bloqueando a todos los usuarios sanos.

**Si algo falla:**
- **`NoSuchMethodException` en `fallbackMethod`:** El fallback debe devolver exactamente el mismo tipo (`Optional<ProductoCatalogo>`) y aceptar los mismos parámetros + `Throwable`.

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

**Problema real:** Cada capa de 3 microservicios configura 3 reintentos sin límite: un pequeño fallo en la capa 3 genera `3 * 3 * 3 = 27x` tráfico simultáneo rematando el servicio.

**Modelo mental:** El **Timeout Budget** es un reloj de ajedrez compartido: el tiempo del servicio externo (`Gateway: 3 s`) siempre debe ser MAYOR que la suma de intentos internos (`Pedidos -> Catalogo: 800 ms x 2 intentos`).

#### Cómo funciona

```mermaid
flowchart LR
  GW["Gateway (budget 3.0 s)"] --> Ped["Pedidos (timeout 1.5 s)"]
  Ped -->|"max 2 intentos x 500ms"| Cat["Catalogo (timeout 500 ms)"]
```

1. **Fijar timeouts decrecientes hacia adentro:** Gateway (3 s) > Pedidos (1.5 s) > Catalogo (500 ms).
2. **Reintentar solo en el borde más cercano al fallo:** Nunca apiles reintentos automáticos en todas las capas de una cadena.
3. **Exigir backoff + jitter:** `enableExponentialBackoff: true` + `enableRandomizedWait: true` en `resilience4j.retry`.

#### Conceptos clave
- **Timeout Budget:** Asignación decreciente de tiempos máximos a lo largo de una cadena de llamadas para no desperdiciar trabajo después de que el cliente ya canceló.
- **Retry Storm:** Amplificación exponencial de tráfico producida cuando múltiples capas reintentan simultáneamente contra un servicio degradado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Configuración Resilience4j acotada con backoff y jitter
```

> **Trampa común:** Poner `maxAttempts: 5` con `waitDuration: 3s` en un endpoint síncrono: el usuario espera 15 segundos congelado antes de recibir respuesta.

**Si algo falla:**
- **El orden de `Retry` y `CircuitBreaker` importa:** Por defecto en Resilience4j `Retry` es externo a `CircuitBreaker`, pero si abres el circuito quieres fallar rápido sin reintentar sobre `CallNotPermittedException` (configura `ignoreExceptions: [io.github.resilience4j.circuitbreaker.CallNotPermittedException]`).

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

**Problema real:** Un servicio secundario de recomendaciones se vuelve lento y deja sin hilos al endpoint principal de checkout.

**Modelo mental:** Un **Bulkhead** es como los compartimentos estancos de un barco: si entra agua en el compartimento de «recomendaciones» (límite máximo `10` llamadas concurrentes), el resto del barco («checkout y pedidos») sigue navegando intacto.

#### Cómo funciona

```mermaid
flowchart LR
  Req["Tráfico pedidos-service"] --> B1["Bulkhead recomendaciones (maxConcurrentCalls=5)"]
  Req --> B2["Checkout principal (100% protegido)"]
```

1. **Aplicar `@Bulkhead(name = "recomendaciones")`:** Acota cuántas llamadas simultáneas pueden esperar a ese servicio secundario.
2. **Elegir fallback honesto según criticidad:** Recomendaciones caídas -> lista vacía `[]`. Precio de pago caído -> fallar rápido con `503` (jamás inventar un precio `$0`).
3. **Emitir métrica cuando se activa un fallback:** Si un fallback es silencioso, puedes pasar días degradado sin enterarte.

#### Conceptos clave
- **Bulkhead:** Patrón que limita la concurrencia o hilos dedicados a una dependencia para contener fallos en un solo compartimento.
- **Degradación silenciosa:** Error operativo de devolver un fallback sin emitir métricas ni alertas visibles.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Devolver un fallback que aprueba una operación crítica (como un pago o validación de fraude) cuando el servicio remoto no respondió.

**Si algo falla:**
- **`BulkheadFullException` en carga normal:** Mide la concurrencia p95 real antes de ajustar `maxConcurrentCalls`.

#### Ejercicio verificable 3
¿Por qué devolver lista vacía `[]` es un buen fallback para recomendaciones, pero devolver `true` sería un error crítico para una verificación antifraude?

**Respuesta esperada:** Porque las recomendaciones son opcionales, mientras aprobar fraude sin verificar compromete la seguridad y las finanzas

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Circuit Breaker con Resilience4j: estados CLOSED, OPEN y HALF_OPEN**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un servicio A llama síncronamente al servicio B sin `timeout` ni `Circuit Breaker`; cuando B se ralentiza, A agota todos sus hilos y cae en cascada.

#### Procedimiento recomendado antes de programar (Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/spring-microservices/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/spring-microservices/7).
