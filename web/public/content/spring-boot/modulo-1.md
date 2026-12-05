# Módulo 1: Spring Initializr, configuración y perfiles

**Entorno comprobado para esta edición (2026-11-25 y 2026-11-26):** Linux x86_64 (Ubuntu 24.04, 2 núcleos, máquina
compartida), OpenJDK 25.0.5.1, Gradle 9.9.2 con el *wrapper*, Spring Boot 4.2.0, Spring Framework 7.1.0, Jackson
3.1.8, ArchUnit 1.5.1 y `jq` para leer JSON en la terminal. Todo se ejecutó en `~/labs/spring/sb1`: la API de
Initializr con `curl`, el árbol de dependencias de Gradle, cinco configuraciones rotas a propósito, la misma clave en
cinco fuentes consultada con Actuator, cinco arranques con perfiles distintos y 10 pruebas JUnit. Límite honesto:
las fechas de entrega prometida dependen del reloj del equipo; las salidas se tomaron la noche del 25 de noviembre,
después de la hora de corte.

El Módulo 0 explicó qué hace el contenedor con tus beans. Este módulo responde tres preguntas previas: de dónde sale
el proyecto y sus dependencias, dónde viven los números que cambian entre ambientes (tarifas, bodega, horarios) y
cómo la misma aplicación se comporta distinto en tu portátil y en producción sin tocar el código.

La aplicación del módulo cotiza envíos con tarifas por ciudad que salen de `application.yml`, no del código. Una
promesa de entrega depende de una hora de corte configurable, y un perfil precarga guías de prueba.

**Al terminar este módulo podrás:**
- crear un proyecto con Spring Initializr desde la terminal y explicar qué trae cada *starter*;
- averiguar con Gradle por qué una librería está en tu proyecto y en qué versión;
- escribir la misma configuración en `.properties` y en `.yml`, y predecir cuál gana cuando se contradicen;
- ligar la configuración a un `record` con `@ConfigurationProperties` y validarla al arrancar;
- activar perfiles y grupos de perfiles, y detectar los errores de configuración más comunes por su mensaje;
- organizar el código en capas y hacer cumplir esas capas con una prueba de ArchUnit.

**Esquema del módulo:**
1. Spring Initializr y *starters*.
2. `application.yml` frente a `application.properties`.
3. Perfiles y estructura por capas.
4. Proyecto 01: cotizador configurable con perfiles y capas verificadas.

**Qué necesitas saber antes:** el contenedor, los beans y `ApplicationContext` (Módulo 0, Tema 1); inyección por
constructor (Módulo 0, Tema 2); autoconfiguración, condiciones e informe `--debug` (Módulo 0, Tema 3); `@Value` y
`${...}` (Módulo 0, Tema 6); `build.gradle.kts` (Java, Módulo 8, Tema 1); configuraciones de dependencias de Gradle
(Java, Módulo 8, Tema 2); `java.time` (Java, Módulo 0, Tema 8); JUnit (Java, Módulo 9, Tema 1).

**Qué no se repite:** cómo crea y conecta beans el contenedor (Módulo 0), el diseño de una API REST con DTOs,
validación de peticiones y errores con `ProblemDetail` (Módulo 2). Aquí los controladores son mínimos.

**Prepara el proyecto:** pide a Initializr un proyecto con Spring Web, Validation, Actuator y el procesador de
configuración. El archivo de construcción que devuelve es este:

```text
$ cd ~/labs/spring
$ curl -s https://start.spring.io/starter.zip -d type=gradle-project-kotlin -d language=java -d bootVersion=4.2.0 -d javaVersion=25 -d groupId=com.academia -d artifactId=sb1 -d name=sb1 -d packageName=com.academia.envios -d dependencies=web,validation,actuator,configuration-processor -o sb1.zip && unzip -q -o sb1.zip -d sb1 && rm sb1.zip && cat sb1/build.gradle.kts
plugins {
	java
	id("org.springframework.boot") version "4.2.0"
	id("io.spring.dependency-management") version "1.1.7"
}

group = "com.academia"
version = "0.0.1-SNAPSHOT"

java {
	toolchain {
		languageVersion = JavaLanguageVersion.of(25)
	}
}

repositories {
	mavenCentral()
}

dependencies {
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	annotationProcessor("org.springframework.boot:spring-boot-configuration-processor")
	testImplementation("org.springframework.boot:spring-boot-starter-actuator-test")
	testImplementation("org.springframework.boot:spring-boot-starter-validation-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.withType<Test> {
	useJUnitPlatform()
}
```

El laboratorio agrega ArchUnit para el Tema 3 y deja así el archivo:

```kotlin
plugins {
	java
	id("org.springframework.boot") version "4.2.0"
	id("io.spring.dependency-management") version "1.1.7"
}

group = "com.academia"
version = "0.0.1-SNAPSHOT"

java {
	toolchain {
		languageVersion = JavaLanguageVersion.of(25)
	}
}

repositories {
	mavenCentral()
}

dependencies {
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	// genera META-INF/spring-configuration-metadata.json a partir de @ConfigurationProperties
	annotationProcessor("org.springframework.boot:spring-boot-configuration-processor")
	testImplementation("org.springframework.boot:spring-boot-starter-actuator-test")
	testImplementation("org.springframework.boot:spring-boot-starter-validation-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
	// reglas de arquitectura como pruebas (Tema 3)
	testImplementation("com.tngtech.archunit:archunit-junit5:1.5.1")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.withType<Test> {
	useJUnitPlatform()
	testLogging { events("passed", "failed") }
}
```

Borra el `application.properties` que trae el proyecto: el laboratorio usa `application.yml`. La estructura final:

```text
sb1/
├── build.gradle.kts, gradle.properties
├── demo-config/         application.properties y application.yml con la misma clave (Tema 2)
├── errores/             configuraciones rotas a propósito y un controlador que rompe las capas
├── scripts/             precedencia.sh (Tema 2) y perfil.sh (Tema 3)
└── src/main/java/com/academia/envios/
    ├── config/          EnviosProperties, RelojConfig, DatosDemo
    ├── dominio/         Cotizacion, Guia, CiudadSinCobertura
    ├── repositorio/     RepositorioGuias, RepositorioEnMemoria
    ├── servicio/        CotizadorService, RegistroService
    └── web/             EnviosController
```

## Aprende construyendo

### Tema 1: Spring Initializr y starters · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- generar un proyecto Gradle con Kotlin DSL desde la terminal con la API de Initializr;
- explicar qué es un *starter* y leer las dependencias que arrastra con `./gradlew dependencies`;
- averiguar con `dependencyInsight` por qué una librería está en el proyecto y quién fijó su versión;
- reconocer los cambios de nombres de Spring Boot 4 (`webmvc`, *starters* de prueba por tecnología).

**Conceptos clave:** Spring Initializr, starter, dependencia transitiva, BOM, plugin de Spring Boot

#### El problema
Para cotizar envíos necesitas un servidor web, un convertidor de JSON, validación y métricas. Cada una de esas
piezas son varias librerías que deben ir en versiones compatibles entre sí: Spring Framework 7.1.0 con Jackson
3.1.8 y con Tomcat 11.0.27. Si eliges las versiones a mano, una combinación incorrecta aparece
como un `NoSuchMethodError` a mitad de una petición. ¿Quién decide qué librerías y qué versiones lleva tu proyecto,
y cómo lo compruebas?

#### Glosario del tema

**Spring Initializr**
- **Definición técnica:** servicio web (`start.spring.io`) y API HTTP que genera el esqueleto de un proyecto Spring Boot a partir de parámetros: tipo de *build*, lenguaje, versión de Boot y de Java, coordenadas y dependencias.
- **En palabras sencillas:** la ventanilla donde pides un proyecto nuevo con un formulario y te lo entregan empacado.
- **Dónde se rompe la comparación:** la ventanilla también rechaza pedidos: una versión fuera de rango devuelve un error 400.
- **Ejemplo:** `curl -s https://start.spring.io/starter.zip -d type=gradle-project-kotlin -d dependencies=web -o sb1.zip`.
- **Error típico:** pedir `type=gradle-project` cuando quieres Kotlin DSL: recibes un `build.gradle` en Groovy.

**starter**
- **Definición técnica:** dependencia de Spring Boot sin código propio cuyo único fin es declarar un conjunto coherente de dependencias para una tecnología, como `spring-boot-starter-webmvc`.
- **En palabras sencillas:** un combo de comida: pides uno y llegan varias cosas que combinan.
- **Dónde se rompe la comparación:** en Spring Boot 4 el combo también trae el módulo de autoconfiguración de esa tecnología; sin el *starter*, la autoconfiguración no existe.
- **Ejemplo:** `spring-boot-starter-webmvc` trae Jackson, Tomcat, el convertidor HTTP y `spring-boot-webmvc`.
- **Error típico:** seguir usando `spring-boot-starter-web`: en 4.2.0 sigue existiendo, pero está obsoleto en favor de `spring-boot-starter-webmvc`.

**dependencia transitiva**
- **Definición técnica:** librería que entra al proyecto porque otra dependencia la declara, no porque tú la escribiste en `build.gradle.kts`.
- **En palabras sencillas:** el invitado de tu invitado.
- **Dónde se rompe la comparación:** el invitado de tu invitado puede llegar en otra versión de la que tú esperabas, y Gradle elige una sola.
- **Ejemplo:** `jackson-databind` 3.1.8 llega por `spring-boot-starter-webmvc → starter-jackson → spring-boot-jackson`.
- **Error típico:** usar en tu código una clase de una dependencia transitiva y no declararla: si el *starter* deja de traerla, tu código deja de compilar.

**BOM**
- **Definición técnica:** *Bill of Materials*: un POM que no trae código y solo fija versiones de muchas librerías; Spring Boot publica `spring-boot-dependencies` con las versiones probadas juntas.
- **En palabras sencillas:** la lista de precios oficial: dice qué versión de cada pieza va con cuál.
- **Dónde se rompe la comparación:** la lista no instala nada; solo dice qué versión usar si alguien pide la pieza.
- **Ejemplo:** por eso en `build.gradle.kts` escribes `spring-boot-starter-webmvc` sin versión.
- **Error típico:** escribir una versión a mano en una dependencia gestionada por la BOM «para actualizar»: rompe la combinación probada.

**plugin de Spring Boot**
- **Definición técnica:** *plugin* de Gradle `org.springframework.boot` que agrega las tareas `bootJar`, `bootRun` y `bootBuildImage`, configura el compilador con `-parameters` y, junto con `io.spring.dependency-management`, aplica la BOM.
- **En palabras sencillas:** el ayudante que sabe empacar una aplicación de Spring Boot.
- **Dónde se rompe la comparación:** no decide qué clase arranca si hay varias candidatas; tienes que decírselo (Módulo 0, Tema 7).
- **Ejemplo:** `./gradlew bootJar` produce `build/libs/sb1-0.0.1-SNAPSHOT.jar`, ejecutable con `java -jar`.
- **Error típico:** quitar el *plugin* de gestión de dependencias y conservar las dependencias sin versión: Gradle no puede resolverlas.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Montar un proyecto Java desde cero es como montar una cocina comprando cada tornillo. Necesitas saber qué tornillo
va con qué bisagra y en qué medida. **Spring Initializr** es la tienda que te entrega la cocina en una caja, ya con
los tornillos correctos.

Dentro de la caja, cada electrodoméstico es un **starter**. Pides «Spring Web» y llegan el servidor Tomcat, la
conversión de JSON y el marco MVC. No los pediste uno por uno: son **dependencias transitivas** del *starter*.

Lo que mantiene todo compatible es la **BOM**: una lista de versiones que el equipo de Spring Boot probó juntas.
Tú escribes el nombre de la pieza sin versión, y la BOM la completa.

Al final, el **plugin de Spring Boot** empaca todo en un solo jar ejecutable. En la API de envíos eso significa que
tu `build.gradle.kts` tiene nueve líneas de dependencias, pero el jar lleva 47 librerías compatibles
(cuéntalas con `unzip -l build/libs/sb1-0.0.1-SNAPSHOT.jar | grep -c 'BOOT-INF/lib/.*jar'`).

##### 2. Definición formal y vocabulario

**Spring Initializr** expone una API HTTP. `GET /` con `Accept: application/json` devuelve los enlaces disponibles.
`GET /metadata/client` describe las opciones: versiones de Boot, de Java y la lista de dependencias. `POST
/starter.zip` genera el proyecto. `GET /build.gradle` y `GET /pom.xml` devuelven solo el archivo de construcción.

Un **starter** es un artefacto con nombre `spring-boot-starter-*`. Su POM declara dependencias y nada más. En Spring
Boot 4 cada tecnología tiene su propio módulo de autoconfiguración (`spring-boot-webmvc`, `spring-boot-jackson`), y
el *starter* lo trae.

Spring Boot 4 también separa los *starters* de prueba: `spring-boot-starter-webmvc-test`,
`spring-boot-starter-validation-test`. Cada uno trae las anotaciones de prueba de su tecnología, como `@WebMvcTest`.

La **BOM** es `org.springframework.boot:spring-boot-dependencies:4.2.0`. El *plugin* `io.spring.dependency-management`
la importa. Gradle, al resolver, aplica sus versiones como restricciones.

##### 3. Cómo funciona por dentro, paso a paso

Así se convierte la orden de `curl` en un proyecto que compila:

1. `curl` envía un `POST` a `start.spring.io/starter.zip` con los parámetros como formulario.
2. Initializr traduce cada identificador a coordenadas. El identificador `web` se convierte, para Boot 4.2.0, en
   `spring-boot-starter-webmvc` y en su compañero de pruebas `spring-boot-starter-webmvc-test`.
3. Genera `build.gradle.kts`, `settings.gradle.kts`, el *wrapper* de Gradle y la clase con `@SpringBootApplication`.
4. Al ejecutar `./gradlew`, el *wrapper* descarga Gradle 9.9.2 si no está en `~/.gradle`.
5. Gradle aplica los *plugins*. `io.spring.dependency-management` importa la BOM de Spring Boot 4.2.0.
6. Gradle resuelve el grafo: cada *starter* declara dependencias, que declaran otras. Cuando dos caminos piden la
   misma librería, Gradle elige una versión; la BOM impone la suya como restricción.

```mermaid
flowchart TD
  A["curl POST starter.zip dependencies=web,validation"] --> B["Initializr: web -> spring-boot-starter-webmvc"]
  B --> C["build.gradle.kts sin versiones"]
  C --> D["Gradle aplica el plugin de Spring Boot"]
  D --> E["dependency-management importa la BOM 4.2.0"]
  E --> F["resuelve el grafo de dependencias transitivas"]
  F --> G["jackson-databind 3.1.8, spring-webmvc 7.1.0, tomcat 11.0.27"]
  G --> H["bootJar: un jar con todas las librerías en BOOT-INF/lib"]
```

El jar que produce `bootJar` no es un jar normal. Tus clases van en `BOOT-INF/classes`, cada dependencia va
completa en `BOOT-INF/lib`, y un pequeño lanzador de Spring Boot, declarado como `Main-Class` en el manifiesto,
arma el *classpath* al arrancar. Por eso `java -jar` funciona sin que pases ninguna ruta de librerías.

`dependencyInsight` responde la pregunta inversa: ¿por qué está esta librería? Muestra la versión elegida, la razón
(`By constraint`, la restricción de la BOM) y el camino desde tu dependencia directa hasta ella.

##### 4. Reglas, variantes y casos límite

Initializr rechaza versiones fuera de su rango. Para un `bootVersion=3.0.0` responde `400` con el mensaje `Invalid
Spring Boot version '3.0.0', Spring Boot compatibility range is >=4.0.0`. El rango cambia con el tiempo: la API
mantiene solo las líneas con soporte.

No todas las dependencias del catálogo están disponibles para todas las versiones. En esta edición, SpringDoc
OpenAPI solo se ofrece para Boot `>= 4.0.0` y `< 4.2.0-M1`. El Módulo 2 lo agrega a mano desde Maven Central.

El identificador de Initializr no siempre coincide con el nombre del *starter*. `web` produce `webmvc`. El catálogo
ya no ofrece «AOP»; el *starter* se llama ahora `spring-boot-starter-aspectj` (Módulo 0, Tema 5).

`spring-boot-starter-web` sigue publicado en la versión 4.2.0. Su POM lo describe como «deprecated in favor of
spring-boot-starter-webmvc». Funciona, pero no lo uses en proyectos nuevos.

Las anotaciones de prueba cambiaron de paquete. `@WebMvcTest` estaba en
`org.springframework.boot.test.autoconfigure.web.servlet` y ahora está en
`org.springframework.boot.webmvc.test.autoconfigure`. Un import antiguo no compila.

`annotationProcessor` es una configuración aparte de Gradle. El procesador de configuración corre en `javac` y
genera `META-INF/spring-configuration-metadata.json`, pero no viaja dentro de la aplicación en ejecución.

##### 5. Relación con lo que ya sabes y lo que viene

En Java, Módulo 8, Tema 1 escribiste un `build.gradle.kts` a mano, y en el Tema 2 viste las configuraciones
`implementation` y `testImplementation`. Aquí esas mismas configuraciones las llena Initializr, y las versiones
vienen de la BOM.

En el Módulo 0, Tema 3 viste que una autoconfiguración solo aparece en el informe si su módulo está en el
*classpath*. Este tema muestra cómo llega ese módulo: dentro de un *starter*.

El Tema 2 usa el archivo de metadatos que genera el procesador de configuración. El Módulo 3 agrega
`spring-boot-starter-jdbc` y el controlador de PostgreSQL, y el Módulo 4, `spring-boot-starter-data-jpa`.

#### Problema resuelto 1.1
Genera el proyecto del módulo desde la terminal, consulta las opciones de Initializr, y explica de dónde salen
Jackson y Tomcat aunque no los escribiste.

**Razonamiento:**
1. La API de metadatos dice qué versión de Boot es la predeterminada y qué identificadores existen.
2. `starter.zip` genera el proyecto; el `build.gradle.kts` muestra cómo se tradujeron los identificadores.
3. `./gradlew dependencies` muestra el árbol que arrastra `spring-boot-starter-webmvc`.
4. `dependencyInsight` explica una librería concreta: `jackson-databind`.

```text
$ curl -s -H 'Accept: application/json' https://start.spring.io/metadata/client | jq -r '.bootVersion.default, (.javaVersion.values | map(.id) | join(" ")), (.dependencies.values[].values[] | select(.id=="web" or .id=="validation" or .id=="actuator" or .id=="configuration-processor") | .id + " -> " + .name)'
4.2.0.RELEASE
27 25 21 17
configuration-processor -> Spring Configuration Processor
web -> Spring Web
validation -> Validation
actuator -> Spring Boot Actuator
```

El proyecto generado ya se mostró en «Prepara el proyecto». Este es el árbol del *starter* web (solo los dos
primeros niveles):

```text
$ ./gradlew -q dependencies --configuration runtimeClasspath
…
\--- org.springframework.boot:spring-boot-starter-webmvc -> 4.2.0
     +--- org.springframework.boot:spring-boot-starter:4.2.0 (*)
     +--- org.springframework.boot:spring-boot-starter-jackson:4.2.0
     |    +--- org.springframework.boot:spring-boot-starter:4.2.0 (*)
     |    \--- org.springframework.boot:spring-boot-jackson:4.2.0
     +--- org.springframework.boot:spring-boot-starter-tomcat:4.2.0
     |    +--- org.springframework.boot:spring-boot-starter:4.2.0 (*)
     |    +--- org.springframework.boot:spring-boot-starter-tomcat-runtime:4.2.0
     |    \--- org.springframework.boot:spring-boot-tomcat:4.2.0 (*)
     +--- org.springframework.boot:spring-boot-http-converter:4.2.0
     |    +--- org.springframework.boot:spring-boot:4.2.0 (*)
     |    \--- org.springframework:spring-web:7.1.0 (*)
     \--- org.springframework.boot:spring-boot-webmvc:4.2.0
```

```text
$ ./gradlew -q dependencyInsight --dependency tools.jackson.core:jackson-databind --configuration runtimeClasspath
tools.jackson.core:jackson-databind:3.1.8
   Selection reasons:
      - Selected by rule
      - By constraint

tools.jackson.core:jackson-databind:3.1.8
+--- org.springframework.boot:spring-boot-jackson:4.2.0
|    \--- org.springframework.boot:spring-boot-starter-jackson:4.2.0
|         \--- org.springframework.boot:spring-boot-starter-webmvc:4.2.0
|              \--- runtimeClasspath (requested org.springframework.boot:spring-boot-starter-webmvc)
```

```text
$ curl -s https://repo.maven.apache.org/maven2/org/springframework/boot/spring-boot-starter-web/4.2.0/spring-boot-starter-web-4.2.0.pom | grep '<description>'
  <description>Starter for building web, including RESTful, applications using Spring MVC. Uses Tomcat as the default embedded container (deprecated in favor of spring-boot-starter-webmvc)</description>
```

**Explicación por partes.**
- **Metadatos:** la versión predeterminada es `4.2.0.RELEASE`, y Java ofrece `27 25 21 17`. El identificador `web`
  se llama «Spring Web», aunque produce el *starter* `webmvc`.
- **Árbol:** `spring-boot-starter-webmvc` no tiene código; trae `starter-jackson`, `starter-tomcat`,
  `spring-boot-http-converter` y `spring-boot-webmvc`, el módulo que contiene la autoconfiguración de MVC.
- **`(*)`:** Gradle ya mostró ese subárbol antes y no lo repite.
- **`dependencyInsight`:** `jackson-databind` 3.1.8 se eligió «By constraint» (la BOM) y llega por
  `starter-webmvc → starter-jackson → spring-boot-jackson`.
- **POM de `starter-web`:** el texto oficial lo marca como obsoleto.

> **Error común.** Copiar una prueba de un tutorial de Spring Boot 3 con
> `import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;`. En Spring Boot 4 no compila:

```text
$ ./gradlew -q compileTestJava 2>&1 | head -8
~/labs/spring/sb1/src/test/java/com/academia/envios/web/GuiaControllerViejoTest.java:6: error: package org.springframework.boot.test.autoconfigure.web.servlet does not exist
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
                                                              ^
~/labs/spring/sb1/src/test/java/com/academia/envios/web/GuiaControllerViejoTest.java:9: error: cannot find symbol
@WebMvcTest(EnviosController.class)
 ^
  symbol: class WebMvcTest
2 errors
```

> Usa `org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest` y confirma que tienes
> `spring-boot-starter-webmvc-test` en `testImplementation`.

> **Error común.** Pedir a Initializr una versión que ya no soporta. La respuesta es un JSON con `"status":400` y
> `"message":"Invalid Spring Boot version '3.0.0', Spring Boot compatibility range is >=4.0.0"`. `curl -o
> proyecto.zip` guarda ese JSON con nombre de zip, y `unzip` falla después con un mensaje confuso.

> **Buena práctica.** No escribas versiones en las dependencias que gestiona la BOM. Si necesitas cambiar una (por
> un parche de seguridad), sobrescribe la propiedad de versión de la BOM en un solo lugar y documenta por qué.

> **Prevenir errores.** Antes de usar una clase en tu código, pregunta con `dependencyInsight` de dónde viene. Si
> llega como transitiva, decláralo explícitamente o acepta que un cambio del *starter* te la puede quitar.

#### Checkpoint 1.1
Si quitas `spring-boot-starter-validation` del `build.gradle.kts`, ¿por qué deja de funcionar `@Validated` en
`EnviosProperties` aunque la anotación siga compilando?

Respuesta: `@Validated` está en `spring-context`, que sigue en el proyecto. Lo que se va es Hibernate Validator y el
módulo `spring-boot-validation`, con su autoconfiguración. Sin un validador, Spring Boot liga la configuración pero
no la valida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Consulta el catálogo
Ejecuta la orden de metadatos con `jq`. Cambia el filtro para ver el nombre de `data-jpa` y de `postgresql`.

#### Paso 2 · Genera el proyecto
Ejecuta la orden de «Prepara el proyecto». Entra en `sb1` y ejecuta `./gradlew -q dependencies --configuration
runtimeClasspath | head -40`.

#### Paso 3 · Pregunta por una librería
Ejecuta `./gradlew -q dependencyInsight --dependency tools.jackson.core:jackson-databind --configuration
runtimeClasspath`. Repite con `org.apache.tomcat.embed:tomcat-embed-core`.

#### Paso 4 · Rompe y repara un import
Copia `errores/GuiaControllerViejoTest.java` a `src/test/java/com/academia/envios/web/`, ejecuta `./gradlew
compileTestJava`, corrige el import y vuelve a compilar. Borra el archivo al terminar.

#### Resumen
- **Spring Initializr** genera proyectos desde una API HTTP; `web` produce `spring-boot-starter-webmvc`.
- Un **starter** no tiene código: declara dependencias y, en Boot 4, el módulo de autoconfiguración.
- Cada **dependencia transitiva** llega por otra; `dependencyInsight` muestra el camino y la razón.
- La **BOM** `spring-boot-dependencies` fija versiones compatibles; por eso no escribes versiones.
- El **plugin de Spring Boot** agrega `bootJar` y `bootRun` y activa `-parameters`.
- Spring Boot 4 separó los *starters* de prueba por tecnología y movió `@WebMvcTest` de paquete.

#### Ejercicio verificable 1
Genera un proyecto con `-d dependencies=web,data-jpa`. ¿Qué dos líneas `testImplementation` de *starters* aparecen?

Respuesta esperada: `testImplementation("org.springframework.boot:spring-boot-starter-data-jpa-test")` y
`testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")`.

#### Ejercicio verificable 2
Según el árbol de dependencias de este proyecto, ¿qué versión de `spring-webmvc` usa Spring Boot 4.2.0?

Respuesta esperada: `7.1.0` (`org.springframework:spring-webmvc:7.1.0`, bajo `spring-boot-webmvc:4.2.0`).

#### Ejercicio verificable 3
Pide `starter.zip` con `-d bootVersion=3.0.0`. ¿Qué código HTTP y qué mensaje recibes?

Respuesta esperada: `400`, con `"message":"Invalid Spring Boot version '3.0.0', Spring Boot compatibility range is
>=4.0.0"`.

#### En el trabajo
En una empresa, los proyectos nuevos casi siempre salen de Initializr o de una plantilla interna basada en él. Las
actualizaciones de versión se hacen cambiando una línea (la del *plugin* de Spring Boot), y la BOM arrastra el resto.
Cuando un escáner de seguridad reporta una librería vulnerable, `dependencyInsight` es la primera orden que se
ejecuta para saber quién la trae.

</details>

### Tema 2: application.yml frente a application.properties · Básico · 55 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- escribir la misma configuración en `.properties` y en `.yml`, con listas, mapas, duraciones y horas;
- predecir qué valor gana cuando la misma clave aparece en varios archivos, en una variable de entorno y en un argumento;
- ligar un grupo de propiedades a un `record` con `@ConfigurationProperties` y validarlo al arrancar;
- leer los cinco errores de configuración más comunes por su mensaje y su origen.

**Conceptos clave:** application.properties, application.yml, Environment, fuente de propiedades, enlace relajado, @ConfigurationProperties

#### El problema
La tarifa por kilo de Cali, el recargo urgente de $3.000 y la hora de corte de las 16:30 cambian cada trimestre. Si
están en el código, cada cambio exige compilar y desplegar. Además, en producción el recargo lo fija el equipo de
operaciones con una variable de entorno, y en tu portátil quieres probar otro valor con un argumento. ¿Dónde se
escriben esos valores, en qué formato, y cuál gana cuando aparecen en varios lugares a la vez?

#### Glosario del tema

**application.properties**
- **Definición técnica:** archivo de configuración con una clave por línea en formato `clave=valor`, leído por Spring Boot desde el *classpath*, `./`, `./config/` y las ubicaciones adicionales que declares.
- **En palabras sencillas:** una lista de ajustes, uno por renglón, con el nombre completo de cada uno.
- **Dónde se rompe la comparación:** no tiene jerarquía visual; las claves largas se repiten (`envios.ciudades.[Cali].por-kilo`).
- **Ejemplo:** `envios.recargo-urgente=3500` en `demo-config/application.properties`.
- **Error típico:** dejar espacios de más en un valor de texto: `envios.bodega=Fontibón ` incluye el espacio final en el valor.

**application.yml**
- **Definición técnica:** el mismo contenido en YAML: claves anidadas por indentación con espacios, listas con `-` y varios documentos separados por `---`.
- **En palabras sencillas:** la misma lista, pero ordenada como un índice con sangrías.
- **Dónde se rompe la comparación:** la sangría tiene significado: un tabulador o un espacio de más cambian o rompen el archivo.
- **Ejemplo:** `envios:` y, debajo, `  recargo-urgente: 3000`.
- **Error típico:** indentar con tabulador: `found character '\t(TAB)' that cannot start any token`.

**Environment**
- **Definición técnica:** objeto de Spring (`org.springframework.core.env.Environment`) que reúne todas las fuentes de propiedades en una lista ordenada y los perfiles activos; responde `getProperty(clave)` con la primera fuente que la define.
- **En palabras sencillas:** la ventanilla única donde preguntas «¿cuánto vale el recargo?».
- **Dónde se rompe la comparación:** la ventanilla no mezcla respuestas: devuelve la de la fuente de mayor prioridad y no avisa que hay otras.
- **Ejemplo:** `entorno.getActiveProfiles()` en `EnviosController`.
- **Error típico:** inyectar `Environment` en cada servicio y leer claves sueltas como texto: se pierden los tipos y la validación.

**fuente de propiedades**
- **Definición técnica:** `PropertySource`: un origen de pares clave–valor con nombre, como `commandLineArgs`, `systemEnvironment` o `Config resource 'class path resource [application.yml]'`.
- **En palabras sencillas:** cada uno de los cuadernos donde puede estar anotado un ajuste.
- **Dónde se rompe la comparación:** los cuadernos tienen un orden fijo de prioridad que no depende de cuál se escribió de último.
- **Ejemplo:** `/actuator/env/envios.recargo-urgente` lista cuatro fuentes con el valor de cada una.
- **Error típico:** creer que el archivo empaquetado en el jar gana a una variable de entorno: es al revés.

**enlace relajado**
- **Definición técnica:** reglas con las que Spring Boot relaciona nombres escritos de formas distintas con la misma propiedad: `recargo-urgente`, `recargoUrgente` y la variable `ENVIOS_RECARGOURGENTE`.
- **En palabras sencillas:** Spring entiende el nombre aunque lo escribas en minúsculas con guiones o en mayúsculas con guion bajo.
- **Dónde se rompe la comparación:** las claves de un `Map` no se relajan: sin corchetes, pierden los caracteres que no son letras ASCII, dígitos o guiones.
- **Ejemplo:** `ENVIOS_PESOMAXIMOKG=80` cambia `envios.peso-maximo-kg`.
- **Error típico:** escribir `Bogotá:` como clave de un mapa: queda guardada como `Bogot`.

**@ConfigurationProperties**
- **Definición técnica:** anotación que liga todas las propiedades bajo un prefijo a un objeto tipado (aquí un `record`), convierte cada texto al tipo del componente y, con `@Validated`, aplica Bean Validation al arrancar.
- **En palabras sencillas:** un formulario con casillas de tipo fijo que Spring llena con lo que encuentra bajo `envios.`.
- **Dónde se rompe la comparación:** el formulario se llena una vez al arrancar; si cambias el archivo después, el objeto no se entera.
- **Ejemplo:** `EnviosProperties(String bodega, double pesoMaximoKg, long recargoUrgente, LocalTime horarioCorte, Map<...> ciudades)`.
- **Error típico:** olvidar registrarla (`@ConfigurationPropertiesScan` o `@EnableConfigurationProperties`): nadie puede inyectarla.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Piensa en las tarifas de la empresa como un tablero de precios colgado en la bodega. Cambiar un precio no exige
reconstruir la bodega: basta cambiar el número del tablero. La configuración externa es ese tablero, y la aplicación
lo lee al abrir.

Ese tablero se puede escribir en dos formatos. **application.properties** es una lista plana, un renglón por ajuste.
**application.yml** es la misma lista con sangrías, más fácil de leer cuando hay grupos y mapas. Para Spring son
equivalentes: los dos terminan como pares clave–valor.

El detalle importante es que hay varios tableros a la vez. Está el que viene dentro del jar, uno junto al jar, las
variables de entorno del servidor y los argumentos con que alguien arrancó el proceso. Spring los reúne en el
**Environment** y decide, por un orden fijo, cuál vale.

Por último, leer textos sueltos es frágil. **@ConfigurationProperties** convierte el tablero en un objeto Java con
tipos: la hora de corte como `LocalTime`, la promesa como `Duration`. Si un valor no tiene sentido, la aplicación no
arranca.

##### 2. Definición formal y vocabulario

Spring Boot carga la configuración con el sistema *config data*. Busca `application.properties` y `application.yml`
en el *classpath*, en el directorio de trabajo y en `./config/`. Con `spring.config.additional-location` agregas
otras ubicaciones; con `spring.config.import`, archivos concretos.

Cada archivo leído se convierte en una **fuente de propiedades** dentro del **Environment**. También son fuentes los
argumentos de línea de órdenes (`commandLineArgs`), las propiedades del sistema de la JVM (`systemProperties`) y las
variables de entorno (`systemEnvironment`).

Dentro de una misma ubicación, si existen los dos formatos, `.properties` tiene prioridad sobre `.yml`. Entre
ubicaciones, la adicional tiene prioridad sobre la del *classpath*.

El **enlace relajado** usa una forma canónica: minúsculas con guiones. `recargoUrgente`, `recargo-urgente` y
`recargo_urgente` llegan a la misma propiedad. Para variables de entorno, la documentación indica quitar guiones,
cambiar puntos por guiones bajos y usar mayúsculas: `ENVIOS_RECARGOURGENTE`.

**@ConfigurationProperties** con un `record` usa enlace por constructor: Spring llama al constructor canónico con los
valores convertidos. `@ConfigurationPropertiesScan` registra estas clases como beans.

##### 3. Cómo funciona por dentro, paso a paso

Al arrancar `Sb1Application` con argumentos y una variable de entorno, Spring Boot hace esto:

1. `SpringApplication` crea el `Environment` y agrega primero las fuentes básicas: argumentos, propiedades del
   sistema y variables de entorno.
2. El `ConfigDataEnvironment` resuelve las ubicaciones de configuración. Por cada una carga `.properties` y `.yml`
   con su `PropertySourceLoader`. El de YAML usa SnakeYAML, que es quien detecta tabuladores y claves duplicadas.
3. Inserta cada archivo como fuente, en orden de prioridad. La salida de Actuator muestra ese orden.
4. Al crear el bean `EnviosProperties`, el `Binder` recorre los componentes del `record`. Para `recargoUrgente`
   pregunta a las fuentes por `envios.recargo-urgente`, con las reglas del enlace relajado.
5. Convierte cada texto con el `ConversionService`: `"16:30"` a `LocalTime`, `"2d"` a `Duration`.
6. Llama al constructor y, por `@Validated`, ejecuta Bean Validation. Si algo falla, el
   `FailureAnalyzer` imprime `APPLICATION FAILED TO START` con la propiedad, el valor y el origen exacto.

```mermaid
flowchart TD
  A["argumento --envios.recargo-urgente=4500"] --> E["Environment: lista ordenada de fuentes"]
  B["variable ENVIOS_RECARGOURGENTE=4000"] --> E
  C["demo-config/application.properties 3500"] --> E
  D["demo-config/application.yml 3200"] --> E
  F["classpath application.yml 3000"] --> E
  E --> G["Binder: envios.recargo-urgente con enlace relajado"]
  G --> H["ConversionService: texto a long, LocalTime, Duration"]
  H --> I["constructor de EnviosProperties"]
  I --> J{"@Validated"}
  J -->|"válido"| K["bean listo para inyectar"]
  J -->|"inválido"| L["APPLICATION FAILED TO START con origen"]
```

El paso 4 tiene una sutileza que verás en la salida. El *endpoint* `/actuator/env/<clave>` busca la clave en cada
fuente por su nombre literal. Para variables de entorno solo prueba la forma con guion bajo por cada guion. Por eso
no ve `ENVIOS_RECARGOURGENTE`, aunque el `Binder` sí la usa. `/actuator/configprops` muestra el valor realmente
ligado y su origen.

##### 4. Reglas, variantes y casos límite

En el orden que se observó en esta aplicación, de mayor a menor prioridad: argumentos, propiedades del sistema,
variables de entorno, archivos de ubicaciones adicionales y, al final, el `application.yml` del *classpath*. Los
archivos de perfil (Tema 3) se colocan por encima del archivo general de la misma ubicación.

Las claves de un `Map` conservan solo letras ASCII minúsculas y mayúsculas, dígitos y guiones. Para `Bogotá` o
`Medellín` escribe la clave entre corchetes: `"[Bogotá]":` en YAML o `envios.ciudades.[Bogotá].por-kilo` en
`.properties`.

Un `Map` de objetos no se mezcla campo por campo entre fuentes. Si un argumento define solo `por-kilo` de Cali, la
entrada `Cali` completa sale de esa fuente y `promesa` queda en `null`. El Ejercicio verificable 3 lo muestra.

Las duraciones aceptan sufijos (`ms`, `s`, `m`, `h`, `d`) o el formato ISO-8601 (`PT36H`). Los tiempos como
`"16:30"` se convierten a `LocalTime`. En YAML la hora va entre comillas: SnakeYAML sigue YAML 1.1, que lee `16:30`
sin comillas como un número en base 60 (16 × 60 + 30 = 990).

Un marcador `${VARIABLE}` sin valor por defecto que no se puede resolver queda **como texto literal** al ligar
propiedades. El Tema 3 muestra el riesgo y la solución.

El procesador de configuración genera `META-INF/spring-configuration-metadata.json`. Los IDE lo usan para
autocompletar `envios.*` en el YAML y avisar de claves desconocidas.

##### 5. Relación con lo que ya sabes y lo que viene

En el Módulo 0, Tema 6 usaste `@Value("${envios.tarifa-base:4200}")`. Funciona para un valor suelto. Para un grupo
de valores relacionados, `@ConfigurationProperties` da tipos, validación, metadatos y un solo lugar de verdad.

En el Módulo 0, Tema 3 viste `@ConditionalOnProperty`, que lee el mismo `Environment`. Cualquier propiedad de este
tema puede activar o desactivar beans.

El Tema 3 agrega los archivos por perfil. El Módulo 3 usa estas mismas reglas para la URL, el usuario y la clave de
PostgreSQL, que en producción llegan por variables de entorno.

#### Problema resuelto 2.1
Escribe la configuración del cotizador en YAML, lígala a un `record` validado, pon el recargo urgente en cinco
fuentes y comprueba con Actuator cuál gana en cada caso.

**Razonamiento:**
1. Un `record` con un componente por ajuste y anotaciones de Bean Validation en cada uno.
2. El mapa de ciudades necesita claves con tilde: van entre corchetes.
3. Para comparar formatos, `demo-config/` tiene la misma clave en `.properties` y en `.yml`.
4. Un guion arranca la aplicación con variable de entorno y, opcionalmente, un argumento, y consulta dos
   *endpoints* de Actuator: el que lista fuentes y el que muestra el valor ligado.

```yaml
# Configuración común a todos los perfiles
spring:
  application:
    name: sb1
  profiles:
    # «local» activa dos perfiles a la vez
    group:
      local: dev, datos-demo
server:
  port: 8110
envios:
  bodega: Bodega Fontibón
  peso-maximo-kg: 150
  recargo-urgente: 3000
  horario-corte: "16:30"
  ciudades:
    # Las claves de un Map con tildes o espacios van entre corchetes; sin ellos, Spring
    # borra los caracteres que no son letras ASCII, dígitos o guiones («Bogotá» -> «Bogot»)
    "[Bogotá]":
      por-kilo: 4200
      promesa: 1d
    "[Medellín]":
      por-kilo: 4800
      promesa: 2d
    Cali:
      por-kilo: 5100
      promesa: 2d
management:
  endpoints:
    web:
      exposure:
        include: health, info, env, configprops
  endpoint:
    env:
      show-values: always
    configprops:
      show-values: always
```

```java
package com.academia.envios.config;

import java.time.Duration;
import java.time.LocalTime;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

// Todo lo que empieza por «envios.» en la configuración, convertido a tipos Java y validado al arrancar
@Validated
@ConfigurationProperties(prefix = "envios")
public record EnviosProperties(
        @NotBlank String bodega,
        @Positive @Max(500) double pesoMaximoKg,
        @PositiveOrZero long recargoUrgente,
        @NotNull LocalTime horarioCorte,
        @NotEmpty Map<String, @Valid TarifaCiudad> ciudades) {

    // Tarifa de una ciudad: valor por kilo y promesa de entrega
    public record TarifaCiudad(@Positive long porKilo, @NotNull Duration promesa) {
    }
}
```

```java
package com.academia.envios;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan // registra los @ConfigurationProperties del paquete y subpaquetes
public class Sb1Application {

	public static void main(String[] args) {
		SpringApplication.run(Sb1Application.class, args);
	}
}
```

```properties
# misma clave en .properties y en .yml, en la MISMA ubicación: gana .properties
envios.recargo-urgente=3500
```

```yaml
envios:
  recargo-urgente: 3200
```

```bash
#!/bin/bash
# precedencia.sh [argumentos]: arranca la app con la misma clave en varias fuentes y pregunta a Actuator quién ganó
cd "$(dirname "$0")/.."
ENVIOS_RECARGOURGENTE=4000 java -jar build/libs/sb1-0.0.1-SNAPSHOT.jar \
    --spring.config.additional-location=file:demo-config/ "$@" > build/precedencia.log 2>&1 &
pid=$!
for i in $(seq 1 120); do curl -s localhost:8110/actuator/health > /dev/null && break; sleep 0.5; done
# /actuator/env/<clave>: valor final y TODAS las fuentes que la definen, de mayor a menor prioridad
curl -s localhost:8110/actuator/env/envios.recargo-urgente | jq -r '"valor final: \(.property.value) (de \(.property.source))",
  (.propertySources[] | select(.property != null) | "  \(.name) -> \(.property.value)")'
# /actuator/configprops: el valor que REALMENTE quedó en EnviosProperties y de dónde salió
curl -s localhost:8110/actuator/configprops/envios | jq -r '.contexts[].beans[] | .inputs.recargoUrgente
  | "valor ligado a EnviosProperties: \(.value) (origen: \(.origin))"'
echo "cotización urgente 1 kg a Bogotá:"
curl -s 'localhost:8110/api/cotizaciones?ciudad=Bogot%C3%A1&pesoKg=1&urgente=true'; echo
kill $pid; wait $pid 2> /dev/null || true
```

Con argumento de línea de órdenes:

```text
$ ./gradlew -q bootJar
$ scripts/precedencia.sh --envios.recargo-urgente=4500
valor final: 4500 (de commandLineArgs)
  commandLineArgs -> 4500
  Config resource 'file [demo-config/application.properties]' via location 'file:demo-config/' -> 3500
  Config resource 'file [demo-config/application.yml]' via location 'file:demo-config/' -> 3200
  Config resource 'class path resource [application.yml]' via location 'optional:classpath:/' -> 3000
valor ligado a EnviosProperties: 4500 (origen: "envios.recargo-urgente" from property source "commandLineArgs")
cotización urgente 1 kg a Bogotá:
{"ciudad":"Bogotá","pesoKg":1.0,"urgente":true,"valor":8700,"entregaPrometida":"2026-11-27"}
```

Sin argumento:

```text
$ scripts/precedencia.sh
valor final: 3500 (de Config resource 'file [demo-config/application.properties]' via location 'file:demo-config/')
  Config resource 'file [demo-config/application.properties]' via location 'file:demo-config/' -> 3500
  Config resource 'file [demo-config/application.yml]' via location 'file:demo-config/' -> 3200
  Config resource 'class path resource [application.yml]' via location 'optional:classpath:/' -> 3000
valor ligado a EnviosProperties: 4000 (origen: System Environment Property "ENVIOS_RECARGOURGENTE")
cotización urgente 1 kg a Bogotá:
{"ciudad":"Bogotá","pesoKg":1.0,"urgente":true,"valor":8200,"entregaPrometida":"2026-11-27"}
```

**Explicación por partes.**
- **Con argumento:** `commandLineArgs` gana con 4500. Las demás fuentes siguen ahí, ordenadas: `.properties`
  (3500) por encima de `.yml` (3200) en la misma ubicación, y ambos por encima del YAML empaquetado (3000).
- **Valor ligado:** `configprops` confirma 4500 y nombra la fuente. La cotización urgente de 1 kg a Bogotá vale
  $4.200 + $4.500 = $8.700.
- **Sin argumento:** `/actuator/env/...` dice «valor final: 3500», pero el objeto tiene **4000**, de
  `ENVIOS_RECARGOURGENTE`. La cotización lo confirma: $4.200 + $4.000 = $8.200.
- **`entregaPrometida`:** `2026-11-27`, porque la prueba se hizo después de las 16:30 del 25 y Bogotá promete 1 día.

> **Error común.** Escribir ciudades con tilde como claves de un mapa sin corchetes. La aplicación arranca, pero
> las claves pierden letras y ninguna cotización a Bogotá funciona. Con el YAML sin corchetes
> (`errores/application-sin-corchetes.yml`):

```text
$ curl -s localhost:8110/api/entorno; echo; curl -s 'localhost:8110/api/cotizaciones?ciudad=Bogot%C3%A1&pesoKg=1'; echo
{"bodega":"Bodega Fontibón","ciudades":["Bogot","Medelln","Cali"],"perfiles":[]}
{"error":"sin cobertura en Bogotá"}
```

> **Error común.** Confiar en `/actuator/env/<clave>` para saber qué valor usa tu objeto. Con la variable en su
> forma documentada (`ENVIOS_RECARGOURGENTE`), ese *endpoint* no la lista y muestra 3500 como final, mientras
> `EnviosProperties` tiene 4000. Para propiedades ligadas, consulta `/actuator/configprops`.

Los demás errores de configuración, provocados con `--spring.config.additional-location=file:errores/<archivo>.yml`.
Un tabulador en la indentación:

```text
$ java -jar build/libs/sb1-0.0.1-SNAPSHOT.jar --spring.main.web-application-type=none --spring.main.banner-mode=off --spring.config.additional-location=file:errores/tabulador.yml 2>&1 | grep -v '^\s*at ' | head -9
21:47:42.511 [main] ERROR org.springframework.boot.SpringApplication -- Application run failed
while scanning for the next token
found character '\t(TAB)' that cannot start any token. (Do not use \t(TAB) for indentation)
 in 'reader', line 2, column 1:
    	bodega: Bodega Fontibón
    ^
```

Una clave repetida:

```text
$ java -jar build/libs/sb1-0.0.1-SNAPSHOT.jar --spring.main.web-application-type=none --spring.main.banner-mode=off --spring.config.additional-location=file:errores/duplicada.yml 2>&1 | grep -v '^\s*at ' | head -9
21:47:43.294 [main] ERROR org.springframework.boot.SpringApplication -- Application run failed
while constructing a mapping
 in 'reader', line 2, column 3:
      bodega: Bodega Fontibón
      ^
found duplicate key bodega
 in 'reader', line 3, column 3:
      bodega: Bodega Siberia
      ^
```

Un texto donde se espera un número:

```text
$ java -jar build/libs/sb1-0.0.1-SNAPSHOT.jar --spring.main.web-application-type=none --spring.main.banner-mode=off --spring.config.additional-location=file:errores/tipo.yml 2>&1 | sed -n '/APPLICATION FAILED TO START/,$p' | head -30
APPLICATION FAILED TO START
***************************

Description:

Failed to bind properties under 'envios.peso-maximo-kg' to double:

    Property: envios.peso-maximo-kg
    Value: "ciento cincuenta"
    Origin: URL [file:errores/tipo.yml] - 2:19
    Reason: failed to convert java.lang.String to @jakarta.validation.constraints.Positive @jakarta.validation.constraints.Max double (caused by java.lang.NumberFormatException: For input string: "cientocincuenta")

Action:

Update your application's configuration
```

Valores que no cumplen la validación:

```text
$ java -jar build/libs/sb1-0.0.1-SNAPSHOT.jar --spring.main.web-application-type=none --spring.main.banner-mode=off --spring.config.additional-location=file:errores/validacion.yml 2>&1 | sed -n '/APPLICATION FAILED TO START/,$p' | head -30
APPLICATION FAILED TO START
***************************

Description:

Binding to target com.academia.envios.config.EnviosProperties failed:

    Property: envios.bodega
    Value: ""
    Origin: URL [file:errores/validacion.yml] - 2:11
    Reason: must not be blank

    Property: envios.recargoUrgente
    Value: "-1"
    Origin: URL [file:errores/validacion.yml] - 3:20
    Reason: must be greater than or equal to 0


Action:

Update your application's configuration
```

Una hora sin comillas en YAML (`errores/hora-sin-comillas.yml`):

```text
$ java -jar build/libs/sb1-0.0.1-SNAPSHOT.jar --spring.main.web-application-type=none --spring.main.banner-mode=off --spring.config.additional-location=file:errores/hora-sin-comillas.yml 2>&1 | sed -n '/^Description/,/Reason/p'
Description:

Failed to bind properties under 'envios.horario-corte' to java.time.LocalTime:

    Property: envios.horario-corte
    Value: "990"
    Origin: URL [file:errores/hora-sin-comillas.yml] - 3:18
    Reason: org.springframework.core.convert.ConverterNotFoundException: No converter found capable of converting from type [java.lang.Integer] to type [@jakarta.validation.constraints.NotNull java.time.LocalTime]
```

> **Error común.** Los cinco errores anteriores detienen el arranque, y eso es bueno. Lee primero `Origin`: trae
> el archivo, la línea y la columna (`errores/tipo.yml - 2:19`). Observa también que el mensaje de conversión
> muestra `"cientocincuenta"`, sin el espacio: el convertidor numérico de Spring quita los espacios antes de intentar.

> **Buena práctica.** Agrupa la configuración de cada área en un `@ConfigurationProperties` con prefijo propio y
> valida cada componente. Un error de configuración debe impedir el arranque, no aparecer con el primer cliente.

> **Prevenir errores.** Usa la forma canónica (minúsculas con guiones) en todos los archivos y la forma de variable
> de entorno solo en el servidor. Mezclar `recargoUrgente` y `recargo-urgente` funciona, pero confunde en las
> búsquedas con `grep`.

#### Checkpoint 2.1
Si en `demo-config/` borras `application.properties` y arrancas sin argumento ni variable de entorno, ¿qué valor
tendrá `recargoUrgente`?

Respuesta: 3200, el del `application.yml` de `demo-config/`. La ubicación adicional sigue por encima del YAML
empaquetado (3000).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · El record de configuración
Crea `EnviosProperties` y agrega `@ConfigurationPropertiesScan` a la aplicación. Compila y abre
`build/classes/java/main/META-INF/spring-configuration-metadata.json`: debe listar `envios.bodega`,
`envios.ciudades`, `envios.horario-corte`, `envios.peso-maximo-kg` y `envios.recargo-urgente`.

#### Paso 2 · El YAML
Escribe `application.yml` con las ciudades entre corchetes. Arranca con `./gradlew bootRun` y consulta
`curl -s localhost:8110/api/entorno`.

#### Paso 3 · Precedencia
Crea `demo-config/` con los dos archivos, construye el jar y ejecuta `scripts/precedencia.sh
--envios.recargo-urgente=4500` y luego `scripts/precedencia.sh`.

#### Paso 4 · Rompe la configuración
Ejecuta el jar con `--spring.config.additional-location=file:errores/tipo.yml` y con cada uno de los otros archivos
de `errores/`. Para cada error, ubica la línea que te da el archivo y la columna.

#### Resumen
- **application.properties** y **application.yml** son equivalentes; en la misma ubicación gana `.properties`.
- El **Environment** reúne las **fuentes de propiedades** en un orden fijo: argumentos, variables de entorno,
  archivos externos y, al final, los empaquetados.
- El **enlace relajado** acepta `recargo-urgente`, `recargoUrgente` y `ENVIOS_RECARGOURGENTE`.
- Las claves de un mapa con tildes van entre corchetes: `"[Bogotá]"`.
- **@ConfigurationProperties** con `record` y `@Validated` da tipos, validación y metadatos.
- Los errores de configuración muestran propiedad, valor y origen con línea y columna.
- `/actuator/configprops` muestra el valor ligado; `/actuator/env/<clave>` puede no ver variables de entorno.

#### Ejercicio verificable 1
Arranca el jar con la variable `ENVIOS_PESOMAXIMOKG=80` y pide una cotización de 90 kg a Cali. ¿Qué responde?

Respuesta esperada: `{"error":"peso fuera de rango (0, 80.0] kg"}`. La variable cambió `envios.peso-maximo-kg`.

#### Ejercicio verificable 2
Arranca con `--spring.config.additional-location=file:demo-config/application.yml` (solo el YAML). ¿Qué valor
muestra `curl -s localhost:8110/actuator/configprops/envios | jq '.contexts[].beans[].properties.recargoUrgente'`?

Respuesta esperada: `3200`.

#### Ejercicio verificable 3
Arranca con el argumento `'--envios.ciudades.[Cali].por-kilo=5300'` para subir solo la tarifa de Cali. ¿Qué pasa?

Respuesta esperada: la aplicación no arranca. El informe dice `Property: envios.ciudades[Cali].promesa`, `Value:
"null"`, `Reason: must not be null`. La entrada `Cali` del mapa salió completa del argumento, que no trae
`promesa`. Para cambiar una ciudad, define todos sus campos en la misma fuente.

#### En el trabajo
En los equipos que despliegan en contenedores, la configuración empaquetada trae valores seguros para desarrollo y
cada ambiente sobrescribe lo suyo con variables de entorno, generadas desde un gestor de secretos. Cuando «el cambio
de tarifa no se aplicó», la revisión empieza por `/actuator/configprops` en el ambiente afectado, no por el código.

</details>

### Tema 3: Perfiles y estructura por capas · Intermedio · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- activar perfiles y grupos de perfiles y predecir qué archivos y beans aplica cada uno;
- crear beans que solo existen en un perfil con `@Profile` y probarlos con `@ActiveProfiles`;
- exigir variables de entorno obligatorias en producción sin que la aplicación arranque con valores vacíos;
- organizar la aplicación en capas y verificar sus dependencias con ArchUnit en cada `./gradlew test`.

**Conceptos clave:** perfil, grupo de perfiles, @Profile, archivo de perfil, arquitectura por capas, ArchUnit

#### El problema
En tu portátil quieres tres guías de prueba cargadas al arrancar, registros detallados y todos los *endpoints* de
Actuator. En producción no quieres datos falsos, la bodega debe llegar del servidor y `/actuator/env` no puede quedar
expuesto. Además, un compañero nuevo hizo que un controlador leyera el repositorio directamente «para ir más
rápido». ¿Cómo tiene la misma aplicación dos comportamientos sin `if` por todo el código, y cómo se detecta un atajo
entre capas antes de que llegue a producción?

#### Glosario del tema

**perfil**
- **Definición técnica:** nombre lógico que se activa con `spring.profiles.active` (argumento, variable `SPRING_PROFILES_ACTIVE` o configuración) y que habilita archivos `application-<perfil>.*` y beans `@Profile`.
- **En palabras sencillas:** un modo de trabajo: «modo pruebas», «modo producción».
- **Dónde se rompe la comparación:** puedes tener varios modos encendidos a la vez, y el orden en que los activas decide quién gana.
- **Ejemplo:** `--spring.profiles.active=prod`.
- **Error típico:** usar perfiles como interruptores de funciones del negocio («perfil-descuentos»): mezclan ambiente con lógica.

**grupo de perfiles**
- **Definición técnica:** propiedad `spring.profiles.group.<nombre>` que hace que activar un perfil active también una lista de otros, en ese orden.
- **En palabras sencillas:** un botón que enciende varias luces a la vez.
- **Dónde se rompe la comparación:** el grupo solo se declara en archivos no específicos de perfil.
- **Ejemplo:** `local: dev, datos-demo` activa `local`, `dev` y `datos-demo`.
- **Error típico:** declarar el grupo en `application-dev.yml`: no se procesa.

**@Profile**
- **Definición técnica:** anotación de condición que registra un `@Component` o una `@Configuration` solo si la expresión de perfiles es verdadera; admite `!`, `&` y `|`.
- **En palabras sencillas:** «este empleado solo trabaja en el turno de pruebas».
- **Dónde se rompe la comparación:** si ningún perfil está activo, Spring usa el perfil `default`, y `@Profile("!prod")` sí se cumple.
- **Ejemplo:** `@Profile("datos-demo")` en `DatosDemo`.
- **Error típico:** poner `@Profile("dev")` en un bean del que depende otro bean sin perfil: en producción el arranque falla por falta de bean.

**archivo de perfil**
- **Definición técnica:** archivo `application-<perfil>.yml` o `.properties` que se carga solo con ese perfil activo y tiene prioridad sobre el archivo general de la misma ubicación.
- **En palabras sencillas:** la hoja de ajustes que se pega encima del tablero general cuando estás en ese modo.
- **Dónde se rompe la comparación:** no puede cambiar qué modos están activos: `spring.profiles.active` ahí es un error.
- **Ejemplo:** `application-prod.yml` cambia la bodega y reduce los *endpoints* expuestos.
- **Error típico:** `${BODEGA_PRINCIPAL}` sin valor por defecto: si falta la variable, se liga el texto literal.

**arquitectura por capas**
- **Definición técnica:** organización del código en paquetes con responsabilidad única (web, servicio, repositorio, dominio, configuración) y dependencias permitidas solo en una dirección.
- **En palabras sencillas:** recepción, oficina y archivo: el cliente habla con recepción, recepción con la oficina, y solo la oficina abre el archivo.
- **Dónde se rompe la comparación:** los paquetes no impiden nada; Java deja que cualquier clase pública use cualquier otra.
- **Ejemplo:** `EnviosController` usa `CotizadorService`, que usa `EnviosProperties`; nadie de `web` toca `repositorio`.
- **Error típico:** un controlador que inyecta el repositorio «solo para listar»: la regla del negocio queda repartida.

**ArchUnit**
- **Definición técnica:** librería de pruebas que importa el *bytecode* compilado y comprueba reglas de arquitectura (capas, dependencias, nombres) como pruebas JUnit.
- **En palabras sencillas:** un inspector que revisa los planos cada vez que alguien construye.
- **Dónde se rompe la comparación:** revisa dependencias en el *bytecode*, no intenciones: una llamada por reflexión no la ve.
- **Ejemplo:** `layeredArchitecture()...whereLayer("Repositorio").mayOnlyBeAccessedByLayers("Servicio")`.
- **Error típico:** escribir la regla después de que el código ya la viola en cien lugares: nadie la activa.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Una bodega tiene un turno de capacitación y un turno real. En capacitación hay paquetes de práctica sobre la mesa,
el supervisor explica cada paso en voz alta y cualquiera puede entrar al cuarto de control. En el turno real no hay
paquetes falsos, se habla lo justo y el cuarto de control está cerrado.

Los **perfiles** son esos turnos. La aplicación es la misma; cambian los ajustes (**archivos de perfil**) y quién
está presente (beans con **@Profile**). Un **grupo de perfiles** es un turno compuesto: «local» enciende
capacitación y paquetes de práctica a la vez.

La segunda mitad del tema trata del orden interno. Una bodega funciona porque el cliente no entra al archivo: pasa
por recepción, que pasa a la oficina. La **arquitectura por capas** pone esa regla en el código, y **ArchUnit** la
comprueba cada vez que alguien compila y prueba.

En la API de envíos, eso significa que el perfil `local` precarga `EN-4471` a `EN-4473`, y que un controlador que se
salte el servicio rompe el *build*.

##### 2. Definición formal y vocabulario

Un **perfil** se activa con la propiedad `spring.profiles.active`, desde cualquier fuente del Tema 2. Si ninguno
está activo, el `Environment` usa el perfil `default`. Los perfiles activos se consultan con
`Environment.getActiveProfiles()`.

Un **grupo de perfiles** se declara con `spring.profiles.group.<nombre>: lista`. Activar el nombre del grupo activa
los perfiles de la lista inmediatamente después del grupo.

Por cada perfil activo, el sistema *config data* busca un **archivo de perfil** en cada ubicación. Dentro de un
mismo archivo YAML también puedes crear un documento con `---` y `spring.config.activate.on-profile: prod`.

**@Profile** es una condición, como las del Módulo 0, Tema 3. Se evalúa al registrar definiciones. Su expresión
admite negación (`!prod`), conjunción (`dev & datos-demo`) y disyunción (`dev | test`).

La **arquitectura por capas** de este proyecto tiene cinco paquetes. `web` traduce HTTP. `servicio` aplica reglas.
`repositorio` guarda. `dominio` tiene los tipos del negocio. `config` arma la aplicación. **ArchUnit** expresa las
dependencias permitidas con `layeredArchitecture()`.

##### 3. Cómo funciona por dentro, paso a paso

Al arrancar con `--spring.profiles.active=local`:

1. El `Environment` lee `spring.profiles.active=local` del argumento.
2. Antes de cargar archivos de perfil, procesa los archivos generales y encuentra `spring.profiles.group.local`.
3. Expande el grupo: la lista de activos queda `local`, `dev`, `datos-demo`. El registro de arranque lo informa:
   `The following 3 profiles are active`.
4. Para cada perfil busca `application-<perfil>.yml` en cada ubicación. Encuentra `application-dev.yml` y lo pone
   por encima de `application.yml`. Por eso la bodega pasa a «Bodega de pruebas (dev)».
5. Al registrar definiciones, `@Profile("datos-demo")` se cumple y `DatosDemo` entra al contenedor.
6. Después del arranque, su `ApplicationRunner` registra tres guías.

```mermaid
flowchart TD
  A["--spring.profiles.active=local"] --> B["application.yml: group local = dev, datos-demo"]
  B --> C["activos: local, dev, datos-demo"]
  C --> D["application-dev.yml encima de application.yml"]
  C --> E["@Profile datos-demo: DatosDemo se registra"]
  D --> F["envios.bodega = Bodega de pruebas dev"]
  E --> G["ApplicationRunner precarga EN-4471, EN-4472, EN-4473"]
  H["--spring.profiles.active=prod"] --> I["application-prod.yml: bodega = BODEGA_PRINCIPAL con valor vacío por defecto"]
  I --> J{"¿hay variable?"}
  J -->|"no"| K["@NotBlank: APPLICATION FAILED TO START"]
  J -->|"sí"| L["arranca; Actuator solo expone health"]
```

ArchUnit trabaja en la fase de pruebas. `@AnalyzeClasses` importa las clases compiladas de `com.academia.envios`.
Por cada clase registra sus dependencias: tipos de parámetros, campos y llamadas a métodos. Luego compara cada
dependencia con la regla. Una violación produce un `AssertionError` con la lista de dependencias prohibidas y su
línea de código.

##### 4. Reglas, variantes y casos límite

Cuando dos perfiles activos definen la misma clave, gana el que se activó **después**. Con `local,prod`, la bodega
sale de `application-prod.yml`, porque `prod` va de último (Ejercicio verificable 2).

Un archivo de perfil no puede activar perfiles. Si `application-malo.yml` contiene `spring.profiles.active`, el
arranque falla con `InvalidConfigDataPropertyException`. Tampoco puede declarar grupos.

Un marcador `${BODEGA_PRINCIPAL}` sin valor por defecto no detiene el arranque si la variable falta. El enlace de
propiedades ignora los marcadores sin resolver y liga el texto tal cual: la bodega se llamaría `${BODEGA_PRINCIPAL}`.
Con `${BODEGA_PRINCIPAL:}` el valor por defecto es vacío y `@NotBlank` detiene el arranque.

`@ActiveProfiles` en una prueba reemplaza los perfiles activos para ese contexto de prueba. Spring guarda en caché
un contexto por combinación de configuración y perfiles, así que cada perfil distinto cuesta un arranque.

En ArchUnit, `consideringOnlyDependenciesInLayers()` ignora dependencias hacia fuera de las capas (Spring, el JDK).
Sin esa opción, la regla exigiría declarar también esas librerías. La regla `dominioSinSpring` complementa: el
dominio no puede importar nada de `org.springframework`.

##### 5. Relación con lo que ya sabes y lo que viene

Los perfiles son un caso particular de las condiciones del Módulo 0, Tema 3, y sus archivos siguen el orden de
precedencia del Tema 2. `@Profile` y `@ConditionalOnProperty` se parecen: usa perfiles para ambientes y propiedades
para funciones que se encienden.

La división en capas aplica la inyección por constructor del Módulo 0, Tema 2: cada capa recibe la siguiente por
constructor, lo que permite probar el servicio sin web (`CotizadorServiceTest`).

En el Módulo 2 la capa web crece con DTOs y manejo de errores. En el Módulo 3 el repositorio en memoria se cambia por
uno con PostgreSQL, y la regla de ArchUnit garantiza que ese cambio no toque los controladores.

#### Problema resuelto 3.1
Configura tres escenarios (sin perfil, `local` y `prod`), haz obligatoria la bodega en producción, y protege las
capas con dos reglas de ArchUnit.

**Razonamiento:**
1. El grupo `local` se declara en `application.yml`; `dev` y `prod` tienen su archivo.
2. Los datos de prueba van en una configuración con `@Profile("datos-demo")`, separados del código del negocio.
3. La bodega de producción viene de una variable con valor por defecto vacío, para que `@NotBlank` actúe.
4. Un guion arranca el jar con los argumentos dados, muestra los perfiles activos y consulta tres rutas.
5. ArchUnit expresa las capas; un controlador «atajo» en `errores/` comprueba que la regla falla.

```yaml
# Solo con el perfil dev: registros más detallados y otra bodega
envios:
  bodega: Bodega de pruebas (dev)
logging:
  level:
    com.academia.envios: debug
```

```yaml
# Solo con el perfil prod: la bodega DEBE llegar por variable de entorno.
# «:» deja un valor por defecto VACÍO; así @NotBlank detiene el arranque si falta la variable.
# Sin «:», Spring Boot liga el texto literal «${BODEGA_PRINCIPAL}» y la aplicación arranca igual.
envios:
  bodega: ${BODEGA_PRINCIPAL:}
management:
  endpoints:
    web:
      exposure:
        include: health
```

```java
package com.academia.envios.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import com.academia.envios.servicio.RegistroService;

// Solo existe con el perfil «datos-demo»: precarga tres guías para probar a mano
@Configuration(proxyBeanMethods = false)
@Profile("datos-demo")
public class DatosDemo {

    private static final Logger log = LoggerFactory.getLogger(DatosDemo.class);

    @Bean
    ApplicationRunner precargarGuias(RegistroService registro) {
        return args -> {
            registro.registrar("Bogotá", 2.5, false);
            registro.registrar("Medellín", 1.0, true);
            registro.registrar("Cali", 4.0, false);
            log.info("datos de demostración: {} guías precargadas", registro.todas().size());
        };
    }
}
```

```bash
#!/bin/bash
# perfil.sh [argumentos]: arranca la app con los argumentos dados, muestra qué perfiles activó y qué responde
cd "$(dirname "$0")/.."
java -jar build/libs/sb1-0.0.1-SNAPSHOT.jar "$@" > build/perfil.log 2>&1 &
pid=$!
for i in $(seq 1 120); do
  curl -s localhost:8110/actuator/health > /dev/null && break
  kill -0 $pid 2> /dev/null || break   # si la app murió al arrancar, no hay nada que esperar
  sleep 0.5
done
grep -o -E '(No active profile set.*|The following [0-9]+ profiles? (is|are) active.*|datos de demostración.*)' build/perfil.log
if kill -0 $pid 2> /dev/null; then
  echo "GET /api/entorno -> $(curl -s localhost:8110/api/entorno)"
  echo "GET /api/guias   -> $(curl -s localhost:8110/api/guias | jq -c '[.[].numero]')"
  echo "GET /actuator/env -> HTTP $(curl -s -o /dev/null -w '%{http_code}' localhost:8110/actuator/env)"
  kill $pid; wait $pid 2> /dev/null || true
else
  echo "la aplicación no arrancó:"; sed -n '/APPLICATION FAILED TO START/,/^Action/p' build/perfil.log
  grep -m1 -o 'InvalidConfigDataPropertyException: .*' build/perfil.log || true
fi
```

```text
$ scripts/perfil.sh
No active profile set, falling back to 1 default profile: "default"
GET /api/entorno -> {"ciudades":["Bogotá","Medellín","Cali"],"perfiles":[],"bodega":"Bodega Fontibón"}
GET /api/guias   -> []
GET /actuator/env -> HTTP 200
```

```text
$ scripts/perfil.sh --spring.profiles.active=local
The following 3 profiles are active: "local", "dev", "datos-demo"
datos de demostración: 3 guías precargadas
GET /api/entorno -> {"bodega":"Bodega de pruebas (dev)","ciudades":["Bogotá","Medellín","Cali"],"perfiles":["local","dev","datos-demo"]}
GET /api/guias   -> ["EN-4471","EN-4472","EN-4473"]
GET /actuator/env -> HTTP 200
```

```text
$ scripts/perfil.sh --spring.profiles.active=prod
The following 1 profile is active: "prod"
la aplicación no arrancó:
APPLICATION FAILED TO START
***************************

Description:

Binding to target com.academia.envios.config.EnviosProperties failed:

    Property: envios.bodega
    Value: ""
    Origin: class path resource [application-prod.yml] from sb1-0.0.1-SNAPSHOT.jar - 5:11
    Reason: must not be blank


Action:
```

```text
$ BODEGA_PRINCIPAL='Bodega Siberia' scripts/perfil.sh --spring.profiles.active=prod
The following 1 profile is active: "prod"
GET /api/entorno -> {"perfiles":["prod"],"ciudades":["Bogotá","Medellín","Cali"],"bodega":"Bodega Siberia"}
GET /api/guias   -> []
GET /actuator/env -> HTTP 404
```

Las capas y su prueba:

```java
package com.academia.envios.servicio;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.academia.envios.config.EnviosProperties;
import com.academia.envios.dominio.CiudadSinCobertura;
import com.academia.envios.dominio.Cotizacion;

// Reglas de cotización. Los números salen de la configuración, no del código.
@Service
public class CotizadorService {

    private static final Logger log = LoggerFactory.getLogger(CotizadorService.class);

    private final EnviosProperties propiedades;
    private final Clock reloj;

    public CotizadorService(EnviosProperties propiedades, Clock reloj) {
        this.propiedades = propiedades;
        this.reloj = reloj;
    }

    public Cotizacion cotizar(String ciudad, double pesoKg, boolean urgente) {
        var tarifa = propiedades.ciudades().get(ciudad);
        if (tarifa == null) {
            throw new CiudadSinCobertura(ciudad);
        }
        if (pesoKg <= 0 || pesoKg > propiedades.pesoMaximoKg()) {
            throw new IllegalArgumentException("peso fuera de rango (0, " + propiedades.pesoMaximoKg() + "] kg");
        }
        long valor = Math.round(tarifa.porKilo() * pesoKg) + (urgente ? propiedades.recargoUrgente() : 0);
        LocalDateTime ahora = LocalDateTime.now(reloj);
        // después de la hora de corte, la promesa empieza a contar mañana
        LocalDate desde = ahora.toLocalTime().isAfter(propiedades.horarioCorte())
                ? ahora.toLocalDate().plusDays(1) : ahora.toLocalDate();
        log.debug("cotización {} {} kg urgente={} -> {}", ciudad, pesoKg, urgente, valor);
        return new Cotizacion(ciudad, pesoKg, urgente, valor, desde.plusDays(tarifa.promesa().toDays()));
    }
}
```

```java
package com.academia.envios.repositorio;

import java.util.List;

import com.academia.envios.dominio.Guia;

// Contrato de persistencia: el servicio no sabe si es memoria, archivo o base de datos
public interface RepositorioGuias {

    void guardar(Guia guia);

    List<Guia> todas();
}
```

```java
package com.academia.envios.web;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

import org.springframework.core.env.Environment;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.academia.envios.config.EnviosProperties;
import com.academia.envios.dominio.CiudadSinCobertura;
import com.academia.envios.dominio.Cotizacion;
import com.academia.envios.dominio.Guia;
import com.academia.envios.servicio.CotizadorService;
import com.academia.envios.servicio.RegistroService;

// Capa web: traduce HTTP a llamadas del servicio. No contiene reglas del negocio.
@RestController
public class EnviosController {

    private final CotizadorService cotizador;
    private final RegistroService registro;
    private final EnviosProperties propiedades;
    private final Environment entorno;

    public EnviosController(CotizadorService cotizador, RegistroService registro, EnviosProperties propiedades,
                            Environment entorno) {
        this.cotizador = cotizador;
        this.registro = registro;
        this.propiedades = propiedades;
        this.entorno = entorno;
    }

    @GetMapping("/api/cotizaciones")
    Cotizacion cotizar(@RequestParam String ciudad, @RequestParam double pesoKg,
                       @RequestParam(defaultValue = "false") boolean urgente) {
        return cotizador.cotizar(ciudad, pesoKg, urgente);
    }

    @PostMapping("/api/guias")
    Guia registrar(@RequestParam String ciudad, @RequestParam double pesoKg,
                   @RequestParam(defaultValue = "false") boolean urgente) {
        return registro.registrar(ciudad, pesoKg, urgente);
    }

    @GetMapping("/api/guias")
    List<Guia> guias() {
        return registro.todas();
    }

    @GetMapping("/api/entorno")
    Map<String, Object> entorno() {
        return Map.of("perfiles", Arrays.asList(entorno.getActiveProfiles()), "bodega", propiedades.bodega(),
                "ciudades", propiedades.ciudades().keySet());
    }

    @ExceptionHandler({CiudadSinCobertura.class, IllegalArgumentException.class})
    ResponseEntity<Map<String, String>> rechazar(RuntimeException e) {
        return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    }
}
```

```java
package com.academia.envios.arquitectura;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;

// Las reglas de capas, comprobadas en cada build: si alguien las rompe, la prueba falla
@AnalyzeClasses(packages = "com.academia.envios", importOptions = ImportOption.DoNotIncludeTests.class)
class ArquitecturaTest {

    @ArchTest
    static final ArchRule capas = layeredArchitecture().consideringOnlyDependenciesInLayers()
            .layer("Web").definedBy("..web..")
            .layer("Servicio").definedBy("..servicio..")
            .layer("Repositorio").definedBy("..repositorio..")
            .layer("Dominio").definedBy("..dominio..")
            .layer("Config").definedBy("..config..")
            .whereLayer("Web").mayNotBeAccessedByAnyLayer()
            .whereLayer("Servicio").mayOnlyBeAccessedByLayers("Web", "Config")
            .whereLayer("Repositorio").mayOnlyBeAccessedByLayers("Servicio")
            .whereLayer("Dominio").mayOnlyBeAccessedByLayers("Web", "Servicio", "Repositorio");

    @ArchTest
    static final ArchRule dominioSinSpring = noClasses().that().resideInAPackage("..dominio..")
            .should().dependOnClassesThat().resideInAPackage("org.springframework..");
}
```

Con el controlador atajo de `errores/AtajoController.java` copiado a `web/`:

```text
$ ./gradlew test --tests '*ArquitecturaTest'
ArquitecturaTest > capas FAILED
2 tests completed, 1 failed
--- mensaje del informe (build/test-results/test/TEST-...ArquitecturaTest.xml), sin la lista de capas:
where layer 'Dominio' may only be accessed by layers ['Web', 'Servicio', 'Repositorio']' was violated (3 times):
Constructor <com.academia.envios.web.AtajoController.<init>(com.academia.envios.repositorio.RepositorioGuias)> has parameter of type <com.academia.envios.repositorio.RepositorioGuias> in (AtajoController.java:0)
Field <com.academia.envios.web.AtajoController.repositorio> has type <com.academia.envios.repositorio.RepositorioGuias> in (AtajoController.java:0)
Method <com.academia.envios.web.AtajoController.todas()> calls method <com.academia.envios.repositorio.RepositorioGuias.todas()> in (AtajoController.java:23)
```

**Explicación por partes.**
- **Sin perfil:** `No active profile set, falling back to 1 default profile: "default"`, ninguna guía y Actuator
  responde `200` en `/actuator/env`.
- **`local`:** tres perfiles activos, bodega de `dev`, tres guías y `env` expuesto.
- **`prod` sin variable:** el perfil se activa y el arranque se detiene con `envios.bodega`, `Value: ""` y el
  origen `application-prod.yml ... - 5:11`.
- **`prod` con variable:** bodega `Bodega Siberia`, sin guías y `/actuator/env` responde `404`.
- **ArchUnit:** tres violaciones del mismo atajo: el parámetro del constructor, el campo y la llamada en la línea 23.

> **Error común.** Escribir `bodega: ${BODEGA_PRINCIPAL}` sin valor por defecto y confiar en que la aplicación no
> arrancará si falta la variable. Con esa versión del archivo, el resultado fue:

```text
$ scripts/perfil.sh --spring.profiles.active=prod
The following 1 profile is active: "prod"
GET /api/entorno -> {"perfiles":["prod"],"bodega":"${BODEGA_PRINCIPAL}","ciudades":["Bogotá","Medellín","Cali"]}
GET /api/guias   -> []
GET /actuator/env -> HTTP 404
```

> La aplicación arrancó en producción con una bodega llamada `${BODEGA_PRINCIPAL}`. Usa `${BODEGA_PRINCIPAL:}` y
> `@NotBlank`.

> **Error común.** Activar un perfil desde un archivo de perfil. Con `errores/application-malo.yml`:

```text
$ scripts/perfil.sh --spring.profiles.active=malo --spring.config.additional-location=file:errores/
la aplicación no arrancó:
InvalidConfigDataPropertyException: Property 'spring.profiles.active' imported from location 'file [errores/application-malo.yml]' is invalid in a profile specific resource [origin: URL [file:errores/application-malo.yml] - 4:13]
```

> **Buena práctica.** Reserva los perfiles para ambientes (`dev`, `prod`) y para datos de prueba. Agrupa con
> `spring.profiles.group` lo que siempre va junto, en vez de pedir a cada persona que recuerde tres nombres.

> **Prevenir errores.** Agrega la prueba de ArchUnit el primer día del proyecto, cuando no hay violaciones. Cada
> atajo nuevo falla en el *build* del autor, no en la revisión de código.

> **Ingeniería de software.** La regla `dominioSinSpring` mantiene el dominio como Java puro. Ese código se puede
> probar en milisegundos y llevar a otro marco sin reescribirlo.

#### Checkpoint 3.1
Con `--spring.profiles.active=dev` (sin `datos-demo`), ¿qué bodega y cuántas guías responde la API?

Respuesta: «Bodega de pruebas (dev)» y ninguna guía. `application-dev.yml` se aplica, pero `DatosDemo` exige el
perfil `datos-demo`, que solo activa el grupo `local`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Archivos de perfil
Crea `application-dev.yml` y `application-prod.yml`, y el grupo `local` en `application.yml`. Construye el jar.

#### Paso 2 · Los cuatro escenarios
Ejecuta `scripts/perfil.sh`, `scripts/perfil.sh --spring.profiles.active=local`,
`scripts/perfil.sh --spring.profiles.active=prod` y
`BODEGA_PRINCIPAL='Bodega Siberia' scripts/perfil.sh --spring.profiles.active=prod`.

#### Paso 3 · Pruebas por perfil
Crea `PerfilesTest` con dos clases `@Nested`, una con `@ActiveProfiles("local")`. Ejecuta `./gradlew test --tests
'*PerfilesTest'`.

#### Paso 4 · Rompe las capas
Copia `errores/AtajoController.java` a `src/main/java/com/academia/envios/web/`, ejecuta `./gradlew test --tests
'*ArquitecturaTest'` y lee el informe en `build/test-results/test/`. Borra el archivo.

#### Resumen
- Un **perfil** cambia ajustes y beans sin tocar el código; sin perfiles activos se usa `default`.
- Un **grupo de perfiles** activa varios perfiles con un nombre, en el orden declarado.
- **@Profile** registra beans solo en ciertos perfiles; `@ActiveProfiles` los elige en pruebas.
- Un **archivo de perfil** tiene prioridad sobre el general y no puede activar perfiles.
- `${VAR}` sin valor por defecto se liga como texto literal si falta; usa `${VAR:}` más `@NotBlank`.
- La **arquitectura por capas** se hace cumplir con **ArchUnit**, que falla con la línea exacta de cada atajo.

#### Ejercicio verificable 1
Arranca con `--spring.profiles.active=dev`. ¿Qué devuelven `/api/entorno` y `/api/guias`?

Respuesta esperada: `{"perfiles":["dev"],"bodega":"Bodega de pruebas (dev)",...}` y `[]`.

#### Ejercicio verificable 2
Arranca con `BODEGA_PRINCIPAL='Bodega Siberia'` y `--spring.profiles.active=local,prod`. ¿Qué bodega, qué perfiles
y cuántas guías hay?

Respuesta esperada: bodega `Bodega Siberia`, perfiles `["local","dev","datos-demo","prod"]` y 3 guías. `prod` se
activó de último, así que su archivo gana a `application-dev.yml`; `datos-demo` sigue activo por el grupo.

#### Ejercicio verificable 3
En una prueba con `@ActiveProfiles("prod")` y sin la variable `BODEGA_PRINCIPAL`, ¿arranca el contexto?

Respuesta esperada: no. Falla igual que el arranque real: `Binding to target ...EnviosProperties failed`,
`envios.bodega`, `must not be blank`. Las pruebas usan las mismas reglas de configuración que la aplicación. Comprobado con
`src/test/java/com/academia/envios/ejercicios/ProdSinVariableTest.java`, que activa `prod` y espera ese mensaje.

#### En el trabajo
Los equipos suelen tener `dev`, `test` y `prod`, con los secretos de producción inyectados por variables de entorno
desde el orquestador. Un incidente clásico es una aplicación que arranca en producción con un valor por defecto de
desarrollo, porque nadie marcó la variable como obligatoria. Las reglas de ArchUnit se ven en proyectos medianos y
grandes, donde son la única forma de que la arquitectura dibujada en una pizarra siga siendo cierta un año después.

</details>

### Proyecto 01: cotizador configurable con perfiles y capas verificadas

El proyecto convierte las tarifas, el recargo, el peso máximo y la hora de corte en configuración validada, separa
los ambientes con perfiles y protege las capas con ArchUnit. El código ya apareció en los temas; aquí se reúnen los
requisitos, las piezas que faltaban y la evidencia.

**Qué debe cumplir:**
1. Ningún número del negocio está en el código: tarifas, recargo, peso máximo y hora de corte vienen de
   `EnviosProperties` (Tema 2).
2. La configuración se valida al arrancar; un valor imposible detiene la aplicación con propiedad, valor y origen.
3. Las ciudades con tilde funcionan como claves (`"[Bogotá]"`, `"[Medellín]"`).
4. El perfil `local` (grupo de `dev` y `datos-demo`) precarga tres guías; sin perfil no hay datos de prueba.
5. En `prod`, la bodega es obligatoria por variable de entorno y Actuator solo expone `health`.
6. La promesa de entrega usa un `Clock` inyectado y se prueba antes y después de la hora de corte.
7. ArchUnit verifica que `web` no toque `repositorio` y que `dominio` no dependa de Spring.
8. `./gradlew test` pasa con 11 pruebas.

**Las piezas que faltaban:**

```java
package com.academia.envios.config;

import java.time.Clock;
import java.time.ZoneId;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

// El reloj es un bean: en las pruebas se reemplaza por uno fijo
@Configuration(proxyBeanMethods = false)
public class RelojConfig {

    @Bean
    Clock reloj() {
        return Clock.system(ZoneId.of("America/Bogota"));
    }
}
```

```java
package com.academia.envios.dominio;

import java.time.LocalDate;

// Resultado de cotizar: valor y fecha prometida de entrega
public record Cotizacion(String ciudad, double pesoKg, boolean urgente, long valor, LocalDate entregaPrometida) {
}
```

```java
package com.academia.envios.dominio;

// Guía registrada con su cotización
public record Guia(String numero, Cotizacion cotizacion) {
}
```

```java
package com.academia.envios.dominio;

// Regla del negocio: solo se cotiza en ciudades configuradas
public class CiudadSinCobertura extends RuntimeException {

    public CiudadSinCobertura(String ciudad) {
        super("sin cobertura en " + ciudad);
    }
}
```

```java
package com.academia.envios.repositorio;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

import org.springframework.stereotype.Repository;

import com.academia.envios.dominio.Guia;

@Repository
public class RepositorioEnMemoria implements RepositorioGuias {

    private final List<Guia> guias = new CopyOnWriteArrayList<>();

    @Override
    public void guardar(Guia guia) {
        guias.add(guia);
    }

    @Override
    public List<Guia> todas() {
        return List.copyOf(guias);
    }
}
```

```java
package com.academia.envios.servicio;

import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

import org.springframework.stereotype.Service;

import com.academia.envios.dominio.Guia;
import com.academia.envios.repositorio.RepositorioGuias;

// Caso de uso: cotizar y registrar una guía nueva
@Service
public class RegistroService {

    private final CotizadorService cotizador;
    private final RepositorioGuias repositorio;
    private final AtomicInteger siguiente = new AtomicInteger(4471);

    public RegistroService(CotizadorService cotizador, RepositorioGuias repositorio) {
        this.cotizador = cotizador;
        this.repositorio = repositorio;
    }

    public Guia registrar(String ciudad, double pesoKg, boolean urgente) {
        var guia = new Guia("EN-" + siguiente.getAndIncrement(), cotizador.cotizar(ciudad, pesoKg, urgente));
        repositorio.guardar(guia);
        return guia;
    }

    public List<Guia> todas() {
        return repositorio.todas();
    }
}
```

**Las pruebas.** `ApplicationContextRunner` levanta un contexto mínimo para probar la configuración sin servidor:

```java
package com.academia.envios.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.LocalTime;

import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.context.ConfigurationPropertiesAutoConfiguration;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.boot.validation.autoconfigure.ValidationAutoConfiguration;
import org.springframework.context.annotation.Configuration;

// ApplicationContextRunner: un contexto mínimo por prueba, en milisegundos, sin servidor web
class EnviosPropertiesTest {

    @Configuration(proxyBeanMethods = false)
    @EnableConfigurationProperties(EnviosProperties.class)
    static class Config {
    }

    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(ConfigurationPropertiesAutoConfiguration.class,
                    ValidationAutoConfiguration.class))
            .withUserConfiguration(Config.class);

    @Test
    void ligaTiposDeTextoADuracionHoraYMapa() {
        runner.withPropertyValues("envios.bodega=Fontibón", "envios.peso-maximo-kg=150",
                        "envios.horario-corte=16:30", "envios.ciudades.[Bogotá].por-kilo=4200",
                        "envios.ciudades.[Bogotá].promesa=1d")
                .run(ctx -> {
                    var p = ctx.getBean(EnviosProperties.class);
                    assertThat(p.horarioCorte()).isEqualTo(LocalTime.of(16, 30));
                    assertThat(p.ciudades().get("Bogotá").promesa()).isEqualTo(Duration.ofDays(1));
                });
    }

    @Test
    void sinCorchetesLaClavePierdeLaTilde() {
        runner.withPropertyValues("envios.bodega=Fontibón", "envios.peso-maximo-kg=150",
                        "envios.horario-corte=16:30", "envios.ciudades.Bogotá.por-kilo=4200",
                        "envios.ciudades.Bogotá.promesa=1d")
                .run(ctx -> assertThat(ctx.getBean(EnviosProperties.class).ciudades()).containsOnlyKeys("Bogot"));
    }

    @Test
    void unValorInvalidoImpideArrancar() {
        runner.withPropertyValues("envios.bodega= ", "envios.peso-maximo-kg=900", "envios.horario-corte=16:30",
                        "envios.ciudades.[Cali].por-kilo=5100", "envios.ciudades.[Cali].promesa=2d")
                .run(ctx -> assertThat(ctx).hasFailed()
                        .getFailure().rootCause().hasMessageContaining("must not be blank")
                        .hasMessageContaining("must be less than or equal to 500"));
    }
}
```

```java
package com.academia.envios.servicio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.Map;

import org.junit.jupiter.api.Test;

import com.academia.envios.config.EnviosProperties;
import com.academia.envios.config.EnviosProperties.TarifaCiudad;
import com.academia.envios.dominio.CiudadSinCobertura;

// Prueba unitaria: propiedades y reloj creados a mano, sin Spring
class CotizadorServiceTest {

    private static final ZoneId BOGOTA = ZoneId.of("America/Bogota");
    private final EnviosProperties propiedades = new EnviosProperties("Fontibón", 150, 3000, LocalTime.of(16, 30),
            Map.of("Cali", new TarifaCiudad(5100, Duration.ofDays(2))));

    private CotizadorService cotizadorA(int hora, int minuto) {
        var instante = ZonedDateTime.of(2026, 11, 25, hora, minuto, 0, 0, BOGOTA).toInstant();
        return new CotizadorService(propiedades, Clock.fixed(instante, BOGOTA));
    }

    @Test
    void antesDelCorteLaPromesaCuentaDesdeHoy() {
        var c = cotizadorA(10, 0).cotizar("Cali", 2, true);
        assertThat(c.valor()).isEqualTo(13_200);              // 5100 * 2 + 3000
        assertThat(c.entregaPrometida()).isEqualTo(LocalDate.of(2026, 11, 27));
    }

    @Test
    void despuesDelCorteLaPromesaCuentaDesdeManana() {
        assertThat(cotizadorA(16, 31).cotizar("Cali", 2, false).entregaPrometida())
                .isEqualTo(LocalDate.of(2026, 11, 28));
    }

    @Test
    void rechazaCiudadSinCoberturaYPesoExcesivo() {
        assertThatThrownBy(() -> cotizadorA(9, 0).cotizar("Leticia", 1, false))
                .isInstanceOf(CiudadSinCobertura.class).hasMessage("sin cobertura en Leticia");
        assertThatThrownBy(() -> cotizadorA(9, 0).cotizar("Cali", 151, false))
                .hasMessage("peso fuera de rango (0, 150.0] kg");
    }
}
```

```java
package com.academia.envios;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import com.academia.envios.config.EnviosProperties;
import com.academia.envios.servicio.RegistroService;

// El mismo código con dos perfiles distintos
class PerfilesTest {

    @Nested
    @SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
    class SinPerfil {
        @Autowired RegistroService registro;
        @Autowired EnviosProperties propiedades;

        @Test
        void noHayDatosDeDemostracion() {
            assertThat(registro.todas()).isEmpty();
            assertThat(propiedades.bodega()).isEqualTo("Bodega Fontibón");
        }
    }

    @Nested
    @SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
    @ActiveProfiles("local")
    class PerfilLocal {
        @Autowired RegistroService registro;
        @Autowired EnviosProperties propiedades;

        @Test
        void elGrupoActivaDevYDatosDemo() {
            assertThat(registro.todas()).hasSize(3);
            assertThat(propiedades.bodega()).isEqualTo("Bodega de pruebas (dev)");
        }
    }
}
```

```java
package com.academia.envios.ejercicios;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;

import com.academia.envios.Sb1Application;

// Ejercicio verificable 3.3: el perfil prod sin BODEGA_PRINCIPAL no arranca
class ProdSinVariableTest {

    @Test
    void prodSinVariableNoArranca() {
        var app = new SpringApplication(Sb1Application.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        app.setAdditionalProfiles("prod");
        Throwable error = org.assertj.core.api.Assertions.catchThrowable(app::run);
        assertThat(error).rootCause().hasMessageContaining("must not be blank");
        System.out.println("ProdSinVariableTest: " + error.getClass().getSimpleName());
    }
}
```

```text
$ ./gradlew test 2>&1 | grep -E 'PASSED|FAILED|BUILD|tests completed'
ArquitecturaTest > capas PASSED
ArquitecturaTest > dominioSinSpring PASSED
PerfilesTest > PerfilLocal > elGrupoActivaDevYDatosDemo() PASSED
PerfilesTest > SinPerfil > noHayDatosDeDemostracion() PASSED
EnviosPropertiesTest > sinCorchetesLaClavePierdeLaTilde() PASSED
EnviosPropertiesTest > unValorInvalidoImpideArrancar() PASSED
EnviosPropertiesTest > ligaTiposDeTextoADuracionHoraYMapa() PASSED
ProdSinVariableTest > prodSinVariableNoArranca() PASSED
CotizadorServiceTest > rechazaCiudadSinCoberturaYPesoExcesivo() PASSED
CotizadorServiceTest > despuesDelCorteLaPromesaCuentaDesdeManana() PASSED
CotizadorServiceTest > antesDelCorteLaPromesaCuentaDesdeHoy() PASSED
BUILD SUCCESSFUL in 22s
```

**La API en marcha** con `--spring.profiles.active=local` (madrugada del 26 de noviembre, antes del corte):

```text
$ curl -s 'localhost:8110/api/cotizaciones?ciudad=Medell%C3%ADn&pesoKg=3&urgente=true'; echo; curl -s -X POST 'localhost:8110/api/guias?ciudad=Cali&pesoKg=2'; echo; curl -s localhost:8110/api/guias | jq -c '[.[] | {numero, valor: .cotizacion.valor}]'; curl -s -w ' HTTP %{http_code}\n' 'localhost:8110/api/cotizaciones?ciudad=Leticia&pesoKg=1'; curl -s -w ' HTTP %{http_code}\n' 'localhost:8110/api/cotizaciones?ciudad=Cali&pesoKg=200'
{"ciudad":"Medellín","pesoKg":3.0,"urgente":true,"valor":17400,"entregaPrometida":"2026-11-28"}
{"numero":"EN-4474","cotizacion":{"ciudad":"Cali","pesoKg":2.0,"urgente":false,"valor":10200,"entregaPrometida":"2026-11-28"}}
[{"numero":"EN-4471","valor":10500},{"numero":"EN-4472","valor":7800},{"numero":"EN-4473","valor":20400},{"numero":"EN-4474","valor":10200}]
{"error":"sin cobertura en Leticia"} HTTP 400
{"error":"peso fuera de rango (0, 150.0] kg"} HTTP 400
```

El perfil `dev` activa el nivel `debug` del paquete, y el servicio deja una línea por cotización:

```text
2026-11-26T02:05:04.987-05:00 DEBUG 4927 --- [sb1] [           main] c.a.envios.servicio.CotizadorService     : cotización Bogotá 2.5 kg urgente=false -> 10500
2026-11-26T02:05:04.987-05:00 DEBUG 4927 --- [sb1] [           main] c.a.envios.servicio.CotizadorService     : cotización Medellín 1.0 kg urgente=true -> 7800
2026-11-26T02:05:04.987-05:00 DEBUG 4927 --- [sb1] [           main] c.a.envios.servicio.CotizadorService     : cotización Cali 4.0 kg urgente=false -> 20400
```

**Tabla de pruebas con evidencia real:**

| # | Requisito | Cómo se comprobó | Resultado |
|---|---|---|---|
| 1 | Números en configuración | `precedencia.sh` y `configprops` | recargo 4500 / 4000 según la fuente; cotización 8 700 / 8 200 |
| 2 | Validación al arrancar | `errores/validacion.yml`, `unValorInvalidoImpideArrancar` | `must not be blank`, `must be greater than or equal to 0`; `PASSED` |
| 3 | Claves con tilde | `/api/entorno`, `sinCorchetesLaClavePierdeLaTilde` | `["Bogotá","Medellín","Cali"]`; sin corchetes, `Bogot` |
| 4 | Perfil `local` | `perfil.sh`, `PerfilesTest` | 3 perfiles activos y `["EN-4471","EN-4472","EN-4473"]` |
| 5 | `prod` estricto | `perfil.sh --spring.profiles.active=prod` | sin variable no arranca; con variable, `/actuator/env` da `404` |
| 6 | Hora de corte | `CotizadorServiceTest` | 10:00 → 27 nov; 16:31 → 28 nov |
| 7 | Capas | `ArquitecturaTest` y `AtajoController` | `PASSED`; con el atajo, 3 violaciones con línea |
| 8 | Pruebas | `./gradlew test` | 11 `PASSED`, `BUILD SUCCESSFUL` |

En la salida de `curl`, Medellín a 3 kg urgente vale 3 × 4 800 + 3 000 = $17.400. La guía nueva es `EN-4474`
porque el perfil `local` ya había usado las tres primeras.

**Entregables:**
- El proyecto `sb1` con `./gradlew test` en verde (11 pruebas).
- La salida de `scripts/precedencia.sh` con y sin argumento, con una frase que explique por qué
  `/actuator/env/envios.recargo-urgente` y `/actuator/configprops` no coinciden.
- Una ciudad nueva (`"[Barranquilla]"`, $6.300 por kilo, promesa `3d`) agregada solo en `application.yml`, y la
  cotización que lo demuestra.
- Un perfil `qa` con su archivo `application-qa.yml` (otra bodega) y una prueba `@ActiveProfiles("qa")`.
- Una regla nueva de ArchUnit: las clases de `..web..` deben terminar en `Controller`.
