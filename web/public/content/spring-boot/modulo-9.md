# Módulo 9: Clientes HTTP (RestClient), timeouts, reintentos y caché Redis

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Consumir APIs externas con RestClient moderno y timeouts reales**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis**.

**Ficha conceptual (las 5 preguntas clave para Clientes HTTP (RestClient), timeouts, reintentos y caché Redis):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis**. |


### Tema 1: Consumir APIs externas con RestClient moderno y timeouts reales · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar un bean `RestClient` reutilizable usando `RestClient.Builder` con `connectTimeout` y `readTimeout`
- mapear respuestas JSON externas directamente a `record`s tipados
- traducir códigos `4xx`/`5xx` remotos con `.onStatus(...)` en lugar de filtrar excepciones crudas

**Problema real:** Una llamada externa a un servicio de tasas de cambio sin `readTimeout` se queda colgada 5 minutos cuando el proveedor sufre congestión, tumbando tu API entera.

**Modelo mental:** `RestClient` es tu mensajero diplomático: lleva dirección base (`baseUrl`), límite estricto de espera (`readTimeout`) y protocolo claro para reaccionar si la otra puerta responde `404` o `503`.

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

#### Conceptos clave
- **`RestClient`:** Cliente HTTP síncrono y fluido introducido en Spring Boot 3.2 como sucesor moderno de `RestTemplate`.
- **`readTimeout`:** Tiempo máximo de espera tras conectar hasta recibir los datos de respuesta del servidor remoto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Llamar a `RestClient.create()` sin `RestClient.Builder`: pierdes la propagación automática de trazas, métricas y codecs de Jackson configurados por Spring Boot.

**Si algo falla:**
- **Pruebas unitarias intentando salir a internet:** Usa `@RestClientTest(TarifaHttpClient.class)` con `MockRestServiceServer` para simular respuestas HTTP sin red real.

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

**Problema real:** Un equipo cachea productos sin TTL y olvida `@CacheEvict` al actualizar el precio; durante horas los clientes siguen viendo precios viejos.

**Modelo mental:** La caché **Cache-Aside** con `@Cacheable` es una libreta rápida en el mostrador: primero miras la libreta (Redis, <1 ms); si no está o expiró su TTL, vas al archivo central (PostgreSQL) y anotas la respuesta.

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

#### Conceptos clave
- **TTL (Time-To-Live):** Tiempo máximo tras el cual Redis expira y elimina automáticamente una clave en caché.
- **Cache-Aside:** Patrón donde la aplicación consulta primero la caché y, en caso de fallo (*miss*), carga de la base de datos y rellena la caché.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Cachear `null` o datos sensibles específicos de un usuario usando una clave sin `userId`: podrías entregar datos privados de un cliente a otro.

**Si algo falla:**
- **`@Cacheable` nunca cachea nada:** Revisa que tienes `@EnableCaching` en una `@Configuration` y que no llamas al método vía `this.`.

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

**Problema real:** Un `POST /cobrar` sufre timeout justo después de aprobarse en el banco; el cliente reintenta 3 veces sin `Idempotency-Key` y cobra 4 veces al cliente.

**Modelo mental:** Reintentar un `GET /tasas` es volver a preguntar la hora (inofensivo); reintentar un `POST /cobrar` sin un ticket único de idempotencia es pasar la tarjeta otra vez por el datáfono.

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

#### Conceptos clave
- **Idempotencia:** Propiedad por la cual ejecutar la misma operación una o varias veces produce exactamente el mismo estado final sin duplicar efectos.
- **Jitter:** Pequeña variación aleatoria sumada al tiempo de espera entre reintentos para desincronizar clientes concurrentes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Reintentar indefinidamente sin límite máximo de intentos ni presupuesto de timeout total.

**Si algo falla:**
- **En producción con muchas dependencias:** En el curso de Microservicios usarás Resilience4j (`@Retry` + `@CircuitBreaker`) para gestionar políticas por configuración.

#### Ejercicio verificable 3
¿Por qué es un error grave reintentar automáticamente un error `400 Bad Request` o un `POST /cobrar` sin clave de idempotencia?

**Respuesta esperada:** Porque 400 es un fallo permanente de entrada que nunca se arregla reintentando, y un POST sin idempotencia puede duplicar cobros

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Consumir APIs externas con RestClient moderno y timeouts reales**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una entidad JPA carga una relación `@OneToMany` en un bucle fuera de transacción y falla con `LazyInitializationException` o dispara consultas N+1. ¿Cómo lo resuelves con `JOIN FETCH` o DTO?

#### Procedimiento recomendado antes de programar (Clientes HTTP (RestClient), timeouts, reintentos y caché Redis)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Clientes HTTP (RestClient), timeouts, reintentos y caché Redis** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/spring-boot/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/spring-boot/10).
