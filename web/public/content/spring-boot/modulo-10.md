# Módulo 10: Concurrencia en Spring: @Async, Virtual Threads y propagación MDC

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Activar Virtual Threads en Spring Boot 3.2+ con una sola propiedad**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC**.

**Ficha conceptual (las 5 preguntas clave para Concurrencia en Spring: @Async, Virtual Threads y propagación MDC):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC**. |


### Tema 1: Activar Virtual Threads en Spring Boot 3.2+ con una sola propiedad · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar Virtual Threads en Tomcat y tareas de Spring con `spring.threads.virtual.enabled: true`
- comprobar en un endpoint que las peticiones HTTP corren realmente en hilos virtuales (`Thread.currentThread().isVirtual()`)
- entender que Virtual Threads aumentan concurrencia en E/S pero no amplían el tamaño de tu pool HikariCP

**Problema real:** Un equipo activa `spring.threads.virtual.enabled: true` y sube el tráfico a 2,000 peticiones concurrentes, pero el pool de PostgreSQL sigue en 10 conexiones y todo falla por `HikariPool - Connection is not available`.

**Modelo mental:** Activar Virtual Threads amplía las cajas registradoras de tu tienda de 200 a miles; pero si detrás solo hay 10 puertas hacia la bodega (HikariCP), debes mantener tus consultas SQL rápidas y tus transacciones cortas.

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

#### Conceptos clave
- **`spring.threads.virtual.enabled`:** Propiedad de Spring Boot 3.2+ que configura Tomcat y ejecutores de tareas sobre hilos virtuales de Java 21+.
- **Pool HikariCP:** Pool de conexiones JDBC por defecto en Spring Boot (tamaño defecto 10).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
{"nombre":"VirtualThread[...]/runnable@...","esVirtual":true}
```

> **Trampa común:** Aumentar `hikari.maximum-pool-size` a 500 pensando que con Virtual Threads hacen falta 500 conexiones a PostgreSQL: eso satura la base de datos por contención; mantén el pool moderado (10–30).

**Si algo falla:**
- **`esVirtual` devuelve `false`:** Revisa que corres sobre JDK 21+ y que la propiedad `spring.threads.virtual.enabled: true` está en el perfil activo.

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

**Problema real:** Alguien activa `@EnableAsync` sin definir límites de cola (`queueCapacity = Integer.MAX_VALUE`); cuando el servidor de correo se cae, millones de tareas se acumulan en RAM hasta provocar `OutOfMemoryError`.

**Modelo mental:** Un `ThreadPoolTaskExecutor` bien configurado tiene tres guardias: hilos activos (`maxPoolSize`), sala de espera acotada (`queueCapacity`) y política clara cuando la sala se llena (`RejectedExecutionHandler`).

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

#### Conceptos clave
- **`@Async`:** Anotación de Spring que delega la ejecución de un método público a un `TaskExecutor` en segundo plano.
- **Backpressure en cola:** Rechazar o desacelerar nuevas tareas cuando la cola acotada se llena para proteger la memoria del proceso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Llamar `@Async` desde un método dentro de la misma clase: corre de forma síncrona en el hilo HTTP porque se salta el proxy.

**Si algo falla:**
- **Las excepciones en `@Async void` desaparecen:** Implementa `AsyncConfigurer.getAsyncUncaughtExceptionHandler()` o devuelve `CompletableFuture<Void>`.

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

**Problema real:** Un cliente reporta que su recibo falló en segundo plano; encuentras el error en los logs del worker pero no tiene `requestId` para relacionarlo con el pedido original.

**Modelo mental:** `TaskDecorator` es una etiqueta de equipaje: antes de mandar la maleta al hilo `@Async`, copia el `requestId` del hilo HTTP, se lo pega al hilo trabajador y lo borra en `finally` al terminar.

#### Cómo funciona

```mermaid
flowchart LR
  H1["Hilo HTTP (MDC requestId=R-42)"] --> Dec["TaskDecorator captura copia MDC"]
  Dec --> H2["Hilo Async restaura MDC(R-42) -> ejecuta -> MDC.clear()"]
```

1. **Capturar copia en el hilo llamador:** `Map<String, String> ctx = MDC.getCopyOfContextMap();`
2. **Restaurar dentro del `Runnable` hijo:** Si `ctx != null`, llama `MDC.setContextMap(ctx)` antes de `runnable.run()`.
3. **Limpiar SIEMPRE en `finally`:** `MDC.clear()` evita contaminar futuras tareas que reutilicen el mismo hilo del pool.

#### Conceptos clave
- **`TaskDecorator`:** Interfaz funcional de Spring que envuelve cada `Runnable` enviado a un `TaskExecutor` para propagar contexto como MDC o seguridad.
- **`ThreadLocal`:** Variable con copia independiente por hilo que no se hereda automáticamente en pools reutilizados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Olvidar `MDC.clear()` en `finally`: el siguiente cliente que caiga en ese mismo hilo del pool heredará el `requestId` del cliente anterior.

**Si algo falla:**
- **`MDC` sigue llegando vacío:** Verifica que registraste `exec.setTaskDecorator(new MdcTaskDecorator())` antes de `exec.initialize()`.

#### Ejercicio verificable 3
¿Por qué debe invocarse `MDC.clear()` dentro de un bloque `finally` en un `TaskDecorator`?

**Respuesta esperada:** Para evitar que el contexto de trazabilidad de una tarea contamine la siguiente tarea que reutilice ese hilo del pool

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Activar Virtual Threads en Spring Boot 3.2+ con una sola propiedad**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un método `@Transactional` captura la excepción `RuntimeException` con `try/catch` sin relanzarla ni marcar rollback, y los cambios parciales quedan guardados. Explica por qué.

#### Procedimiento recomendado antes de programar (Concurrencia en Spring: @Async, Virtual Threads y propagación MDC)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/spring-boot/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/spring-boot/11).
