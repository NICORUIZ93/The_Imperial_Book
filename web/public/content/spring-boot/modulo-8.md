# Módulo 8: AOP, proxies en acción, eventos locales y tareas programadas

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **AOP, proxies en acción, eventos locales y tareas programadas**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **AOP y proxies: cómo interceptar métodos con @Aspect y @Around**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **AOP, proxies en acción, eventos locales y tareas programadas**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **AOP, proxies en acción, eventos locales y tareas programadas**.

**Ficha conceptual (las 5 preguntas clave para AOP, proxies en acción, eventos locales y tareas programadas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **AOP, proxies en acción, eventos locales y tareas programadas** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **AOP, proxies en acción, eventos locales y tareas programadas** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **AOP, proxies en acción, eventos locales y tareas programadas** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **AOP, proxies en acción, eventos locales y tareas programadas**. |


### Tema 1: AOP y proxies: cómo interceptar métodos con @Aspect y @Around · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender cómo Spring aplica AOP mediante proxies dinámicos (mismo mecanismo de `@Transactional`)
- escribir un aspecto `@Around` limpio que mida latencia de servicios anotados con una anotación propia
- evitar la trampa de autoinvocación (`this.`) que también afecta a AOP

**Problema real:** Pegas `long t0 = System.nanoTime(); ... log.info(...)` al principio y final de 30 métodos de servicio contaminando la lógica de negocio.

**Modelo mental:** Un `@Aspect` con `@Around` es un filtro transparente envolviendo solo los métodos marcados con tu anotación `@MedirTiempo`: corre antes, llama `pjp.proceed()` y mide al regresar.

#### Cómo funciona

```mermaid
flowchart LR
  Call["Llamador"] --> Proxy["Proxy AOP (@Around)"]
  Proxy -->|"t0 = nanoTime(); proceed()"| Svc["Método anotado @MedirTiempo"]
  Svc --> Proxy
  Proxy -->|"log duración ms"| Call
```

1. **Definir anotación propia `@MedirTiempo`:** Evita expresiones pointcut frágiles basadas en nombres de paquetes.
2. **Invocar `pjp.proceed()` dentro de `try / finally`:** Garantiza medir incluso si el método lanza excepción y devuelve siempre el resultado original.
3. **Recordar el límite de los proxies:** AOP de Spring solo intercepta llamadas externas sobre métodos `public` de beans gestionados.

#### Conceptos clave
- **AOP (Aspect-Oriented Programming):** Paradigma para modularizar preocupaciones transversales (transacciones, métricas, seguridad) separadas de la lógica de negocio.
- **`ProceedingJoinPoint`:** Objeto recibido en `@Around` que representa el método interceptado y se ejecuta invocando `proceed()`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/aop
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/aop/AuditoriaTiempoAspect.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.aop;

import java.lang.annotation.*;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@interface MedirTiempo {}

@Aspect
@Component
public class AuditoriaTiempoAspect {
    private static final Logger log = LoggerFactory.getLogger(AuditoriaTiempoAspect.class);

    @Around("@annotation(com.aurora.api.aop.MedirTiempo)")
    public Object medir(ProceedingJoinPoint pjp) throws Throwable {
        long inicio = System.nanoTime();
        try {
            return pjp.proceed();
        } finally {
            long ms = (System.nanoTime() - inicio) / 1_000_000;
            log.info("Método {} completado en {} ms", pjp.getSignature().toShortString(), ms);
        }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Usar `try { return pjp.proceed(); } finally { ... }` garantiza no perder el valor de retorno ni tragar excepciones del servicio.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Olvidar `return pjp.proceed();` dentro de un `@Around`: el método real nunca se ejecuta y devuelve `null` silenciosamente.

**Si algo falla:**
- **El aspecto nunca se dispara:** Confirma que añadiste `spring-boot-starter-aspectj` en `build.gradle.kts`, que el aspecto tiene `@Component` y que la llamada viene de otro bean.

#### Ejercicio verificable 1
¿Qué método de `ProceedingJoinPoint` ejecuta realmente el método objetivo dentro de un consejo `@Around`?

**Respuesta esperada:** proceed()

</details>

### Tema 2: Eventos locales desacoplados con @TransactionalEventListener(AFTER_COMMIT) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- publicar eventos de dominio inmutables (`record PedidoConfirmado`) con `ApplicationEventPublisher`
- reaccionar únicamente cuando la transacción realmente confirmó usando `@TransactionalEventListener(phase = AFTER_COMMIT)`
- evitar enviar correos o notificaciones de pedidos que luego hicieron rollback

**Problema real:** Un listener normal `@EventListener` envía el correo «¡Tu pedido fue confirmado!» en medio de la transacción; dos milisegundos después la BD hace rollback por un error de constraint y el cliente recibe un correo falso.

**Modelo mental:** `@TransactionalEventListener(phase = AFTER_COMMIT)` espera pacientemente detrás de la línea de meta: solo dispara el correo si el `COMMIT` en PostgreSQL tuvo éxito real.

#### Cómo funciona

```mermaid
flowchart LR
  Svc["@Transactional confirmar()"] --> Pub["publisher.publishEvent(PedidoConfirmado)"]
  Pub --> Com{"¿COMMIT en BD exitoso?"}
  Com -->|"Sí"| Lis["@TransactionalEventListener(AFTER_COMMIT) -> Enviar correo"]
  Com -->|"Rollback"| Skip["Evento descartado (cero correos falsos)"]
```

1. **Modelar evento como `record`:** `public record PedidoConfirmado(String pedidoId, String email) {}`
2. **Publicar dentro de `@Transactional`:** `publisher.publishEvent(new PedidoConfirmado(id, email));`
3. **Escuchar en fase `AFTER_COMMIT`:** Anota el receptor con `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)`.

#### Conceptos clave
- **`ApplicationEventPublisher`:** Bus de eventos en memoria integrado en el contenedor de Spring para desacoplar módulos internos.
- **`TransactionPhase.AFTER_COMMIT`:** Fase transaccional que dispara el listener únicamente después de confirmar exitosamente la transacción SQL.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/eventos
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/eventos/NotificadorPedidoListener.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.eventos;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class NotificadorPedidoListener {
    public record PedidoConfirmado(String pedidoId, String email) {}
    private static final Logger log = LoggerFactory.getLogger(NotificadorPedidoListener.class);

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void alConfirmar(PedidoConfirmado evento) {
        log.info("Enviando confirmación real tras COMMIT para pedido={} a {}", evento.pedidoId(), evento.email());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Si el servicio que publicó `PedidoConfirmado` lanza una excepción antes del commit, `alConfirmar` jamás se invoca.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Intentar hacer una nueva escritura SQL dentro de un listener `AFTER_COMMIT` sin `@Transactional(propagation = REQUIRES_NEW)`: la transacción original ya cerró y el cambio se descarta silenciosamente.

**Si algo falla:**
- **El listener nunca se ejecuta en una prueba unitaria:** `@TransactionalEventListener` requiere una transacción activa en el publicador (o `fallbackExecution = true` si se publica fuera de transacción).

#### Ejercicio verificable 2
¿Por qué es peligroso enviar un correo de confirmación usando `@EventListener` normal en vez de `@TransactionalEventListener(AFTER_COMMIT)`?

**Respuesta esperada:** Porque el correo podría enviarse aunque la transacción SQL posterior haga rollback

</details>

### Tema 3: Tareas programadas (@Scheduled) y coordinación multi-réplica · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- habilitar planificación con `@EnableScheduling` y elegir entre `fixedDelay` y `cron`
- evitar que tareas lentas bloqueen otras tareas configurando un pool de scheduling
- entender por qué con 3 réplicas en producción necesitas un lock distribuido (como ShedLock) para no ejecutar el job 3 veces

**Problema real:** Despliegas 4 instancias de `aurora-api` en Kubernetes y una tarea `@Scheduled(cron = "0 0 9 * * *")` envía el resumen diario 4 veces repetidas a cada cliente.

**Modelo mental:** `@Scheduled` es un despertador local dentro de cada instancia; si tienes 4 instancias, sonarán 4 despertadores a la vez a menos que uses un candado compartido en BD/Redis (`ShedLock`) para que solo una gane el turno.

#### Cómo funciona

```mermaid
flowchart LR
  R1["Réplica 1 (@Scheduled)"] --> Lock{"Lock compartido (ShedLock / BD)"}
  R2["Réplica 2 (@Scheduled)"] --> Lock
  Lock -->|"Solo 1 gana"| Run["Ejecuta limpieza una sola vez"]
```

1. **Preferir `fixedDelayString` sobre `fixedRate`:** `fixedDelay` espera a que termine la corrida previa antes de contar el siguiente intervalo, evitando solapamientos locales.
2. **Externalizar el intervalo en `application.yml`:** `fixedDelayString = "${aurora.limpieza.delay-ms:60000}"` permite ajustar o desactivar en pruebas.
3. **Proteger en multi-instancia:** En producción con varias réplicas añade ShedLock (`@SchedulerLock`) o mueve el trabajo a un `CronJob` de Kubernetes.

#### Conceptos clave
- **`fixedDelay` vs `fixedRate`:** `fixedDelay` cuenta desde el FIN de la ejecución anterior; `fixedRate` cuenta desde el INICIO y puede acumular ejecuciones.
- **ShedLock:** Librería ligera que coordina tareas `@Scheduled` mediante una tabla SQL o Redis para garantizar ejecución única entre múltiples réplicas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/tareas
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/tareas/LimpiezaCarritosJob.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.tareas;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class LimpiezaCarritosJob {
    private static final Logger log = LoggerFactory.getLogger(LimpiezaCarritosJob.class);

    @Scheduled(fixedDelayString = "${aurora.limpieza.delay-ms:60000}")
    public void limpiarCarritosExpirados() {
        log.info("Ejecutando barrido seguro de carritos expirados");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Al usar `${aurora.limpieza.delay-ms:60000}`, el valor por defecto es 60 segundos pero en `application-test.yml` puedes cambiarlo o desactivar `@EnableScheduling` en el perfil de pruebas.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Dejar el tamaño por defecto del pool de `@Scheduled` (`1` hilo): si una tarea tarda 10 minutos, bloquea todas las demás tareas programadas de la aplicación.

**Si algo falla:**
- **La tarea nunca corre:** Verifica que pusiste `@EnableScheduling` en una clase `@Configuration` (o `AuroraApiApplication`).

#### Ejercicio verificable 3
¿Qué ocurre si despliegas 3 réplicas de una app Spring Boot con `@Scheduled` sin ningún mecanismo de bloqueo distribuido?

**Respuesta esperada:** La tarea se ejecutará 3 veces en paralelo (una por cada réplica)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **AOP y proxies: cómo interceptar métodos con @Aspect y @Around**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **AOP, proxies en acción, eventos locales y tareas programadas** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un método `@Service` anotado con `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)` intenta hacer un `INSERT` en otra tabla dentro del listener, pero el nuevo registro nunca aparece en PostgreSQL. ¿Por qué ocurre y cómo se soluciona?

#### Procedimiento recomendado antes de programar (AOP, proxies en acción, eventos locales y tareas programadas)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **AOP, proxies en acción, eventos locales y tareas programadas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **AOP, proxies en acción, eventos locales y tareas programadas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Spring, AOP y `@Transactional` actúan mediante proxies dinámicos sobre llamadas externas a métodos `public`, mientras `@TransactionalEventListener(AFTER_COMMIT)` desacopla efectos secundarios hasta confirmar la transacción SQL.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta `./gradlew compileJava` y valida que termina con código de salida `0`.
3. Invoca el método anotado con `@MedirTiempo` desde otro bean y observa el log de latencia en milisegundos.
- **Comprobación:** Verifica en los logs de consola que el aspecto registra el tiempo de ejecución y el listener solo corre tras `COMMIT`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **AOP, proxies en acción, eventos locales y tareas programadas** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **AOP, proxies en acción, eventos locales y tareas programadas** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La autoinvocación (`this.metodo()`) evita el proxy de Spring, haciendo que `@Around`, `@Transactional` o `@Async` sean ignorados silenciosamente.
- **Paso 1 · Desarrollo paso a paso:** 1. Llama a un método `@MedirTiempo` usando `this.` dentro del mismo `@Service` y observa que el aspecto no se ejecuta.
2. Extrae el método a un bean colaborador e inyéctalo por constructor.
3. Re-ejecuta y confirma que el proxy intercepta la llamada y registra la duración.
- **Comprobación:** Verifica en los logs que aparece la línea `Método ... completado en X ms`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **AOP, proxies en acción, eventos locales y tareas programadas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **AOP, proxies en acción, eventos locales y tareas programadas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o test de integración que verifique que el `@TransactionalEventListener(AFTER_COMMIT)` no se dispara cuando la transacción hace rollback.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta `./gradlew test` verificando que pase de forma determinista y cubra tanto el camino feliz como el rollback.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/spring-boot/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/spring-boot/9).
