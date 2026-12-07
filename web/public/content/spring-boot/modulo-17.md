# Módulo 17: Arquitectura Hexagonal, Spring Modulith y despliegue de producción

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Arquitectura Hexagonal, Spring Modulith y despliegue de producción**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Arquitectura Hexagonal práctica y Spring Modulith sin burocracia**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Arquitectura Hexagonal, Spring Modulith y despliegue de producción**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Arquitectura Hexagonal, Spring Modulith y despliegue de producción**.

**Ficha conceptual (las 5 preguntas clave para Arquitectura Hexagonal, Spring Modulith y despliegue de producción):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Arquitectura Hexagonal, Spring Modulith y despliegue de producción** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Arquitectura Hexagonal, Spring Modulith y despliegue de producción** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Arquitectura Hexagonal, Spring Modulith y despliegue de producción** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Arquitectura Hexagonal, Spring Modulith y despliegue de producción**. |


### Tema 1: Arquitectura Hexagonal práctica y Spring Modulith sin burocracia · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- organizar paquetes por capacidad de negocio (`catalogo`, `pedidos`, `pagos`) en vez de capas técnicas gigantes (`controllers`, `services`, `repositories`)
- hacer cumplir fronteras entre módulos con pruebas automáticas de Spring Modulith (`ApplicationModules.of(...).verify()`)
- entender por qué un monolito modular bien delimitado supera a microservicios prematuros

**Problema real:** Un equipo quiere extraer `pagos` a un servicio independiente y descubre que 14 clases de `pedidos` hacen `JOIN` y acceden a internals de `pagos`.

**Modelo mental:** Un **monolito modular** es un edificio bien tabicado en departamentos (`catalogo`, `pedidos`, `pagos`): cada departamento expone una puerta pública pequeña y mantiene sus repositorios en un subpaquete `internal` bloqueado por tests automáticos.

#### Cómo funciona

```mermaid
flowchart LR
  Ped["Módulo pedidos (API pública)"] -->|"Evento / API pública"| Pag["Módulo pagos (API pública)"]
  Ped -.->|"BLOQUEADO por Modulith.verify()"| PagInt["pagos.internal.*"]
```

1. **Empaquetar por dominio (*package by feature*):** `com.aurora.api.catalogo`, `com.aurora.api.pedidos`, `com.aurora.api.pagos`.
2. **Ocultar implementación en `.internal`:** Spring Modulith prohíbe a otros módulos importar cualquier clase dentro de `*.internal.*`.
3. **Ejecutar `ApplicationModules.of(AuroraApiApplication.class).verify()` en JUnit:** Falla el build si alguien introduce una dependencia circular o cruza una frontera prohibida.

#### Conceptos clave
- **Spring Modulith:** Proyecto oficial de Spring para estructurar, verificar y probar fronteras de módulos de dominio dentro de una sola aplicación Spring Boot.
- **Package by feature:** Organización de paquetes por capacidad de negocio (`pedidos`, `pagos`) en lugar de por capa técnica (`controllers`, `services`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
ArquitecturaModularTest > verificaFronterasSinDependenciasCirculares() PASSED
```

> **Trampa común:** Crear 10 capas de interfaces y mapeadores idénticos en cada clase trivial diciendo que es «Hexagonal»: usa puertos donde realmente exista infraestructura intercambiable o frontera de módulo.

**Si algo falla:**
- **`Module 'pedidos' depends on non-exposed type in 'catalogo.internal'`:** Mueve el DTO o interfaz necesaria al paquete raíz `catalogo` o comunica por evento de dominio.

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

**Problema real:** Cada despliegue sube 65 MB nuevos al registro Docker y tarda 4 minutos en descargar en todos los nodos de Kubernetes.

**Modelo mental:** Extraer las capas con `layertools` separa los muebles pesados que casi nunca cambian (`dependencies/` de 58 MB) del cuadro que editas cada día (`application/` de 200 KB), reutilizando la caché de Docker en segundos.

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

#### Conceptos clave
- **Layered JAR:** Estructura de Spring Boot que separa dependencias externas del código de aplicación para optimizar la caché de capas OCI/Docker.
- **`-XX:MaxRAMPercentage`:** Bandera JVM que ajusta el Heap automáticamente al porcentaje indicado del límite de memoria del contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Successfully tagged aurora-api:1.0
```

> **Trampa común:** Usar `ENTRYPOINT java -jar ...` en forma shell (sin corchetes): `/bin/sh` queda como PID 1 y no reenvía `SIGTERM` a Java, rompiendo `server.shutdown: graceful`.

**Si algo falla:**
- **`JarLauncher` no encontrado en Spring Boot 3.2+:** Desde Boot 3.2 el paquete cambió de `org.springframework.boot.loader.JarLauncher` a `org.springframework.boot.loader.launch.JarLauncher`.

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

**Problema real:** Un equipo intenta compilar a GraalVM Native Image para bajar el arranque de 3 s a 0.1 s, pero sus builds en CI pasan a tardar 12 minutos y se rompen librerías que usan reflexión dinámica.

**Modelo mental:** **JVM + CDS/AOT** es el punto dulce para el 90 % de backends (arranque ~40 % más rápido, build en segundos, JFR y throughput pico del JIT); **GraalVM Native** brilla en funciones Lambda/scale-to-zero donde cada milisegundo de cold start cuenta.

#### Cómo funciona

```mermaid
flowchart LR
  Need["¿Objetivo principal?"] -->|"API estable + throughput pico"| Cds["JVM 21 + Spring CDS/AOT (build rápido)"]
  Need -->|"Scale-to-zero / Serverless <100ms"| Nat["GraalVM Native Image (build pesado)"]
```

1. **Entrenar CDS en el build Docker:** `java -XX:ArchiveClassesAtExit=application.jsa -Dspring.context.exit=onRefresh -jar app.jar`
2. **Arrancar en producción con `-XX:SharedArchiveFile=application.jsa`:** Sin perder compatibilidad con ninguna librería Java ni JFR.
3. **Evaluar GraalVM solo tras medir:** Si necesitas Native Image, añade el plugin `org.graalvm.buildtools.native` y ejecuta pruebas dentro de la imagen nativa.

#### Conceptos clave
- **`-Dspring.context.exit=onRefresh`:** Bandera de Spring Boot 3.3+ que inicializa el contexto y cierra la JVM automáticamente para grabar una caché CDS durante el build.
- **GraalVM Native Image:** Compilación *Ahead-Of-Time* (AOT) de Java a ejecutable binario nativo con arranque en milisegundos y menor RAM, a cambio de builds más lentos y sin JIT pico.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Arranque acelerado con application.jsa cargado en Metaspace compartido
```

**Trampa común:** Asumir que GraalVM Native Image siempre tiene mayor *throughput* que la JVM HotSpot: en APIs de larga duración, el compilador JIT adaptativo de la JVM suele superar el rendimiento pico de un binario AOT.

**Si algo falla:**
- **El entrenamiento CDS falla al intentar conectar a PostgreSQL real:** Pasa `--spring.autoconfigure.exclude` o un perfil de entrenamiento sin red externa.

#### Ejercicio verificable 3
¿Qué bandera de Spring Boot 3.3+ detiene la aplicación justo al terminar de inicializar el contexto para grabar una caché CDS durante el build?

**Respuesta esperada:** -Dspring.context.exit=onRefresh

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Arquitectura Hexagonal práctica y Spring Modulith sin burocracia**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Arquitectura Hexagonal, Spring Modulith y despliegue de producción** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `@RestController` recibe un DTO sin `@Valid` y guarda registros con campos vacíos en base de datos. ¿Qué anotación activa la validación automática?

#### Procedimiento recomendado antes de programar (Arquitectura Hexagonal, Spring Modulith y despliegue de producción)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Arquitectura Hexagonal, Spring Modulith y despliegue de producción** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Arquitectura Hexagonal, Spring Modulith y despliegue de producción** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Arquitectura Hexagonal, Spring Modulith y despliegue de producción** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Arquitectura Hexagonal, Spring Modulith y despliegue de producción** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Arquitectura Hexagonal, Spring Modulith y despliegue de producción** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Arquitectura Hexagonal, Spring Modulith y despliegue de producción** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 16](/curso/spring-boot/16) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 18](/curso/spring-boot/18).
