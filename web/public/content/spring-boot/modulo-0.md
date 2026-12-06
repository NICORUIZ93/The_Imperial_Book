# Módulo 0: Qué es un servidor web y tu primera API con Spring Boot desde cero

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/spring-boot/aurora-api` construyendo paso a paso **Tienda Aurora API (aurora-api)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Qué es un servidor y una API (explicado simple) y creación de tu proyecto · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender en palabras sencillas qué hace un servidor web y qué es una API
- crear la carpeta única `~/labs/spring-boot/aurora-api` con el proyecto base de Spring Boot
- arrancar el servidor en tu propia computadora sin instalar programas extra

> **Antes de empezar:** Hasta ahora un programa de consola imprime un texto y se apaga. Un **servidor web** es un programa que se queda despierto esperando preguntas (peticiones) y respondiendo con datos.

> **Problema real:** Quien intenta armar un servidor web en Java desde cero sin ayuda tiene que conectar docenas de piezas técnicas y se rinde antes de ver su primera respuesta.

> **En palabras sencillas:** Piensa en tu API como el **mesero de Tienda Aurora**: el cliente (un navegador o una app móvil) le pide «muéstrame el catálogo», el mesero va a tu código Java, recoge los datos y se los devuelve ordenados. **Spring Boot** te entrega el restaurante ya montado con las mesas y la cocina listas para que tú solo escribas tus recetas.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Navegador o App (Cliente)"] -->|"1. Pide /api/hola"| Srv["Tu servidor Spring Boot (:8080)"]
  Srv -->|"2. Responde texto o JSON"| Cli
```

1. **Crear la carpeta viva del curso:** Todo el curso trabajará dentro de `~/labs/spring-boot/aurora-api` para que nunca pierdas tus archivos previos.
2. **Descargar el esqueleto listo desde start.spring.io:** Te crea automáticamente `gradlew` (para compilar sin instalar Gradle aparte), `build.gradle.kts` (lista de ingredientes) y `AuroraApiApplication.java` (el botón de encendido).
3. **Encender el servidor con `./gradlew bootRun`:** Verás un mensaje indicando que el servidor está escuchando en el puerto `8080`.

#### Glosario del tema
- **Servidor web / API:** Programa que permanece encendido escuchando peticiones por red (como `http://localhost:8080/...`) y devolviendo datos.
- **`localhost:8080`:** Dirección de tu propia computadora (`localhost`) en la puerta número `8080`.


[Laboratorio visual interactivo: Contenedor IoC e Inyección de Dependencias en Spring Boot](/visuals/temas/spring-boot/modulo-0-tema-1-ioc.html)


> **En 60 segundos:** **Qué resuelve:** levantar APIs y servicios empresariales productivos en minutos con inyección de dependencias, seguridad, datos y observabilidad integrados. **Úsalo** para backends escalables en equipo. **Evita** poner lógica de negocio y entidades JPA directamente en el `@RestController`.

> **Sí vs No:**
> - Sí — Usa inyección por constructor (`final`), DTOs `record` en entrada/salida, Flyway para migraciones y `spring.jpa.open-in-view=false`.
> - No — Usar `@Autowired` sobre campos privados, dejar `ddl-auto=update` en producción o devolver entidades `@Entity` crudas en tus endpoints JSON.

> **Predice antes de ejecutar:** Si llamas a un método anotado con `@Transactional` desde **otro método dentro de la misma clase** (`this.guardar()`), ¿Spring abre realmente una transacción nueva?
>
> Respuesta: **No.** Spring aplica `@Transactional` mediante un proxy externo; una autollamada `this.metodo()` esquiva el proxy y la transacción se ignora silenciosamente.

> **Consejo de comunidad y producción:** Es una de las preguntas #1 de entrevistas Java/Spring y uno de los bugs más frecuentes en foros: inyección por constructor + pruebas con Testcontainers + desactivar `OSIV` te colocan inmediatamente por encima del promedio junior. Referente en YouTube: [Amigoscode (Spring Boot)](https://www.youtube.com/@amigoscode).

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **JDK 25 LTS, curl, Docker Desktop y Spring Boot CLI opcional** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id EclipseAdoptium.Temurin.25.JDK Docker.DockerDesktop Git.Git` |
| **macOS** (Terminal + Homebrew) | `brew install --cask temurin@25 docker && brew install curl spring-io/tap/spring-boot` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y curl unzip git docker.io` |

**Verificación rápida en tu terminal:**
```bash
java --version && docker --version
```

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.


#### Novedades clave de Spring Boot 4.2.0, CLI y Kafka Retry/DLT
- **Spring Boot 4.2.0:** adopta **`RestClient`** y **`RestTestClient`** (reemplazando definitivamente los obsoletos `RestTemplate` y `TestRestTemplate`), soporte moderno **AMQP 1.0** con RabbitMQ, convenciones semánticas **OpenTelemetry**, **Cloud Native Buildpacks** sobre Ubuntu 26.04 con caché compartida y arranque JAR más rápido.
- **Spring Boot CLI:** permite inicializar o prototipar proyectos desde la terminal sin salir al navegador (`spring init --dependencies=web,actuator demo-app`).
- **Resiliencia en Kafka:** usa `@RetryableTopic` con reintentos exponenciales no bloqueantes y `@DltHandler` (Dead Letter Topic) para aislar mensajes venenosos sin detener la partición.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `build.gradle.kts` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/spring-boot/aurora-api` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `./gradlew --version`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p ~/labs/spring-boot/aurora-api && cd ~/labs/spring-boot/aurora-api
curl -s https://start.spring.io/starter.zip \
  -d type=gradle-project-kotlin -d language=java -d javaVersion=21 \
  -d groupId=com.aurora -d artifactId=aurora-api -d packageName=com.aurora.api \
  -d dependencies=web,validation,actuator -o aurora-api.zip
unzip -q -o aurora-api.zip && rm aurora-api.zip
```

**Paso 2 — Escribe `build.gradle.kts`** dentro de `~/labs/spring-boot/aurora-api`:

```bash
# Comprueba los archivos que acaba de crear Spring Initializr:
ls -la
# Verás: gradlew, build.gradle.kts, settings.gradle.kts y src/
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew --version
```

Con este único paso ya tienes `gradlew` y `build.gradle.kts` creados de verdad en `~/labs/spring-boot/aurora-api`. Todos los módulos siguientes trabajarán dentro de esta misma carpeta.

> **Salida esperada:**
> ```text
> Gradle 8.x (JVM: 21...)
> ```

> **Trampa común:** Cambiar de carpeta en módulos siguientes olvidando dónde está `gradlew`: quédate siempre dentro de `~/labs/spring-boot/aurora-api`.

> **Si algo falla:**
> - **`Permission denied: ./gradlew`:** Dale permiso de ejecución con `chmod +x gradlew`.
> - **Sin internet para `curl`:** Puedes abrir https://start.spring.io en tu navegador, elegir Gradle Kotlin + Java 21 + Web + Validation + Actuator, descargar el ZIP y descomprimirlo en `~/labs/spring-boot/aurora-api`.

> **Dudas frecuentes:**
> - *¿Qué hace la dependencia `web` que elegimos?* Incluye todo lo necesario para escuchar peticiones HTTP y responder datos en formato JSON.

#### Ejercicio verificable 1
¿Qué archivo de tu carpeta `~/labs/spring-boot/aurora-api` te permite compilar y arrancar el proyecto sin instalar Gradle aparte?

**Respuesta esperada:** ./gradlew

</details>

### Tema 2: Tu primera puerta abierta: responder un saludo en /api/hola · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear tu primera clase controladora (`HolaController.java`) dentro de `src/main/java/com/aurora/api/web`
- asociar una dirección URL (`GET /api/hola`) a un método Java con `@GetMapping`
- comprobar la respuesta en tu navegador o con `curl`

> **Antes de empezar:** Tu servidor ya puede encenderse, pero todavía no tiene ninguna puerta abierta: si entras a `http://localhost:8080/api/hola`, responderá que no encontró nada (`404`).

> **Problema real:** Muchos principiantes crean archivos en una carpeta equivocada fuera de `com/aurora/api` y Spring nunca los encuentra.

> **En palabras sencillas:** Un **controlador** (`@RestController`) es una ventanilla de atención con un letrero encima (`@GetMapping("/api/hola")`). Cuando alguien entra a esa dirección, Spring llama a tu método y le entrega tu respuesta convertida automáticamente a JSON.

#### Cómo funciona

```mermaid
flowchart LR
  Req["GET http://localhost:8080/api/hola"] --> Ctrl["HolaController.saludar()"]
  Ctrl --> Json["{ tienda: 'Tienda Aurora', estado: 'abierta' }"]
```

1. **Crear la subcarpeta `web`:** Siempre dentro de `src/main/java/com/aurora/api/` para que Spring la detecte solo.
2. **Devolver un `record` sencillo:** Spring convierte tu `record` en texto JSON automáticamente sin que escribas llaves ni comillas a mano.
3. **Probar abriendo la URL:** Con `./gradlew bootRun` activo, abre `http://localhost:8080/api/hola` en tu navegador o en otra terminal con `curl`.

#### Glosario del tema
- **JSON:** Formato de texto universal con pares clave-valor (`{"tienda":"Tienda Aurora"}`) que entienden navegadores, apps móviles y servidores.
- **`@RestController`:** Etiqueta que avisa a Spring que esa clase atiende peticiones web y devuelve datos JSON.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/web/HolaController.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/web
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/web/HolaController.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.web;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HolaController {
    public record Saludo(String tienda, String estado) {}

    @GetMapping("/api/hola")
    public Saludo saludar() {
        return new Saludo("Tienda Aurora", "abierta");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Al ejecutar `./gradlew compileJava` confirmas que tu código compila sin errores. Si arrancas `./gradlew bootRun` y abres `http://localhost:8080/api/hola`, verás `{"tienda":"Tienda Aurora","estado":"abierta"}`.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Olvidar la línea `package com.aurora.api.web;` arriba del archivo o crearlo fuera de `com/aurora/api/`: Spring solo busca controladores dentro del paquete principal y sus subcarpetas.

> **Si algo falla:**
> - **`404 Not Found` al visitar `/api/hola`:** Reinicia `./gradlew bootRun` después de crear un archivo nuevo para que cargue tu controlador.

> **Dudas frecuentes:**
> - *¿Cómo detengo el servidor cuando termino?* Presiona `Ctrl + C` en la terminal donde corre `./gradlew bootRun`.

#### Ejercicio verificable 2
¿Qué etiqueta colocas encima de un método Java para que responda peticiones `GET` en `/api/hola`?

**Respuesta esperada:** @GetMapping("/api/hola")

</details>

### Tema 3: Configurar tu servidor sin tocar código: application.yml y /actuator/health · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- cambiar el nombre y puerto de tu servidor desde `application.yml` sin recompilar Java
- comprobar que tu servidor está sano visitando `/actuator/health`
- entender la diferencia entre tu código (lógica) y tu configuración (puertos, contraseñas, entorno)

> **Antes de empezar:** Imagina que en tu casa tu API corre en el puerto `8080`, pero mañana en un servidor de la nube necesita correr en el `9090`. No deberías editar código Java solo para cambiar un puerto.

> **Problema real:** Poner puertos o direcciones fijas dentro del código obliga a crear una versión distinta del programa para cada computadora.

> **En palabras sencillas:** `application.yml` es el panel de perillas externas de tu servidor: giras una perilla (como `server.port`) y el servidor cambia su comportamiento sin abrir el motor.

#### Cómo funciona

```mermaid
flowchart LR
  Cfg["src/main/resources/application.yml"] --> App["Spring Boot"]
  App --> Health["GET /actuator/health -> { status: UP }"]
```

1. **Crear `src/main/resources/application.yml`:** Usa indentación de 2 espacios (nunca tabuladores).
2. **Ponerle nombre a tu servicio:** `spring.application.name: aurora-api` identifica tu servidor en todos los registros.
3. **Revisar el chequeo de salud:** Gracias a `actuator` (que incluimos al crear el proyecto), `/actuator/health` responde `{"status":"UP"}`.

#### Glosario del tema
- **YAML (`.yml`):** Formato de archivo de configuración fácil de leer basado en sangría de espacios.
- **Actuator:** Módulo oficial de Spring Boot que expone direcciones útiles como `/actuator/health` para saber si el servidor funciona bien.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/resources/application.yml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts`, `src/main/java/com/aurora/api/web/HolaController.java` · Comando para probarlo: `./gradlew test`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/resources
```

**Paso 2 — Escribe `src/main/resources/application.yml`** dentro de `~/labs/spring-boot/aurora-api`:

```yaml
spring:
  application:
    name: aurora-api

server:
  port: 8080

management:
  endpoints:
    web:
      exposure:
        include: health,info
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew test
```

`./gradlew test` arranca el contexto de Spring con tu nuevo `application.yml` y verifica que toda la configuración es válida antes de publicar nada.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Usar la tecla `Tab` en lugar de espacios en `application.yml`: YAML rechaza los tabuladores con `ScannerException`.

> **Si algo falla:**
> - **El puerto `8080` ya está ocupado por otro programa:** Cambia temporalmente `port: 8081` en `application.yml` y vuelve a arrancar.

> **Dudas frecuentes:**
> - *¿Puedo borrar el `application.properties` vacío que venía de inicio?* Sí, para evitar confusión es mejor quedarse solo con `application.yml`.

#### Ejercicio verificable 3
¿Qué dirección URL de Spring Boot Actuator te confirma que el servidor está encendido y sano (`{"status":"UP"}`)?

**Respuesta esperada:** /actuator/health

</details>

> **Hacia dónde vamos:** Ya tienes listo *Proyecto vivo ~/labs/spring-boot/aurora-api creado y respondiendo tu primer mensaje JSON en http://localhost:8080/api/hola* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 1: IoC, beans y configuración](/curso/spring-boot/1) continuaremos sobre estos mismos archivos para avanzar a **Inversión de Control (IoC), beans y configuración con perfiles**.
