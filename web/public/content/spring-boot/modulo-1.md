# Módulo 1: Estructura de proyecto, starters y configuración tipada

Un proyecto Spring Boot sostenible en producción empieza por una base reproducible: versión estable de Boot y JDK, starters gestionados por el BOM, una sola estrategia clara para configuración (`application.properties` o `application.yml`), perfiles por entorno y separación de responsabilidades por capas. Este módulo te lleva desde cero absoluto hasta el control total del arranque y la precedencia de configuración.

## Objetivos del módulo

- Generar un proyecto Spring Boot reproducible declarando capacidades mediante starters del BOM oficial.
- Comprender la precedencia real de configuración y evitar conflictos silenciosos entre `.properties`, `.yml`, variables de entorno y argumentos CLI.
- Separar entornos mediante perfiles (`@Profile`, `application-{profile}.yml`) y vincular secretos o ajustes con `@ConfigurationProperties` tipado y validado.
- Organizar paquetes por capas o módulos de dominio sin acoplamiento circular.

## Prerrequisitos y base reproducible

Un proyecto típico actual combina **Java 21 LTS / Java 25 LTS** con **Spring Boot 3.5+ / 4.x** y el Maven Wrapper (`./mvnw`), que fija la versión exacta de Maven sin depender de la instalación local del equipo.

```bash
curl -fsSL -o /tmp/aurora-sb1.zip \
  -G 'https://start.spring.io/starter.zip' \
  -d type=maven-project -d language=java -d javaVersion=25 -d bootVersion=4.2.0 \
  -d groupId=com.aurora -d artifactId=aurora-sb1 -d dependencies=web
unzip -q /tmp/aurora-sb1.zip -d ~/labs/aurora-sb1
cd ~/labs/aurora-sb1
./mvnw test
```

```text
~/labs/aurora-sb1/
├── pom.xml
├── mvnw
├── src/main/java/com/aurora/aurora_sb1/
│   └── AuroraSb1Application.java
├── src/main/resources/application.properties
└── src/test/java/com/aurora/aurora_sb1/
    └── AuroraSb1ApplicationTests.java
```

## Aprende construyendo

### Tema 1: Spring Initializr, BOM y starters · Básico · 30 min

> **Problema real:** Acabas de crear un microservicio nuevo y pasas dos horas buscando qué versiones exactas de Jackson, Tomcat, Logback y Spring MVC no chocan entre sí con `NoSuchMethodError` en tiempo de ejecución.

> **Modelo mental:** Un starter es una "caja de herramientas curada" para una capacidad (por ejemplo, `web` o `validation`). Tú pides la caja, y el BOM de Spring Boot garantiza que todas las piezas internas encajan entre sí.

<details>
<summary>Capa 1: Versión esencial — Qué genera Initializr y qué aporta cada pieza</summary>

1. **Parent BOM (`spring-boot-starter-parent`)**: fija versiones probadas de cientos de librerías compatibles y configura plugins de compilación y empaquetado (`spring-boot-maven-plugin`).
2. **Starter web (`spring-boot-starter-webmvc` / `spring-boot-starter-web`)**: agrupa servidor embebido (Tomcat), Spring MVC, Jackson para JSON y logging.
3. **Starter de test**: incluye JUnit Jupiter, Mockito, AssertJ y soporte `@SpringBootTest`.
4. **Clase de arranque (`@SpringBootApplication`)**: combina `@SpringBootConfiguration`, `@EnableAutoConfiguration` y `@ComponentScan`.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.2.0</version>
    <relativePath/>
  </parent>
  <groupId>com.aurora</groupId>
  <artifactId>aurora-sb1</artifactId>
  <version>0.0.1-SNAPSHOT</version>
  <properties>
    <java.version>25</java.version>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>
```

```java
package com.aurora.aurora_sb1;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class AuroraSb1Application {
  public static void main(String[] args) {
    SpringApplication.run(AuroraSb1Application.class, args);
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Árbol de dependencias y exclusiones</summary>

Inspecciona siempre el classpath efectivo con `./mvnw dependency:tree` antes de añadir librerías manualmente:

```text
[INFO] +- org.springframework.boot:spring-boot-starter-webmvc:jar:4.2.0:compile
[INFO] |  +- org.springframework.boot:spring-boot-starter:jar:4.2.0:compile
[INFO] |  |  +- org.springframework.boot:spring-boot-starter-logging:jar:4.2.0:compile
[INFO] |  |  +- org.springframework.boot:spring-boot-starter-jackson:jar:4.2.0:compile
[INFO] |  |  \- org.springframework.boot:spring-boot-starter-tomcat:jar:4.2.0:compile
[INFO] |  \- org.springframework:spring-web:jar:7.1.0:compile
```

- **Nota de empaquetado Initializr vs Central**: algunas respuestas de metadatos etiquetan `4.2.0.RELEASE`, pero el artefacto publicado en Maven Central es `4.2.0`.
- **Autoconfiguración condicional**: el starter pone clases en el classpath; `@ConditionalOnClass` y `@ConditionalOnMissingBean` deciden qué beans se crean. Si tú registras tu propio `ObjectMapper`/`JsonMapper` o `TomcatServletWebServerFactory`, Spring Boot cede ante tu bean.

</details>

> **Trampa común:** Añadir dependencias con `<version>` fija a mano sin consultar el BOM. Rompe la alineación transitiva y provoca errores sutiles de binarios entre módulos de Spring.

#### Glosario del tema

- **BOM (Bill of Materials)**: manifiesto Maven que fija versiones compatibles para todo el ecosistema Spring.
- **Starter**: dependencia agregadora sin lógica de negocio que habilita una capacidad técnica y su autoconfiguración.
- **Maven Wrapper (`./mvnw`)**: script que descarga y ejecuta la versión exacta de Maven declarada en `.mvn/wrapper`.

#### Ejercicio verificable

Implementa un proyecto mínimo o inspecciona `./mvnw dependency:tree` para comprobar qué módulo aporta el servidor embebido y qué artefacto sustituye a Logback si decides usar Log4j2.

<details>
<summary>Ver solución comentada</summary>

Para reemplazar el servidor embebido o el logger, excluye el starter transitivo dentro del starter principal (por ejemplo `<exclusion><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-logging</artifactId></exclusion>`) y añade el starter alternativo (`spring-boot-starter-log4j2`) sin especificar `<version>`, heredando la versión curada del BOM.

</details>

---

### Tema 2: application.yml vs application.properties y precedencia · Básico · 30 min

> **Problema real:** Cambias `server.port=8081` en `application.yml`, reinicias la aplicación y el servicio sigue escuchando en `8080` sin ningún error en los logs.

> **Modelo mental:** La configuración en Spring Boot funciona como una pila de transparencias: la capa superior tapa a las inferiores para la misma clave (`argumentos CLI > variables de entorno > application.properties > application.yml > defaults`).

<details>
<summary>Capa 1: Versión esencial — Diferencias prácticas y ejemplo limpio</summary>

`application.properties` utiliza pares planos `clave=valor`. Es directo cuando tienes pocas claves. `application.yml` agrupa claves por indentación jerárquica, evita repetir prefijos largos y expresa listas de forma limpia.

**`src/main/resources/application.properties`:**

```properties
spring.application.name=aurora-sb1
server.port=8080
academia.banner=Hola
```

**`src/main/resources/application.yml`:**

```yaml
spring:
  application:
    name: aurora-sb1
server:
  port: 8081
academia:
  banner: Hola
```

**Regla operativa:** elige UN formato por proyecto (preferiblemente `.yml` cuando crece la configuración) y evita definir la misma clave en ambos archivos.

</details>

<details>
<summary>Capa 2: Profundización profesional — Precedencia, binding tipado y logs de arranque</summary>

Orden simplificado de mayor a menor prioridad en el `Environment` de Spring Boot:

1. Argumentos de línea de comandos (`--server.port=9090`).
2. Variables de entorno del SO (`SERVER_PORT=9090`).
3. Ficheros específicos de perfil externos al JAR (`./config/application-prod.yml`).
4. Ficheros específicos de perfil en classpath (`application-dev.yml`).
5. `application.properties` / `application.yml` base (cuando coexisten en el mismo directorio, `.properties` gana a `.yml`).

```bash
./mvnw -q spring-boot:run -Dspring-boot.run.arguments=--server.port=8081
```

Para evitar dispersar `@Value("${...}")` sin validación, enlaza grupos de propiedades con `@ConfigurationProperties` inmutable y Bean Validation:

```java
@Validated
@ConfigurationProperties(prefix = "academia")
public record AcademiaProps(
    @NotBlank String banner,
    @Min(1) int maxIntentos
) {}
```

Si falta `academia.banner` al arrancar, la aplicación falla rápido con diagnóstico claro en vez de explotar diez minutos después con un `NullPointerException`.

</details>

> **Trampa común:** Coexistir `application.properties` y `application.yml` en `src/main/resources` editando la misma clave en `.yml`: Spring carga `.properties` por encima de `.yml` y tu cambio en `.yml` queda ignorado silenciosamente.

#### Glosario del tema

- **`Environment`**: abstracción central de Spring que unifica `PropertySources` (archivos, entorno, CLI) y perfiles activos.
- **`@ConfigurationProperties`**: enlace fuertemente tipado de un prefijo de propiedades hacia un `record` o clase Java validable en arranque.
- **Relaxed binding**: conversión automática entre estilos (`SERVER_PORT`, `server.port`, `server-port`).

#### Ejercicio verificable

Simula la resolución de precedencia en Java puro y verifica qué fuente gana cuando están presentes `CLI`, `ENV` y `YAML`.

```java
public class ConfigPrecedence {
  static String resolvePort(String cli, String env, String props, String yml) {
    if (cli != null) return cli;
    if (env != null) return env;
    if (props != null) return props;
    return yml != null ? yml : "8080";
  }

  public static void main(String[] args) {
    System.out.println(resolvePort(null, "9090", "8080", "8081"));
    System.out.println(resolvePort("9100", "9090", "8080", "8081"));
  }
}
```

<details>
<summary>Ver solución comentada</summary>

`javac ConfigPrecedence.java && java ConfigPrecedence` imprime `9090` (variable de entorno prevalece sobre ficheros `.properties`/`.yml`) y luego `9100` (el argumento CLI gana a todo). En producción nunca hardcodees secretos ni puertos fijos dentro del código fuente; inyéctalos por entorno o archivo externo.

</details>

---

### Tema 3: Perfiles por entorno y arquitectura por capas · Intermedio · 35 min

> **Problema real:** Un desarrollador ejecuta pruebas locales contra la base de datos de staging porque las credenciales estaban escritas en `application.yml` por defecto y el perfil local nunca se activó.

> **Modelo mental:** Los perfiles son "modos de operación" activados desde fuera del binario (`SPRING_PROFILES_ACTIVE=prod`), mientras que las capas son "fronteras de código" donde el dominio nunca importa detalles de HTTP ni SQL.

<details>
<summary>Capa 1: Versión esencial — Perfiles limpios y activación externa</summary>

`application-dev.yml` sobrescribe únicamente lo que cambia en desarrollo local:

```yaml
server:
  port: 8081
academia:
  banner: HolaDev
```

Activa el perfil desde línea de comandos o variable de entorno:

```bash
SPRING_PROFILES_ACTIVE=dev ./mvnw spring-boot:run
```

O restringe beans concretos mediante anotación:

```java
@Service
@Profile("dev")
public class NotificadorConsola implements Notificador { ... }
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Separación de paquetes y reglas de dependencia</summary>

Organiza el código por responsabilidad (o por módulo de negocio con estas mismas capas internas):

```text
src/main/java/com/aurora/aurora_sb1/
├── AuroraSb1Application.java
├── api/          Controladores REST, DTOs de entrada/salida, Advice HTTP
├── application/  Casos de uso, orquestación transaccional, puertos
├── dominio/      Entidades ricas, reglas invariantes, interfaces puras
├── infra/        Adaptadores JPA, clientes HTTP, productores Kafka
└── config/       Beans transversales y @ConfigurationProperties
```

Regla de oro de dependencias: `api -> application -> dominio <- infra`. Ninguna clase de `dominio` debe importar `jakarta.servlet`, `@RestController` o `@Entity` si buscas reglas de negocio testables en milisegundos sin contenedor.

</details>

> **Trampa común:** Escribir `spring.profiles.active=dev` dentro del propio `application.yml` empacado en el JAR y olvidarlo en producción. El perfil activo debe inyectarlo el entorno de despliegue.

#### Glosario del tema

- **`@Profile`**: condición que registra un bean solo cuando el perfil indicado está activo (o ausente con `!prod`).
- **Capa de aplicación**: orquesta transacciones y coordina repositorios sin mezclar protocolos HTTP.
- **Inversión de dependencias en capas**: el dominio define interfaces (puertos) y `infra` las implementa (adaptadores).

#### Ejercicio verificable

Comprueba un `SpringBootTest` que valide con `@ActiveProfiles("test")` o `MockEnvironment` que un bean condicional cambia entre `dev` y `prod`.

<details>
<summary>Ver solución comentada</summary>

Usa `Assert.isTrue` o `ApplicationContextRunner` (incluido en `spring-boot-test`) para probar configuración condicional sin levantar Tomcat completo: `.withPropertyValues("spring.profiles.active=dev").run(ctx -> assertThat(ctx).hasSingleBean(NotificadorConsola.class))`.

</details>

---

## Errores comunes y diagnóstico rápido

| Síntoma | Causa probable | Diagnóstico | Corrección |
|---|---|---|---|
| La app arranca en puerto distinto al de `.yml` | `application.properties` o variable `SERVER_PORT` prevalece | Revisar `Environment` / endpoint `/actuator/env` | Consolidar en un único archivo base y revisar env vars |
| `Could not resolve placeholder` | Falta propiedad obligatoria para el perfil activo | Leer stack trace inicial de Spring | Definir propiedad en entorno o valor default controlado |
| `Unknown dependency` en Initializr | ID incorrecto para versión actual de Boot | Consultar `start.spring.io/metadata/client` | Usar artefacto gestionado en `pom.xml` |

## Cierre del módulo

Una base Spring Boot profesional se sostiene en tres decisiones tempranas: dependencias gestionadas exclusivamente por el BOM, configuración tipada con precedencia predecible desde el entorno y una estructura de capas que aísla la lógica de negocio del transporte HTTP y la persistencia.
