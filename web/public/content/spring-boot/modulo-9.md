# Módulo 9: Clientes HTTP (RestClient), timeouts, reintentos y caché Redis

> **De dónde venimos:** En el [Módulo 8: AOP, eventos y tareas](/curso/spring-boot/8) dejaste listo en `~/labs/spring-boot/aurora-api`: *Aspecto @Around de latencia, evento PedidoCreado publicado tras commit y tarea @Scheduled sin solapamientos*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis**.

## Aprende construyendo

### Tema 1: Consumir APIs externas con RestClient moderno y timeouts reales · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar un bean `RestClient` reutilizable usando `RestClient.Builder` con `connectTimeout` y `readTimeout`
- mapear respuestas JSON externas directamente a `record`s tipados
- traducir códigos `4xx`/`5xx` remotos con `.onStatus(...)` en lugar de filtrar excepciones crudas

> **Antes de empezar:** `RestClient` (Spring Framework 6.1 / Boot 3.2+) reemplaza al veterano `RestTemplate` con una API fluida moderna y sin la complejidad reactiva de `WebClient` cuando trabajas sobre Spring MVC.

> **Problema real:** Una llamada externa a un servicio de tasas de cambio sin `readTimeout` se queda colgada 5 minutos cuando el proveedor sufre congestión, tumbando tu API entera.

> **Modelo mental:** `RestClient` es tu mensajero diplomático: lleva dirección base (`baseUrl`), límite estricto de espera (`readTimeout`) y protocolo claro para reaccionar si la otra puerta responde `404` o `503`.

#### Cómo funciona

```mermaid
flowchart LR
  Svc["TarifaService"] --> RC["RestClient (connect 2s, read 3s)"]
  RC -->|"200 OK"| Dto["record TasaCambioDto"]
  RC -->|"5xx / Timeout"| Err["Excepción controlada / fallback"]
```

1. **Configurar `ClientHttpRequestFactory` con timeouts:** `SimpleClientHttpRequestFactory` o `JdkClientHttpRequestFactory` fija `connectTimeout` y `readTimeout`.
2. **Reutilizar `RestClient` como `@Bean`:** Comparte configuración base, observabilidad Micrometer y pool de conexiones.
3. **Tratar errores HTTP con `.onStatus`:** Convierte un `404` o `503` remoto en una excepción de dominio clara.

#### Glosario del tema
- **`RestClient`:** Cliente HTTP síncrono y fluido introducido en Spring Boot 3.2 como sucesor moderno de `RestTemplate`.
- **`readTimeout`:** Tiempo máximo de espera tras conectar hasta recibir los datos de respuesta del servidor remoto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/integracion/TarifaHttpClient.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/integracion
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/integracion/TarifaHttpClient.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.integracion;

import java.net.http.HttpClient;
import java.time.Duration;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class TarifaHttpClient {
    public record TasaDto(String moneda, double factor) {}
    private final RestClient client;

    public TarifaHttpClient(RestClient.Builder builder) {
        HttpClient jdkClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();
        JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(jdkClient);
        factory.setReadTimeout(Duration.ofSeconds(3));
        this.client = builder.baseUrl("https://api.ejemplo.local").requestFactory(factory).build();
    }

    public TasaDto consultarTasa(String moneda) {
        return client.get()
            .uri("/tasas/{moneda}", moneda)
            .retrieve()
            .onStatus(HttpStatusCode::is5xxServerError, (req, res) -> {
                throw new IllegalStateException("Proveedor de tasas temporalmente no disponible");
            })
            .body(TasaDto.class);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Inyectar `RestClient.Builder` en lugar de llamar a `RestClient.create()` conserva automáticamente la instrumentación de métricas y trazas de Spring Boot.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Llamar a `RestClient.create()` sin `RestClient.Builder`: pierdes la propagación automática de trazas, métricas y codecs de Jackson configurados por Spring Boot.

> **Si algo falla:**
> - **Pruebas unitarias intentando salir a internet:** Usa `@RestClientTest(TarifaHttpClient.class)` con `MockRestServiceServer` para simular respuestas HTTP sin red real.

> **Dudas frecuentes:**
> - *¿Cuándo usar `WebClient` en vez de `RestClient`?* Solo cuando usas la pila reactiva WebFlux (Módulo 14) o necesitas streaming HTTP reactivo.

#### Ejercicio verificable 1
¿Por qué conviene inyectar `RestClient.Builder` en lugar de instanciar `RestClient.create()` directamente?

**Respuesta esperada:** Para heredar automáticamente los codecs Jackson, métricas Micrometer y propagación de trazas configurados por Spring Boot

</details>

### Tema 2: Acelerar lecturas con @Cacheable, @CacheEvict y TTL en Redis · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar caché declarativa con `@EnableCaching`, `@Cacheable` y `@CacheEvict`
- configurar TTL explícito en Redis para evitar datos obsoletos infinitos y fugas de memoria
- elegir claves de caché limpias y serialización JSON legible en lugar de serialización Java binaria

> **Antes de empezar:** Consultar el catálogo de precios 10,000 veces por minuto golpea innecesariamente a PostgreSQL cuando los precios cambian solo unas pocas veces al día.

> **Problema real:** Un equipo cachea productos sin TTL y olvida `@CacheEvict` al actualizar el precio; durante horas los clientes siguen viendo precios viejos.

> **Modelo mental:** La caché **Cache-Aside** con `@Cacheable` es una libreta rápida en el mostrador: primero miras la libreta (Redis, <1 ms); si no está o expiró su TTL, vas al archivo central (PostgreSQL) y anotas la respuesta.

#### Cómo funciona

```mermaid
flowchart LR
  Req["consultarPrecio('CAF-001')"] --> C{"¿En Redis (@Cacheable)?"}
  C -->|"Hit"| Fast["Retorna en <1 ms"]
  C -->|"Miss"| DB["Consulta PostgreSQL -> guarda en Redis con TTL 5m"]
```

1. **Usar `@Cacheable(value = "precios", key = "#sku")`:** Guarda el resultado bajo la clave `precios::CAF-001`.
2. **Invalidar al escribir con `@CacheEvict`:** Al cambiar el precio de un SKU, borras exactamente esa clave (`key = "#sku"`).
3. **Fijar TTL obligatorio en `application.yml`:** `spring.cache.redis.time-to-live: 5m` actúa como red de seguridad contra datos obsoletos.

#### Glosario del tema
- **TTL (Time-To-Live):** Tiempo máximo tras el cual Redis expira y elimina automáticamente una clave en caché.
- **Cache-Aside:** Patrón donde la aplicación consulta primero la caché y, en caso de fallo (*miss*), carga de la base de datos y rellena la caché.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/catalogo/PrecioCacheadoService.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/catalogo
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/catalogo/PrecioCacheadoService.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.catalogo;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Service
public class PrecioCacheadoService {
    private final ProductoJdbcRepository repo;
    public PrecioCacheadoService(ProductoJdbcRepository repo) { this.repo = repo; }

    @Cacheable(value = "productos", key = "#sku")
    public ProductoJdbcRepository.Producto obtener(String sku) {
        return repo.buscarPorSku(sku)
            .orElseThrow(() -> new IllegalArgumentException("SKU no encontrado: " + sku));
    }

    @CacheEvict(value = "productos", key = "#sku")
    public void invalidar(String sku) {
        // Spring elimina la entrada productos::<sku> al completarse este método
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

La primera llamada `obtener("CAF-001")` consulta SQL y guarda en caché; las siguientes responden al instante hasta que se invoque `invalidar("CAF-001")` o expire el TTL.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Cachear `null` o datos sensibles específicos de un usuario usando una clave sin `userId`: podrías entregar datos privados de un cliente a otro.

> **Si algo falla:**
> - **`@Cacheable` nunca cachea nada:** Revisa que tienes `@EnableCaching` en una `@Configuration` y que no llamas al método vía `this.`.

> **Dudas frecuentes:**
> - *¿Cómo evito `NotSerializableException` al usar Redis?* Configura `GenericJackson2JsonRedisSerializer` en `RedisCacheConfiguration` para guardar JSON legible en vez de serialización Java.

#### Ejercicio verificable 2
¿Qué anotación de Spring Cache elimina una entrada específica de la caché cuando se actualiza o borra el registro en base de datos?

**Respuesta esperada:** @CacheEvict

</details>

### Tema 3: Reintentos seguros solo en operaciones idempotentes · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir operaciones seguras para reintentar (`GET`, `PUT`, `POST` con `Idempotency-Key`) de las peligrosas (un cobro sin clave idempotente)
- aplicar espera exponencial con jitter (*exponential backoff*) para no saturar un proveedor que se está recuperando
- limitar reintentos únicamente a fallos transitorios (`503`, timeouts) y nunca a `400`/`404`

> **Antes de empezar:** Una caída breve de red de 200 ms puede resolverse con un reintento automático, pero reintentar sin criterio puede duplicar cobros o provocar una tormenta de tráfico (*retry storm*).

> **Problema real:** Un `POST /cobrar` sufre timeout justo después de aprobarse en el banco; el cliente reintenta 3 veces sin `Idempotency-Key` y cobra 4 veces al cliente.

> **Modelo mental:** Reintentar un `GET /tasas` es volver a preguntar la hora (inofensivo); reintentar un `POST /cobrar` sin un ticket único de idempotencia es pasar la tarjeta otra vez por el datáfono.

#### Cómo funciona

```mermaid
flowchart LR
  Call["Llamada HTTP"] --> Err{"¿Error transitorio (503/timeout) + idempotente?"}
  Err -->|"Sí (intento <= 3)"| Wait["Espera exponencial + jitter (200ms -> 400ms -> 800ms)"]
  Wait --> Call
  Err -->|"4xx o agotados"| Fail["Fallar rápido con error claro"]
```

1. **Reintentar solo fallos transitorios:** Un `400 Bad Request` o `401` volverá a fallar igual 100 veces; nunca lo reintentes.
2. **Añadir backoff exponencial + jitter:** Separa los reintentos en el tiempo para que mil clientes no golpeen a la vez en el mismo milisegundo.
3. **Exigir `Idempotency-Key` en escrituras:** Toda mutación reintentable debe enviar un UUID único de operación.

#### Glosario del tema
- **Idempotencia:** Propiedad por la cual ejecutar la misma operación una o varias veces produce exactamente el mismo estado final sin duplicar efectos.
- **Jitter:** Pequeña variación aleatoria sumada al tiempo de espera entre reintentos para desincronizar clientes concurrentes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/integracion/ReintentoSeguro.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/integracion
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/integracion/ReintentoSeguro.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.integracion;

import java.util.concurrent.ThreadLocalRandom;
import java.util.function.Supplier;

public final class ReintentoSeguro {
    private ReintentoSeguro() {}

    public static <T> T ejecutarIdempotente(int maxIntentos, long baseMs, Supplier<T> accion) {
        RuntimeException ultimo = null;
        for (int intento = 1; intento <= maxIntentos; intento++) {
            try {
                return accion.get();
            } catch (RuntimeException ex) {
                ultimo = ex;
                if (intento == maxIntentos) break;
                long espera = (baseMs * (1L << (intento - 1))) + ThreadLocalRandom.current().nextLong(20, 80);
                try { Thread.sleep(espera); } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                    throw ex;
                }
            }
        }
        throw ultimo;
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Cada fallo multiplica la espera (`1x`, `2x`, `4x`) sumando `20–80 ms` de jitter aleatorio y respeta `InterruptedException` restaurando la bandera de interrupción.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Reintentar indefinidamente sin límite máximo de intentos ni presupuesto de timeout total.

> **Si algo falla:**
> - **En producción con muchas dependencias:** En el curso de Microservicios usarás Resilience4j (`@Retry` + `@CircuitBreaker`) para gestionar políticas por configuración.

> **Dudas frecuentes:**
> - *¿Por qué restaurar `Thread.currentThread().interrupt()` al atrapar `InterruptedException`?* Para que los apagados ordenados (`SIGTERM`) puedan cancelar tareas en espera en vez de ignorar la señal.

#### Ejercicio verificable 3
¿Por qué es un error grave reintentar automáticamente un error `400 Bad Request` o un `POST /cobrar` sin clave de idempotencia?

**Respuesta esperada:** Porque 400 es un fallo permanente de entrada que nunca se arregla reintentando, y un POST sin idempotencia puede duplicar cobros

</details>

> **Hacia dónde vamos:** Ya tienes listo *Cliente RestClient con timeouts HTTP explícitos y capa de caché con TTL en Redis para el catálogo* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 10: Concurrencia y Virtual Threads](/curso/spring-boot/10) continuaremos sobre estos mismos archivos para avanzar a **Concurrencia en Spring: @Async, Virtual Threads y propagación MDC**.
