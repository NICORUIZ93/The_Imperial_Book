# Módulo 0: Primeros pasos con Spring Boot: Initializr, estructura y tu primer endpoint

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Tienda Aurora API (aurora-api)**. Abre tu terminal y crea tu carpeta limpia con `mkdir -p ~/labs/spring-boot/aurora-api/m00 && cd ~/labs/spring-boot/aurora-api/m00`; no asumimos conocimientos previos ni otros cursos externos.

## Aprende construyendo

### Tema 1: Qué es Spring Boot y generación del proyecto con Spring Initializr · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar qué automatiza Spring Boot (servidor embebido Tomcat, starters y autoconfiguración);
- generar un proyecto reproducible Gradle Kotlin DSL + Java 21 con Spring Initializr;
- identificar el propósito de cada carpeta creada (`src/main/java`, `src/main/resources`, `build.gradle.kts`);

> **Antes de seguir:** Spring Boot empaqueta un servidor web (Tomcat) dentro de tu propia aplicación Java: no necesitas instalar servidores externos ni configurar XML interminables para exponer una API HTTP.

> **Problema real:** Un principiante configura Spring a mano desde cero, choca con versiones incompatibles entre Tomcat, Jackson y Servlet API, y pasa dos días sin arrancar un simple «Hola Mundo».

> **Modelo mental:** Un **starter** (`spring-boot-starter-web`) es una caja prearmada con versiones compatibles entre sí (Tomcat + Spring MVC + Jackson JSON + logging); Spring Initializr te entrega el proyecto listo para correr.

#### Cómo funciona

```mermaid
flowchart LR
  Init["Spring Initializr (start.spring.io)"] --> Proj["aurora-api (Gradle + Java 21)"]
  Proj -->|"./gradlew bootRun"| Tom["Tomcat embebido escuchando en :8080"]
```

1. **Generar el esqueleto:** Descargas desde `start.spring.io` (vía web o `curl`) eligiendo Gradle Kotlin, Java 21 y dependencias `web` y `validation`.
2. **Abrir la clase principal:** `AuroraApiApplication` lleva `@SpringBootApplication` y llama a `SpringApplication.run(...)`.
3. **Verificar arranque limpio:** `./gradlew bootRun` arranca Tomcat en `http://localhost:8080`.

#### Glosario del tema
- **Starter:** Dependencia curada de Spring Boot que agrupa librerías compatibles para una capacidad concreta (web, data-jpa, security).
- **Autoconfiguración:** Mecanismo por el cual Spring Boot configura beans estándar (Tomcat, ObjectMapper, DataSource) al detectar librerías en el classpath.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta `~/labs/spring-boot/aurora-api/m00` · Archivo `build.gradle.kts` · Estado previo: arrancas limpio en `~/labs/spring-boot/aurora-api/m00` con tu entorno verificado · Ejecución: `curl -s https://start.spring.io/starter.zip -d type=gradle-project-kotlin -d language=java -d javaVersion=21 -d groupId=com.aurora -d artifactId=aurora-api -d packageName=com.aurora.api -d dependencies=web,validation,actuator -o aurora-api.zip && unzip -q -o aurora-api.zip && rm aurora-api.zip`.

Crea el proyecto base `aurora-api` dentro de `~/labs/spring-boot/aurora-api/m00` descargándolo desde Spring Initializr:

```bash
curl -s https://start.spring.io/starter.zip \
  -d type=gradle-project-kotlin -d language=java -d javaVersion=21 \
  -d groupId=com.aurora -d artifactId=aurora-api -d packageName=com.aurora.api \
  -d dependencies=web,validation,actuator -o aurora-api.zip
unzip -q -o aurora-api.zip && rm aurora-api.zip
./gradlew --version
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api/m00`:

```bash
curl -s https://start.spring.io/starter.zip -d type=gradle-project-kotlin -d language=java -d javaVersion=21 -d groupId=com.aurora -d artifactId=aurora-api -d packageName=com.aurora.api -d dependencies=web,validation,actuator -o aurora-api.zip && unzip -q -o aurora-api.zip && rm aurora-api.zip
```

Este único comando descarga el proyecto completo con `./gradlew`, `build.gradle.kts`, `AuroraApiApplication.java` y `application.properties` listos para ejecutar.

> **Salida esperada:**
> ```text
> Archivo descomprimido con gradlew, build.gradle.kts y src/main/java/com/aurora/api/AuroraApiApplication.java
> ```

> **Trampa común:** Crear clases fuera del paquete base `com.aurora.api` (por ejemplo en `com.otro`): `@SpringBootApplication` solo escanea su propio paquete y subpaquetes.

> **Si algo falla:**
> - **`Port 8080 was already in use`:** Otro proceso ocupa el puerto; arranca con `./gradlew bootRun --args="--server.port=8081"` o cierra el proceso previo.

> **Dudas frecuentes:**
> - *¿Necesito instalar Tomcat aparte?* No, `spring-boot-starter-web` incluye Tomcat embebido.

#### Ejercicio verificable 1
¿Qué paquete y subpaquetes escanea automáticamente `@SpringBootApplication` al arrancar?

**Respuesta esperada:** El paquete donde está declarada la clase principal y todos sus subpaquetes

</details>

### Tema 2: Tu primer controlador REST: @RestController y GET /api/health · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- exponer un endpoint JSON real con `@RestController` y `@GetMapping`;
- devolver un `record` Java que Jackson serializa automáticamente a JSON;
- verificar código HTTP, cabeceras y cuerpo usando `curl -i`;

> **Antes de seguir:** `@RestController` le dice a Spring que la clase atiende peticiones HTTP y convierte directamente el valor devuelto (un `record`) en respuesta JSON usando Jackson.

> **Problema real:** Un desarrollador usa `@Controller` sin `@ResponseBody` y recibe error `404` porque Spring intenta buscar una plantilla HTML llamada igual que el `String` devuelto.

> **Modelo mental:** Tu `@RestController` es el recepcionista HTTP: cuando llega `GET /api/health`, ejecuta tu método Java, Jackson empaca el `record` en JSON y Tomcat lo envía al cliente con `200 OK`.

#### Cómo funciona

```mermaid
flowchart LR
  Curl["curl -i http://localhost:8080/api/health"] --> Disp["DispatcherServlet"]
  Disp --> Ctrl["HealthController.estado()"]
  Ctrl -->|"record -> Jackson"| Json["200 OK {servicio, estado}"]
```

1. **Crear el paquete `web`:** Colocas tus controladores en `com.aurora.api.web` (subpaquete de `com.aurora.api`).
2. **Retornar un `record` inmutable:** `record EstadoApi(String servicio, String estado)` genera JSON limpio sin mapas manuales.
3. **Comprobar con `curl -i`:** Verificas tanto `HTTP/1.1 200` como `Content-Type: application/json`.

#### Glosario del tema
- **`@RestController`:** Anotación que combina `@Controller` + `@ResponseBody` para serializar retornos directamente a JSON/HTTP.
- **`DispatcherServlet`:** Front Controller de Spring MVC que recibe todas las peticiones HTTP y las despacha al controlador adecuado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta `~/labs/spring-boot/aurora-api/m00` · Archivo `src/main/java/com/aurora/api/web/HealthController.java` · Estado previo: continúas sobre el trabajo probado en el **Tema 1** dentro de `~/labs/spring-boot/aurora-api/m00` · Ejecución: `./gradlew bootRun & sleep 4 && curl -s http://localhost:8080/api/health`.

Crea `src/main/java/com/aurora/api/web/HealthController.java` dentro de `~/labs/spring-boot/aurora-api/m00`:

```java
package com.aurora.api.web;

import java.time.Instant;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class HealthController {
    public record EstadoApi(String servicio, String estado, Instant horaUtc) {}

    @GetMapping("/health")
    public EstadoApi estado() {
        return new EstadoApi("aurora-api", "OK", Instant.now());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api/m00`:

```bash
./gradlew bootRun & sleep 4 && curl -s http://localhost:8080/api/health
```

`@RequestMapping("/api")` prefija todas las rutas de la clase y `@GetMapping("/health")` atiende `GET /api/health`. Jackson serializa `Instant` a ISO-8601 automáticamente.

> **Salida esperada:**
> ```text
> {"servicio":"aurora-api","estado":"OK","horaUtc":"2026-12-05T...Z"}
> ```

> **Trampa común:** Devolver `Map<String, Object>` en lugar de `record`s tipados: pierdes autocompletado, refactorización segura y contrato explícito.

> **Si algo falla:**
> - **`404 Not Found` en `/api/health`:** Verifica que `HealthController` esté bajo `com.aurora.api.web` y no fuera del paquete raíz.

> **Dudas frecuentes:**
> - *¿Por qué usamos `/api/health` si ya añadimos Actuator?* Actuator expone `/actuator/health` para monitoreo operativo (Módulo 7); aquí construyes tu propio primer endpoint paso a paso para entender `@RestController`.

#### Ejercicio verificable 2
¿Qué dos anotaciones combina `@RestController` en Spring Web?

**Respuesta esperada:** @Controller y @ResponseBody

</details>

### Tema 3: Anatomía del arranque y lectura clara de errores de Spring Boot · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- leer el log de arranque de Spring Boot identificando puerto, perfiles activos y tiempo de inicio;
- inspeccionar qué beans autoconfiguró Spring usando `--debug`;
- diagnosticar fallos comunes de arranque (`FailureAnalyzer`) en segundos en vez de adivinar;

> **Antes de seguir:** Cada vez que Spring Boot arranca o falla al arrancar, imprime exactamente qué perfil está activo, qué puerto abrió y (si falla) un bloque `APPLICATION FAILED TO START` con causa y acción sugerida.

> **Problema real:** Un principiante ve 40 líneas de stack trace en consola, entra en pánico y copia soluciones aleatorias sin leer el bloque `Description / Action` al final.

> **Modelo mental:** El `FailureAnalyzer` de Spring Boot es un mecánico que traduce un stack trace largo en dos frases claras: qué falló (`Description`) y qué corregir (`Action`).

#### Cómo funciona

```mermaid
flowchart LR
  Start["./gradlew bootRun"] --> Scan["Escaneo de @Component/@RestController"]
  Scan --> Auto["Autoconfiguración condicional"]
  Auto --> Tom["Started AuroraApiApplication on port 8080"]
```

1. **Buscar la línea `Started ... in X seconds`:** Confirma que el contenedor y Tomcat arrancaron sin errores.
2. **Leer `APPLICATION FAILED TO START` al fondo:** Empieza siempre leyendo las últimas 15 líneas del error, no las primeras.
3. **Usar `--debug` solo para diagnóstico:** `./gradlew bootRun --args="--debug"` muestra qué autoconfiguraciones se activaron y por qué.

#### Glosario del tema
- **`FailureAnalyzer`:** Componente de Spring Boot que intercepta excepciones de arranque y muestra un diagnóstico legible con causa y solución.
- **Bean:** Objeto instanciado, cableado y administrado por el contenedor de Spring.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta `~/labs/spring-boot/aurora-api/m00` · Archivo `src/main/resources/application.properties` · Estado previo: continúas sobre el trabajo probado en el **Tema 2** dentro de `~/labs/spring-boot/aurora-api/m00` · Ejecución: `./gradlew bootRun --args="--server.port=8081"`.

Arranca `aurora-api` en puerto `8081` y revisa el encabezado del log de arranque:

```bash
./gradlew bootRun --args="--server.port=8081"
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api/m00`:

```bash
./gradlew bootRun --args="--server.port=8081"
```

Los argumentos de línea de comandos (`--server.port=8081`) tienen mayor prioridad que `application.properties`, permitiéndote probar puertos sin editar archivos.

> **Salida esperada:**
> ```text
> Tomcat started on port 8081 (http)
> Started AuroraApiApplication in ... seconds
> ```

> **Trampa común:** Ignorar la sección `Action:` del mensaje de error de Spring Boot y empezar a borrar dependencias al azar.

> **Si algo falla:**
> - **`Web server failed to start. Port 8081 was already in use`:** Cambia el número de puerto o detén la instancia anterior con `Ctrl+C`.

> **Dudas frecuentes:**
> - *¿En qué orden lee Spring la configuración?* Argumentos CLI > variables de entorno > `application-{perfil}.yml` > `application.yml`.

#### Ejercicio verificable 3
¿Qué sección del log debes leer primero cuando Spring Boot falla al arrancar?

**Respuesta esperada:** El bloque APPLICATION FAILED TO START (Description y Action) generado por FailureAnalyzer

</details>

> **Hacia dónde vamos:** Ya tienes listo *Proyecto aurora-api generado con Spring Initializr y endpoint GET /api/health respondiendo JSON 200 OK* en `~/labs/spring-boot/aurora-api/m00`. En el [Módulo 1: IoC, beans y configuración](/curso/spring-boot/1) reutilizarás exactamente estos conceptos para construir **Inversión de Control (IoC), beans y configuración con perfiles**.
