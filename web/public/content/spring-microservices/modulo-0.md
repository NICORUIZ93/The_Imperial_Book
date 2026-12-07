# Módulo 0: Qué es un microservicio y tu primer servicio Spring desde cero

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **spring-microservices** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Qué es un microservicio y tu primer servicio Spring desde cero**, comprobando su comportamiento con pruebas reproducibles.

## Antes de comenzar — Instalación desde cero (Windows, macOS y Linux)

No asumimos nada instalado en tu máquina. Instala y verifica estas cuatro herramientas antes de escribir la primera línea:

| Herramienta | Windows (PowerShell) | macOS (Terminal) | Linux (Ubuntu / Debian) | Verificación |
|---|---|---|---|---|
| **Java 21/25 LTS (Temurin)** | `winget install EclipseAdoptium.Temurin.21.JDK` | `brew install --cask temurin@21` | `sudo apt update && sudo apt install -y temurin-21-jdk` | `java -version` |
| **Docker** | `winget install Docker.DockerDesktop` | `brew install --cask docker` (o `colima`) | `sudo apt install -y docker.io docker-compose-plugin` | `docker --version` |
| **Git** | `winget install Git.Git` | `brew install git` | `sudo apt install -y git` | `git --version` |
| **IDE (VS Code o IntelliJ)** | `winget install Microsoft.VisualStudioCode` | `brew install --cask visual-studio-code` | `sudo snap install code --classic` | `code --version` |

**Si algo falla con `PATH`:** cierra y vuelve a abrir la terminal tras instalar el JDK. En Windows comprueba que `JAVA_HOME` apunte a la carpeta del JDK (ej. `C:\Program Files\Eclipse Adoptium\jdk-21...`).

**Novedades clave de Spring Boot 4.x / 4.2:** en microservicios modernos `RestTemplate` y `TestRestTemplate` están deprecados — en todo este curso usamos `RestClient`, `RestTestClient`, observabilidad OpenTelemetry y contenedores Buildpacks/multi-stage. Bibliografía de apoyo: *Microservicios, un enfoque integrado* (Roldán, Valderas y Torres) y *Spring Boot Backend Arquitectura*.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Cuándo elegir microservicios frente a un monolito modular**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Qué es un microservicio y tu primer servicio Spring desde cero**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **Qué es un microservicio y tu primer servicio Spring desde cero**.

**Ficha conceptual (las 5 preguntas clave para Qué es un microservicio y tu primer servicio Spring desde cero):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Qué es un microservicio y tu primer servicio Spring desde cero** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Qué es un microservicio y tu primer servicio Spring desde cero** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Qué es un microservicio y tu primer servicio Spring desde cero** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Qué es un microservicio y tu primer servicio Spring desde cero**. |


### Tema 1: Cuándo elegir microservicios frente a un monolito modular · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir un monolito bien modularizado de un sistema de microservicios independientes
- identificar las tres señales reales que justifican dividir (equipos independientes, escalado asimétrico, despliegues desacoplados)
- reconocer el costo operativo de la red (latencia, fallos parciales y consistencia eventual)

**Problema real:** Un equipo de 3 personas crea 12 microservicios desde el día uno sin automatización ni observabilidad y pasa el 70 % del tiempo depurando redes y despliegues en vez de entregar valor.

#### Cómo funciona

```mermaid
flowchart LR
  M["Monolito modular (1 proceso, 1 BD)"] -->|"Solo cuando escala equipo/carga"| MS["aurora-ms: catalogo (:8081) + pedidos (:8082) + pagos (:8083)"]
```

1. **Delimitar por capacidad de negocio:** Catálogo, Pedidos y Pagos tienen ritmos de cambio y carga distintos (Catálogo lee 100x más que Pagos).
2. **Regla de oro: nunca compartir tablas:** Cada microservicio es único dueño de sus tablas; otros servicios consultan solo por API o eventos.
3. **Empezar pequeño y verificable:** En este curso construirás `aurora-ms` paso a paso: primero `catalogo-service`, luego `pedidos-service`, comunicación, resiliencia, Gateway y Kubernetes.

#### Conceptos clave
- **Bounded Context:** Límite explícito dentro del cual un modelo de dominio (ej. «Producto» en Catálogo vs en Logística) tiene significado y propietario único.
- **Database per Service:** Regla arquitectónica donde ningún microservicio lee ni escribe directamente las tablas SQL de otro servicio.

#### Estándar Spring Boot 4.2.0 y Taller SAGA de Transferencia Bancaria
- **Stack actualizado (Spring Boot 4.2.0):** comunica servicios síncronos con `RestClient` (y pruebas con `RestTestClient`), propaga trazas con **OpenTelemetry**, gestiona fallos Kafka con `@RetryableTopic` + `@DltHandler` y empaqueta imágenes reproducibles con Buildpacks.
- **Patrón SAGA con compensaciones (caso bancario):** una transferencia entre microservicios ejecuta pasos locales atómicos (*Debitar Cuenta A* → *Acreditar Cuenta B* → *Notificar*); si *Acreditar B* falla tras reintentos, el orquestador/evento dispara automáticamente la transacción compensatoria (*Reembolsar Cuenta A*) preservando consistencia eventual sin bloqueos distribuidos 2PC.

[Laboratorio visual interactivo: Fronteras Hexagonales y Circuit Breaker entre servicios](/visuals/temas/arquitectura/hexagonal-circuit-breaker.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Estructura independiente catalogo-service creada en ~/labs/spring-microservices/aurora-spring-ms
```

> **Trampa común:** Crear una librería gigante `aurora-common-entities` compartida con entidades JPA entre todos los servicios: crea acoplamiento de despliegue (monolito distribuido).

**Si algo falla:**
- **Duda sobre compartir código:** Solo comparte contratos pequeños e inmutables o librerías técnicas sin estado, nunca entidades JPA ni reglas de dominio ajenas.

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

**Problema real:** Dos servicios arrancan ambos en el puerto por defecto `8080` sin nombre ni probes, chocando al levantar el segundo servicio.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["curl :8081/api/v1/productos/CAF-001"] --> Cat["catalogo-service (:8081)"]
  Cat --> Res["200 OK {sku, nombre, precioCentavos}"]
```

1. **Fijar identidad y puerto en `application.yml`:** `server.port: 8081`, `spring.application.name: catalogo-service` y `server.shutdown: graceful`.
2. **Versionar la ruta desde el inicio:** `/api/v1/productos/{sku}` prepara evolución controlada para el futuro.
3. **Verificar con `curl`:** Confirmar respuesta `200 OK` para SKU válido y `404` para inexistente.

#### Conceptos clave
- **Versionado de contrato (`/api/v1`):** Prefijo explícito que permite evolucionar recursos sin romper clientes desplegados en paralelo.
- **Autonomía de despliegue:** Capacidad de compilar, probar y desplegar `catalogo-service` sin reiniciar `pedidos-service`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
{"sku":"CAF-001","nombre":"Café Aurora 500g","precioCentavos":1490,"activo":true}
```

> **Trampa común:** Acoplar el JSON de respuesta a los nombres exactos de columnas internas o entidades JPA del servicio.

**Si algo falla:**
- **Error `Connection refused` en :8081:** Asegúrate de tener `server.port: 8081` en `catalogo-service/src/main/resources/application.yml` y el servicio iniciado.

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

**Problema real:** Un pedido guarda solo `producto_id` sin el precio histórico; cuando `catalogo-service` sube el precio del café al mes siguiente, todas las facturas pasadas cambian de total.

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

#### Conceptos clave
- **Snapshot de dominio:** Copia del dato relevante en el instante de una operación (como el precio comprado) para desacoplar el historial del servicio origen.
- **Context Map:** Diagrama que muestra cómo se relacionan los Bounded Contexts y quién depende de quién.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
{"status":"UP"}
```

**Trampa común:** Intentar emular `JOIN` SQL haciendo 20 llamadas HTTP en un bucle entre servicios para renderizar una lista.

**Si algo falla:**
- **Latencia alta por llamadas encadenadas:** Replica los datos de lectura necesarios mediante eventos asíncronos o caché Redis (Módulo 8).

#### Ejercicio verificable 3
¿Por qué `pedidos-service` debe guardar una copia (snapshot) del precio al crear el pedido en vez de consultarlo siempre en vivo a `catalogo-service`?

**Respuesta esperada:** Para preservar el monto histórico facturado aunque cambie el precio del catálogo y evitar dependencia en tiempo real al consultar pedidos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Cuándo elegir microservicios frente a un monolito modular**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Qué es un microservicio y tu primer servicio Spring desde cero** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un servicio A llama síncronamente al servicio B sin `timeout` ni `Circuit Breaker`; cuando B se ralentiza, A agota todos sus hilos y cae en cascada.

#### Procedimiento recomendado antes de programar (Qué es un microservicio y tu primer servicio Spring desde cero)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Qué es un microservicio y tu primer servicio Spring desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Qué es un microservicio y tu primer servicio Spring desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es un microservicio y tu primer servicio Spring desde cero** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es un microservicio y tu primer servicio Spring desde cero** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Qué es un microservicio y tu primer servicio Spring desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Qué es un microservicio y tu primer servicio Spring desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/spring-microservices/1).
