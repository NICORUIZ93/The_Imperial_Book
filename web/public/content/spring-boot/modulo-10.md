# Módulo 10: Concurrencia en Spring: @Async, Virtual Threads y propagación MDC

> **De dónde venimos:** En el [Módulo 9: RestClient y caché Redis](/curso/spring-boot/9) dejaste listo en `~/labs/spring-boot/aurora-api`: *Cliente RestClient con timeouts HTTP explícitos y capa de caché con TTL en Redis para el catálogo*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC**.

## Aprende construyendo

### Tema 1: Activar Virtual Threads en Spring Boot 3.2+ con una sola propiedad · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar Virtual Threads en Tomcat y tareas de Spring con `spring.threads.virtual.enabled: true`
- comprobar en un endpoint que las peticiones HTTP corren realmente en hilos virtuales (`Thread.currentThread().isVirtual()`)
- entender que Virtual Threads aumentan concurrencia en E/S pero no amplían el tamaño de tu pool HikariCP

> **Antes de empezar:** Ya conoces Virtual Threads del curso de Java (Módulo 7). En Spring Boot 3.2+ sobre Java 21+, Tomcat puede asignar un hilo virtual ligero a cada petición HTTP automáticamente.

> **Problema real:** Un equipo activa `spring.threads.virtual.enabled: true` y sube el tráfico a 2,000 peticiones concurrentes, pero el pool de PostgreSQL sigue en 10 conexiones y todo falla por `HikariPool - Connection is not available`.

> **Modelo mental:** Activar Virtual Threads amplía las cajas registradoras de tu tienda de 200 a miles; pero si detrás solo hay 10 puertas hacia la bodega (HikariCP), debes mantener tus consultas SQL rápidas y tus transacciones cortas.

#### Cómo funciona

```mermaid
flowchart LR
  Http["Miles de peticiones HTTP"] --> VT["Tomcat Virtual Threads"]
  VT -->|"consultas cortas"| Pool["HikariCP (pool acotado)"]
  Pool --> DB["PostgreSQL"]
```

1. **Activar en `application.yml`:** `spring.threads.virtual.enabled: true` habilita hilos virtuales en Tomcat y `@Async`.
2. **Verificar en runtime:** `Thread.currentThread().isVirtual()` devuelve `true` dentro de tus controladores.
3. **Acotar recursos externos:** Usa `Semaphore` si necesitas limitar llamadas simultáneas a un proveedor externo lento.

#### Glosario del tema
- **`spring.threads.virtual.enabled`:** Propiedad de Spring Boot 3.2+ que configura Tomcat y ejecutores de tareas sobre hilos virtuales de Java 21+.
- **Pool HikariCP:** Pool de conexiones JDBC por defecto en Spring Boot (tamaño defecto 10).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/web/HiloInfoController.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `curl -s http://localhost:8080/api/runtime/hilo`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/web
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/web/HiloInfoController.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.web;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HiloInfoController {
    @GetMapping("/api/runtime/hilo")
    public Map<String, Object> infoHilo() {
        Thread actual = Thread.currentThread();
        return Map.of("nombre", actual.toString(), "esVirtual", actual.isVirtual());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
curl -s http://localhost:8080/api/runtime/hilo
```

Al consultar `/api/runtime/hilo` con `spring.threads.virtual.enabled: true`, la respuesta confirma `"esVirtual":true`.

> **Salida esperada:**
> ```text
> {"nombre":"VirtualThread[...]/runnable@...","esVirtual":true}
> ```

> **Trampa común:** Aumentar `hikari.maximum-pool-size` a 500 pensando que con Virtual Threads hacen falta 500 conexiones a PostgreSQL: eso satura la base de datos por contención; mantén el pool moderado (10–30).

> **Si algo falla:**
> - **`esVirtual` devuelve `false`:** Revisa que corres sobre JDK 21+ y que la propiedad `spring.threads.virtual.enabled: true` está en el perfil activo.

> **Dudas frecuentes:**
> - *¿Spring MVC + Virtual Threads reemplaza a WebFlux?* Para la gran mayoría de APIs CRUD con JDBC/JPA y `RestClient`, sí: ofrece alta concurrencia con código imperativo simple y depurable.

#### Ejercicio verificable 1
¿Qué propiedad de `application.yml` activa Virtual Threads para las peticiones HTTP en Spring Boot 3.2+ sobre Java 21?

**Respuesta esperada:** spring.threads.virtual.enabled: true

</details>

### Tema 2: Tareas asíncronas con @Async y ejecutores acotados · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- habilitar `@Async` con `@EnableAsync` usando un `ThreadPoolTaskExecutor` con cola y límite reales
- manejar excepciones de métodos `@Async void` con `AsyncUncaughtExceptionHandler`
- evitar la trampa de autoinvocación (`this.enviarAsync()`) que ejecuta en el mismo hilo

> **Antes de empezar:** Algunas tareas (generar un PDF o enviar un correo de bienvenida) no deben hacer esperar al usuario HTTP; `@Async` las delega a otro hilo devolviendo respuesta rápida.

> **Problema real:** Alguien activa `@EnableAsync` sin definir límites de cola (`queueCapacity = Integer.MAX_VALUE`); cuando el servidor de correo se cae, millones de tareas se acumulan en RAM hasta provocar `OutOfMemoryError`.

> **Modelo mental:** Un `ThreadPoolTaskExecutor` bien configurado tiene tres guardias: hilos activos (`maxPoolSize`), sala de espera acotada (`queueCapacity`) y política clara cuando la sala se llena (`RejectedExecutionHandler`).

#### Cómo funciona

```mermaid
flowchart LR
  Ctrl["Controller devuelve 202 Accepted"] --> Proxy["Proxy @Async"]
  Proxy --> Exec["TaskExecutor (max=8, queue=100)"]
  Exec --> Work["Generar recibo PDF en segundo plano"]
```

1. **Definir un `Executor` acotado:** Fija `corePoolSize`, `maxPoolSize`, `queueCapacity` y `setWaitForTasksToCompleteOnShutdown(true)`.
2. **Llamar desde otro bean:** El método `@Async` vive en su propio `@Service` para que el proxy realmente despache en segundo plano.
3. **Capturar fallos explícitamente:** Devuelve `CompletableFuture<T>` o registra un `AsyncUncaughtExceptionHandler`.

#### Glosario del tema
- **`@Async`:** Anotación de Spring que delega la ejecución de un método público a un `TaskExecutor` en segundo plano.
- **Backpressure en cola:** Rechazar o desacelerar nuevas tareas cuando la cola acotada se llena para proteger la memoria del proceso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/config/AsyncConfig.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/config
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/config/AsyncConfig.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.config;

import java.util.concurrent.Executor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

@Configuration
@EnableAsync
public class AsyncConfig {
    @Bean("auroraAsyncExecutor")
    public Executor auroraAsyncExecutor() {
        ThreadPoolTaskExecutor exec = new ThreadPoolTaskExecutor();
        exec.setCorePoolSize(4);
        exec.setMaxPoolSize(8);
        exec.setQueueCapacity(100);
        exec.setThreadNamePrefix("aurora-async-");
        exec.setWaitForTasksToCompleteOnShutdown(true);
        exec.setAwaitTerminationSeconds(15);
        exec.initialize();
        return exec;
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Limitar `queueCapacity` a `100` protege la memoria frente a fallos prolongados, y `setWaitForTasksToCompleteOnShutdown(true)` evita cortar recibos a medias al desplegar.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Llamar `@Async` desde un método dentro de la misma clase: corre de forma síncrona en el hilo HTTP porque se salta el proxy.

> **Si algo falla:**
> - **Las excepciones en `@Async void` desaparecen:** Implementa `AsyncConfigurer.getAsyncUncaughtExceptionHandler()` o devuelve `CompletableFuture<Void>`.

> **Dudas frecuentes:**
> - *¿`@Async` conserva el `@Transactional` del llamador?* No: cada hilo nuevo tiene su propia conexión y contexto transaccional independiente.

#### Ejercicio verificable 2
¿Por qué es peligroso dejar `queueCapacity` sin límite en un `ThreadPoolTaskExecutor`?

**Respuesta esperada:** Porque ante una dependencia lenta las tareas pendientes crecen sin tope hasta provocar OutOfMemoryError

</details>

### Tema 3: Propagar contexto de trazabilidad (MDC) hacia hilos @Async con TaskDecorator · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender por qué `MDC` (respaldado por `ThreadLocal`) se pierde al cruzar hacia un hilo `@Async`
- implementar un `TaskDecorator` que copie el mapa `MDC` del hilo padre al hilo hijo y lo limpie en `finally`
- rastrear una petición completa desde el controlador HTTP hasta su tarea en segundo plano

> **Antes de empezar:** `MDC` guarda el `requestId` dentro de un `ThreadLocal` pegado al hilo HTTP; cuando `@Async` salta a otro hilo, el log del worker sale sin `requestId`.

> **Problema real:** Un cliente reporta que su recibo falló en segundo plano; encuentras el error en los logs del worker pero no tiene `requestId` para relacionarlo con el pedido original.

> **Modelo mental:** `TaskDecorator` es una etiqueta de equipaje: antes de mandar la maleta al hilo `@Async`, copia el `requestId` del hilo HTTP, se lo pega al hilo trabajador y lo borra en `finally` al terminar.

#### Cómo funciona

```mermaid
flowchart LR
  H1["Hilo HTTP (MDC requestId=R-42)"] --> Dec["TaskDecorator captura copia MDC"]
  Dec --> H2["Hilo Async restaura MDC(R-42) -> ejecuta -> MDC.clear()"]
```

1. **Capturar copia en el hilo llamador:** `Map<String, String> ctx = MDC.getCopyOfContextMap();`
2. **Restaurar dentro del `Runnable` hijo:** Si `ctx != null`, llama `MDC.setContextMap(ctx)` antes de `runnable.run()`.
3. **Limpiar SIEMPRE en `finally`:** `MDC.clear()` evita contaminar futuras tareas que reutilicen el mismo hilo del pool.

#### Glosario del tema
- **`TaskDecorator`:** Interfaz funcional de Spring que envuelve cada `Runnable` enviado a un `TaskExecutor` para propagar contexto como MDC o seguridad.
- **`ThreadLocal`:** Variable con copia independiente por hilo que no se hereda automáticamente en pools reutilizados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/config/MdcTaskDecorator.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/config
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/config/MdcTaskDecorator.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.config;

import java.util.Map;
import org.slf4j.MDC;
import org.springframework.core.task.TaskDecorator;

public class MdcTaskDecorator implements TaskDecorator {
    @Override
    public Runnable decorate(Runnable runnable) {
        Map<String, String> contextoPadre = MDC.getCopyOfContextMap();
        return () -> {
            try {
                if (contextoPadre != null) MDC.setContextMap(contextoPadre);
                runnable.run();
            } finally {
                MDC.clear();
            }
        };
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

`MDC.getCopyOfContextMap()` corre en el hilo HTTP que envía la tarea; la lambda corre en el hilo worker, restaura el `requestId` y lo limpia en `finally`.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Olvidar `MDC.clear()` en `finally`: el siguiente cliente que caiga en ese mismo hilo del pool heredará el `requestId` del cliente anterior.

> **Si algo falla:**
> - **`MDC` sigue llegando vacío:** Verifica que registraste `exec.setTaskDecorator(new MdcTaskDecorator())` antes de `exec.initialize()`.

> **Dudas frecuentes:**
> - *¿Spring Boot 3 tiene propagación automática para trazas OpenTelemetry?* Sí, con `ContextPropagatingTaskDecorator` de Micrometer Context Propagation.

#### Ejercicio verificable 3
¿Por qué debe invocarse `MDC.clear()` dentro de un bloque `finally` en un `TaskDecorator`?

**Respuesta esperada:** Para evitar que el contexto de trazabilidad de una tarea contamine la siguiente tarea que reutilice ese hilo del pool

</details>

> **Hacia dónde vamos:** Ya tienes listo *Configuración spring.threads.virtual.enabled=true y TaskExecutor acotado con TaskDecorator de MDC* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 11: RabbitMQ y Spring AMQP](/curso/spring-boot/11) continuaremos sobre estos mismos archivos para avanzar a **Mensajería asíncrona con RabbitMQ y Spring AMQP**.
