# Módulo 1: Inversión de Control (IoC), beans y configuración con perfiles

> **De dónde venimos:** En el [Módulo 0: Tu primera API Spring](/curso/spring-boot/0) dejaste listo en `~/labs/spring-boot/aurora-api`: *Proyecto vivo ~/labs/spring-boot/aurora-api creado y respondiendo tu primer mensaje JSON en http://localhost:8080/api/hola*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Inversión de Control (IoC), beans y configuración con perfiles**.

## Aprende construyendo

### Tema 1: Contenedor IoC e inyección de dependencias por constructor · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- explicar qué hace el contenedor IoC (`ApplicationContext`) al instanciar y conectar tus clases
- aplicar inyección por constructor con campos `private final` en lugar de `@Autowired` sobre campos
- probar un `@Service` con JUnit puro sin levantar Spring

> **Antes de empezar:** En Java puro tú hacías `new PedidoService(new CatalogoEnMemoria())`. Con **Inversión de Control (IoC)**, le dices a Spring qué clases son beans (`@Service`, `@Repository`) y él las crea e inyecta por ti.

> **Problema real:** Inyectar con `@Autowired` directo en campos privados (`@Autowired private CatalogoRepo repo;`) oculta dependencias obligatorias, impide usar `final` y te impide instanciar la clase fácilmente en pruebas unitarias.

> **En palabras sencillas:** La inyección por constructor es como declarar los ingredientes en la portada de una receta: el compilador te impide crear `CatalogoService` sin entregarle su repositorio, y cuando hay un solo constructor Spring lo inyecta automáticamente sin siquiera escribir `@Autowired`.

#### Cómo funciona

```mermaid
flowchart LR
  Ctx["ApplicationContext (Spring)"] -->|"crea bean"| Repo["@Repository CatalogoMemoria"]
  Repo -->|"inyecta en constructor"| Svc["@Service CatalogoService"]
  Svc -->|"inyecta en constructor"| Ctrl["@RestController CatalogoController"]
```

1. **Marcar estereotipos semánticos:** `@RestController` (borde HTTP), `@Service` (reglas de negocio), `@Repository` (acceso a datos).
2. **Declarar campos `private final`:** Garantiza inmutabilidad y dependencias obligatorias desde el nacimiento del bean.
3. **Omitir `@Autowired` con constructor único:** Spring inyecta automáticamente el único constructor público de la clase.

#### Glosario del tema
- **IoC (Inversión de Control):** Principio donde el contenedor de Spring crea y enlaza las dependencias en lugar de que cada clase haga `new` manualmente.
- **Bean singleton:** Alcance por defecto en Spring: existe una única instancia compartida del bean por `ApplicationContext`, por lo que los servicios deben ser sin estado mutable (*stateless*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/catalogo/CatalogoService.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/catalogo
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/catalogo/CatalogoService.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.catalogo;

import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Repository;
import org.springframework.stereotype.Service;

@Repository
class CatalogoRepositorio {
    private final Map<String, Long> precios = Map.of("CAF-001", 1490L, "TAZ-002", 2990L);
    Optional<Long> precioPorSku(String sku) { return Optional.ofNullable(precios.get(sku)); }
}

@Service
public class CatalogoService {
    private final CatalogoRepositorio repo;

    public CatalogoService(CatalogoRepositorio repo) {
        this.repo = repo;
    }

    public long obtenerPrecioCentavos(String sku) {
        return repo.precioPorSku(sku.trim().toUpperCase())
            .orElseThrow(() -> new IllegalArgumentException("SKU no encontrado: " + sku));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Al usar constructor único con `private final CatalogoRepositorio repo`, puedes probar `new CatalogoService(repo)` en JUnit sin arrancar Spring, y en ejecución Spring inyecta el bean automáticamente.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Guardar estado mutable de un usuario (como `private String clienteActual;`) como campo en un `@Service`: como el bean es *singleton*, dos peticiones HTTP simultáneas se sobrescribirían los datos entre sí.

> **Si algo falla:**
> - **`Parameter 0 of constructor required a bean of type ... that could not be found`:** Olvidaste anotar la clase colaboradora con `@Service`/`@Repository` o está fuera del paquete escaneado.

> **Dudas frecuentes:**
> - *¿Debo anotar `@Autowired` en el constructor?* No hace falta cuando la clase tiene un único constructor (recomendado desde Spring 4.3+).

#### Ejercicio verificable 1
¿Por qué un `@Service` en Spring Boot no debe guardar datos de una petición HTTP concreta en un campo mutable de instancia?

**Respuesta esperada:** Porque por defecto es un singleton compartido por todos los hilos/peticiones concurrentes

</details>

### Tema 2: Múltiples implementaciones (@Primary, @Qualifier) y @Bean explícitos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- resolver el error `expected single matching bean but found 2` con `@Primary` o `@Qualifier`
- registrar clases externas (como `Clock` o `HttpClient`) usando `@Configuration` + `@Bean`
- inyectar listas o mapas de estrategias (`Map<String, PoliticaEnvio>`) directamente desde el contenedor

> **Antes de empezar:** Cuando dos clases implementan la misma interfaz `Notificador` (`EmailNotificador` y `ConsolaNotificador`), Spring no adivina cuál inyectar y falla rápido al arrancar.

> **Problema real:** Añades una segunda implementación de una interfaz para pruebas o otro país y al arrancar Spring detiene el arranque con `NoUniqueBeanDefinitionException`.

> **En palabras sencillas:** `@Primary` elige la opción por defecto cuando nadie especifica preferencia; `@Qualifier("email")` pide explícitamente una implementación concreta por nombre; y `@Bean` registra objetos de terceros que no puedes anotar con `@Service`.

#### Cómo funciona

```mermaid
flowchart LR
  Int["interface Notificador"] --> B1["@Primary ConsolaNotificador"]
  Int --> B2["@Qualifier('smtp') SmtpNotificador"]
  Cfg["@Configuration"] -->|"@Bean"| Clk["Clock.systemUTC()"]
```

1. **Usar `@Configuration` + `@Bean` para librerías externas:** Por ejemplo `@Bean Clock clock() { return Clock.systemUTC(); }` facilita sustituir el reloj en pruebas.
2. **Desambiguar con `@Primary` o `@Qualifier`:** Evita ambigüedades explícitamente sin condicionales ocultos.
3. **Inyectar `Map<String, Interfaz>` para Strategy:** Spring llena el mapa automáticamente con nombre del bean -> instancia.

#### Glosario del tema
- **`@Bean`:** Método dentro de una clase `@Configuration` cuyo valor retornado se registra como bean en el contenedor.
- **`NoUniqueBeanDefinitionException`:** Excepción lanzada cuando Spring encuentra más de un bean candidato para un punto de inyección sin `@Primary` ni `@Qualifier`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/config/TiempoConfig.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/config
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/config/TiempoConfig.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.config;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class TiempoConfig {
    @Bean
    public Clock relojSistema() {
        return Clock.systemUTC();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Ahora cualquier servicio puede recibir `Clock` en su constructor (usando UTC real en producción y `Clock.fixed(...)` en pruebas unitarias).

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Anotar `@Bean` dentro de una clase normal sin `@Configuration` o intentar inyectar el mismo tipo dos veces sin `@Qualifier`.

> **Si algo falla:**
> - **`required a single bean, but 2 were found`:** Marca uno como `@Primary` o indica `@Qualifier("nombreBean")` en el parámetro del constructor.

> **Dudas frecuentes:**
> - *¿Qué nombre recibe un `@Bean`?* Por defecto el nombre exacto del método (`relojSistema`).

#### Ejercicio verificable 2
¿Qué anotación usas dentro de `@Configuration` para registrar como bean una clase de librería externa como `java.time.Clock`?

**Respuesta esperada:** @Bean

</details>

### Tema 3: Configuración limpia con application.yml y perfiles (dev, test, prod) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- organizar la configuración jerárquica en `src/main/resources/application.yml`
- separar ajustes locales (`dev`) de producción (`prod`) usando perfiles de Spring
- inyectar secretos desde variables de entorno (`${DB_PASSWORD}`) sin escribir contraseñas en Git

> **Antes de empezar:** Una misma aplicación compilada (el mismo JAR) debe poder correr en tu portátil contra H2/Docker local y en producción contra PostgreSQL real cambiando solo configuración externa.

> **Problema real:** Alguien deja la contraseña de producción en `application.properties`, hace `git push` y expone las credenciales de toda la empresa.

> **En palabras sencillas:** `application.yml` define los valores comunes seguros; `application-dev.yml` y `application-prod.yml` sobrescriben solo lo que cambia en cada entorno, y los secretos entran únicamente por variables de entorno `${...}`.

#### Cómo funciona

```mermaid
flowchart LR
  Base["application.yml (común)"] --> Merge["Entorno Spring"]
  Prof["SPRING_PROFILES_ACTIVE=prod -> application-prod.yml"] --> Merge
  Env["Variables de entorno (DB_PASS)"] --> Merge
```

1. **Usar YAML por claridad jerárquica:** Evita repetir prefijos largos como `spring.datasource...` en cada línea.
2. **Activar perfil externamente:** Arranca con `SPRING_PROFILES_ACTIVE=dev ./gradlew bootRun` sin editar archivos al cambiar de entorno.
3. **Nunca committear secretos:** Usa `${AURORA_API_KEY:clave-local-dev}` solo con fallback inofensivo en `dev`, y exige `${DB_PASSWORD}` sin fallback en `prod`.

#### Glosario del tema
- **Perfil (*Profile*):** Conjunto de configuración y beans que se activan solo cuando `spring.profiles.active` incluye ese nombre (`dev`, `prod`).
- **Configuración externalizada:** Práctica *12-Factor* de separar código inmutable de parámetros de entorno y secretos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/resources/application.yml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `SPRING_PROFILES_ACTIVE=dev ./gradlew bootRun --args="--server.port=8080"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/resources
```

**Paso 2 — Escribe `src/main/resources/application.yml`** dentro de `~/labs/spring-boot/aurora-api`:

```yaml
server:
  port: 8080
  shutdown: graceful

spring:
  application:
    name: aurora-api

aurora:
  iva-porcentaje: 19

---
spring:
  config:
    activate:
      on-profile: dev
logging:
  level:
    com.aurora.api: DEBUG
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
SPRING_PROFILES_ACTIVE=dev ./gradlew bootRun --args="--server.port=8080"
```

El separador `---` permite definir el bloque `dev` en el mismo archivo o en `application-dev.yml`. `server.shutdown: graceful` ya prepara el apagado limpio de peticiones en vuelo.

> **Salida esperada:**
> ```text
> The following 1 profile is active: "dev"
> Started AuroraApiApplication ...
> ```

> **Trampa común:** Mezclar tabuladores y espacios en YAML: YAML solo permite espacios (normalmente 2 por nivel) y falla al arrancar con `ScannerException` si pegas tabs.

> **Si algo falla:**
> - **`No active profile set, falling back to 1 default profile`:** Pasa `SPRING_PROFILES_ACTIVE=dev` o `--spring.profiles.active=dev`.

> **Dudas frecuentes:**
> - *¿Debo borrar `application.properties` al crear `application.yml`?* Sí, para evitar confusión sobre qué archivo tiene precedencia.

#### Ejercicio verificable 3
¿Qué variable de entorno estándar activa el perfil `prod` al ejecutar una aplicación Spring Boot?

**Respuesta esperada:** SPRING_PROFILES_ACTIVE=prod

</details>

> **Hacia dónde vamos:** Ya tienes listo *Servicio de catálogo inyectado por constructor con estereotipos claros y perfiles dev/prod en application.yml* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 2: Spring Web MVC y DTOs](/curso/spring-boot/2) continuaremos sobre estos mismos archivos para avanzar a **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457**.
