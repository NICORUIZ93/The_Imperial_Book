# Módulo 5 · Caché distribuido con Redis en Tienda Aurora

Cuando 10.000 usuarios concurrentes consultan los 500 productos más populares de un catálogo de 50.000 referencias, PostgreSQL termina ejecutando la misma lectura miles de veces por segundo con picos de CPU al 90%. Redis sirve esos lecturas desde memoria en microsegundos, pero introducir una caché distribuida en microservicios exige gobernar **TTLs según frescura**, **invalidación tras mutaciones (`@CacheEvict`)**, **bloqueos distribuidos con fencing tokens** ante escrituras concurrentes y protección contra **Cache Stampede (thundering herd)**.

## Objetivos del módulo

- Integrar `RedisCacheManager` en Spring Boot con serialización JSON limpia (`GenericJackson2JsonRedisSerializer` / Jackson) y TTLs diferenciados por caché.
- Elegir conscientemente entre **Cache-Aside**, **Read-Through**, **Write-Through** y **Write-Behind**.
- Prevenir corrupción de datos entre réplicas usando locks distribuidos con expiración (`SET NX EX`) y **fencing tokens** monótonos.
- Proteger la base de datos frente al **Cache Stampede** mediante mutex por clave, TTL jitter y `@Cacheable(sync = true)`.

## Proyecto base: `tienda-aurora-cache`

```text
tienda-aurora-cache/
├── build.gradle.kts
├── settings.gradle.kts
├── docker-compose.yml (postgres:16 + redis:7-alpine --maxmemory-policy allkeys-lru)
└── src/main/
    ├── java/com/aurora/cache/
    │   ├── CacheApplication.java
    │   ├── config/CacheConfig.java
    │   ├── domain/Product.java
    │   ├── dto/ProductDto.java
    │   ├── repository/ProductRepository.java
    │   └── service/ProductService.java
    └── resources/application.yml
```

```kotlin
// build.gradle.kts (extracto clave)
dependencies {
    implementation("org.springframework.boot:spring-boot-starter-web")
    implementation("org.springframework.boot:spring-boot-starter-data-redis")
    implementation("org.springframework.boot:spring-boot-starter-cache")
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    implementation("org.postgresql:postgresql")
}
```

## Aprende construyendo

### Tema 1: `@Cacheable`, `@CacheEvict` y TTL en Redis · Intermedio · 180 min

> **Problema real:** Un servicio lee precios desde PostgreSQL en cada petición (`~80 ms`), satura el pool JDBC en Black Friday y, tras poner caché sin TTL ni invalidación, muestra precios desactualizados horas después de editar un producto.

> **Modelo mental:** `@Cacheable` pregunta primero en el mostrador rápido de Redis; solo si hay MISS baja al almacén PostgreSQL y guarda la copia con una fecha de caducidad (`TTL`). `@CacheEvict` destruye esa copia en el instante en que un vendedor actualiza el precio.

<details>
<summary>Capa 1: Versión esencial — `RedisCacheManager`, TTLs por caché e invalidación</summary>

```java
@Configuration
@EnableCaching
public class CacheConfig {
  @Bean
  public RedisCacheManager cacheManager(RedisConnectionFactory factory) {
    RedisCacheConfiguration defaults = RedisCacheConfiguration.defaultCacheConfig()
        .entryTtl(Duration.ofMinutes(5))
        .serializeValuesWith(RedisSerializationContext.SerializationPair
            .fromSerializer(new GenericJackson2JsonRedisSerializer()));

    Map<String, RedisCacheConfiguration> perCache = Map.of(
        "products", defaults.entryTtl(Duration.ofMinutes(5)),
        "prices", defaults.entryTtl(Duration.ofSeconds(30))
    );

    return RedisCacheManager.builder(factory)
        .cacheDefaults(defaults)
        .withInitialCacheConfigurations(perCache)
        .build();
  }
}
```

```java
@Service
public class ProductService {
  private final ProductRepository repository;
  public ProductService(ProductRepository repository) { this.repository = repository; }

  @Cacheable(value = "products", key = "#productId", unless = "#result == null")
  public ProductDto findById(String productId) {
    return repository.findById(productId)
        .map(p -> new ProductDto(p.getId(), p.getName(), p.getDescription(), p.getPrice(), p.getStock()))
        .orElseThrow(() -> new NotFoundException("Product not found: " + productId));
  }

  @CacheEvict(value = "products", key = "#productId")
  public ProductDto update(String productId, double newPrice) {
    Product product = repository.findById(productId)
        .orElseThrow(() -> new NotFoundException("Product not found: " + productId));
    product.setPrice(newPrice);
    Product updated = repository.save(product);
    return new ProductDto(updated.getId(), updated.getName(), updated.getDescription(), updated.getPrice(), updated.getStock());
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Serialización DTO vs Entidad y Eviction Policy</summary>

1. **Nunca serialices `@Entity` JPA hacia Redis**: guarda `ProductDto` (`record` plano), evita guardar proxies de Hibernate y evita `LazyInitializationException`.
2. **Política de memoria de Redis**: para caché pura configura `--maxmemory 256mb --maxmemory-policy allkeys-lru` para desalojar claves frías al llenar RAM sin tumbar el servicio. Si Redis también almacena colas/locks críticos, separa instancias para no perder locks por evicción LRU.
3. **Verificación rápida HIT/MISS en Java puro:**

```java
public class CacheDecisionExample {
  static String cache = null;
  static long expiry = 0;

  static String get(long now, long ttlMs, java.util.function.Supplier<String> dbQuery) {
    if (cache != null && now < expiry) return "HIT:" + cache;
    cache = dbQuery.get();
    expiry = now + ttlMs;
    return "MISS:" + cache;
  }

  public static void main(String[] args) {
    System.out.println(get(0, 5000, () -> "product-42"));     // MISS
    System.out.println(get(1000, 5000, () -> "product-42"));  // HIT
    System.out.println(get(6000, 5000, () -> "product-42"));  // MISS
  }
}
```

</details>

> **Trampa común:** Dejar `@Cacheable` usando serialización binaria JDK (`Serializable`) en vez de JSON: un cambio mínimo en la clase DTO rompe la lectura de todas las claves vivas en Redis tras un deploy (`InvalidClassException`).

#### Glosario del tema

- **`TTL` (Time To Live)**: tiempo de vida tras el cual Redis expira automáticamente una entrada para limitar obsolescencia.
- **LRU (`allkeys-lru`)**: algoritmo de desalojo que expulsa primero las claves menos recientemente usadas cuando Redis alcanza `maxmemory`.

#### Ejercicio verificable

En Tienda Aurora, ¿por qué el caché `prices` tiene `TTL = 30s` mientras `products` (descripción/título) usa `5 minutos`, y cuándo no deberías cachear `stock`?

<details>
<summary>Ver solución comentada</summary>

La descripción de un producto cambia rara vez y tolera minutos de desfase; un precio en promoción tolera poco desfase (`30s` + `@CacheEvict` al editar). El stock crítico durante un checkout concurrente nunca debe leerse de caché tolerante a stale: se verifica atómicamente en base de datos en el momento de reservar.

</details>

---

### Tema 2: Patrones Cache-Aside, Read-Through, Write-Through y Write-Behind · Avanzado · 120 min

> **Problema real:** Un equipo elige Write-Behind para registrar cambios de saldo o stock por su baja latencia en escritura, se reinicia el nodo caché antes de vaciar la cola en PostgreSQL y se pierden transacciones confirmadas.

> **Modelo mental:** Cada patrón mueve de sitio el punto de lectura/escritura y negocia de forma distinta **latencia vs durabilidad**. Cache-Aside (el modelo por defecto de Spring Cache) deja el control en tu servicio; Write-Through prioriza consistencia caché-DB al precio de escribir en ambos; Write-Behind prioriza velocidad de escritura tolerando posible pérdida si cae memoria antes de volcar.

<details>
<summary>Capa 1: Versión esencial — Comparativa operativa de los 4 patrones</summary>

| Patrón | Quién consulta DB | Latencia escritura | Riesgo principal |
|---|---|---|---|
| **Cache-Aside** (`@Cacheable`) | La app tras un miss | Igual que DB | Stale si falta `@CacheEvict` |
| **Read-Through** | El proveedor de caché | Igual que DB | Requiere loader acoplado al cache |
| **Write-Through** | Sincrónica en cache + DB | Cache + DB (más lenta) | Penaliza cada write aunque nunca se lea |
| **Write-Behind** | Asíncrona por lotes desde caché | Ultra rápida (en RAM) | Pérdida de writes si falla el nodo antes de flush |

</details>

<details>
<summary>Capa 2: Profundización profesional — Combinación realista en Tienda Aurora</summary>

Usa **Cache-Aside** con `@Cacheable`/`@CacheEvict` para catálogos e información leída 100 veces por cada escritura. Si implementas contadores de vistas o métricas no financieras de altísima escritura, **Write-Behind** en batch reduce IOPS en PostgreSQL; para pagos, inventario u órdenes, persiste siempre en base transaccional durable (ACID) y actualiza o invalida caché después.

</details>

> **Trampa común:** Cachear ciegamente toda entidad de escritura frecuente con Write-Through pagando doble latencia de red en caché y PostgreSQL sobre claves que rara vez vuelven a leerse.

#### Glosario del tema

- **Cache-Aside**: estrategia donde la aplicación consulta caché explícitamente en lectura y actualiza/invalida por separado al escribir en BD.
- **Write-Behind (Write-Back)**: estrategia donde la caché confirma la escritura al cliente y persiste en disco/BD de manera diferida en lote.

#### Ejercicio verificable

¿Por qué Cache-Aside con `@CacheEvict` (borrar caché al escribir) suele ser más seguro que `@CachePut` ante actualizaciones concurrentes?

<details>
<summary>Ver solución comentada</summary>

Si dos escrituras concurrentes `T1` y `T2` escriben en DB en orden `T1 -> T2` pero terminan su `@CachePut` a Redis en orden inverso `T2 -> T1`, Redis queda permanentemente con el valor viejo de `T1` hasta vencer el TTL. Borrar la clave (`@CacheEvict`) fuerza al siguiente lector a recargar la verdad vigente desde DB.

</details>

---

### Tema 3: Distributed Locking y Fencing Tokens · Avanzado · 120 min

> **Problema real:** Dos réplicas adquieren un lock distribuido sobre el mismo inventario; el proceso A sufre una pausa larga de GC o red, su lock en Redis expira por TTL, el proceso B toma un nuevo lock y escribe en PostgreSQL, y al despertar el proceso A sobrescribe la BD con datos corruptos porque creía seguir siendo dueño del lock.

> **Modelo mental:** Un lock con TTL (`SET key val NX EX 30`) evita deadlocks si muere un pod, pero no garantiza exclusión mutua absoluta tras pausas de proceso. Solo un **Fencing Token** (un contador creciente verificado directamente por la base de datos al guardar) impide que un poseedor zombi escriba tarde.

<details>
<summary>Capa 1: Versión esencial — Locks seguros con TTL y validación atómica de liberación</summary>

- Adquirir: `SET lock:product:p1 <uuid-unico> NX EX 30` (atómico: solo crea si no existe y fija TTL obligatorio).
- Liberar seguro mediante Lua script en Redis: borrar la clave **únicamente si el valor sigue siendo `<uuid-unico>`** para evitar que el nodo A borre el lock recién adquirido por el nodo B tras expirar su TTL.

</details>

<details>
<summary>Capa 2: Profundización profesional — Fencing tokens frente a pausas de proceso</summary>

1. Al conceder el lock (en ZooKeeper/etcd o secuencia Redis), se emite un token numérico creciente (`token = 33`, luego `34`).
2. Cada escritura en PostgreSQL exige: `UPDATE products SET price = ..., last_token = :token WHERE id = :id AND last_token < :token`.
3. Si el proceso A despierta con su `token = 33` después de que B grabó con `token = 34`, PostgreSQL rechaza la mutación obsoleta (`0 rows updated`).

</details>

> **Trampa común:** Implementar un lock en Redis haciendo `DEL key` al terminar sin comprobar el identificador propietario (`owner token`): si tu operación tardó más que el TTL del lock, acabarás borrando el lock activo de otra réplica.

#### Glosario del tema

- **`SET NX EX`**: instrucción atómica de Redis para crear una clave solo si no existía (`NX`) asignando simultáneamente expiración en segundos (`EX`).
- **Fencing Token**: número monótonamente creciente emitido junto al lock y validado en el recurso destino para rechazar escrituras tardías de procesos zombis.

#### Ejercicio verificable

¿Por qué un lock distribuido sin `TTL` (`EX`) provoca caídas totales en Kubernetes?

<details>
<summary>Ver solución comentada</summary>

Si el pod que adquirió el lock sufre un `OOMKill` o un corte eléctrico antes de ejecutar el `finally { unlock(); }`, el lock queda eternamente activo bloqueando cualquier acceso futuro al recurso.

</details>

---

### Tema 4: Cache Stampede y mitigaciones · Avanzado · 120 min

> **Problema real:** Un producto estrella recibe 1.000 peticiones/segundo; a las 12:05:00 expira su entrada en Redis y durante los 80 ms que tarda PostgreSQL en recalcularla, las 1.000 peticiones sufren MISS a la vez y tumban la base de datos.

> **Modelo mental:** En vez de dejar que mil compradores atraviesen la puerta trasera a la vez cuando caduca el cartel del escaparate, pon a **una sola persona** a reponerlo con un cerrojo por clave (`sync = true` / mutex) mientras los otros esperan milisegundos, o añade jitter aleatorio al TTL para que mil claves no expiren en el mismo segundo.

<details>
<summary>Capa 1: Versión esencial — Mutex por clave en concurrencia real</summary>

```java
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class StampedeExample {
  static Map<String, String> cache = new ConcurrentHashMap<>();
  static Map<String, AtomicLong> dbHits = new ConcurrentHashMap<>();
  static Map<String, Lock> locks = new ConcurrentHashMap<>();

  static String get(String key) {
    String cached = cache.get(key);
    if (cached != null) return "HIT:" + cached;

    Lock lock = locks.computeIfAbsent(key, k -> new ReentrantLock());
    if (lock.tryLock()) {
      try {
        if ((cached = cache.get(key)) != null) return "DOUBLE-CHECK-HIT:" + cached;
        dbHits.computeIfAbsent(key, k -> new AtomicLong()).incrementAndGet();
        String value = "db-value-" + key;
        cache.put(key, value);
        return "MISS-DB:" + value;
      } finally {
        lock.unlock();
      }
    } else {
      try { Thread.sleep(20); } catch (InterruptedException ignored) { Thread.currentThread().interrupt(); }
      String v = cache.get(key);
      return v != null ? "WAIT-HIT:" + v : "WAIT-MISS";
    }
  }

  public static void main(String[] args) throws Exception {
    ExecutorService ex = Executors.newFixedThreadPool(4);
    List<Future<String>> futures = new ArrayList<>();
    for (int i = 0; i < 4; i++) futures.add(ex.submit(() -> get("product-42")));
    for (Future<String> f : futures) System.out.println(f.get());
    System.out.println("db-hits=" + dbHits.get("product-42").get());
    ex.shutdown();
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Cuatro técnicas complementarias de producción</summary>

1. **Coalescencia por instancia (`@Cacheable(sync = true)`)**: evita estampidas dentro de cada pod sin infraestructura extra.
2. **TTL con Jitter**: añade variación aleatoria (`5m + random(0..45s)`) para evitar expiraciones sincronizadas en cargas batch.
3. **Cachear negativos cortos (`Null Sentinel` 15–30 s)**: protege la BD contra ataques o bugs que consultan millones de IDs inexistentes (**Cache Penetration**).
4. **Stale-While-Revalidate / Refresh-Ahead**: sirve el valor recién expirado unos segundos mientras un worker asíncrono refresca en segundo plano.

</details>

> **Trampa común:** Olvidar el problema de **Cache Penetration** (`unless = "#result == null"` ciego ante consultas maliciosas por millones de `productId` inexistentes): cada ID falso provoca un MISS garantizado que golpea PostgreSQL sin freno.

#### Glosario del tema

- **Cache Stampede (Thundering Herd)**: avalancha simultánea de consultas hacia la BD en el instante en que expira una clave muy popular.
- **TTL Jitter**: componente aleatorio sumado al TTL fijo de claves similares para dispersar sus momentos de expiración.

#### Ejercicio verificable

¿Cómo proteges PostgreSQL si alguien lanza 500 req/s pidiendo `GET /products/no-existe-123` sin usar caché?

<details>
<summary>Ver solución comentada</summary>

Cachea marcadores negativos con TTL breve (ej. 30 s indicando `NOT_FOUND`) o filtra IDs inválidos en frontera (formato UUID / Bloom Filter previo) antes de llegar al servicio SQL.

</details>

---

## Cierre del módulo

Redis acelera lecturas de catálogo varios órdenes de magnitud siempre que respetes cuatro disciplinas: DTOs planos serializados en JSON, TTLs ajustados a la frescura real con invalidación explícita, locks distribuidos respaldados por fencing tokens y protección contra cache stampede y penetración.
