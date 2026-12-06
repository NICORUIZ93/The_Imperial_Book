# Módulo 0: Qué es un microservicio y tu primer servicio Spring desde cero

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/spring-microservices/aurora-spring-ms` construyendo paso a paso **Tienda Aurora Microservicios (aurora-ms)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Antes de comenzar — Instalación desde cero (Windows, macOS y Linux)

No asumimos nada instalado en tu máquina. Instala y verifica estas cuatro herramientas antes de escribir la primera línea:

| Herramienta | Windows (PowerShell) | macOS (Terminal) | Linux (Ubuntu / Debian) | Verificación |
|---|---|---|---|---|
| **Java 21/25 LTS (Temurin)** | `winget install EclipseAdoptium.Temurin.21.JDK` | `brew install --cask temurin@21` | `sudo apt update && sudo apt install -y temurin-21-jdk` | `java -version` |
| **Docker** | `winget install Docker.DockerDesktop` | `brew install --cask docker` (o `colima`) | `sudo apt install -y docker.io docker-compose-plugin` | `docker --version` |
| **Git** | `winget install Git.Git` | `brew install git` | `sudo apt install -y git` | `git --version` |
| **IDE (VS Code o IntelliJ)** | `winget install Microsoft.VisualStudioCode` | `brew install --cask visual-studio-code` | `sudo snap install code --classic` | `code --version` |

> **Si algo falla con `PATH`:** cierra y vuelve a abrir la terminal tras instalar el JDK. En Windows comprueba que `JAVA_HOME` apunte a la carpeta del JDK (ej. `C:\Program Files\Eclipse Adoptium\jdk-21...`).

> **Novedades clave de Spring Boot 4.x / 4.2:** en microservicios modernos `RestTemplate` y `TestRestTemplate` están deprecados — en todo este curso usamos `RestClient`, `RestTestClient`, observabilidad OpenTelemetry y contenedores Buildpacks/multi-stage. Bibliografía de apoyo: *Microservicios, un enfoque integrado* (Roldán, Valderas y Torres) y *Spring Boot Backend Arquitectura*.

## Aprende construyendo

### Tema 1: Cuándo elegir microservicios frente a un monolito modular · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir un monolito bien modularizado de un sistema de microservicios independientes
- identificar las tres señales reales que justifican dividir (equipos independientes, escalado asimétrico, despliegues desacoplados)
- reconocer el costo operativo de la red (latencia, fallos parciales y consistencia eventual)

> **Antes de empezar:** Imagina una tienda pequeña donde una sola persona atiende, cobra y cocina. Cuando llegan 1 000 clientes, conviene dividir en cocina, caja y bodega independientes: eso mismo son los microservicios.

> **Problema real:** Un equipo de 3 personas crea 12 microservicios desde el día uno sin automatización ni observabilidad y pasa el 70 % del tiempo depurando redes y despliegues en vez de entregar valor.

> **En palabras sencillas:** Un **microservicio** es un pequeño servidor independiente que se ocupa de UNA sola parte del negocio (por ejemplo, el catálogo de productos) con su propia carpeta y su propia base de datos.

#### Cómo funciona

```mermaid
flowchart LR
  M["Monolito modular (1 proceso, 1 BD)"] -->|"Solo cuando escala equipo/carga"| MS["aurora-ms: catalogo (:8081) + pedidos (:8082) + pagos (:8083)"]
```

1. **Delimitar por capacidad de negocio:** Catálogo, Pedidos y Pagos tienen ritmos de cambio y carga distintos (Catálogo lee 100x más que Pagos).
2. **Regla de oro: nunca compartir tablas:** Cada microservicio es único dueño de sus tablas; otros servicios consultan solo por API o eventos.
3. **Empezar pequeño y verificable:** En este curso construirás `aurora-ms` paso a paso: primero `catalogo-service`, luego `pedidos-service`, comunicación, resiliencia, Gateway y Kubernetes.

#### Glosario del tema
- **Bounded Context:** Límite explícito dentro del cual un modelo de dominio (ej. «Producto» en Catálogo vs en Logística) tiene significado y propietario único.
- **Database per Service:** Regla arquitectónica donde ningún microservicio lee ni escribe directamente las tablas SQL de otro servicio.


[Laboratorio visual interactivo: Fronteras Hexagonales y Circuit Breaker entre servicios](/visuals/temas/arquitectura/hexagonal-circuit-breaker.html)


> **En 60 segundos:** **Qué resuelve:** permitir que varios equipos desplieguen, escalen y evolucionen dominios independientes sin pisarse. **Úsalo** cuando la escala organizativa o técnica realmente lo exige. **Evita** empezar un proyecto de 2 personas con 10 microservicios (crea un Monolito Modular primero).

> **Sí vs No:**
> - Sí — Cada servicio es dueño exclusivo de su base de datos, protege llamadas con timeouts + Circuit Breaker y propaga `traceparent`.
> - No — Compartir la misma base de datos SQL entre 5 servicios ni hacer cadenas síncronas de 6 llamadas HTTP sin timeouts.

> **Predice antes de ejecutar:** Si el servicio A llama por HTTP a B, B a C y C a D, y cada servicio tiene 99 % de disponibilidad independiente, ¿la disponibilidad total de la cadena sube o baja de 99 %?
>
> Respuesta: **Baja a ~96 %** (`0.99⁴ = 0.9606`), y si cualquiera falla sin timeout/fallback tumba toda la petición. Por eso las arquitecturas maduras reducen saltos síncronos y usan eventos + Outbox.

> **Consejo de comunidad y producción:** El consenso unánime en charlas de arquitectura, **Fireship** y `r/ExperiencedDevs` es claro: «Si no puedes construir un Monolito Modular limpio, los microservicios solo convertirán tu desorden en un Monolito Distribuido con latencia de red». Domina primero fronteras, contratos y observabilidad.

#### Estándar Spring Boot 4.2.0 y Taller SAGA de Transferencia Bancaria
- **Stack actualizado (Spring Boot 4.2.0):** comunica servicios síncronos con `RestClient` (y pruebas con `RestTestClient`), propaga trazas con **OpenTelemetry**, gestiona fallos Kafka con `@RetryableTopic` + `@DltHandler` y empaqueta imágenes reproducibles con Buildpacks.
- **Patrón SAGA con compensaciones (caso bancario):** una transferencia entre microservicios ejecuta pasos locales atómicos (*Debitar Cuenta A* → *Acreditar Cuenta B* → *Notificar*); si *Acreditar B* falla tras reintentos, el orquestador/evento dispara automáticamente la transacción compensatoria (*Reembolsar Cuenta A*) preservando consistencia eventual sin bloqueos distribuidos 2PC.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `catalogo-service/build.gradle.kts` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/spring-microservices/aurora-spring-ms` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `mkdir -p catalogo-service/src/main/java/com/aurora/catalogo catalogo-service/src/main/resources && echo 'rootProject.name = "catalogo-service"' > catalogo-service/settings.gradle.kts`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p ~/labs/spring-microservices/aurora-spring-ms/catalogo-service/src/main/java/com/aurora/catalogo ~/labs/spring-microservices/aurora-spring-ms/catalogo-service/src/main/resources && cd ~/labs/spring-microservices/aurora-spring-ms
```

**Paso 2 — Escribe `catalogo-service/build.gradle.kts`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```kotlin
plugins {
    java
    id("org.springframework.boot") version "3.4.3"
    id("io.spring.dependency-management") version "1.1.7"
}
group = "com.aurora.ms"
version = "1.0.0"
java { toolchain { languageVersion = JavaLanguageVersion.of(21) } }
repositories { mavenCentral() }
dependencies {
    implementation("org.springframework.boot:spring-boot-starter-web")
    implementation("org.springframework.boot:spring-boot-starter-validation")
    implementation("org.springframework.boot:spring-boot-starter-actuator")
    testImplementation("org.springframework.boot:spring-boot-starter-test")
}
tasks.test { useJUnitPlatform() }
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
mkdir -p catalogo-service/src/main/java/com/aurora/catalogo catalogo-service/src/main/resources && echo 'rootProject.name = "catalogo-service"' > catalogo-service/settings.gradle.kts
```

`catalogo-service` tiene su propio ciclo de build, su propio puerto (`8081`) y cero dependencias de código con futuros servicios.

> **Salida esperada:**
> ```text
> Estructura independiente catalogo-service creada en ~/labs/spring-microservices/aurora-spring-ms
> ```

> **Trampa común:** Crear una librería gigante `aurora-common-entities` compartida con entidades JPA entre todos los servicios: crea acoplamiento de despliegue (monolito distribuido).

> **Si algo falla:**
> - **Duda sobre compartir código:** Solo comparte contratos pequeños e inmutables o librerías técnicas sin estado, nunca entidades JPA ni reglas de dominio ajenas.

> **Dudas frecuentes:**
> - *¿Cómo pruebo varios microservicios en mi portátil?* Cada servicio corre en su propio puerto (`8081`, `8082`, `8083`, `8080`) o dentro de un mismo `compose.yaml`.

#### Ejercicio verificable 1
¿Qué regla de propiedad de datos impide que `pedidos-service` haga `SELECT` directo sobre la tabla `productos` de `catalogo-service`?

**Respuesta esperada:** Database per Service (base de datos exclusiva por microservicio)

</details>

### Tema 2: Tu primer microservicio vivo: catalogo-service en puerto 8081 · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar `spring.application.name: catalogo-service` y `server.port: 8081`
- exponer un contrato HTTP claro `GET /api/v1/productos/{sku}`
- habilitar `/actuator/health` con probes liveness y readiness desde el primer día

> **Antes de empezar:** Cada microservicio debe anunciar su identidad (`spring.application.name`), su versión de API (`/api/v1/...`) y su estado de salud (`/actuator/health`).

> **Problema real:** Dos servicios arrancan ambos en el puerto por defecto `8080` sin nombre ni probes, chocando al levantar el segundo servicio.

> **En palabras sencillas:** Cada microservicio es un local independiente con dirección propia (`:8081`), letrero de identificación (`catalogo-service`) y luz de abierto/cerrado (`/actuator/health`).

#### Cómo funciona

```mermaid
flowchart LR
  Cli["curl :8081/api/v1/productos/CAF-001"] --> Cat["catalogo-service (:8081)"]
  Cat --> Res["200 OK {sku, nombre, precioCentavos}"]
```

1. **Fijar identidad y puerto en `application.yml`:** `server.port: 8081`, `spring.application.name: catalogo-service` y `server.shutdown: graceful`.
2. **Versionar la ruta desde el inicio:** `/api/v1/productos/{sku}` prepara evolución controlada para el futuro.
3. **Verificar con `curl`:** Confirmar respuesta `200 OK` para SKU válido y `404` para inexistente.

#### Glosario del tema
- **Versionado de contrato (`/api/v1`):** Prefijo explícito que permite evolucionar recursos sin romper clientes desplegados en paralelo.
- **Autonomía de despliegue:** Capacidad de compilar, probar y desplegar `catalogo-service` sin reiniciar `pedidos-service`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `catalogo-service/src/main/java/com/aurora/catalogo/CatalogoController.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/spring-microservices/aurora-spring-ms` (ya tienes `catalogo-service/build.gradle.kts`, `catalogo-service/settings.gradle.kts`) · Comando para probarlo: `curl -s http://localhost:8081/api/v1/productos/CAF-001`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p catalogo-service/src/main/java/com/aurora/catalogo
```

**Paso 2 — Escribe `catalogo-service/src/main/java/com/aurora/catalogo/CatalogoController.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.catalogo;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/productos")
public class CatalogoController {
    public record ProductoView(String sku, String nombre, long precioCentavos, boolean activo) {}

    private final Map<String, ProductoView> productos = Map.of(
        "CAF-001", new ProductoView("CAF-001", "Café Aurora 500g", 1490L, true),
        "TAZ-002", new ProductoView("TAZ-002", "Taza Cerámica", 2990L, true)
    );

    @GetMapping("/{sku}")
    public ResponseEntity<ProductoView> obtener(@PathVariable String sku) {
        ProductoView p = productos.get(sku.trim().toUpperCase());
        return p != null ? ResponseEntity.ok(p) : ResponseEntity.notFound().build();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
curl -s http://localhost:8081/api/v1/productos/CAF-001
```

El servicio expone un contrato pequeño e inmutable (`ProductoView`), sin filtrar detalles internos de almacenamiento.

> **Salida esperada:**
> ```text
> {"sku":"CAF-001","nombre":"Café Aurora 500g","precioCentavos":1490,"activo":true}
> ```

> **Trampa común:** Acoplar el JSON de respuesta a los nombres exactos de columnas internas o entidades JPA del servicio.

> **Si algo falla:**
> - **Error `Connection refused` en :8081:** Asegúrate de tener `server.port: 8081` en `catalogo-service/src/main/resources/application.yml` y el servicio iniciado.

> **Dudas frecuentes:**
> - *¿Por qué `catalogo-service` no tiene base de datos todavía?* En este primer módulo validamos el aislamiento del servicio y su contrato; en el Módulo 2 añadiremos `pedidos-service` con su propia PostgreSQL + Flyway.

#### Ejercicio verificable 2
¿Por qué es importante declarar `spring.application.name` desde el Módulo 0 en cada microservicio?

**Respuesta esperada:** Porque identifica al servicio en logs distribuidos, trazas OpenTelemetry, métricas Prometheus y Service Discovery

</details>

### Tema 3: Fronteras limpias de dominio: DTOs de borde y mapa de contexto · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- dibujar el mapa de contextos de `aurora-ms` (`catalogo`, `pedidos`, `pagos`, `gateway`)
- definir qué datos posee cada servicio y qué referencias guarda por ID en vez de claves foráneas SQL cruzadas
- aplicar la regla de que las referencias entre servicios son por identificador (`sku`, `pedidoId`), nunca por `FOREIGN KEY` entre bases

> **Antes de empezar:** Al separar `catalogo-service` y `pedidos-service`, desaparece la `FOREIGN KEY` de SQL entre ambos. `pedidos-service` guarda el `sku` y una copia del `precioCentavos` en el momento de la compra.

> **Problema real:** Un pedido guarda solo `producto_id` sin el precio histórico; cuando `catalogo-service` sube el precio del café al mes siguiente, todas las facturas pasadas cambian de total.

> **En palabras sencillas:** Guardar una instantánea (*snapshot*) del `precioCentavos` en `pedidos-service` es como imprimir el recibo de compra en papel: si mañana sube el café en la vitrina (`catalogo-service`), tu recibo histórico sigue siendo exacto.

#### Cómo funciona

```mermaid
flowchart LR
  GW["gateway-service :8080"] --> Cat["catalogo-service :8081 (BD catálogo)"]
  GW --> Ped["pedidos-service :8082 (BD pedidos: guarda snapshot precio)"]
  Ped -->|"Evento Kafka"| Pag["pagos-service :8083 (BD pagos)"]
```

1. **Asignar dueño único a cada dato:** Catálogo es dueño de precios vigentes; Pedidos es dueño del historial inmutable de compras; Pagos es dueño de transacciones bancarias.
2. **Guardar snapshots históricos:** Pedidos copia `precioUnitarioCentavos` al confirmar la orden.
3. **Comunicar por contratos versionados:** Cualquier campo adicional en JSON debe ser retrocompatible (solo añadir, nunca renombrar/borrar de golpe).

#### Glosario del tema
- **Snapshot de dominio:** Copia del dato relevante en el instante de una operación (como el precio comprado) para desacoplar el historial del servicio origen.
- **Context Map:** Diagrama que muestra cómo se relacionan los Bounded Contexts y quién depende de quién.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `catalogo-service/src/main/resources/application.yml` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/spring-microservices/aurora-spring-ms` (ya tienes `catalogo-service/build.gradle.kts`, `catalogo-service/settings.gradle.kts`, `catalogo-service/src/main/java/com/aurora/catalogo/CatalogoController.java`) · Comando para probarlo: `curl -s http://localhost:8081/actuator/health`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p catalogo-service/src/main/resources
```

**Paso 2 — Escribe `catalogo-service/src/main/resources/application.yml`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```yaml
server:
  port: 8081
  shutdown: graceful
spring:
  application:
    name: catalogo-service
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  endpoint:
    health:
      probes:
        enabled: true
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
curl -s http://localhost:8081/actuator/health
```

Desde el primer microservicio ya cuentas con identidad, apagado ordenado y probes listos para Docker y Kubernetes.

> **Salida esperada:**
> ```text
> {"status":"UP"}
> ```

> **Trampa común:** Intentar emular `JOIN` SQL haciendo 20 llamadas HTTP en un bucle entre servicios para renderizar una lista.

> **Si algo falla:**
> - **Latencia alta por llamadas encadenadas:** Replica los datos de lectura necesarios mediante eventos asíncronos o caché Redis (Módulo 8).

> **Dudas frecuentes:**
> - *¿Qué pasa si `catalogo-service` cae mientras consulto mis pedidos históricos?* Como `pedidos-service` guardó el snapshot del nombre y precio comprado, el historial sigue funcionando 100 % autónomo.

#### Ejercicio verificable 3
¿Por qué `pedidos-service` debe guardar una copia (snapshot) del precio al crear el pedido en vez de consultarlo siempre en vivo a `catalogo-service`?

**Respuesta esperada:** Para preservar el monto histórico facturado aunque cambie el precio del catálogo y evitar dependencia en tiempo real al consultar pedidos

</details>

> **Hacia dónde vamos:** Ya tienes listo *Primer microservicio autónomo catalogo-service (:8081) con límites de dominio claros y /actuator/health* dentro de `~/labs/spring-microservices/aurora-spring-ms`. En el [Módulo 1: Web y datos propios](/curso/spring-microservices/1) continuaremos sobre estos mismos archivos para avanzar a **Ruta Spring · Contratos HTTP, DTOs y base de datos propia en pedidos-service**.
