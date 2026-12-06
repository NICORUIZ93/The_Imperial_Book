# Módulo 17: Arquitectura Hexagonal, Spring Modulith y despliegue de producción

> **De dónde venimos:** En el [Módulo 16: Spring Security II](/curso/spring-boot/16) dejaste listo en `~/labs/spring-boot/aurora-api`: *Autorización por propiedad de recurso con @EnableMethodSecurity y pruebas de bloqueo BOLA (403)*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Arquitectura Hexagonal, Spring Modulith y despliegue de producción**.

## Aprende construyendo

### Tema 1: Arquitectura Hexagonal práctica y Spring Modulith sin burocracia · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- organizar paquetes por capacidad de negocio (`catalogo`, `pedidos`, `pagos`) en vez de capas técnicas gigantes (`controllers`, `services`, `repositories`)
- hacer cumplir fronteras entre módulos con pruebas automáticas de Spring Modulith (`ApplicationModules.of(...).verify()`)
- entender por qué un monolito modular bien delimitado supera a microservicios prematuros

> **Antes de empezar:** Agrupar 100 clases en una carpeta `services/` provoca que `PedidosService` importe directamente `InventarioJpaRepository` creando una bola de lodo imposible de separar después.

> **Problema real:** Un equipo quiere extraer `pagos` a un servicio independiente y descubre que 14 clases de `pedidos` hacen `JOIN` y acceden a internals de `pagos`.

> **Modelo mental:** Un **monolito modular** es un edificio bien tabicado en departamentos (`catalogo`, `pedidos`, `pagos`): cada departamento expone una puerta pública pequeña y mantiene sus repositorios en un subpaquete `internal` bloqueado por tests automáticos.

#### Cómo funciona

```mermaid
flowchart LR
  Ped["Módulo pedidos (API pública)"] -->|"Evento / API pública"| Pag["Módulo pagos (API pública)"]
  Ped -.->|"BLOQUEADO por Modulith.verify()"| PagInt["pagos.internal.*"]
```

1. **Empaquetar por dominio (*package by feature*):** `com.aurora.api.catalogo`, `com.aurora.api.pedidos`, `com.aurora.api.pagos`.
2. **Ocultar implementación en `.internal`:** Spring Modulith prohíbe a otros módulos importar cualquier clase dentro de `*.internal.*`.
3. **Ejecutar `ApplicationModules.of(AuroraApiApplication.class).verify()` en JUnit:** Falla el build si alguien introduce una dependencia circular o cruza una frontera prohibida.

#### Glosario del tema
- **Spring Modulith:** Proyecto oficial de Spring para estructurar, verificar y probar fronteras de módulos de dominio dentro de una sola aplicación Spring Boot.
- **Package by feature:** Organización de paquetes por capacidad de negocio (`pedidos`, `pagos`) en lugar de por capa técnica (`controllers`, `services`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/test/java/com/aurora/api/ArquitecturaModularTest.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew test --tests com.aurora.api.ArquitecturaModularTest`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/test/java/com/aurora/api
```

**Paso 2 — Escribe `src/test/java/com/aurora/api/ArquitecturaModularTest.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class ArquitecturaModularTest {
    @Test
    void verificaFronterasSinDependenciasCirculares() {
        ApplicationModules.of(AuroraApiApplication.class).verify();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew test --tests com.aurora.api.ArquitecturaModularTest
```

Este único test de 5 líneas actúa como guardián automático en CI impidiendo ciclos entre `catalogo`, `pedidos` y `pagos` y accesos indebidos a subpaquetes `internal`.

> **Salida esperada:**
> ```text
> ArquitecturaModularTest > verificaFronterasSinDependenciasCirculares() PASSED
> ```

> **Trampa común:** Crear 10 capas de interfaces y mapeadores idénticos en cada clase trivial diciendo que es «Hexagonal»: usa puertos donde realmente exista infraestructura intercambiable o frontera de módulo.

> **Si algo falla:**
> - **`Module 'pedidos' depends on non-exposed type in 'catalogo.internal'`:** Mueve el DTO o interfaz necesaria al paquete raíz `catalogo` o comunica por evento de dominio.

> **Dudas frecuentes:**
> - *¿Spring Modulith también soporta eventos persistidos?* Sí, `spring-modulith-events-jdbc` implementa una tabla de publicación de eventos (Outbox) automáticamente.

#### Ejercicio verificable 1
¿Qué detecta automáticamente `ApplicationModules.of(App.class).verify()` en una prueba de Spring Modulith?

**Respuesta esperada:** Dependencias circulares entre módulos de dominio y accesos indebidos a paquetes internos (internal)

</details>

### Tema 2: Contenedores Docker por capas (Layertools) sin root y arranque rápido · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- extraer el fat JAR de Spring Boot en capas (`dependencies`, `spring-boot-loader`, `application`) para maximizar la caché de Docker
- ejecutar la imagen como usuario sin root (`USER 10001`) y respetar límites RAM con `-XX:MaxRAMPercentage=75.0`
- reducir subidas de red al cambiar solo 1 línea de código de 60 MB a < 500 KB

> **Antes de empezar:** Si copias el fat JAR completo (`COPY build/libs/app.jar app.jar`), cambiar una sola línea de Java invalida toda la capa de 60 MB en cada despliegue.

> **Problema real:** Cada despliegue sube 65 MB nuevos al registro Docker y tarda 4 minutos en descargar en todos los nodos de Kubernetes.

> **Modelo mental:** Extraer las capas con `layertools` separa los muebles pesados que casi nunca cambian (`dependencies/` de 58 MB) del cuadro que editas cada día (`application/` de 200 KB), reutilizando la caché de Docker en segundos.

#### Cómo funciona

```mermaid
flowchart LR
  Jar["bootJar -> layertools extract"] --> L1["Capa 1: dependencies/ (58 MB en caché)"]
  L1 --> L2["Capa 2: spring-boot-loader/"]
  L2 --> L3["Capa 3: application/ (200 KB cambiante)"]
```

1. **Compilar en etapa `builder` multi-stage:** No metas Gradle ni el código fuente en la imagen final.
2. **Extraer capas con `-Djarmode=tools extract --layers`:** Spring Boot 3.3+ extrae automáticamente las capas en orden óptimo de menor a mayor frecuencia de cambio.
3. **Ejecutar con usuario no-root y JVM container-aware:** `USER 10001` + `ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "aurora-api.jar"]`.

#### Glosario del tema
- **Layered JAR:** Estructura de Spring Boot que separa dependencias externas del código de aplicación para optimizar la caché de capas OCI/Docker.
- **`-XX:MaxRAMPercentage`:** Bandera JVM que ajusta el Heap automáticamente al porcentaje indicado del límite de memoria del contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `Dockerfile` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `docker build -t aurora-api:1.0 .`.

Asegúrate de estar dentro de `~/labs/spring-boot/aurora-api` y Crea `Dockerfile` multi-stage por capas y sin root dentro de `~/labs/spring-boot/aurora-api`:

```dockerfile
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /src
COPY . .
RUN ./gradlew bootJar --no-daemon -x test && \
    java -Djarmode=tools -jar build/libs/*-SNAPSHOT.jar extract --layers --destination /extracted

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S aurora && adduser -S -u 10001 -G aurora aurora
WORKDIR /app
COPY --from=build --chown=aurora:aurora /extracted/dependencies/ ./
COPY --from=build --chown=aurora:aurora /extracted/spring-boot-loader/ ./
COPY --from=build --chown=aurora:aurora /extracted/snapshot-dependencies/ ./
COPY --from=build --chown=aurora:aurora /extracted/application/ ./
USER 10001
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "org.springframework.boot.loader.launch.JarLauncher"]
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
docker build -t aurora-api:1.0 .
```

Usamos `jre-alpine` en la etapa final (sin compilador `javac`), usuario no-root `10001` y orden de capas de menos a más cambiante.

> **Salida esperada:**
> ```text
> Successfully tagged aurora-api:1.0
> ```

> **Trampa común:** Usar `ENTRYPOINT java -jar ...` en forma shell (sin corchetes): `/bin/sh` queda como PID 1 y no reenvía `SIGTERM` a Java, rompiendo `server.shutdown: graceful`.

> **Si algo falla:**
> - **`JarLauncher` no encontrado en Spring Boot 3.2+:** Desde Boot 3.2 el paquete cambió de `org.springframework.boot.loader.JarLauncher` a `org.springframework.boot.loader.launch.JarLauncher`.

> **Dudas frecuentes:**
> - *¿Spring Boot puede crear la imagen sin escribir Dockerfile?* Sí, `./gradlew bootBuildImage` usa Cloud Native Buildpacks (Paketo) creando imágenes optimizadas automáticamente.

#### Ejercicio verificable 2
¿Por qué separar `dependencies/` de `application/` al construir la imagen Docker de Spring Boot acelera los despliegues?

**Respuesta esperada:** Porque Docker reutiliza en caché la capa pesada de dependencias y solo reconstruye y sube la pequeña capa application

</details>

### Tema 3: Arranque ultrarrápido: CDS en Spring Boot vs GraalVM Native Image · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comparar con criterio técnico JVM normal, JVM + CDS/AOT y GraalVM Native Image
- entrenar una caché CDS limpia en Spring Boot usando `-Dspring.context.exit=onRefresh`
- saber cuándo GraalVM Native compensa (serverless/CLI) y cuándo JVM + CDS es mejor (APIs de larga duración)

> **Antes de empezar:** En el Módulo 21 de Java conociste AppCDS; Spring Boot 3.3+ integra entrenamiento CDS nativo saliendo automáticamente justo al terminar de cargar el contexto (`onRefresh`).

> **Problema real:** Un equipo intenta compilar a GraalVM Native Image para bajar el arranque de 3 s a 0.1 s, pero sus builds en CI pasan a tardar 12 minutos y se rompen librerías que usan reflexión dinámica.

> **Modelo mental:** **JVM + CDS/AOT** es el punto dulce para el 90 % de backends (arranque ~40 % más rápido, build en segundos, JFR y throughput pico del JIT); **GraalVM Native** brilla en funciones Lambda/scale-to-zero donde cada milisegundo de cold start cuenta.

#### Cómo funciona

```mermaid
flowchart LR
  Need["¿Objetivo principal?"] -->|"API estable + throughput pico"| Cds["JVM 21 + Spring CDS/AOT (build rápido)"]
  Need -->|"Scale-to-zero / Serverless <100ms"| Nat["GraalVM Native Image (build pesado)"]
```

1. **Entrenar CDS en el build Docker:** `java -XX:ArchiveClassesAtExit=application.jsa -Dspring.context.exit=onRefresh -jar app.jar`
2. **Arrancar en producción con `-XX:SharedArchiveFile=application.jsa`:** Sin perder compatibilidad con ninguna librería Java ni JFR.
3. **Evaluar GraalVM solo tras medir:** Si necesitas Native Image, añade el plugin `org.graalvm.buildtools.native` y ejecuta pruebas dentro de la imagen nativa.

#### Glosario del tema
- **`-Dspring.context.exit=onRefresh`:** Bandera de Spring Boot 3.3+ que inicializa el contexto y cierra la JVM automáticamente para grabar una caché CDS durante el build.
- **GraalVM Native Image:** Compilación *Ahead-Of-Time* (AOT) de Java a ejecutable binario nativo con arranque en milisegundos y menor RAM, a cambio de builds más lentos y sin JIT pico.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `entrenar-cds.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `java -version`.

Asegúrate de estar dentro de `~/labs/spring-boot/aurora-api` y Comandos reproducibles para entrenar y arrancar `aurora-api` con caché CDS:

```bash
java -Djarmode=tools -jar build/libs/aurora-api.jar extract --destination app-cds
java -XX:ArchiveClassesAtExit=app-cds/application.jsa -Dspring.context.exit=onRefresh -jar app-cds/aurora-api.jar
java -XX:SharedArchiveFile=app-cds/application.jsa -jar app-cds/aurora-api.jar
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
java -version
```

La segunda línea entrena la caché y sale con código `0` apenas el contexto termina de cargarse (sin atender tráfico); la tercera arranca en producción leyendo directamente `application.jsa`.

> **Salida esperada:**
> ```text
> Arranque acelerado con application.jsa cargado en Metaspace compartido
> ```

> **Trampa común:** Asumir que GraalVM Native Image siempre tiene mayor *throughput* que la JVM HotSpot: en APIs de larga duración, el compilador JIT adaptativo de la JVM suele superar el rendimiento pico de un binario AOT.

> **Si algo falla:**
> - **El entrenamiento CDS falla al intentar conectar a PostgreSQL real:** Pasa `--spring.autoconfigure.exclude` o un perfil de entrenamiento sin red externa.

> **Dudas frecuentes:**
> - *¿Qué trae Project Leyden en Java 24/25?* Extiende CDS a cachés AOT (`-XX:AOTMode=record/create`) reduciendo todavía más el tiempo hasta el rendimiento pico.

#### Ejercicio verificable 3
¿Qué bandera de Spring Boot 3.3+ detiene la aplicación justo al terminar de inicializar el contexto para grabar una caché CDS durante el build?

**Respuesta esperada:** -Dspring.context.exit=onRefresh

</details>

> **Hacia dónde vamos:** Ya tienes listo *Monolito modular verificado con ApplicationModules.verify() y Dockerfile multi-stage por capas* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 18: Proyecto integrador](/curso/spring-boot/18) continuaremos sobre estos mismos archivos para avanzar a **Proyecto integrador final: aurora-api lista para producción**.
