# Módulo 3: Caché distribuida y locks con Redis

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Caché distribuida y locks con Redis**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Caché distribuida con Redis en catalogo-service (@Cacheable + JSON + TTL)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Caché distribuida y locks con Redis**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **Caché distribuida y locks con Redis**.

**Ficha conceptual (las 5 preguntas clave para Caché distribuida y locks con Redis):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Caché distribuida y locks con Redis** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Caché distribuida y locks con Redis** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Caché distribuida y locks con Redis** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Caché distribuida y locks con Redis**. |


### Tema 1: Caché distribuida con Redis en catalogo-service (@Cacheable + JSON + TTL) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- compartir caché entre múltiples réplicas de `catalogo-service` usando Redis en vez de caché local en RAM
- configurar `RedisCacheManager` con TTL obligatorio y serialización JSON (nunca binaria Java)
- invalidar claves precisas al actualizar precios con `@CacheEvict`

**Problema real:** Un cliente recarga la página del producto y ve `$14.90`, recarga de nuevo y ve `$18.00` porque cada réplica tenía su propia caché local desincronizada.

**Modelo mental:** Redis es la pizarra compartida en el centro de la cocina: todas las réplicas de `catalogo-service` leen de la misma pizarra en < 1 ms y cuando cambia un precio, se borra una sola vez para todas.

#### Cómo funciona

```mermaid
flowchart LR
  R1["catalogo-service #1"] --> Red["Redis compartido (JSON + TTL 5m)"]
  R2["catalogo-service #2"] --> Red
  Red -->|"Cache Miss"| DB["PostgreSQL Catálogo"]
```

1. **Usar `GenericJackson2JsonRedisSerializer`:** Permite inspeccionar claves con `redis-cli` y evita errores de `serialVersionUID` al desplegar.
2. **Configurar TTL por caché (`productos`: 5m):** Ninguna clave sin expiración en Redis.
3. **Añadir prefijo por servicio (`catalogo::`):** Evita colisiones si varios microservicios comparten un clúster Redis.

#### Conceptos clave
- **Serialización JSON en Redis:** Almacenamiento de objetos cacheados como JSON legible e independiente de la versión exacta de bytecode Java.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p catalogo-service/src/main/java/com/aurora/catalogo
```

**Paso 2 — Escribe `catalogo-service/src/main/java/com/aurora/catalogo/RedisCacheConfig.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.catalogo;

import java.time.Duration;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;

@Configuration
@EnableCaching
public class RedisCacheConfig {
    @Bean
    RedisCacheConfiguration redisCacheConfiguration() {
        return RedisCacheConfiguration.defaultCacheConfig()
            .entryTtl(Duration.ofMinutes(5))
            .disableCachingNullValues()
            .prefixCacheNameWith("catalogo::")
            .serializeValuesWith(
                RedisSerializationContext.SerializationPair.fromSerializer(new GenericJackson2JsonRedisSerializer())
            );
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Combinamos 4 protecciones: TTL de 5 minutos, no cachear nulos, prefijo `catalogo::` y serialización JSON limpia.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** No manejar la caída de Redis: si Redis se reinicia y no tienes un `CacheErrorHandler` que degrade leyendo de PostgreSQL, toda tu API devuelve `500` aunque PostgreSQL esté sano.

**Si algo falla:**
- **`RedisConnectionFailureException` tumba los endpoints:** Registra un `CachingConfigurer` con un `CacheErrorHandler` que registre el aviso y deje continuar contra PostgreSQL.

#### Ejercicio verificable 1
¿Por qué debemos usar `GenericJackson2JsonRedisSerializer` en lugar del serializador JDK por defecto en Redis?

**Respuesta esperada:** Para guardar JSON legible e interoperable evitando fallos de serialVersionUID al actualizar clases entre despliegues

</details>

### Tema 2: Patrones de caché: Cache-Aside, Write-Through y degradación limpia · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comparar Cache-Aside (lectura perezosa) frente a Write-Through (actualizar caché al escribir)
- configurar `CacheErrorHandler` para que una caída de Redis degrade a PostgreSQL sin tumbar el servicio
- medir tasa de aciertos (*hit ratio*) en Micrometer antes de optimizar más

**Problema real:** Se reinicia el nodo Redis por mantenimiento y `catalogo-service` empieza a lanzar `500 Internal Server Error` en el 100 % de peticiones.

**Modelo mental:** Con un `CacheErrorHandler`, Redis es un atajo asfaltado: si el atajo está cerrado por obras, el tráfico toma automáticamente la carretera principal (PostgreSQL) en lugar de chocar contra la valla.

#### Cómo funciona

```mermaid
flowchart LR
  Get["@Cacheable obtener(sku)"] --> Red{"¿Redis responde?"}
  Red -->|"Sí (Hit)"| Fast["<1 ms desde Redis"]
  Red -->|"Caído / Timeout"| Err["CacheErrorHandler loguea aviso"] --> DB["Degrada a PostgreSQL (200 OK)"]
```

1. **Implementar `CacheErrorHandler`:** Captura errores en `handleCacheGetError`, `Put`, `Evict` y `Clear` registrando `log.warn` y permitiendo el fallback a BD.
2. **Fijar timeout corto en Redis (`spring.data.redis.timeout: 300ms`):** Si Redis tarda 10 segundos, deja de ser útil como caché; falla rápido en 300 ms y lee de PostgreSQL.
3. **Monitorizar `cache.gets{result=hit|miss}`:** Un *hit ratio* menor al 50 % indica TTL demasiado corto o datos poco repetitivos que no conviene cachear.

#### Conceptos clave
- **Hit ratio:** Porcentaje de consultas atendidas desde caché respecto al total de consultas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p catalogo-service/src/main/java/com/aurora/catalogo
```

**Paso 2 — Escribe `catalogo-service/src/main/java/com/aurora/catalogo/ResilientCacheErrorHandler.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.catalogo;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.Cache;
import org.springframework.cache.interceptor.CacheErrorHandler;

public class ResilientCacheErrorHandler implements CacheErrorHandler {
    private static final Logger log = LoggerFactory.getLogger(ResilientCacheErrorHandler.class);

    @Override
    public void handleCacheGetError(RuntimeException ex, Cache cache, Object key) {
        log.warn("Redis no disponible en GET cache={} key={}, degradando a BD: {}", cache.getName(), key, ex.getMessage());
    }
    @Override public void handleCachePutError(RuntimeException ex, Cache cache, Object key, Object value) { log.warn("Fallo PUT Redis: {}", ex.getMessage()); }
    @Override public void handleCacheEvictError(RuntimeException ex, Cache cache, Object key) { log.warn("Fallo EVICT Redis: {}", ex.getMessage()); }
    @Override public void handleCacheClearError(RuntimeException ex, Cache cache) { log.warn("Fallo CLEAR Redis: {}", ex.getMessage()); }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Al registrar este handler en una `@Configuration implements CachingConfigurer`, cualquier fallo de Redis queda registrado en los logs pero el cliente sigue recibiendo `200 OK` desde la base de datos.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** No configurar `spring.data.redis.timeout` corto: si Redis queda inaccesible en red, el cliente puede esperar 60 segundos antes de disparar el `CacheErrorHandler`.

**Si algo falla:**
- **El handler no se invoca:** Asegúrate de devolver `new ResilientCacheErrorHandler()` sobrescribiendo `errorHandler()` en una clase `@Configuration implements CachingConfigurer`.

#### Ejercicio verificable 2
¿Qué componente de Spring Cache impide que una caída temporal de Redis devuelva `500 Internal Server Error` en un método `@Cacheable`?

**Respuesta esperada:** CacheErrorHandler

</details>

### Tema 3: Locks distribuidos con SET NX PX y límites de consistencia (Fencing Tokens) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- adquirir un lock distribuido atómico en Redis con `SET key token NX PX 10000`
- liberar el lock verificando siempre el token de propietario (evitando borrar el lock de otra réplica)
- entender por qué un lock con TTL por sí solo no basta para consistencia crítica sin un *fencing token* validado por el recurso destino

**Problema real:** La réplica A toma un lock con TTL de 10 s, sufre una pausa GC de 12 s, el lock expira y lo toma la réplica B; al despertar A borra el lock de B y ambas cobran al mismo cliente.

**Modelo mental:** Un lock Redis es un turno con reloj de arena: siempre debe llevar tu firma única (`UUID`) para que al terminar solo borres TU propio turno, y para escrituras críticas la base de datos debe exigir un número de versión creciente (*fencing token* o *optimistic locking* `@Version`).

#### Cómo funciona

```mermaid
flowchart LR
  A["Réplica A: SET lock:PED-1 uuidA NX PX 10000"] -->|"OK"| Work["Procesa + libera solo si valor == uuidA"]
  B["Réplica B: SET lock:PED-1 uuidB NX PX 10000"] -->|"null (ocupado)"| Skip["No duplica ejecución"]
```

1. **Adquirir en un solo comando atómico:** `redisTemplate.opsForValue().setIfAbsent(key, token, Duration.ofSeconds(10))` ejecuta `SET NX PX` atómico.
2. **Liberar atómicamente con script Lua:** Solo ejecuta `DEL` si `redis.call("get", KEYS[1]) == ARGV[1]`.
3. **Proteger escrituras críticas en BD con `@Version` o `UNIQUE`:** El lock reduce contención; la base de datos garantiza la invariante final.

#### Conceptos clave
- **`SET NX PX`:** Comando atómico de Redis que crea una clave solo si no existe (`NX`) junto con su expiración en milisegundos (`PX`).
- **Fencing Token:** Número estrictamente creciente asignado al adquirir un lock que el almacenamiento verifica para rechazar escrituras tardías de procesos pausados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/main/java/com/aurora/pedidos/RedisLockService.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import java.time.Duration;
import java.util.*;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;

@Service
public class RedisLockService {
    private static final DefaultRedisScript<Long> UNLOCK_SCRIPT = new DefaultRedisScript<>(
        "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end",
        Long.class
    );

    private final StringRedisTemplate redis;
    public RedisLockService(StringRedisTemplate redis) { this.redis = redis; }

    public Optional<String> intentarBloquear(String recurso, Duration ttl) {
        String token = UUID.randomUUID().toString();
        Boolean ok = redis.opsForValue().setIfAbsent("lock:" + recurso, token, ttl);
        return Boolean.TRUE.equals(ok) ? Optional.of(token) : Optional.empty();
    }

    public void liberar(String recurso, String token) {
        redis.execute(UNLOCK_SCRIPT, List.of("lock:" + recurso), token);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

El script Lua corre atómicamente dentro de Redis, impidiendo que la réplica A borre un lock que ya expiró y ahora pertenece a la réplica B.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Hacer `SETNX` y luego `EXPIRE` en dos comandos separados: si la app muere entre ambos, el lock queda bloqueado para siempre (*deadlock*).

**Si algo falla:**
- **Dos procesos ejecutaron la tarea pese al lock:** Revisa si el trabajo tardó más que `ttl` y protege la escritura final en PostgreSQL con `@Version` o clave `UNIQUE`.

#### Ejercicio verificable 3
¿Por qué al liberar un lock distribuido en Redis debemos comprobar nuestro `token` dentro de un script Lua en lugar de hacer simplemente `DEL lock:recurso`?

**Respuesta esperada:** Para no borrar por error el lock recién adquirido por otra réplica si nuestro lock previo ya había expirado por TTL

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Caché distribuida con Redis en catalogo-service (@Cacheable + JSON + TTL)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Caché distribuida y locks con Redis** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un servicio A llama síncronamente al servicio B sin `timeout` ni `Circuit Breaker`; cuando B se ralentiza, A agota todos sus hilos y cae en cascada.

#### Procedimiento recomendado antes de programar (Caché distribuida y locks con Redis)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Caché distribuida y locks con Redis** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Caché distribuida y locks con Redis** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Caché distribuida y locks con Redis** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Caché distribuida y locks con Redis** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Caché distribuida y locks con Redis** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Caché distribuida y locks con Redis** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/spring-microservices/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/spring-microservices/4).
