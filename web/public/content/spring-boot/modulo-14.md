# Módulo 14: Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Mono, Flux, operadores reactivos y la regla de oro de no bloquear**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC**.

**Ficha conceptual (las 5 preguntas clave para Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC**. |


### Tema 1: Mono, Flux, operadores reactivos y la regla de oro de no bloquear · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- diferenciar `Mono<T>` (0..1 elemento) de `Flux<T>` (0..N elementos en streaming)
- componer tuberías no bloqueantes con `map`, `flatMap` y `onErrorResume`
- entender por qué llamar a `.block()` o JDBC bloqueante dentro del event loop de Netty congela todo el servidor

**Problema real:** Un equipo adopta WebFlux pero llama a un repositorio JPA/JDBC bloqueante dentro de un controlador reactivo: los 8 hilos de Netty se quedan bloqueados y el rendimiento cae peor que con Tomcat.

**Modelo mental:** El event loop de Netty es un único camarero ultrarrápido que jamás se detiene a cocinar: toma una orden (`Mono`), la pasa a la cocina asíncrona (`flatMap`) y atiende a otra mesa; si lo pones a esperar (`.block()`), todo el restaurante se paraliza.

#### Cómo funciona

```mermaid
flowchart LR
  Netty["Event Loop Netty (pocos hilos)"] --> Mono["Mono<Pedido> / Flux<Evento>"]
  Mono -->|"flatMap (no bloqueante)"| R2["R2DBC / WebClient"]
  Mono -.->|"PROHIBIDO: .block() o JDBC"| Freeze["Congela event loop!"]
```

1. **Elegir `Mono` vs `Flux`:** Un recurso -> `Mono<Producto>`; flujo continuo o SSE -> `Flux<Evento>`.
2. **Usar `flatMap` para llamadas asíncronas:** `map` transforma valores en memoria; `flatMap` encadena otro `Mono`/`Flux`.
3. **Suscribir o devolver a WebFlux:** Al igual que `Stream`, un `Mono` no hace nada hasta que alguien se suscribe (WebFlux se suscribe por ti al devolverlo desde el controlador).

#### Conceptos clave
- **`Mono<T>` / `Flux<T>`:** Publicadores de Project Reactor que representan secuencias asíncronas de 0..1 (`Mono`) o 0..N (`Flux`) elementos con soporte de backpressure.
- **Backpressure:** Mecanismo por el cual el consumidor indica al productor cuántos elementos puede procesar sin saturar su memoria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/reactivo
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/reactivo/StreamPedidosController.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.reactivo;

import java.time.Duration;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api/reactivo")
public class StreamPedidosController {
    public record Pulso(long secuencia, String estado) {}

    @GetMapping("/ping")
    public Mono<String> ping() {
        return Mono.just("aurora-webflux-ok");
    }

    @GetMapping(value = "/eventos", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<Pulso> flujoEventos() {
        return Flux.interval(Duration.ofSeconds(1))
            .take(5)
            .map(n -> new Pulso(n + 1, "EN_PROCESO"));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

`flujoEventos` emite 5 eventos SSE (`text/event-stream`) uno por segundo sin retener ningún hilo bloqueado mientras espera cada segundo.

**Salida esperada:**
```text
data:{"secuencia":1,"estado":"EN_PROCESO"} ... hasta secuencia 5
```

> **Trampa común:** Mezclar `spring-boot-starter-web` y `spring-boot-starter-webflux` en el mismo proyecto: Spring Boot prioriza Tomcat/MVC salvo configuración explícita.

**Si algo falla:**
- **Detectar bloqueos ocultos en tests:** Usa la librería `BlockHound` en pruebas para que falle inmediatamente si alguna librería intenta bloquear un hilo de Netty.

#### Ejercicio verificable 1
¿Por qué nunca debes llamar a `.block()` ni a JDBC/JPA bloqueante dentro de un hilo del event loop de WebFlux/Netty?

**Respuesta esperada:** Porque Netty tiene muy pocos hilos de event loop y bloquearlos paraliza todas las demás peticiones concurrentes

</details>

### Tema 2: Persistencia reactiva con R2DBC y WebClient no bloqueante · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender qué resuelve **R2DBC** frente a JDBC (driver SQL 100 % no bloqueante)
- componer llamadas HTTP remotas con `WebClient` sin bloquear hilos
- aplicar `.timeout(Duration)` y `.onErrorResume(...)` sobre tuberías Reactor

**Problema real:** Un desarrollador reemplaza `RestClient` por `WebClient` pero llama `.block()` al final para quedarse con un `String`, obteniendo la complejidad de Reactor sin ninguno de sus beneficios.

**Modelo mental:** La reactividad es todo o nada en la tubería: desde la entrada HTTP hasta la BD (`R2DBC`) y clientes (`WebClient`) todo encadena `Mono`/`Flux` sin romper el flujo no bloqueante.

#### Cómo funciona

```mermaid
flowchart LR
  Req["HTTP Netty"] --> WC["WebClient.get() -> Mono<Tasa>"]
  WC -->|"flatMap"| R2["R2DBC Repository -> Mono<Pedido>"]
  R2 --> Res["Respuesta HTTP reactiva"]
```

1. **Encadenar con `flatMap`:** Evita suscripciones anidadas dentro de `.subscribe(...)`.
2. **Acotar tiempo con `.timeout(Duration.ofSeconds(3))`:** Cancela automáticamente la suscripción aguas abajo si el proveedor no responde.
3. **Recuperar con `.onErrorResume(...)`:** Devuelve un `Mono` alternativo limpio ante errores de red.

#### Conceptos clave
- **R2DBC:** Especificación *Reactive Relational Database Connectivity* para drivers SQL no bloqueantes compatibles con Reactor.
- **`WebClient`:** Cliente HTTP no bloqueante de Spring WebFlux que devuelve `Mono` y `Flux`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/reactivo
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/reactivo/CotizadorReactivo.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.reactivo;

import java.time.Duration;
import reactor.core.publisher.Mono;

public class CotizadorReactivo {
    public Mono<Long> cotizarConRespaldo(Mono<Long> precioRemoto, long precioRespaldo) {
        return precioRemoto
            .timeout(Duration.ofSeconds(2))
            .onErrorResume(ex -> Mono.just(precioRespaldo));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Si `precioRemoto` tarda más de 2 segundos o emite un error, `.onErrorResume(...)` entrega `precioRespaldo` sin bloquear ningún hilo.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Llamar `.subscribe()` manualmente dentro de un controlador WebFlux sin devolver el `Mono`: la respuesta HTTP regresa vacía antes de que termine el trabajo y los errores se pierden.

**Si algo falla:**
- **El código dentro de `flatMap` nunca corre:** Verifica que retornaste el `Mono`/`Flux` al caller (o lo probaste con `StepVerifier`).

#### Ejercicio verificable 2
¿Qué especificación sustituye a JDBC cuando necesitas acceso SQL no bloqueante en Spring WebFlux?

**Respuesta esperada:** R2DBC

</details>

### Tema 3: Probar secuencias reactivas sin Thread.sleep usando StepVerifier · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- verificar emisiones, orden y terminación de `Mono`/`Flux` con `reactor.test.StepVerifier`
- simular el paso del tiempo en pruebas con `StepVerifier.withVirtualTime(...)` sin esperar segundos reales
- probar endpoints WebFlux con `WebTestClient`

**Problema real:** Un test reactivo usa `Thread.sleep(6000)` y falla aleatoriamente en CI cuando la máquina está ocupada.

**Modelo mental:** `StepVerifier` es un microscopio paso a paso para `Mono` y `Flux`: te deja afirmar exactamente qué elemento sale, cuándo ocurre un error y avanzar el reloj virtual sin dormir el hilo.

#### Cómo funciona

```mermaid
flowchart LR
  Flux["Flux.interval(1s).take(3)"] --> SV["StepVerifier.withVirtualTime"]
  SV -->|"thenAwait(3s)"| Ver["expectNext(0,1,2) -> verifyComplete() en <10ms"]
```

1. **Añadir `testImplementation("io.projectreactor:reactor-test")`:** Habilita `StepVerifier`.
2. **Terminar siempre con `.verifyComplete()` o `.verifyError(...)`:** Sin `.verify*()`, `StepVerifier` nunca se suscribe y el test pasa falsamente sin comprobar nada.
3. **Usar `withVirtualTime` para `delayElements`/`interval`:** Ejecuta tests temporales en milisegundos de forma 100 % determinista.

#### Conceptos clave
- **`StepVerifier`:** Utilidad de `reactor-test` para probar paso a paso cualquier `Mono` o `Flux`.
- **`WebTestClient`:** Cliente de pruebas para endpoints WebFlux (análogo reactivo a `MockMvc`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/test/java/com/aurora/api/reactivo
```

**Paso 2 — Escribe `src/test/java/com/aurora/api/reactivo/CotizadorReactivoTest.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.reactivo;

import org.junit.jupiter.api.Test;
import reactor.core.publisher.Mono;
import reactor.test.StepVerifier;

class CotizadorReactivoTest {
    @Test
    void devuelveRespaldoCuandoFallaElRemoto() {
        CotizadorReactivo svc = new CotizadorReactivo();
        Mono<Long> fallo = Mono.error(new RuntimeException("Red caída"));

        StepVerifier.create(svc.cotizarConRespaldo(fallo, 1490L))
            .expectNext(1490L)
            .verifyComplete();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew test --tests com.aurora.api.reactivo.CotizadorReactivoTest
```

`StepVerifier.create(...)` se suscribe al `Mono`, afirma que emite `1490L` y confirma que finaliza limpio con `verifyComplete()`.

**Salida esperada:**
```text
CotizadorReactivoTest > devuelveRespaldoCuandoFallaElRemoto() PASSED
```

**Trampa común:** Olvidar `.verifyComplete()` al final de `StepVerifier`: la prueba aparece verde sin haber ejecutado ni una aserción.

**Si algo falla:**
- **`StepVerifier` se cuelga en un `Flux` infinito:** Limita el flujo con `.take(n)` o `.thenCancel().verify()`.

#### Ejercicio verificable 3
¿Qué ocurre si creas una cadena con `StepVerifier.create(mono).expectNext(10)` pero olvidas llamar `.verifyComplete()` al final?

**Respuesta esperada:** No se suscribe ni ejecuta ninguna comprobación, generando un falso positivo

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Mono, Flux, operadores reactivos y la regla de oro de no bloquear**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `@RestController` recibe un DTO sin `@Valid` y guarda registros con campos vacíos en base de datos. ¿Qué anotación activa la validación automática?

#### Procedimiento recomendado antes de programar (Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 13](/curso/spring-boot/13) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 15](/curso/spring-boot/15).
