# Módulo 8: AOP, proxies en acción, eventos locales y tareas programadas

> **De dónde venimos:** En el [Módulo 7: Actuator y observabilidad](/curso/spring-boot/7) dejaste listo en `~/labs/spring-boot/aurora-api`: *Record @ConfigurationProperties validado fail-fast y endpoints /actuator/health y métricas Micrometer activos*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **AOP, proxies en acción, eventos locales y tareas programadas**.

## Aprende construyendo

### Tema 1: AOP y proxies: cómo interceptar métodos con @Aspect y @Around · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender cómo Spring aplica AOP mediante proxies dinámicos (mismo mecanismo de `@Transactional`)
- escribir un aspecto `@Around` limpio que mida latencia de servicios anotados con una anotación propia
- evitar la trampa de autoinvocación (`this.`) que también afecta a AOP

> **Antes de empezar:** Ya viste proxies al usar `@Transactional` (Módulo 3). **AOP (Programación Orientada a Aspectos)** te permite escribir tus propios interceptores para auditoría o medición sin repetir código en 20 servicios.

> **Problema real:** Pegas `long t0 = System.nanoTime(); ... log.info(...)` al principio y final de 30 métodos de servicio contaminando la lógica de negocio.

> **Modelo mental:** Un `@Aspect` con `@Around` es un filtro transparente envolviendo solo los métodos marcados con tu anotación `@MedirTiempo`: corre antes, llama `pjp.proceed()` y mide al regresar.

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

#### Glosario del tema
- **AOP (Aspect-Oriented Programming):** Paradigma para modularizar preocupaciones transversales (transacciones, métricas, seguridad) separadas de la lógica de negocio.
- **`ProceedingJoinPoint`:** Objeto recibido en `@Around` que representa el método interceptado y se ejecuta invocando `proceed()`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/aop/AuditoriaTiempoAspect.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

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

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Olvidar `return pjp.proceed();` dentro de un `@Around`: el método real nunca se ejecuta y devuelve `null` silenciosamente.

> **Si algo falla:**
> - **El aspecto nunca se dispara:** Confirma que añadiste `spring-boot-starter-aop` en `build.gradle.kts`, que el aspecto tiene `@Component` y que la llamada viene de otro bean.

> **Dudas frecuentes:**
> - *¿Debo meter reglas de negocio dentro de un `@Aspect`?* Nunca: AOP oculta el flujo de ejecución; resérvalo estrictamente para infraestructura transversal (latencia, auditoría, locks).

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

> **Antes de empezar:** Cuando se confirma un pedido hay que enviar correo, sumar puntos y avisar al almacén. Si metes todo eso en `PedidoService`, el servicio se acopla a cinco módulos.

> **Problema real:** Un listener normal `@EventListener` envía el correo «¡Tu pedido fue confirmado!» en medio de la transacción; dos milisegundos después la BD hace rollback por un error de constraint y el cliente recibe un correo falso.

> **Modelo mental:** `@TransactionalEventListener(phase = AFTER_COMMIT)` espera pacientemente detrás de la línea de meta: solo dispara el correo si el `COMMIT` en PostgreSQL tuvo éxito real.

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

#### Glosario del tema
- **`ApplicationEventPublisher`:** Bus de eventos en memoria integrado en el contenedor de Spring para desacoplar módulos internos.
- **`TransactionPhase.AFTER_COMMIT`:** Fase transaccional que dispara el listener únicamente después de confirmar exitosamente la transacción SQL.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/eventos/NotificadorPedidoListener.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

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

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Intentar hacer una nueva escritura SQL dentro de un listener `AFTER_COMMIT` sin `@Transactional(propagation = REQUIRES_NEW)`: la transacción original ya cerró y el cambio se descarta silenciosamente.

> **Si algo falla:**
> - **El listener nunca se ejecuta en una prueba unitaria:** `@TransactionalEventListener` requiere una transacción activa en el publicador (o `fallbackExecution = true` si se publica fuera de transacción).

> **Dudas frecuentes:**
> - *¿Estos eventos sobreviven si se cae el servidor antes de ejecutar el listener?* No, viven en RAM; para garantías durables entre caídas usarás Outbox + RabbitMQ/Kafka (Módulos 11 y 12).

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

> **Antes de empezar:** Activar `@EnableScheduling` permite ejecutar tareas periódicas (como limpiar carritos abandonados) directamente en Spring Boot.

> **Problema real:** Despliegas 4 instancias de `aurora-api` en Kubernetes y una tarea `@Scheduled(cron = "0 0 9 * * *")` envía el resumen diario 4 veces repetidas a cada cliente.

> **Modelo mental:** `@Scheduled` es un despertador local dentro de cada instancia; si tienes 4 instancias, sonarán 4 despertadores a la vez a menos que uses un candado compartido en BD/Redis (`ShedLock`) para que solo una gane el turno.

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

#### Glosario del tema
- **`fixedDelay` vs `fixedRate`:** `fixedDelay` cuenta desde el FIN de la ejecución anterior; `fixedRate` cuenta desde el INICIO y puede acumular ejecuciones.
- **ShedLock:** Librería ligera que coordina tareas `@Scheduled` mediante una tabla SQL o Redis para garantizar ejecución única entre múltiples réplicas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/tareas/LimpiezaCarritosJob.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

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

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Dejar el tamaño por defecto del pool de `@Scheduled` (`1` hilo): si una tarea tarda 10 minutos, bloquea todas las demás tareas programadas de la aplicación.

> **Si algo falla:**
> - **La tarea nunca corre:** Verifica que pusiste `@EnableScheduling` en una clase `@Configuration` (o `AuroraApiApplication`).

> **Dudas frecuentes:**
> - *¿Cómo desactivo `@Scheduled` durante los tests?* Pon `@EnableScheduling` en una `@Configuration` anotada con `@Profile("!test")`.

#### Ejercicio verificable 3
¿Qué ocurre si despliegas 3 réplicas de una app Spring Boot con `@Scheduled` sin ningún mecanismo de bloqueo distribuido?

**Respuesta esperada:** La tarea se ejecutará 3 veces en paralelo (una por cada réplica)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Aspecto @Around de latencia, evento PedidoCreado publicado tras commit y tarea @Scheduled sin solapamientos* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 9: RestClient y caché Redis](/curso/spring-boot/9) continuaremos sobre estos mismos archivos para avanzar a **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis**.
