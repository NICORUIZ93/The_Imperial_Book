# Módulo 0: Qué es un servidor web y tu primera API con Spring Boot desde cero

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **spring-boot** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Qué es un servidor web y tu primera API con Spring Boot desde cero**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué es un servidor y una API (explicado simple) y creación de tu proyecto**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Qué es un servidor web y tu primera API con Spring Boot desde cero**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Qué es un servidor web y tu primera API con Spring Boot desde cero**.

**Ficha conceptual (las 5 preguntas clave para Qué es un servidor web y tu primera API con Spring Boot desde cero):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Qué es un servidor web y tu primera API con Spring Boot desde cero** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Qué es un servidor web y tu primera API con Spring Boot desde cero** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Qué es un servidor web y tu primera API con Spring Boot desde cero** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Qué es un servidor web y tu primera API con Spring Boot desde cero**. |


### Tema 1: Qué es un servidor y una API (explicado simple) y creación de tu proyecto · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender en palabras sencillas qué hace un servidor web y qué es una API
- crear la carpeta única `~/labs/spring-boot/aurora-api` con el proyecto base de Spring Boot
- arrancar el servidor en tu propia computadora sin instalar programas extra

**Problema real:** Quien intenta armar un servidor web en Java desde cero sin ayuda tiene que conectar docenas de piezas técnicas y se rinde antes de ver su primera respuesta.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Navegador o App (Cliente)"] -->|"1. Pide /api/hola"| Srv["Tu servidor Spring Boot (:8080)"]
  Srv -->|"2. Responde texto o JSON"| Cli
```

1. **Crear la carpeta viva del curso:** Todo el curso trabajará dentro de `~/labs/spring-boot/aurora-api` para que nunca pierdas tus archivos previos.
2. **Descargar el esqueleto listo desde start.spring.io:** Te crea automáticamente `gradlew` (para compilar sin instalar Gradle aparte), `build.gradle.kts` (lista de ingredientes) y `AuroraApiApplication.java` (el botón de encendido).
3. **Encender el servidor con `./gradlew bootRun`:** Verás un mensaje indicando que el servidor está escuchando en el puerto `8080`.

#### Conceptos clave
- **Servidor web / API:** Programa que permanece encendido escuchando peticiones por red (como `http://localhost:8080/...`) y devolviendo datos.
- **`localhost:8080`:** Dirección de tu propia computadora (`localhost`) en la puerta número `8080`.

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

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

#### Novedades clave de Spring Boot 4.2.0, CLI y Kafka Retry/DLT
- **Spring Boot 4.2.0:** adopta **`RestClient`** y **`RestTestClient`** (reemplazando definitivamente los obsoletos `RestTemplate` y `TestRestTemplate`), soporte moderno **AMQP 1.0** con RabbitMQ, convenciones semánticas **OpenTelemetry**, **Cloud Native Buildpacks** sobre Ubuntu 26.04 con caché compartida y arranque JAR más rápido.
- **Spring Boot CLI:** permite inicializar o prototipar proyectos desde la terminal sin salir al navegador (`spring init --dependencies=web,actuator demo-app`).
- **Resiliencia en Kafka:** usa `@RetryableTopic` con reintentos exponenciales no bloqueantes y `@DltHandler` (Dead Letter Topic) para aislar mensajes venenosos sin detener la partición.

[Laboratorio visual interactivo: Contenedor IoC e Inyección de Dependencias en Spring Boot](/visuals/temas/spring-boot/modulo-0-tema-1-ioc.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p ~/labs/spring-boot/aurora-api && cd ~/labs/spring-boot/aurora-api
curl -sSf https://start.spring.io/starter.zip \
  -d type=gradle-project-kotlin -d language=java -d javaVersion=25 \
  -d groupId=com.aurora -d artifactId=aurora-api -d packageName=com.aurora.api \
  -d dependencies=web,validation,actuator -o aurora-api.zip
unzip -q -o aurora-api.zip && rm aurora-api.zip
```

> **Nota sobre versión de Java:** Si instalaste **JDK 27** (por ejemplo `brew install openjdk` en macOS) en lugar de JDK 25, pasa `-d javaVersion=27` en el `curl` anterior (o cambia `JavaLanguageVersion.of(25)` a `27` en `build.gradle.kts`) para que Gradle use tu JDK local sin intentar descargar otro.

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

**Salida esperada:**
```text
Gradle 9.x (JVM: 25... / 27...)
```

> **Trampa común:** Cambiar de carpeta en módulos siguientes olvidando dónde está `gradlew`: quédate siempre dentro de `~/labs/spring-boot/aurora-api`.

**Si algo falla:**
- **`Permission denied: ./gradlew`:** Dale permiso de ejecución con `chmod +x gradlew`.
- **Sin internet para `curl`:** Puedes abrir https://start.spring.io en tu navegador, elegir Gradle Kotlin + Java 21 + Web + Validation + Actuator, descargar el ZIP y descomprimirlo en `~/labs/spring-boot/aurora-api`.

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

**Problema real:** Muchos principiantes crean archivos en una carpeta equivocada fuera de `com/aurora/api` y Spring nunca los encuentra.

#### Cómo funciona

```mermaid
flowchart LR
  Req["GET http://localhost:8080/api/hola"] --> Ctrl["HolaController.saludar()"]
  Ctrl --> Json["{ tienda: 'Tienda Aurora', estado: 'abierta' }"]
```

1. **Crear la subcarpeta `web`:** Siempre dentro de `src/main/java/com/aurora/api/` para que Spring la detecte solo.
2. **Devolver un `record` sencillo:** Spring convierte tu `record` en texto JSON automáticamente sin que escribas llaves ni comillas a mano.
3. **Probar abriendo la URL:** Con `./gradlew bootRun` activo, abre `http://localhost:8080/api/hola` en tu navegador o en otra terminal con `curl`.

#### Conceptos clave
- **JSON:** Formato de texto universal con pares clave-valor (`{"tienda":"Tienda Aurora"}`) que entienden navegadores, apps móviles y servidores.
- **`@RestController`:** Etiqueta que avisa a Spring que esa clase atiende peticiones web y devuelve datos JSON.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Olvidar la línea `package com.aurora.api.web;` arriba del archivo o crearlo fuera de `com/aurora/api/`: Spring solo busca controladores dentro del paquete principal y sus subcarpetas.

**Si algo falla:**
- **`404 Not Found` al visitar `/api/hola`:** Reinicia `./gradlew bootRun` después de crear un archivo nuevo para que cargue tu controlador.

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

**Problema real:** Poner puertos o direcciones fijas dentro del código obliga a crear una versión distinta del programa para cada computadora.

#### Cómo funciona

```mermaid
flowchart LR
  Cfg["src/main/resources/application.yml"] --> App["Spring Boot"]
  App --> Health["GET /actuator/health -> { status: UP }"]
```

1. **Crear `src/main/resources/application.yml`:** Usa indentación de 2 espacios (nunca tabuladores).
2. **Ponerle nombre a tu servicio:** `spring.application.name: aurora-api` identifica tu servidor en todos los registros.
3. **Revisar el chequeo de salud:** Gracias a `actuator` (que incluimos al crear el proyecto), `/actuator/health` responde `{"status":"UP"}`.

#### Conceptos clave
- **YAML (`.yml`):** Formato de archivo de configuración fácil de leer basado en sangría de espacios.
- **Actuator:** Módulo oficial de Spring Boot que expone direcciones útiles como `/actuator/health` para saber si el servidor funciona bien.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Usar la tecla `Tab` en lugar de espacios en `application.yml`: YAML rechaza los tabuladores con `ScannerException`.

**Si algo falla:**
- **El puerto `8080` ya está ocupado por otro programa:** Cambia temporalmente `port: 8081` en `application.yml` y vuelve a arrancar.

#### Ejercicio verificable 3
¿Qué dirección URL de Spring Boot Actuator te confirma que el servidor está encendido y sano (`{"status":"UP"}`)?

**Respuesta esperada:** /actuator/health

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué es un servidor y una API (explicado simple) y creación de tu proyecto**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Qué es un servidor web y tu primera API con Spring Boot desde cero** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Creas `HolaController.java` dentro de `src/main/java/com/controladores/HolaController.java` (fuera de `com.aurora.api`) y al visitar `/api/hola` recibes `404 Not Found`. ¿Por qué ocurre y dónde debe ubicarse el archivo?

#### Procedimiento recomendado antes de programar (Qué es un servidor web y tu primera API con Spring Boot desde cero)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Qué es un servidor web y tu primera API con Spring Boot desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Qué es un servidor web y tu primera API con Spring Boot desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es un servidor web y tu primera API con Spring Boot desde cero** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es un servidor web y tu primera API con Spring Boot desde cero** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Qué es un servidor web y tu primera API con Spring Boot desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Qué es un servidor web y tu primera API con Spring Boot desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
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
Continúa ahora con el [Módulo 1](/curso/spring-boot/1).
