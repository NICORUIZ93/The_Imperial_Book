# Módulo 9: Concurrencia avanzada en Spring

> Conectar el modelo de concurrencia de la JVM con los proxies de Spring: configurando `TaskExecutor` con límites reales para `@Async`, evitando la trampa clásica de la autoinvocación (`this.metodo()`), sincronizando con locks explícitos, propagando `traceId` con `TaskDecorator` y entendiendo las políticas declarativas modernas.

## Aprende construyendo

### Tema 1: @Async y ejecutores con límites reales · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- habilitar ejecución asíncrona con `@EnableAsync` y `@Async("nombreExecutor")`;
- dimensionar un `ThreadPoolTaskExecutor` acotado (core, max, cola y política de rechazo);
- manejar excepciones en tareas `CompletableFuture` frente a métodos `void` con `AsyncUncaughtExceptionHandler`.

**Conceptos clave:** `@Async`, `ThreadPoolTaskExecutor`, `CompletableFuture`, `cola acotada`

> **Problema real:** Un controlador dispara un envío de correo con `@Async` usando el ejecutor por defecto sin límite adecuado bajo un pico de tráfico, o lanza una tarea `void` que falla silenciosamente sin que nadie se entere.

> **Modelo mental:** `@Async` pasa la tarea a una cocina trasera (`TaskExecutor`) para que el mesero (hilo HTTP) pueda volver rápido a atender otras mesas. Si esa cocina tiene infinitos pedidos sin límite de cola, termina sin memoria (`OutOfMemoryError`).

#### Glosario del tema

**ThreadPoolTaskExecutor**
- **Definición técnica:** Implementación de `TaskExecutor` en Spring configurable con tamaño base (*corePoolSize*), máximo (*maxPoolSize*), capacidad de cola (*queueCapacity*), prefijo de hilos y política de rechazo (*RejectedExecutionHandler*).
- **En palabras sencillas:** La piscina controlada de hilos trabajadores donde entregas tareas en segundo plano con topes claros para no saturar el servidor.
- **Dónde se rompe la comparación:** Si dejas `queueCapacity` ilimitado (`Integer.MAX_VALUE`), `maxPoolSize` nunca llega a crear hilos nuevos y la cola crece hasta agotar la RAM.
- **Ejemplo:** `@Async("mailExecutor") public CompletableFuture<Void> enviar(String to) { ... }`.
- **Error típico:** Usar `@Async` sobre métodos `void` esperando que el caller HTTP capture la excepción en un `try/catch` normal.

#### ► CÓMO FUNCIONA

```mermaid
flowchart LR
  R["Request HTTP"] --> S["Service"]
  S -->|"Devuelve rápido"| Q["Response 202"]
  S -->|"@Async(mailExecutor)"| E["ThreadPoolTaskExecutor (con límites)"]
  E --> N["Envía notificación"]
```

```java
@Async("mailExecutor")
public CompletableFuture<Void> enviar(String to) {
  return CompletableFuture.completedFuture(null);
}
```

> **Trampa común:** No uses `@Async` sin definir nombres explícitos de `ThreadPoolTaskExecutor`, prefijo de hilo (`mail-`) y una `queueCapacity` acotada.

#### Checkpoint 1.1
Si un método `@Async` devuelve `void` y lanza una excepción, ¿el bloque `try/catch` del controlador que lo llamó la captura?

Respuesta: No; el método corre en otro hilo después de que el caller continuó, por lo que requiere `CompletableFuture` o un `AsyncUncaughtExceptionHandler`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Declara un ejecutor acotado
Define un `@Bean("mailExecutor")` devolviendo `ThreadPoolTaskExecutor` con `corePoolSize`, `maxPoolSize`, `queueCapacity` y `threadNamePrefix` claros para identificarlo en logs y thread dumps.

#### Ejercicio verificable 1
Avanzado. ¿Qué anotación de configuración de Spring activa el procesamiento de métodos anotados con `@Async` en los proxies?

<details>
<summary>Ver solución comentada</summary>

`@EnableAsync` en una clase `@Configuration` habilita el interceptor AOP necesario para despachar llamadas `@Async` en el `TaskExecutor`.

</details>

**Respuesta esperada:** @EnableAsync

</details>

### Tema 2: El bug clásico de la autoinvocación (Self-invocation) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar cómo los proxies de Spring AOP envuelven los beans en el borde de entrada;
- diagnosticar por qué `this.metodoAsync()` (o `this.metodoTransactional()`) se ejecuta de forma síncrona en el mismo hilo;
- corregir la autoinvocación extrayendo un bean colaborador separado.

**Conceptos clave:** `proxy AOP`, `self-invocation`, `mismo hilo`, `separación de beans`

> **Problema real:** Escribes `@Async` en `enviarCorreo()` dentro de `PedidoService` y lo llamas desde `crearPedido()` en el mismo archivo. Todo sigue tardando 3 segundos y ocurre en el mismo hilo `http-nio-8080-exec-1`!

> **Modelo mental:** El proxy de Spring es el guardia de seguridad en la **puerta de entrada** de la oficina: si llamas a alguien desde otra oficina entras por la puerta y el guardia aplica `@Async` o `@Transactional`; pero si caminas directo de tu escritorio al escritorio de al lado (`this.metodo()`), jamás pasas por la puerta.

#### ► CÓMO FUNCIONA

```java
class Service {
  String asyncLike() { return Thread.currentThread().getName(); }
  String callDirect() { return asyncLike(); } // bypass del proxy
}

public class DemoSelf {
  public static void main(String[] args) {
    Service s = new Service();
    System.out.println(s.callDirect().equals(Thread.currentThread().getName()));
  }
}
```

> **Trampa común:** Poner `@Async` o `@Transactional` en métodos `private` o invocados vía `this.` dentro de la misma clase: el proxy estándar de Spring no intercepta esas llamadas.

#### Checkpoint 2.1
¿Cuál es la solución arquitectónica más limpia cuando necesitas llamar un método `@Async` desde otro método de negocio?

Respuesta: Extraer el método asíncrono a otro bean Spring dedicado (por ejemplo `NotificadorAsyncService`) e inyectarlo por constructor para atravesar su proxy.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Reproduce el patrón en Java puro
```bash
javac DemoSelf.java
java DemoSelf
```

```text
true
```

#### Ejercicio verificable 2
Avanzado. Cuando un método de un bean Spring llama directamente a otro método `@Async` del mismo objeto vía `this.otroMetodo()`, ¿qué componente intermedio de Spring queda omitido?

<details>
<summary>Ver solución comentada</summary>

El **proxy** (AOP) generado por Spring queda omitido en llamadas internas directas (`this.`), ejecutando el método de forma síncrona en el hilo actual.

</details>

**Respuesta esperada:** proxy

</details>

### Tema 3: Locks, semáforos y propagación de MDC · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- proteger secciones críticas con `ReentrantLock` liberando siempre en `finally`;
- limitar concurrencia simultánea hacia un recurso escaso mediante `Semaphore`;
- propagar el contexto de trazabilidad (`MDC` / `traceId`) hacia hilos asíncronos usando `TaskDecorator`.

**Conceptos clave:** `ReentrantLock`, `Semaphore`, `MDC`, `TaskDecorator`

> **Problema real:** Al activar `@Async`, tus logs de notificación desaparecen de Kibana cuando filtras por `traceId` porque cada hilo nuevo arranca con el `MDC` vacío.

> **Modelo mental:** `MDC` es una libreta guardada en el bolsillo local de cada hilo (`ThreadLocal`); al delegar trabajo a un trabajador nuevo del pool, `TaskDecorator` fotocopia la libreta antes del salto y la limpia al terminar para no contaminar la siguiente tarea que reuse ese mismo hilo.

#### ► CÓMO FUNCIONA

```java
import java.util.concurrent.*;
import java.util.concurrent.locks.*;

public class DemoLock {
  static int c = 0;
  static final Lock lock = new ReentrantLock();

  public static void main(String[] args) throws Exception {
    ExecutorService ex = Executors.newFixedThreadPool(4);
    for (int i = 0; i < 1000; i++) {
      ex.submit(() -> {
        lock.lock();
        try {
          c++;
        } finally {
          lock.unlock();
        }
      });
    }
    ex.shutdown();
    ex.awaitTermination(5, TimeUnit.SECONDS);
    System.out.println(c);
  }
}
```

> **Trampa común:** Olvidar el bloque `try / finally { lock.unlock(); }` deja el lock bloqueado para siempre si ocurre cualquier excepción, colgando toda la aplicación (*deadlock* lógico), y olvidar limpiar el `MDC` mezcla `traceId` de usuarios distintos en el mismo hilo del pool.

#### Checkpoint 3.1
¿Qué interfaz de Spring permite copiar el `MDC` del hilo origen al hilo trabajador de `ThreadPoolTaskExecutor` y limpiarlo al acabar?

Respuesta: `TaskDecorator` (registrado con `executor.setTaskDecorator(...)`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Verifica exclusión mutua segura con `DemoLock.java`
```bash
javac DemoLock.java
java DemoLock
```

```text
1000
```

#### Ejercicio verificable 3
Avanzado. ¿Qué interfaz de configuración de `ThreadPoolTaskExecutor` en Spring permite envolver cada `Runnable` para copiar y limpiar el contexto `MDC` entre hilos?

<details>
<summary>Ver solución comentada</summary>

`TaskDecorator` captura el contexto del hilo emisor antes de encolar la tarea, lo restaura en el hilo destino y lo limpia en un `finally` al finalizar.

</details>

**Respuesta esperada:** TaskDecorator

</details>

### Tema 4: Resiliencia declarativa y límites de concurrencia · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- diferenciar reintentos declarativos vs límites máximos de concurrencia (*bulkhead*);
- verificar compatibilidad real entre Spring Boot 3.5.x (`spring-retry` / Resilience4j) y capacidades introducidas en Spring Framework 7;
- exigir idempotencia antes de aplicar cualquier política automática de reintento.

**Conceptos clave:** `Resilience4j`, `@Retryable`, `@ConcurrencyLimit`, `idempotencia`

> **Problema real:** Un desarrollador añade reintentos automáticos sobre una llamada `POST /cobros` sin clave de idempotencia; ante una respuesta lenta pero exitosa del banco, el reintento genera un segundo cargo real al cliente.

> **Modelo mental:** Reintentar sin idempotencia es apretar tres veces el timbre de pago automático cuando la pantalla tardó 2 segundos en actualizarse: cada clic adicional repite la orden de cobro.

#### ► CÓMO FUNCIONA

- En **Spring Boot 3.x**, las políticas declarativas de resiliencia suelen apoyarse en **Resilience4j** (`@Retry`, `@CircuitBreaker`, `@Bulkhead`) o `spring-retry`.
- En **Spring Framework 7**, el núcleo incorpora anotaciones nativas como `@Retryable` y `@ConcurrencyLimit`.

**Requisito del entorno:** Verifica la versión concreta de Spring Framework / Boot de tu `pom.xml` o `build.gradle.kts` antes de depender de `@ConcurrencyLimit` del core frente a Resilience4j.

> **Trampa común:** Nunca habilites `@Retryable` sobre operaciones no idempotentes que modifican dinero, inventario o envían correos sin deduplicación previa.

#### Checkpoint 4.1
¿Qué condición indispensable debe cumplir una operación de escritura antes de permitir reintentos automáticos?

Respuesta: Debe ser **idempotente** (por ejemplo usando una clave única `Idempotency-Key` en destino).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Audita tus llamadas remotas
Lista tus integraciones externas y clasifica cada una: lectura/idempotente (apto para retry acotado) vs mutación no idempotente (proteger con idempotency key primero).

#### Resumen
- Configura `ThreadPoolTaskExecutor` con límites claros y prefijos de hilos.
- Evita autoinvocación `@Async` / `@Transactional` separando colaboradores.
- Usa `finally { lock.unlock(); }`, propaga `MDC` con `TaskDecorator` y exige idempotencia antes de reintentar.

#### Ejercicio verificable 4
Avanzado. ¿Qué bloque de Java garantiza que un `ReentrantLock` siempre se libere incluso si ocurre una excepción dentro de la sección crítica?

<details>
<summary>Ver solución comentada</summary>

`finally` se ejecuta tanto en retorno normal como ante excepciones, evitando que el lock quede tomado permanentemente.

</details>

**Respuesta esperada:** finally

#### En el trabajo
Conocer cómo interactúan los hilos de la JVM, los proxies de Spring AOP y el `MDC` permite resolver en minutos bugs reales de bloqueos silenciosos y trazas perdidas en producción.

</details>
