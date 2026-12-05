# Módulo 2: API REST con Spring MVC

**Entorno comprobado para esta edición (2026-11-26):** Linux x86_64 (Ubuntu 24.04, 2 núcleos, máquina compartida),
OpenJDK 25.0.5.1, Gradle 9.9.2, Spring Boot 4.2.0, Spring Framework 7.1.0, Jackson 3.1.8 (y Jackson 2.21.8 solo
para comparar), Hibernate Validator 9.1.6.Final, Lombok 1.18.48, MapStruct 1.6.3 y springdoc-openapi 3.2.1. Todo se
ejecutó en `~/labs/spring/sb2`: la API en el puerto 8120 consultada con `curl` y `jq`, 8 pruebas con MockMvc, dos
errores de compilación provocados a propósito y un contrato OpenAPI guardado como instantánea. Límite honesto:
springdoc no está en el catálogo de Initializr para Spring Boot 4.2; se agregó a mano desde Maven Central, y su
versión 3.2.1 declara compilarse contra Spring Boot 4.2.0. Las fechas `creadoEn` reflejan el reloj del momento.

Una API REST es un contrato: la forma de cada petición y respuesta, los códigos HTTP y los errores. El contrato lo
leen otros equipos, aplicaciones móviles y socios. Si cambia sin aviso, alguien se rompe; si expone de más, alguien
lee lo que no debía. Este módulo construye la API de envíos con esa mentalidad.

Las piezas son las de cualquier API de producción en Spring: DTOs, Bean Validation, `ProblemDetail`, mapeo con
MapStruct, documentación OpenAPI verificada con una prueba, paginación con límites, JSON con Jackson 3 y el
versionado nativo de Spring Framework 7.

**Al terminar este módulo podrás:**
- separar el modelo interno de los DTOs de entrada y salida, y explicar qué ataques evita esa separación;
- validar cuerpos, rutas y parámetros con Bean Validation y responder `201` con `Location`;
- centralizar los errores en un `@RestControllerAdvice` con respuestas RFC 9457 (`application/problem+json`);
- generar mapeadores con MapStruct y Lombok, y hacer que un campo sin mapear sea un error de compilación;
- publicar el contrato OpenAPI con springdoc y protegerlo con una prueba de instantánea;
- paginar con un límite explícito, conocer los valores por defecto de Jackson 3 y versionar rutas con `API-Version`.

**Esquema del módulo:**
1. Por qué DTOs en vez de entidades directamente.
2. Validación con Bean Validation y `ResponseEntity`.
3. Manejo centralizado de errores con `@ControllerAdvice`.
4. Lombok y MapStruct sin exponer datos internos.
5. OpenAPI con springdoc: el contrato como prueba.
6. Paginación HTTP con validación y un límite de recursos explícito.
7. JSON con Jackson 3: `JsonMapper`, fechas y valores por defecto nuevos.
8. Versionado de API nativo de Spring Framework 7.
9. Proyecto 02: la API de envíos completa.

**Qué necesitas saber antes:** inyección por constructor (Módulo 0, Tema 2); proxies (Módulo 0, Tema 5);
`application.yml` y `@ConfigurationProperties` (Módulo 1, Tema 2); capas (Módulo 1, Tema 3); `record` (Java, Módulo
1, Tema 5); serialización con Jackson 2 (Java, Módulo 6, Tema 2); `BigDecimal` (Java, Módulo 19, Tema 3);
anotaciones (Java, Módulo 19, Tema 1); MockMvc y JUnit (Java, Módulo 9, Tema 1). Del protocolo HTTP necesitas
métodos, códigos de estado y cabeceras.

**Qué no se repite:** cómo arranca el contenedor ni cómo se configuran propiedades (Módulos 0 y 1), la persistencia
real (el repositorio es en memoria; el Módulo 3 lo cambia por PostgreSQL) y la seguridad de la API (Módulo 5).

**Prepara el proyecto:**

```text
$ cd ~/labs/spring
$ curl -s https://start.spring.io/starter.zip -d type=gradle-project-kotlin -d language=java -d bootVersion=4.2.0 -d javaVersion=25 -d groupId=com.academia -d artifactId=sb2 -d name=sb2 -d packageName=com.academia.envios -d dependencies=web,validation,actuator,lombok -o sb2.zip && unzip -q -o sb2.zip -d sb2 && rm sb2.zip && grep -E 'lombok|compileOnly|annotationProcessor|configurations|extendsFrom' -A0 sb2/build.gradle.kts
	compileOnly("org.projectlombok:lombok")
	annotationProcessor("org.projectlombok:lombok")
--
	testCompileOnly("org.projectlombok:lombok")
--
	testAnnotationProcessor("org.projectlombok:lombok")
```

Initializr agrega Lombok con `compileOnly` y `annotationProcessor`. El laboratorio suma springdoc, MapStruct y el
puente entre Lombok y MapStruct, y queda así:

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

val mapstructVersion = "1.6.3"

dependencies {
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	// OpenAPI (Tema 5): Initializr no lo ofrece para Boot 4.2; la versión 3.2.1 se compiló contra Boot 4.2.0
	implementation("org.springdoc:springdoc-openapi-starter-webmvc-ui:3.2.1")
	// MapStruct (Tema 4): genera los mapeadores en tiempo de compilación
	implementation("org.mapstruct:mapstruct:$mapstructVersion")
	compileOnly("org.projectlombok:lombok")
	// el ORDEN importa: Lombok genera getters, el puente se los muestra a MapStruct y MapStruct genera el mapeador
	annotationProcessor("org.projectlombok:lombok")
	annotationProcessor("org.projectlombok:lombok-mapstruct-binding:0.2.0")
	annotationProcessor("org.mapstruct:mapstruct-processor:$mapstructVersion")
	testImplementation("org.springframework.boot:spring-boot-starter-actuator-test")
	testImplementation("org.springframework.boot:spring-boot-starter-validation-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
	testCompileOnly("org.projectlombok:lombok")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
	testAnnotationProcessor("org.projectlombok:lombok")
}

tasks.withType<JavaCompile> {
	// MapStruct: beans de Spring y error de compilación si un campo de destino queda sin mapear
	options.compilerArgs.addAll(listOf("-Amapstruct.defaultComponentModel=spring",
		"-Amapstruct.unmappedTargetPolicy=ERROR"))
}

tasks.withType<Test> {
	useJUnitPlatform()
	testLogging { events("passed", "failed") }
}

tasks.register<JavaExec>("demo") {
	group = "aplicación"
	description = "Ejecuta una clase de demostración: -Pclase=<nombre completo>"
	classpath = sourceSets["main"].runtimeClasspath
	mainClass = providers.gradleProperty("clase")
}
```

```yaml
spring:
  application:
    name: sb2
  mvc:
    # Errores con el formato estándar RFC 9457 (application/problem+json)
    problemdetails:
      enabled: true
    # Versionado de API (Spring Framework 7): la versión llega en la cabecera API-Version
    apiversion:
      use:
        header: API-Version
      supported: 1.0, 2.0, 2.1
      default: 1.0
server:
  port: 8120
springdoc:
  # el antipatrón del Tema 1 no forma parte del contrato público
  paths-to-exclude: /api/v0/**
```

La estructura del laboratorio:

```text
sb2/
├── peticiones/          cuerpos JSON para curl y para las pruebas
├── scripts/versiones.sh (Tema 8)
├── comparacion/         Jackson2Defaults.java (Tema 7)
├── errores/             la versión del mapeador sin @Named (Tema 4)
└── src/main/java/com/academia/
    ├── demos/           JacksonDemo
    └── envios/          config, dominio, dto, mapeo, repositorio, servicio, web
```

Para seguir los temas, arranca la aplicación en otra terminal con `./gradlew bootRun` (o
`java -jar build/libs/sb2-0.0.1-SNAPSHOT.jar` después de `./gradlew bootJar`). Al arrancar carga 57 envíos de
ejemplo, `EN-4401` a `EN-4457`.

## Aprende construyendo

### Tema 1: Por qué DTOs en vez de entidades directamente · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- reconocer qué datos internos se filtran cuando un controlador devuelve el modelo interno;
- reproducir un ataque de asignación masiva y explicar por qué funciona;
- diseñar un DTO de entrada y uno de salida con `record` para el mismo recurso;
- decidir qué campos asigna el cliente y cuáles asigna el servidor.

**Conceptos clave:** DTO, modelo interno, sobreexposición de datos, asignación masiva, DTO de entrada, DTO de salida

#### El problema
La primera versión de la API devolvía el objeto `Envio` tal cual y lo recibía tal cual en el `POST`. Era rápido de
escribir. Un mes después, un socio comercial preguntó por qué podía ver «lo que nos cobra el transportador» y las
notas de servicio al cliente. Y un cliente marcó su propio envío como `ENTREGADO` con costo `0` enviando un JSON a
mano. ¿Qué hay que cambiar para que el cliente solo vea y solo envíe lo que le corresponde?

#### Glosario del tema

**DTO**
- **Definición técnica:** *Data Transfer Object*: objeto sin lógica cuyo único fin es transportar datos a través de un límite, aquí el límite HTTP; su forma es parte del contrato de la API.
- **En palabras sencillas:** el formulario que le das al cliente, distinto del expediente completo que guardas en la oficina.
- **Dónde se rompe la comparación:** un formulario se llena a mano; un DTO lo llena Jackson desde JSON y Bean Validation lo revisa.
- **Ejemplo:** `CrearEnvioRequest` y `EnvioResponse`, ambos `record`.
- **Error típico:** reutilizar el mismo DTO para entrada y salida: el campo `estado` termina aceptándose en el `POST`.

**modelo interno**
- **Definición técnica:** la clase con la que el servidor representa el concepto del negocio, incluidos datos técnicos y reservados; en el Módulo 4 será una entidad JPA.
- **En palabras sencillas:** el expediente completo del envío, con anotaciones internas.
- **Dónde se rompe la comparación:** el expediente cambia con el negocio; el formulario publicado no debería cambiar sin aviso.
- **Ejemplo:** `Envio`, con `id`, `costoInterno` y `notasInternas`.
- **Error típico:** agregar un campo al modelo y que aparezca solo en la API pública sin que nadie lo decidiera.

**sobreexposición de datos**
- **Definición técnica:** vulnerabilidad en la que la API devuelve propiedades que el cliente no necesita ni debe ver (OWASP API Security Top 10, categoría *Broken Object Property Level Authorization*).
- **En palabras sencillas:** entregar el expediente cuando te pidieron el comprobante.
- **Dónde se rompe la comparación:** que la aplicación móvil «no muestre» el campo no protege nada: el JSON viaja completo.
- **Ejemplo:** `GET /api/v0/envios/EN-4401` devuelve `"costoInterno": 6000` y una nota interna.
- **Error típico:** esconder el campo en la interfaz y dejarlo en la respuesta.

**asignación masiva**
- **Definición técnica:** vulnerabilidad en la que el servidor copia todos los campos de la petición a su modelo, incluidos los que el cliente no debería controlar (también llamada *mass assignment*).
- **En palabras sencillas:** dejar que el cliente llene también las casillas «para uso de la oficina».
- **Dónde se rompe la comparación:** el cliente no necesita ver la casilla para llenarla; le basta adivinar su nombre.
- **Ejemplo:** un `POST` con `"estado": "ENTREGADO"` y `"costoInterno": 0` queda guardado.
- **Error típico:** «validar» solo los campos que el formulario web envía, olvidando que cualquiera puede mandar JSON con `curl`.

**DTO de entrada**
- **Definición técnica:** DTO que define exactamente qué puede enviar el cliente en una operación, con sus restricciones de validación.
- **En palabras sencillas:** el formulario en blanco, con solo las casillas que el cliente puede llenar.
- **Dónde se rompe la comparación:** los campos extra del JSON no dan error por defecto en Spring Boot: simplemente se ignoran.
- **Ejemplo:** `CrearEnvioRequest(remitente, destinatario, ciudadDestino, pesoKg, valorDeclarado)`.
- **Error típico:** incluir el número de guía en la entrada: el servidor es quien lo asigna.

**DTO de salida**
- **Definición técnica:** DTO que define exactamente qué devuelve la API, a menudo con datos transformados (enmascarados, calculados, renombrados).
- **En palabras sencillas:** el comprobante que se entrega, con solo lo que el cliente necesita.
- **Dónde se rompe la comparación:** puede tener campos que el modelo no tiene, como `telefonoEnmascarado`.
- **Ejemplo:** `EnvioResponse` con `telefonoEnmascarado` (`*******001`) y sin `id`.
- **Error típico:** devolver el teléfono completo «porque es del mismo cliente»: la respuesta también la ven proxies, registros y cachés.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

En una oficina de envíos, el expediente de cada paquete tiene de todo. Está lo que el cliente declaró y lo que la
empresa paga al transportador. También están las notas de servicio al cliente y el estado real. Nadie le entrega
ese expediente al cliente: le entrega un comprobante. Y cuando el cliente llega, llena un formulario con casillas
limitadas.

Una API que devuelve su **modelo interno** entrega el expediente. Eso es **sobreexposición de datos**. Una API que
recibe el modelo interno deja que el cliente llene también las casillas de la oficina. Eso es **asignación masiva**.

Los **DTO** son el comprobante y el formulario. Un **DTO de salida** decide qué se muestra. Un **DTO de entrada**
decide qué se acepta. Ninguno de los dos depende de cómo guardes los datos por dentro.

En la API de envíos, el `GET` público deja de mostrar el costo y las notas, y el `POST` deja de aceptar el estado y
el número de guía. Los asigna el servidor.

##### 2. Definición formal y vocabulario

Un **DTO** es un objeto de transporte. En Java moderno, un `record` es la forma natural: inmutable, con
constructor canónico y sin lógica. Jackson 3 sabe leer y escribir `record` sin configuración.

El **modelo interno** puede tener otra forma. Aquí `Envio` es una clase mutable con Lombok. En el Módulo 4 será una
entidad JPA con relaciones y carga perezosa, que serializada directamente causa problemas adicionales.

La **sobreexposición de datos** y la **asignación masiva** aparecen en la lista OWASP API Security Top 10 2023, en
la categoría *Broken Object Property Level Authorization*. La defensa recomendada es la misma para ambas: listas
explícitas de lo que se devuelve y de lo que se acepta.

El **DTO de entrada** y el **DTO de salida** son tipos distintos aunque se parezcan. El de entrada lleva
restricciones de validación (Tema 2). El de salida lleva datos ya transformados. Entre ellos y el modelo hay un
mapeo, que el Tema 4 automatiza con MapStruct.

##### 3. Cómo funciona por dentro, paso a paso

Cuando el controlador del antipatrón recibe `@RequestBody Envio envio`, Spring MVC hace esto:

1. El `DispatcherServlet` elige el método por ruta y verbo, y le pide a un `HandlerMethodArgumentResolver` el valor
   del parámetro.
2. `RequestResponseBodyMethodProcessor` busca un `HttpMessageConverter` para `application/json`. Encuentra el de
   Jackson 3.
3. Jackson crea un `Envio` con el constructor sin argumentos de Lombok y llama a **cada** *setter* cuyo nombre
   aparezca en el JSON. `setEstado`, `setCostoInterno` y `setId` incluidos.
4. El método guarda el objeto. El cliente acaba de escribir en campos que solo el servidor debía tocar.

```mermaid
flowchart LR
  subgraph Antipatron["/api/v0: el modelo interno en el límite HTTP"]
    J1["JSON del cliente con estado y costoInterno"] --> E1["Envio: Jackson llama todos los setters"]
    E1 --> R1["repositorio guarda ENTREGADO y costo 0"]
    R1 --> S1["respuesta con id, costo y notas"]
  end
  subgraph ConDTO["/api/envios: DTOs en el límite"]
    J2["JSON con campos extra"] --> D2["CrearEnvioRequest: solo 5 campos"]
    D2 --> M2["mapeo: el servidor asigna guía, estado y costo"]
    M2 --> E2["Envio interno"]
    E2 --> O2["EnvioResponse: sin id, costo ni notas"]
  end
```

Con el DTO de entrada, el paso 3 cambia. Jackson construye `CrearEnvioRequest` con su constructor canónico. Los
campos `estado` y `costoInterno` del JSON no tienen componente que los reciba, y Spring Boot configura Jackson para
ignorar propiedades desconocidas. Nunca llegan al modelo.

A la salida pasa lo inverso. El controlador devuelve `EnvioResponse`, y Jackson serializa sus componentes. El
modelo interno nunca llega al convertidor, así que agregar un campo a `Envio` no cambia la API.

##### 4. Reglas, variantes y casos límite

Las propiedades desconocidas se ignoran por defecto con el `JsonMapper` de Spring Boot 4.2. Si quieres que un campo
extra sea un error (`400`), activa `spring.jackson.deserialization.fail-on-unknown-properties=true`. Ignorar es más
tolerante con clientes nuevos; fallar detecta errores de escritura antes.

`@JsonIgnore` sobre un campo del modelo «arregla» la salida, pero ata el modelo al formato JSON. Si mañana hay dos
vistas del mismo envío (cliente y operador), una anotación no alcanza. Por eso se prefieren DTOs distintos.

Un DTO de salida no tiene que ser una copia del modelo. Puede renombrar (`destinatarioNombre` → `destinatario`),
calcular (`telefonoEnmascarado`) u omitir. Lo que no debe hacer es incluir algo «por si acaso».

El `id` interno es un caso especial. Un número secuencial expuesto permite adivinar cuántos envíos hay y probar
identificadores vecinos. Por eso la API usa el número de guía como identificador público.

Separar DTOs no reemplaza la autorización. Que un usuario no pueda modificar el estado vía DTO no significa que
pueda leer cualquier envío. Eso se resuelve en el Módulo 5.

##### 5. Relación con lo que ya sabes y lo que viene

En Java, Módulo 1, Tema 5 viste que un `record` es un portador inmutable de datos: exactamente lo que necesita un
DTO. En el Módulo 1, Tema 3 separaste capas; los DTOs son la frontera de la capa web.

En Java, Módulo 6, Tema 2 serializaste con Jackson 2. Aquí es Jackson 3, que Spring Boot 4 trae por defecto. El
Tema 7 detalla qué cambió.

El Tema 2 agrega validación al DTO de entrada. El Tema 4 elimina el código de copia con MapStruct. En el Módulo 4,
cuando `Envio` sea una entidad JPA, devolverla directamente agregaría otro problema: cargar relaciones perezosas al
serializar.

#### Problema resuelto 1.1
Compara las dos versiones de la API: la que expone el modelo (`/api/v0/envios`) y la que usa DTOs
(`/api/envios`). Reproduce la fuga de datos y la asignación masiva, y comprueba que los DTOs las evitan.

**Razonamiento:**
1. El modelo interno tiene tres campos que el cliente no debe ver: `id`, `costoInterno` y `notasInternas`.
2. El DTO de salida lista lo que sí se muestra y enmascara el teléfono.
3. El DTO de entrada lista lo que el cliente puede enviar; el servidor asigna guía, estado, costo y fecha.
4. Para el ataque basta un JSON escrito a mano con los campos «de oficina».

```java
package com.academia.envios.dominio;

import java.math.BigDecimal;
import java.time.Instant;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// Modelo INTERNO del envío. Tiene datos que el cliente nunca debe ver ni poder cambiar.
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Envio {

    private Long id;                     // clave técnica interna
    private String numeroGuia;
    private String remitente;
    private String destinatarioNombre;
    private String destinatarioTelefono;
    private String direccion;
    private String ciudadDestino;
    private double pesoKg;
    private BigDecimal valorDeclarado;
    private BigDecimal costoInterno;     // lo que nos cobra el transportador: dato comercial reservado
    private String notasInternas;        // comentarios del equipo de operaciones
    private EstadoEnvio estado;
    private Instant creadoEn;
}
```

```java
package com.academia.envios.web;

import java.time.Instant;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.academia.envios.dominio.Envio;
import com.academia.envios.repositorio.RepositorioEnvios;
import com.academia.envios.servicio.EnvioService;

// ANTIPATRÓN (Tema 1): la entidad interna entra y sale tal cual por HTTP. Solo para comparar.
@RestController
@RequestMapping("/api/v0/envios")
public class EnvioEntidadController {

    private final EnvioService servicio;
    private final RepositorioEnvios repositorio;

    public EnvioEntidadController(EnvioService servicio, RepositorioEnvios repositorio) {
        this.servicio = servicio;
        this.repositorio = repositorio;
    }

    @GetMapping("/{numeroGuia}")
    Envio consultar(@PathVariable String numeroGuia) {
        return servicio.entidad(numeroGuia);
    }

    @PostMapping
    Envio crear(@RequestBody Envio envio) {
        envio.setCreadoEn(Instant.now());
        return repositorio.guardar(envio); // lo que mande el cliente queda guardado, incluido estado y costo
    }
}
```

```java
package com.academia.envios.dto;

import java.math.BigDecimal;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

// Lo ÚNICO que el cliente puede enviar para crear un envío. Sin id, sin estado, sin costo interno.
public record CrearEnvioRequest(
        @NotBlank @Size(max = 80) String remitente,
        @NotNull @Valid DestinatarioDto destinatario,
        @NotBlank @Size(max = 40) String ciudadDestino,
        @DecimalMin(value = "0.1") @DecimalMax(value = "150") double pesoKg,
        @NotNull @PositiveOrZero @Digits(integer = 10, fraction = 0) BigDecimal valorDeclarado) {

    public record DestinatarioDto(
            @NotBlank @Size(max = 80) String nombre,
            @NotBlank @Pattern(regexp = "3\\d{9}", message = "debe ser un celular colombiano de 10 dígitos que empieza por 3")
            String telefono,
            @NotBlank @Size(max = 120) String direccion) {
    }
}
```

```java
package com.academia.envios.dto;

import java.math.BigDecimal;
import java.time.Instant;

import com.academia.envios.dominio.EstadoEnvio;

// Lo que el cliente ve de un envío. Ni id interno, ni costo, ni notas.
public record EnvioResponse(
        String numeroGuia,
        String remitente,
        String destinatario,
        String telefonoEnmascarado,
        String ciudadDestino,
        double pesoKg,
        BigDecimal valorDeclarado,
        EstadoEnvio estado,
        Instant creadoEn) {
}
```

La fuga, con la aplicación recién arrancada:

```text
$ curl -s localhost:8120/api/v0/envios/EN-4401 | jq .
{
  "id": 1,
  "numeroGuia": "EN-4401",
  "remitente": "Tienda Aurora",
  "destinatarioNombre": "Cliente 1",
  "destinatarioTelefono": "3100000001",
  "direccion": "Calle 1 # 10-20",
  "ciudadDestino": "Medellín",
  "pesoKg": 2.0,
  "valorDeclarado": 100000,
  "costoInterno": 6000,
  "notasInternas": "cliente reclamó dos veces; ofrecer descuento",
  "estado": "EN_RUTA",
  "creadoEn": "2026-11-20T16:00:00Z"
}
```

La misma guía por la API con DTO:

```text
$ curl -s localhost:8120/api/envios/EN-4401 | jq .
{
  "numeroGuia": "EN-4401",
  "remitente": "Tienda Aurora",
  "destinatario": "Cliente 1",
  "telefonoEnmascarado": "*******001",
  "ciudadDestino": "Medellín",
  "pesoKg": 2.0,
  "valorDeclarado": 100000,
  "estado": "EN_RUTA",
  "creadoEn": "2026-11-20T16:00:00Z"
}
```

El ataque de asignación masiva contra `/api/v0`, con `peticiones/entidad-maliciosa.json`:

```json
{
  "id": 1,
  "numeroGuia": "EN-4401",
  "remitente": "Tienda Aurora",
  "destinatarioNombre": "Cliente 1",
  "ciudadDestino": "Bogotá",
  "pesoKg": 2,
  "valorDeclarado": 100000,
  "costoInterno": 0,
  "estado": "ENTREGADO"
}
```

```text
$ curl -s -X POST localhost:8120/api/v0/envios -H 'Content-Type: application/json' -d @peticiones/entidad-maliciosa.json | jq -c '{id, numeroGuia, estado, costoInterno, notasInternas}'
{"id":1,"numeroGuia":"EN-4401","estado":"ENTREGADO","costoInterno":0,"notasInternas":null}
```

```text
$ curl -s localhost:8120/api/v0/envios/EN-4401 | jq -c '{numeroGuia, estado, costoInterno, notasInternas, destinatarioTelefono}'
{"numeroGuia":"EN-4401","estado":"ENTREGADO","costoInterno":0,"notasInternas":null,"destinatarioTelefono":null}
```

El mismo intento contra la API con DTO (`peticiones/con-campos-extra.json` trae `"estado": "ENTREGADO"` y
`"costoInterno": 0`):

```text
$ curl -s -X POST localhost:8120/api/envios -H 'Content-Type: application/json' -d @peticiones/con-campos-extra.json | jq -c '{numeroGuia, estado}'
{"numeroGuia":"EN-5001","estado":"CREADO"}
```

**Explicación por partes.**
- **Fuga:** el `GET` del antipatrón muestra el costo que paga la empresa (6000), la nota «cliente reclamó dos veces;
  ofrecer descuento» y el teléfono completo.
- **DTO:** la misma guía muestra 9 campos, ninguno reservado, y el teléfono como `*******001`.
- **Asignación masiva:** el `POST` reemplazó la guía `EN-4401` existente: estado `ENTREGADO`, costo `0`, y el
  teléfono y la nota desaparecieron porque el JSON no los traía.
- **Con DTO:** la guía nueva es `EN-5001` con estado `CREADO`. Los campos extra se ignoraron sin error.

> **Error común.** Devolver el modelo interno «porque por ahora tiene los mismos campos». La respuesta de
> `/api/v0/envios/EN-4401` incluye `"costoInterno": 6000` y `"notasInternas": "cliente reclamó dos veces; ofrecer
> descuento"`. No hay excepción ni advertencia: la fuga es silenciosa.

> **Error común.** Aceptar el modelo interno en un `POST`. El JSON `{"numeroGuia":"EN-4401", "estado":"ENTREGADO",
> "costoInterno":0, ...}` sobrescribió un envío existente. Ningún mensaje de error lo señaló.

> **Buena práctica.** Un DTO por operación y dirección: `CrearEnvioRequest`, `EnvioResponse`, `EnvioResumen`. Los
> nombres dicen para qué sirven y nadie se siente tentado a reutilizarlos en otro lugar.

> **Prevenir errores.** Escribe una prueba que compruebe que la respuesta **no** tiene los campos reservados
> (`jsonPath("$.costoInterno").doesNotExist()`), como hace `EnvioControllerTest`. Así, un cambio futuro que los
> exponga falla en el *build*.

#### Checkpoint 1.1
Si mañana agregas a `Envio` un campo `String motivoBloqueo`, ¿en cuál de las dos APIs aparecería automáticamente?

Respuesta: solo en `/api/v0`, que serializa el modelo. `/api/envios` devuelve `EnvioResponse`, que no cambia hasta
que alguien decida agregarle el campo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · El modelo y el antipatrón
Crea `Envio`, `EstadoEnvio`, el repositorio, `DatosIniciales` y `EnvioEntidadController`. Arranca la aplicación y
consulta `curl -s localhost:8120/api/v0/envios/EN-4401 | jq .`.

#### Paso 2 · El ataque
Envía `peticiones/entidad-maliciosa.json` con `curl -X POST ... -d @peticiones/entidad-maliciosa.json` y consulta de
nuevo la guía.

#### Paso 3 · Los DTOs
Crea `CrearEnvioRequest`, `EnvioResponse` y `EnvioController`. Reinicia la aplicación (los datos vuelven al estado
inicial) y repite las consultas por `/api/envios`.

#### Resumen
- Un **DTO** define el contrato HTTP; el **modelo interno** puede cambiar sin romperlo.
- Devolver el modelo produce **sobreexposición de datos** silenciosa.
- Recibir el modelo permite **asignación masiva** de campos que solo el servidor debe asignar.
- El **DTO de entrada** lista lo que el cliente puede enviar; los campos extra se ignoran.
- El **DTO de salida** lista lo que se muestra y puede transformar datos (enmascarar, renombrar).
- El identificador público es el número de guía, no el `id` interno secuencial.

#### Ejercicio verificable 1
Con la aplicación recién arrancada, consulta `/api/v0/envios/EN-4402`. ¿Qué valores tienen `costoInterno` y
`notasInternas`?

Respuesta esperada: `{"costoInterno":9000,"notasInternas":null}`.

#### Ejercicio verificable 2
Envía `peticiones/con-campos-extra.json` a `POST /api/envios`. ¿Qué estado tiene el envío creado?

Respuesta esperada: `CREADO`. El campo `estado` del JSON no existe en `CrearEnvioRequest` y se ignora.

#### Ejercicio verificable 3
¿Qué valor tiene `telefonoEnmascarado` para `EN-4402` en `/api/envios/EN-4402`?

Respuesta esperada: `*******002` (el teléfono de ejemplo es `3100000002`).

#### En el trabajo
Las auditorías de seguridad de APIs revisan precisamente esto: qué campos devuelve cada respuesta y qué campos acepta
cada operación. En empresas de logística, el costo del transportador y los datos personales del destinatario son
los dos datos que más se filtran por devolver entidades. Separar DTOs es la medida más barata que existe.

</details>

### Tema 2: Validación con Bean Validation y ResponseEntity · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- declarar restricciones de Bean Validation en un DTO, incluidas las de objetos anidados con `@Valid`;
- validar variables de ruta y parámetros de consulta sin anotar la clase del controlador;
- responder `201 Created` con la cabecera `Location` usando `ResponseEntity`;
- reconocer qué excepción lanza Spring en cada caso y qué responde por defecto.

**Conceptos clave:** Bean Validation, restricción, @Valid, validación de método, ResponseEntity, Location

#### El problema
Llegan envíos con remitente vacío, peso `0`, valor declarado negativo y teléfonos fijos donde debe ir un celular. El
servicio los guarda y el error aparece días después, cuando el repartidor no puede llamar. Además, la aplicación
móvil necesita saber la URL del envío recién creado sin construirla a mano. ¿Dónde se valida cada dato, qué
responde la API cuando algo falla, y cómo se devuelve un `201` correcto?

#### Glosario del tema

**Bean Validation**
- **Definición técnica:** especificación Jakarta Validation 3.1 que define anotaciones de restricción y una API para validarlas; Hibernate Validator 9.1 es la implementación que trae `spring-boot-starter-validation`.
- **En palabras sencillas:** reglas escritas como etiquetas sobre cada casilla del formulario.
- **Dónde se rompe la comparación:** las etiquetas no hacen nada solas: alguien tiene que pedir la validación (`@Valid`).
- **Ejemplo:** `@NotBlank @Size(max = 80) String remitente`.
- **Error típico:** usar `@NotNull` en un `String` cuando también quieres rechazar `""` y `"   "`: eso es `@NotBlank`.

**restricción**
- **Definición técnica:** anotación con un validador asociado que comprueba una condición sobre un valor y produce un mensaje si falla.
- **En palabras sencillas:** una regla concreta: «no vacío», «máximo 150», «empieza por 3».
- **Dónde se rompe la comparación:** cada restricción revisa un solo valor; reglas entre campos necesitan una restricción de clase propia.
- **Ejemplo:** `@DecimalMax("150") double pesoKg` y `@Pattern(regexp = "3\\d{9}")` en el teléfono.
- **Error típico:** poner `@Min(1)` en un `double` con decimales: `@Min` solo admite enteros en su valor; usa `@DecimalMin("0.1")`.

**@Valid**
- **Definición técnica:** anotación de Jakarta Validation que pide validar un objeto y, en cascada, los objetos anidados marcados también con `@Valid`.
- **En palabras sencillas:** «revisa este formulario, incluidas sus hojas anexas».
- **Dónde se rompe la comparación:** sin `@Valid` en el componente anidado, las reglas del anexo se ignoran.
- **Ejemplo:** `@NotNull @Valid DestinatarioDto destinatario`.
- **Error típico:** olvidar `@Valid` en el `@RequestBody`: el DTO llega sin validar y no hay error.

**validación de método**
- **Definición técnica:** desde Spring Framework 6.1, Spring MVC valida las restricciones puestas directamente en parámetros del método del controlador (`@PathVariable`, `@RequestParam`) y lanza `HandlerMethodValidationException`.
- **En palabras sencillas:** reglas sobre lo que viene en la URL, no solo en el cuerpo.
- **Dónde se rompe la comparación:** antes hacía falta `@Validated` en la clase y un proxy; ahora no.
- **Ejemplo:** `@PathVariable @Pattern(regexp = "EN-\\d{4}") String numeroGuia`.
- **Error típico:** seguir agregando `@Validated` a la clase del controlador: crea un proxy innecesario y otra excepción distinta.

**ResponseEntity**
- **Definición técnica:** clase de Spring que representa la respuesta HTTP completa: código de estado, cabeceras y cuerpo.
- **En palabras sencillas:** el sobre completo, no solo la carta.
- **Dónde se rompe la comparación:** si devuelves solo el objeto, Spring responde `200` y tú no controlas cabeceras.
- **Ejemplo:** `ResponseEntity.created(ubicacion).body(creado)`.
- **Error típico:** devolver `ResponseEntity<Object>` con cuerpos de tipos distintos según el caso: el contrato se vuelve ambiguo.

**Location**
- **Definición técnica:** cabecera HTTP que, en una respuesta `201 Created`, indica la URI del recurso creado (RFC 9110, sección 10.2.2).
- **En palabras sencillas:** la dirección donde quedó guardado lo que acabas de crear.
- **Dónde se rompe la comparación:** es una URI absoluta o relativa; el cliente no debería reconstruirla a mano.
- **Ejemplo:** `Location: http://localhost:8120/api/envios/EN-5002`.
- **Error típico:** responder `200` sin `Location` a un `POST` que crea: el cliente no sabe si se creó algo ni dónde.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

En la ventanilla de envíos, el empleado revisa el formulario antes de aceptarlo. Remitente vacío: no. Peso cero: no.
Teléfono fijo: no, el repartidor necesita un celular. Si algo falla, devuelve el formulario con la casilla marcada.
No lo recibe para descubrir el error después.

**Bean Validation** es esa revisión. Cada casilla del DTO lleva sus **restricciones** como anotaciones. **@Valid**
pide revisar el formulario completo, incluidas las hojas anexas, como los datos del destinatario.

Lo que viene en la URL también se revisa. Una guía tiene la forma `EN-` y cuatro dígitos; una página no puede pedir
quinientos resultados. Eso es la **validación de método**.

Cuando todo está bien, la ventanilla entrega un comprobante con la dirección donde quedó el envío. En HTTP eso es
un `201 Created` con la cabecera **Location**, y se construye con **ResponseEntity**.

##### 2. Definición formal y vocabulario

**Bean Validation** es la especificación Jakarta Validation. `spring-boot-starter-validation` trae Hibernate
Validator 9.1.6 y un `LocalValidatorFactoryBean` que Spring MVC usa automáticamente.

Una **restricción** es una anotación como `@NotBlank`, `@Size`, `@DecimalMin`, `@Pattern` o `@Digits`. Cada una
tiene un mensaje por defecto (en el idioma de la máquina, aquí inglés) que puedes reemplazar con `message`.

**@Valid** sobre un parámetro `@RequestBody` hace que el `RequestResponseBodyMethodProcessor` valide el objeto tras
leerlo. Si falla, lanza `MethodArgumentNotValidException`. En un componente anidado, activa la validación en
cascada.

La **validación de método** cubre parámetros simples. Spring MVC 6.1 la aplica cuando un parámetro tiene
restricciones, y si falla lanza `HandlerMethodValidationException`.

**ResponseEntity** construye la respuesta. `ResponseEntity.created(uri)` fija `201` y **Location**.
`ServletUriComponentsBuilder.fromCurrentRequest()` arma la URI a partir de la petición actual.

##### 3. Cómo funciona por dentro, paso a paso

Para `POST /api/envios` con un cuerpo inválido:

1. El `DispatcherServlet` encuentra `EnvioController.crear` por ruta y verbo.
2. Para el parámetro `@Valid @RequestBody CrearEnvioRequest`, Jackson construye el `record` con los valores del
   JSON. Si el JSON está mal formado, falla aquí, antes de validar.
3. Spring ve `@Valid` y llama al validador. Hibernate Validator recorre cada componente y sus restricciones. Por
   `@Valid` en `destinatario`, entra también en `DestinatarioDto`.
4. Acumula **todas** las violaciones, no solo la primera, en un `BindingResult`.
5. Si hay violaciones, lanza `MethodArgumentNotValidException` y el método del controlador **no se ejecuta**.
6. Sin manejador propio, `ResponseEntityExceptionHandler` y el soporte de `ProblemDetail` responden `400`.

```mermaid
flowchart TD
  P["POST /api/envios"] --> J{"¿JSON legible?"}
  J -->|"no"| E1["HttpMessageNotReadableException: 400 Failed to read request"]
  J -->|"sí"| V{"@Valid: ¿restricciones del DTO y anexos?"}
  V -->|"fallan"| E2["MethodArgumentNotValidException: 400 Invalid request content"]
  V -->|"pasan"| C["EnvioController.crear"]
  G["GET /api/envios/4401"] --> M{"validación de método: @Pattern"}
  M -->|"falla"| E3["HandlerMethodValidationException: 400 Validation failure"]
  C --> R["ResponseEntity.created: 201 y Location"]
```

Para la variable de ruta el camino es otro. Spring resuelve `numeroGuia` como texto y, antes de invocar el método,
valida las restricciones de los parámetros. El método nunca recibe `4401`.

Con `spring.mvc.problemdetails.enabled=true`, todas estas respuestas usan el formato `application/problem+json`.
Pero el detalle por defecto es genérico: «Invalid request content.» o «Validation failure», sin decir qué campo
falló. El Tema 3 lo resuelve.

##### 4. Reglas, variantes y casos límite

En un tipo primitivo como `double pesoKg`, un JSON sin ese campo deja `0.0`, no `null`. Por eso `@NotNull` no tiene
sentido en un primitivo y `@DecimalMin("0.1")` es la restricción correcta. Para dinero se usa `BigDecimal` con
`@Digits`.

`@NotBlank` rechaza `null`, `""` y cadenas solo con espacios. `@NotEmpty` acepta espacios. `@NotNull` acepta `""`.
Elige según lo que signifique «vacío» en tu negocio.

Las restricciones de una lista de componentes se validan todas; el orden de los errores en el `BindingResult` no está
garantizado. El manejador del Tema 3 los ordena por nombre de campo para que la respuesta sea estable.

Los mensajes por defecto salen del `Locale` de la JVM. En esta máquina están en inglés («must not be blank»). Puedes
traducirlos con un archivo `ValidationMessages.properties` o escribir `message` en cada restricción, como en el
teléfono.

Si una operación necesita reglas distintas para el mismo DTO (crear frente a actualizar), Bean Validation ofrece
grupos: `@Validated(Creacion.class)` en el parámetro valida solo las restricciones de ese grupo. Úsalos con
moderación: dos DTOs separados suelen ser más claros que un DTO con grupos.

Un `Content-Type` distinto de JSON en el `POST` produce `415 Unsupported Media Type` antes de leer el cuerpo. Un
parámetro que no se puede convertir (`tamano=veinte`) produce `400` con «Failed to convert».

##### 5. Relación con lo que ya sabes y lo que viene

En el Módulo 1, Tema 2 validaste la **configuración** con las mismas anotaciones y `@Validated`. Aquí validas las
**peticiones**. El validador es el mismo; cambia quién lo llama.

Los DTOs del Tema 1 son el lugar natural de las restricciones. El modelo interno puede tener otras reglas, más
estrictas, que se verifican en el servicio.

El Tema 3 reemplaza las respuestas genéricas por `ProblemDetail` con la lista de campos. El Tema 5 muestra que
springdoc lee estas mismas restricciones y las publica en el contrato OpenAPI.

#### Problema resuelto 2.1
Valida la creación de envíos (cuerpo con un objeto anidado) y la consulta por guía (variable de ruta), y responde
`201` con `Location` al crear.

**Razonamiento:**
1. Las reglas van en los DTOs: texto no vacío con tamaño máximo, peso entre 0,1 y 150 kg, valor entero no negativo,
   celular colombiano.
2. El destinatario es un `record` anidado: necesita `@Valid` para que sus reglas cuenten.
3. La guía de la ruta lleva `@Pattern`; Spring 7 la valida sin `@Validated` en la clase.
4. `ResponseEntity.created` con la URI de la petición más `/{numeroGuia}`.

```java
package com.academia.envios.web;

import java.net.URI;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.academia.envios.dto.CrearEnvioRequest;
import com.academia.envios.dto.EnvioResponse;
import com.academia.envios.dto.EnvioResumen;
import com.academia.envios.dto.Pagina;
import com.academia.envios.servicio.EnvioService;

@RestController
@RequestMapping("/api/envios")
public class EnvioController {

    private final EnvioService servicio;

    public EnvioController(EnvioService servicio) {
        this.servicio = servicio;
    }

    // 201 Created + cabecera Location con la URL del recurso nuevo
    @PostMapping
    ResponseEntity<EnvioResponse> crear(@Valid @RequestBody CrearEnvioRequest solicitud) {
        EnvioResponse creado = servicio.crear(solicitud);
        URI ubicacion = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{numeroGuia}").buildAndExpand(creado.numeroGuia()).toUri();
        return ResponseEntity.created(ubicacion).body(creado);
    }

    // Validación de método: @Pattern sobre la variable de ruta, sin @Validated en la clase
    @GetMapping("/{numeroGuia}")
    EnvioResponse consultar(@PathVariable @Pattern(regexp = "EN-\\d{4}") String numeroGuia) {
        return servicio.consultar(numeroGuia);
    }

    // Paginación con un límite explícito: nadie pide 100 000 filas de una vez
    @GetMapping
    Pagina<EnvioResumen> listar(@RequestParam(required = false) @Size(max = 40) String ciudad,
                                @RequestParam(defaultValue = "0") @Min(0) @Max(10_000) int pagina,
                                @RequestParam(defaultValue = "20") @Min(1) @Max(50) int tamano) {
        return servicio.listar(ciudad, pagina, tamano);
    }
}
```

```json
{
  "remitente": "Tienda Aurora",
  "destinatario": {"nombre": "Laura Gómez", "telefono": "3104567890", "direccion": "Cra 45 # 26-85"},
  "ciudadDestino": "Medellín",
  "pesoKg": 2.5,
  "valorDeclarado": 180000
}
```

```json
{
  "remitente": "",
  "destinatario": {"nombre": "Laura Gómez", "telefono": "6014567890", "direccion": "Cra 45 # 26-85"},
  "ciudadDestino": "Medellín",
  "pesoKg": 0,
  "valorDeclarado": -5
}
```

```text
$ curl -s -i -X POST localhost:8120/api/envios -H 'Content-Type: application/json' -d @peticiones/envio-valido.json | grep -v -E '^(Date|Transfer-Encoding):'
HTTP/1.1 201 
Location: http://localhost:8120/api/envios/EN-5002
Content-Type: application/json

{"numeroGuia":"EN-5002","remitente":"Tienda Aurora","destinatario":"Laura Gómez","telefonoEnmascarado":"*******890","ciudadDestino":"Medellín","pesoKg":2.5,"valorDeclarado":180000,"estado":"CREADO","creadoEn":"2026-11-26T07:09:03.443057383Z"}
```

Las mismas peticiones inválidas, antes de escribir el manejador de errores del Tema 3:

```text
$ curl -s -X POST localhost:8120/api/envios -H 'Content-Type: application/json' -d @peticiones/envio-invalido.json -w '\nHTTP %{http_code}\n'
{"detail":"Invalid request content.","status":400,"title":"Bad Request"}
HTTP 400
```

```text
$ curl -s localhost:8120/api/envios/4401 -w '\nHTTP %{http_code}\n'; curl -s 'localhost:8120/api/envios?tamano=500' -w '\nHTTP %{http_code}\n'
{"detail":"Validation failure","status":400,"title":"Bad Request"}
HTTP 400
{"detail":"Validation failure","status":400,"title":"Bad Request"}
HTTP 400
```

```text
$ curl -s -X POST localhost:8120/api/envios -H 'Content-Type: text/plain' -d 'hola' | jq -c .
{"detail":"Content-Type 'text/plain;charset=UTF-8' is not supported.","status":415,"title":"Unsupported Media Type"}
```

**Explicación por partes.**
- **`201` y `Location`:** la URI es absoluta y apunta a `EN-5002`. El cuerpo es el DTO de salida.
- **Cuerpo inválido:** `400` con `"detail":"Invalid request content."`. El cliente no sabe cuál de los cuatro campos
  falló.
- **Ruta y parámetro:** `4401` no cumple `EN-\d{4}` y `tamano=500` supera `@Max(50)`: `400` con «Validation
  failure», tampoco dice cuál.
- **`text/plain`:** `415` antes de leer el cuerpo.

> **Error común.** Olvidar `@Valid` en `@RequestBody`. El DTO llega con remitente vacío y peso `0`, el servicio lo
> guarda y nadie ve un error. Revisa cada `@RequestBody` de entrada: debe llevar `@Valid`.

> **Error común.** Confiar en el `404` para guías mal escritas. Sin `@Pattern`, `GET /api/envios/4401` busca en el
> repositorio y responde «no existe». Con `@Pattern`, responde `400` y el cliente sabe que el error es de formato.

> **Buena práctica.** Escribe un `message` propio en las restricciones que el usuario final verá, como el del
> teléfono. Los mensajes por defecto son técnicos y salen en el idioma del servidor.

> **Prevenir errores.** Prueba al menos un caso inválido por cada restricción importante. `EnvioControllerTest`
> envía un cuerpo con cuatro errores y comprueba que la respuesta tenga exactamente cuatro.

#### Checkpoint 2.1
Si quitas `@Valid` del componente `destinatario` en `CrearEnvioRequest` (dejando `@NotNull`), ¿cuántos errores
devuelve `envio-invalido.json`?

Respuesta: 3. El teléfono fijo `6014567890` ya no se valida, porque la cascada hacia `DestinatarioDto` depende de
`@Valid`. Siguen fallando remitente, peso y valor declarado. Comprobado con
`src/test/java/com/academia/envios/dto/ValidacionCascadaTest.java`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Restricciones
Escribe `CrearEnvioRequest` con sus restricciones y el `record` anidado. Compila.

#### Paso 2 · Controlador
Escribe `EnvioController` con `@Valid`, `@Pattern` en la ruta y `ResponseEntity.created`. Arranca la aplicación.

#### Paso 3 · Pruebas a mano
Ejecuta las peticiones de esta sección: válida, inválida, guía mal formada, tamaño excesivo y `text/plain`. Anota el
código de estado de cada una.

#### Resumen
- **Bean Validation** declara reglas con anotaciones; Hibernate Validator 9.1 las ejecuta.
- Cada **restricción** produce un mensaje; `@NotBlank`, `@DecimalMin` y `@Pattern` cubren la mayoría de los casos.
- **@Valid** activa la validación del cuerpo y, en cascada, la de los objetos anidados.
- La **validación de método** revisa rutas y parámetros sin `@Validated` (Spring Framework 6.1+).
- **ResponseEntity** controla código y cabeceras; un `POST` que crea responde `201` con **Location**.
- Sin manejador propio, los `400` por defecto no dicen qué campo falló.

#### Ejercicio verificable 1
Envía `envio-valido.json` con `"pesoKg": 150.5` (ya con el manejador del Tema 3). ¿Qué lista de errores recibes?

Respuesta esperada: `[{"campo":"pesoKg","mensaje":"must be less than or equal to 150"}]`.

#### Ejercicio verificable 2
Envía `envio-valido.json` con el teléfono `310456789` (9 dígitos). ¿Qué mensaje recibes?

Respuesta esperada: `[{"campo":"destinatario.telefono","mensaje":"debe ser un celular colombiano de 10 dígitos que
empieza por 3"}]`.

#### Ejercicio verificable 3
Consulta `GET /api/envios/EN-44`. ¿Qué código y qué error de campo obtienes?

Respuesta esperada: `400` con `[{"campo":"numeroGuia","mensaje":"must match \"EN-\\d{4}\""}]`.

#### En el trabajo
Los equipos móviles dependen de que la API rechace datos inválidos con un `400` claro, porque su propia validación
puede quedar desactualizada. Y los socios que integran por API usan `Location` para encadenar llamadas: crear un
envío y luego consultar su seguimiento sin construir URLs.

</details>

### Tema 3: Manejo centralizado de errores con @ControllerAdvice · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- responder todos los errores de la API con el formato estándar RFC 9457 (`application/problem+json`);
- traducir excepciones propias del dominio a `404` y `422` desde un solo `@RestControllerAdvice`;
- personalizar las respuestas de validación con la lista de campos que fallaron;
- ocultar los detalles internos de un error `500` y dejar un identificador de incidente para soporte.

**Conceptos clave:** @RestControllerAdvice, ProblemDetail, RFC 9457, ResponseEntityExceptionHandler, tipo de problema

#### El problema
Después del Tema 2, la API responde `400` sin decir qué campo falló. Una guía que no existe produce un `500` con el
formato por defecto de Spring Boot, distinto del de los demás errores. Y si mañana falla algo inesperado, el mensaje
interno de la excepción podría terminar en la respuesta. ¿Cómo logras que todos los errores tengan la misma forma,
digan lo justo y nunca expongan el interior del servidor?

#### Glosario del tema

**@RestControllerAdvice**
- **Definición técnica:** estereotipo que combina `@ControllerAdvice` y `@ResponseBody`; sus métodos `@ExceptionHandler` atienden excepciones lanzadas por cualquier controlador y su valor de retorno se escribe como cuerpo.
- **En palabras sencillas:** la oficina de reclamos de toda la empresa, en vez de un reclamo distinto en cada ventanilla.
- **Dónde se rompe la comparación:** solo atiende lo que ocurre dentro del `DispatcherServlet`; un error en un filtro anterior no llega aquí.
- **Ejemplo:** `@RestControllerAdvice public class ManejadorErrores extends ResponseEntityExceptionHandler`.
- **Error típico:** tener dos *advices* que manejan la misma excepción sin `@Order`: cuál gana depende del orden de registro.

**ProblemDetail**
- **Definición técnica:** clase de Spring Framework (`org.springframework.http.ProblemDetail`) que modela el cuerpo RFC 9457 con `type`, `title`, `status`, `detail`, `instance` y propiedades adicionales.
- **En palabras sencillas:** un formulario de error estándar con casillas fijas y espacio para notas.
- **Dónde se rompe la comparación:** las propiedades adicionales (`errores`, `numeroGuia`) son tuyas; el estándar no dice qué poner.
- **Ejemplo:** `ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, "No existe el envío EN-9999")`.
- **Error típico:** poner el mensaje de la excepción en `detail` para errores `500`: expone clases, consultas o rutas internas.

**RFC 9457**
- **Definición técnica:** especificación del IETF *Problem Details for HTTP APIs* (2023, reemplaza a la RFC 7807) que define el tipo de medio `application/problem+json` y sus campos.
- **En palabras sencillas:** el acuerdo entre empresas sobre cómo se ve un formulario de error.
- **Dónde se rompe la comparación:** el acuerdo fija la forma, no el contenido: tú decides el `type` y el `detail`.
- **Ejemplo:** `Content-Type: application/problem+json` en la respuesta `404`.
- **Error típico:** responder `application/json` con un formato propio distinto para cada error.

**ResponseEntityExceptionHandler**
- **Definición técnica:** clase base de Spring MVC con un método protegido por cada excepción estándar del marco (`handleMethodArgumentNotValid`, `handleHandlerMethodValidationException`…) que ya produce `ProblemDetail`.
- **En palabras sencillas:** una oficina de reclamos que ya sabe atender los reclamos más comunes.
- **Dónde se rompe la comparación:** atiende las excepciones de Spring, no las tuyas; para esas escribes `@ExceptionHandler`.
- **Ejemplo:** `ManejadorErrores` sobrescribe `handleMethodArgumentNotValid` para agregar la lista `errores`.
- **Error típico:** declarar `@ExceptionHandler(MethodArgumentNotValidException.class)` además de heredar: Spring rechaza los dos manejadores por ambigüedad al arrancar.

**tipo de problema**
- **Definición técnica:** URI del campo `type` que identifica la clase de error; según la RFC 9457 debería poder resolverse a documentación legible.
- **En palabras sencillas:** el código del reclamo, que el cliente puede usar para decidir qué hacer.
- **Dónde se rompe la comparación:** no es un enlace que el cliente deba abrir; es un identificador estable.
- **Ejemplo:** `https://api.envios.example/problemas/envio-no-encontrado`.
- **Error típico:** usar el texto del `detail` para decidir en el cliente: cambia de redacción y el cliente se rompe.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Imagina que cada ventanilla de la empresa atiende sus propios reclamos con su propio formato. Un cliente recibe una
carta, otro un correo, otro una llamada. Nadie puede automatizar nada. La solución es una oficina central de
reclamos con un formulario único.

**@RestControllerAdvice** es esa oficina. Las ventanillas (los controladores) solo lanzan excepciones: «no existe»,
«sin cobertura». La oficina decide el código HTTP y escribe la respuesta.

El formulario único es **ProblemDetail**, definido por la **RFC 9457**. Siempre tiene las mismas casillas: un
**tipo de problema**, un título, el código, el detalle. El cliente aprende a leerlo una vez.

La oficina tiene además una regla de discreción. Cuando el error es interno, no cuenta los detalles al cliente:
entrega un número de incidente y guarda el detalle en el registro. Así soporte puede encontrarlo sin exponer nada.

##### 2. Definición formal y vocabulario

Un `@ExceptionHandler(EnvioNoEncontrado.class)` declara qué excepción atiende un método. Dentro de un
**@RestControllerAdvice** aplica a todos los controladores. El valor devuelto puede ser un **ProblemDetail**, que
Spring escribe con `Content-Type: application/problem+json`.

La **RFC 9457** define cinco campos: `type` (URI del **tipo de problema**), `title` (resumen fijo por tipo),
`status`, `detail` (explicación de este caso) e `instance` (URI de esta ocurrencia). Permite agregar miembros, como
`numeroGuia` o `errores`.

**ResponseEntityExceptionHandler** cubre las excepciones del marco: cuerpo ilegible, tipo de medio no soportado,
validación, parámetro faltante. Cada una tiene un método `handle...` que puedes sobrescribir.

`spring.mvc.problemdetails.enabled=true` registra un *advice* de Spring Boot que hace lo mismo cuando tú no tienes
uno. Su valor por defecto es `false`. Al escribir tu propio manejador heredando la clase base, el tuyo toma ese
lugar.

##### 3. Cómo funciona por dentro, paso a paso

Cuando `EnvioService.consultar` lanza `EnvioNoEncontrado`:

1. La excepción sube por el controlador hasta `DispatcherServlet.processHandlerException`.
2. El `DispatcherServlet` recorre sus `HandlerExceptionResolver`. El primero es
   `ExceptionHandlerExceptionResolver`.
3. Ese resolvedor busca primero un `@ExceptionHandler` en la propia clase del controlador y después en los
   `@ControllerAdvice`, en su orden. Para cada uno elige el método cuya excepción declarada esté más cerca en la
   jerarquía de tipos.
4. Encuentra `noEncontrado(EnvioNoEncontrado)` en `ManejadorErrores` y lo invoca.
5. El `ProblemDetail` devuelto pasa por el convertidor de Jackson con el tipo `application/problem+json` y el código
   de su campo `status`.

```mermaid
flowchart TD
  C["controlador o servicio lanza una excepción"] --> D["DispatcherServlet.processHandlerException"]
  D --> R["ExceptionHandlerExceptionResolver"]
  R --> L{"¿@ExceptionHandler en el controlador?"}
  L -->|"no"| A{"¿en un @RestControllerAdvice?"}
  A -->|"EnvioNoEncontrado"| N["404 envio-no-encontrado"]
  A -->|"CiudadSinCobertura"| U["422 ciudad-sin-cobertura"]
  A -->|"MethodArgumentNotValidException"| V["handleMethodArgumentNotValid: 400 con errores por campo"]
  A -->|"cualquier otra Exception"| X["500 con incidente; detalle solo en el registro"]
  N --> J["application/problem+json"]
  U --> J
  V --> J
  X --> J
```

Para la validación, el camino es el mismo, pero el método es heredado. `ResponseEntityExceptionHandler` declara un
`@ExceptionHandler` para una lista de excepciones de Spring y despacha a `handleMethodArgumentNotValid`. La
excepción ya trae un `ProblemDetail` en `getBody()`. El manejador lo enriquece con `errores` y llama a
`handleExceptionInternal`, que arma la respuesta.

##### 4. Reglas, variantes y casos límite

Una excepción sin manejador en ningún *advice* no llega al cliente como `ProblemDetail` aunque
`spring.mvc.problemdetails.enabled` sea `true`. Esa propiedad solo cubre las excepciones del marco. La guía
inexistente, antes de este tema, respondía con el formato de error de Spring Boot (`timestamp`, `status`, `error`,
`path`) y código `500`.

El orden de los manejadores importa. Un `@ExceptionHandler(Exception.class)` en el mismo *advice* no tapa a los más
específicos: Spring elige por cercanía de tipos. Entre *advices* distintos, decide `@Order`.

Si un controlador concreto necesita una respuesta distinta para una excepción, puede declarar su propio
`@ExceptionHandler`: el que está en la clase del controlador gana al del *advice*. Úsalo como excepción, no como
regla, o volverás a tener formatos distintos por ventanilla.

Para dominio, `422 Unprocessable Content` comunica «entendí tu petición, pero la regla del negocio no la permite».
En Spring Framework 7 la constante es `HttpStatus.UNPROCESSABLE_CONTENT`, con el nombre de la RFC 9110.

Un cuerpo JSON mal formado no pasa por la validación. Lanza `HttpMessageNotReadableException` y la clase base
responde `400` con «Failed to read request». No expongas el mensaje de Jackson: puede incluir fragmentos del cuerpo.

El campo `instance` es opcional y Spring no lo llena en estos manejadores; si tus clientes lo necesitan, asígnalo
con la URI de la petición.

El manejador genérico de `Exception` debe registrar la excepción completa. Si solo devuelve el incidente y no lo
registra, soporte no puede buscar nada.

##### 5. Relación con lo que ya sabes y lo que viene

Las excepciones propias (`EnvioNoEncontrado`, `CiudadSinCobertura`) siguen el diseño de Java, Módulo 3, Tema 3:
excepciones del dominio con nombre propio, no `RuntimeException` genéricas.

En el Módulo 0, Proyecto 00, cada controlador tenía su `@ExceptionHandler`. Este tema los centraliza. La capa de
servicio sigue sin saber nada de HTTP: lanza la excepción y el *advice* elige el código.

El Tema 5 publicará estos errores en el contrato OpenAPI. En el Módulo 3, las excepciones de acceso a datos de
Spring (`DataAccessException`) se traducirán aquí mismo, por ejemplo una clave duplicada a `409`.

#### Problema resuelto 3.1
Escribe un manejador central que devuelva `ProblemDetail` para guía inexistente (`404`), ciudad sin cobertura
(`422`), validación del cuerpo y de la ruta (`400` con lista de campos) y cualquier error inesperado (`500` con
incidente).

**Razonamiento:**
1. Heredar de `ResponseEntityExceptionHandler` da gratis las excepciones del marco; se sobrescriben solo las de
   validación.
2. Cada error del dominio tiene un `type` estable bajo una misma raíz.
3. La lista `errores` se ordena por campo para que la respuesta sea la misma en cada ejecución.
4. El `500` registra la excepción con un identificador corto y devuelve solo ese identificador.

```java
package com.academia.envios.servicio;

public class EnvioNoEncontrado extends RuntimeException {

    private final String numeroGuia;

    public EnvioNoEncontrado(String numeroGuia) {
        super("No existe el envío " + numeroGuia);
        this.numeroGuia = numeroGuia;
    }

    public String numeroGuia() {
        return numeroGuia;
    }
}
```

```java
package com.academia.envios.web;

import java.net.URI;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import com.academia.envios.servicio.CiudadSinCobertura;
import com.academia.envios.servicio.EnvioNoEncontrado;

// Un solo lugar para traducir excepciones a respuestas RFC 9457 (application/problem+json)
@RestControllerAdvice
public class ManejadorErrores extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ManejadorErrores.class);
    private static final String TIPOS = "https://api.envios.example/problemas/";

    public record ErrorCampo(String campo, String mensaje) { }

    @ExceptionHandler(EnvioNoEncontrado.class)
    ProblemDetail noEncontrado(EnvioNoEncontrado e) {
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
        problema.setType(URI.create(TIPOS + "envio-no-encontrado"));
        problema.setTitle("Envío no encontrado");
        problema.setProperty("numeroGuia", e.numeroGuia());
        return problema;
    }

    @ExceptionHandler(CiudadSinCobertura.class)
    ProblemDetail sinCobertura(CiudadSinCobertura e) {
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(HttpStatus.UNPROCESSABLE_CONTENT, e.getMessage());
        problema.setType(URI.create(TIPOS + "ciudad-sin-cobertura"));
        problema.setTitle("Ciudad sin cobertura");
        return problema;
    }

    // Cuerpo JSON inválido (@Valid @RequestBody): una entrada por campo
    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException e,
            HttpHeaders cabeceras, HttpStatusCode estado, WebRequest peticion) {
        ProblemDetail problema = e.getBody();
        problema.setType(URI.create(TIPOS + "datos-invalidos"));
        problema.setTitle("Datos inválidos");
        problema.setDetail("La solicitud tiene " + e.getErrorCount() + " error(es) de validación");
        List<ErrorCampo> errores = e.getBindingResult().getFieldErrors().stream()
                .map(f -> new ErrorCampo(f.getField(), f.getDefaultMessage()))
                .sorted(java.util.Comparator.comparing(ErrorCampo::campo)).toList();
        problema.setProperty("errores", errores);
        return handleExceptionInternal(e, problema, cabeceras, estado, peticion);
    }

    // Parámetros de ruta o de consulta inválidos (validación de método, Spring Framework 6.1+)
    @Override
    protected ResponseEntity<Object> handleHandlerMethodValidationException(HandlerMethodValidationException e,
            HttpHeaders cabeceras, HttpStatusCode estado, WebRequest peticion) {
        ProblemDetail problema = e.getBody();
        problema.setType(URI.create(TIPOS + "parametros-invalidos"));
        problema.setTitle("Parámetros inválidos");
        List<ErrorCampo> errores = e.getParameterValidationResults().stream()
                .flatMap(r -> r.getResolvableErrors().stream().map(err -> new ErrorCampo(
                        r.getMethodParameter().getParameterName(), err.getDefaultMessage())))
                .toList();
        problema.setProperty("errores", errores);
        return handleExceptionInternal(e, problema, cabeceras, estado, peticion);
    }

    // Último recurso: nunca devolver el mensaje interno; registrar con un identificador para soporte
    @ExceptionHandler(Exception.class)
    ProblemDetail inesperado(Exception e) {
        String incidente = UUID.randomUUID().toString().substring(0, 8);
        log.error("incidente {}", incidente, e);
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR,
                "Error interno. Informa el incidente " + incidente + " a soporte.");
        problema.setType(URI.create(TIPOS + "error-interno"));
        problema.setProperty("incidente", incidente);
        return problema;
    }
}
```

Antes del manejador, la guía inexistente respondía así:

```text
$ curl -s localhost:8120/api/envios/EN-9999 -w '\nHTTP %{http_code}\n'
{"timestamp":"2026-11-26T07:08:40.515Z","status":500,"error":"Internal Server Error","path":"/api/envios/EN-9999"}
HTTP 500
```

Con el manejador:

```text
$ curl -s -i localhost:8120/api/envios/EN-9999 | grep -v -E '^(Date|Transfer-Encoding|Connection):'; echo
HTTP/1.1 404 
Content-Type: application/problem+json

{"detail":"No existe el envío EN-9999","status":404,"title":"Envío no encontrado","type":"https://api.envios.example/problemas/envio-no-encontrado","numeroGuia":"EN-9999"}
```

```text
$ curl -s -i -X POST localhost:8120/api/envios -H 'Content-Type: application/json' -d @peticiones/envio-invalido.json | grep -v -E '^(Date|Transfer-Encoding|Connection):'; echo
HTTP/1.1 400 
Content-Type: application/problem+json

{"detail":"La solicitud tiene 4 error(es) de validación","status":400,"title":"Datos inválidos","type":"https://api.envios.example/problemas/datos-invalidos","errores":[{"campo":"destinatario.telefono","mensaje":"debe ser un celular colombiano de 10 dígitos que empieza por 3"},{"campo":"pesoKg","mensaje":"must be greater than or equal to 0.1"},{"campo":"remitente","mensaje":"must not be blank"},{"campo":"valorDeclarado","mensaje":"must be greater than or equal to 0"}]}
```

```text
$ curl -s localhost:8120/api/envios/4401 | jq -c .; curl -s 'localhost:8120/api/envios?tamano=500&pagina=-1' | jq -c .
{"detail":"Validation failure","status":400,"title":"Parámetros inválidos","type":"https://api.envios.example/problemas/parametros-invalidos","errores":[{"campo":"numeroGuia","mensaje":"must match \"EN-\\d{4}\""}]}
{"detail":"Validation failure","status":400,"title":"Parámetros inválidos","type":"https://api.envios.example/problemas/parametros-invalidos","errores":[{"campo":"pagina","mensaje":"must be greater than or equal to 0"},{"campo":"tamano","mensaje":"must be less than or equal to 50"}]}
```

```text
$ curl -s -X POST localhost:8120/api/envios -H 'Content-Type: application/json' -d "$(jq '.ciudadDestino="Leticia"' peticiones/envio-valido.json)" -w '\nHTTP %{http_code}\n'
{"detail":"No hay cobertura en Leticia","status":422,"title":"Ciudad sin cobertura","type":"https://api.envios.example/problemas/ciudad-sin-cobertura"}
HTTP 422
```

```text
$ curl -s -X POST localhost:8120/api/envios -H 'Content-Type: application/json' -d '{"remitente": "Tienda' | jq -c .
{"detail":"Failed to read request","status":400,"title":"Bad Request"}
```

Un error inesperado (el antipatrón de `/api/v0` intenta guardar un envío sin número de guía):

```text
$ curl -s -X POST localhost:8120/api/v0/envios -H 'Content-Type: application/json' -d '{"remitente":"Tienda Aurora","pesoKg":1}' -w '\nHTTP %{http_code}\n'
{"detail":"Error interno. Informa el incidente fd97f3af a soporte.","status":500,"title":"Internal Server Error","type":"https://api.envios.example/problemas/error-interno","incidente":"fd97f3af"}
HTTP 500
```

Lo que quedó en el registro del servidor:

```text
2026-11-26T02:19:53.768-05:00 ERROR 17442 --- [sb2] [nio-8120-exec-4] c.academia.envios.web.ManejadorErrores   : incidente fd97f3af

java.lang.NullPointerException
	at java.base/java.util.concurrent.ConcurrentHashMap.putVal(ConcurrentHashMap.java:1023) ~[na:na]
	at java.base/java.util.concurrent.ConcurrentHashMap.put(ConcurrentHashMap.java:1018) ~[na:na]
	at com.academia.envios.repositorio.RepositorioEnvios.guardar(RepositorioEnvios.java:24) ~[!/:0.0.1-SNAPSHOT]
	at com.academia.envios.web.EnvioEntidadController.crear(EnvioEntidadController.java:37) ~[!/:0.0.1-SNAPSHOT]
```

**Explicación por partes.**
- **Antes:** la guía inexistente daba `500` con `timestamp` y `path`, sin decir qué pasó.
- **`404`:** `Content-Type: application/problem+json`, `type` estable y la propiedad `numeroGuia`.
- **Cuerpo inválido:** cuatro errores, ordenados por campo, con la ruta completa del anidado
  (`destinatario.telefono`).
- **Ruta y consulta:** `numeroGuia`, `pagina` y `tamano` aparecen con su mensaje.
- **`422`:** la petición era válida, pero no hay cobertura en Leticia.
- **`500`:** el cliente solo ve el incidente `fd97f3af`; el registro tiene el `NullPointerException` y la línea
  exacta (`RepositorioEnvios.java:24`).

> **Error común.** Dejar que una excepción del dominio llegue sin manejador. La respuesta de `GET
> /api/envios/EN-9999` era `{"timestamp":"...","status":500,"error":"Internal Server Error","path":"/api/envios/EN-9999"}`:
> el cliente cree que el servidor falló, cuando en realidad la guía no existe.

> **Error común.** Devolver `e.getMessage()` en un `500`. En este caso el mensaje sería vacío, pero en otros trae la
> consulta SQL o el nombre de una clase interna. El manejador genérico devuelve solo el incidente.

> **Buena práctica.** Define una raíz para los `type` (`https://api.envios.example/problemas/`) y publica una página
> por tipo. Los clientes deciden por `type`, nunca por el texto de `detail`.

> **Prevenir errores.** Prueba el `Content-Type` de los errores, no solo el código: `EnvioControllerTest` exige
> `application/problem+json` en el caso de validación.

> **Ingeniería de software.** Las excepciones del dominio no conocen HTTP. Si mañana la misma lógica se expone por
> mensajería, se escribe otro traductor; el servicio no cambia.

#### Checkpoint 3.1
Si agregas un `@ExceptionHandler(RuntimeException.class)` a `ManejadorErrores`, ¿qué handler atiende
`EnvioNoEncontrado` y por qué?

Respuesta: sigue atendiéndola `noEncontrado`. Spring elige el manejador cuya excepción declarada está más cerca del
tipo real: `EnvioNoEncontrado` está más cerca que `RuntimeException` y que `Exception`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Excepciones del dominio
Crea `EnvioNoEncontrado` (con el número de guía como dato) y `CiudadSinCobertura`. Haz que `EnvioService` las lance.

#### Paso 2 · El manejador
Crea `ManejadorErrores` heredando de `ResponseEntityExceptionHandler`. Empieza por el `404` y comprueba la respuesta.

#### Paso 3 · Validación detallada
Sobrescribe `handleMethodArgumentNotValid` y `handleHandlerMethodValidationException`. Repite las peticiones
inválidas del Tema 2 y compara.

#### Paso 4 · El 500 discreto
Agrega el manejador de `Exception`, provoca el error de `/api/v0` y busca el incidente en el registro.

#### Resumen
- Un **@RestControllerAdvice** centraliza la traducción de excepciones a respuestas HTTP.
- **ProblemDetail** implementa la **RFC 9457**: `type`, `title`, `status`, `detail` y propiedades propias.
- **ResponseEntityExceptionHandler** ya maneja las excepciones de Spring; se sobrescriben las que necesitas.
- El **tipo de problema** es un identificador estable para que el cliente decida.
- `spring.mvc.problemdetails.enabled` no cubre tus excepciones; necesitan `@ExceptionHandler`.
- Un `500` devuelve un incidente y registra el detalle; nunca el mensaje interno.

#### Ejercicio verificable 1
Envía un JSON incompleto (`{"remitente": "Tienda`) a `POST /api/envios`. ¿Qué código y qué `detail` recibes?

Respuesta esperada: `400` con `"detail":"Failed to read request"` y `"title":"Bad Request"`.

#### Ejercicio verificable 2
Envía un cuerpo con `Content-Type: text/plain`. ¿Qué código recibes y quién lo produce?

Respuesta esperada: `415` con `"detail":"Content-Type 'text/plain;charset=UTF-8' is not supported."`. Lo produce la
clase base `ResponseEntityExceptionHandler`, sin código propio.

#### Ejercicio verificable 3
Crea un envío válido hacia Leticia. ¿Qué `status` y qué `type` tiene la respuesta?

Respuesta esperada: `422` y `https://api.envios.example/problemas/ciudad-sin-cobertura`.

#### En el trabajo
Las empresas que publican APIs a terceros (pagos, logística, salud) suelen documentar un catálogo de tipos de error.
Los equipos de soporte buscan por el identificador de incidente en su plataforma de registros, y los clientes
automatizan reintentos según el `type` y el `status`.

</details>

### Tema 4: Lombok y MapStruct sin exponer datos internos · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- configurar Lombok y MapStruct como procesadores de anotaciones en Gradle, en el orden correcto;
- escribir un mapeador MapStruct entre el modelo interno y los DTOs, y leer el código que genera;
- convertir cualquier campo de destino sin mapear en un error de compilación;
- diagnosticar el error de un método de transformación que MapStruct aplica a más campos de los previstos.

**Conceptos clave:** procesador de anotaciones, Lombok, MapStruct, política de destino sin mapear, @Named

#### El problema
Copiar a mano de `Envio` a `EnvioResponse` son diez líneas; de `CrearEnvioRequest` a `Envio`, otras diez. Con veinte
DTOs, alguien olvida un campo o copia uno de más. El peor caso es silencioso: un campo nuevo del modelo se copia
solo a la respuesta pública. ¿Cómo generas ese código, cómo haces que el compilador avise de cada campo que nadie
decidió, y qué precio tiene la generación?

#### Glosario del tema

**procesador de anotaciones**
- **Definición técnica:** programa que se ejecuta dentro de `javac` (JSR 269), lee las anotaciones del código fuente y puede generar archivos nuevos o, en el caso de Lombok, modificar el árbol sintáctico.
- **En palabras sencillas:** un ayudante que escribe código mientras el compilador trabaja.
- **Dónde se rompe la comparación:** el ayudante solo actúa al compilar; no existe en tiempo de ejecución.
- **Ejemplo:** `annotationProcessor("org.mapstruct:mapstruct-processor:1.6.3")` en Gradle.
- **Error típico:** declarar el procesador con `implementation` en vez de `annotationProcessor`: no se ejecuta y no hay mapeador.

**Lombok**
- **Definición técnica:** procesador que genera, durante la compilación, *getters*, *setters*, constructores y *builders* a partir de anotaciones como `@Getter`, `@Setter` y `@Builder`.
- **En palabras sencillas:** escribir «quiero getters» en vez de escribirlos.
- **Dónde se rompe la comparación:** no genera archivos: cambia el árbol del compilador usando APIs internas del JDK, por eso cada JDK nuevo puede afectarlo.
- **Ejemplo:** `Envio.builder().numeroGuia("EN-4401")...build()` existe gracias a `@Builder`.
- **Error típico:** usar Lombok en un DTO que puede ser `record`: el `record` ya da todo eso sin herramientas.

**MapStruct**
- **Definición técnica:** procesador que genera, a partir de una interfaz anotada con `@Mapper`, una clase `...Impl` con código Java plano que copia propiedades entre tipos.
- **En palabras sencillas:** un traductor que escribe las líneas de copia por ti, y las puedes leer.
- **Dónde se rompe la comparación:** no adivina intenciones: une por nombre, y lo que no coincide lo debes declarar.
- **Ejemplo:** `EnvioMapperImpl` en `build/generated/sources/annotationProcessor`.
- **Error típico:** usar reflexión en tiempo de ejecución (otras librerías de mapeo) y descubrir los errores en producción.

**política de destino sin mapear**
- **Definición técnica:** opción de MapStruct (`unmappedTargetPolicy`: `IGNORE`, `WARN` o `ERROR`) que define qué hace el procesador si una propiedad del tipo destino no recibe valor.
- **En palabras sencillas:** la regla «toda casilla del formulario debe tener una decisión: se llena o se deja vacía a propósito».
- **Dónde se rompe la comparación:** el valor por defecto es `WARN`, y las advertencias se ignoran con facilidad.
- **Ejemplo:** `-Amapstruct.unmappedTargetPolicy=ERROR` en `build.gradle.kts`.
- **Error típico:** «arreglar» el error con `@Mapping(target = "x", ignore = true)` sin pensar si `x` debía llenarse.

**@Named**
- **Definición técnica:** calificador de MapStruct que da nombre a un método de transformación para que solo se use cuando un `@Mapping` lo pide con `qualifiedByName`.
- **En palabras sencillas:** una herramienta con etiqueta «solo para teléfonos».
- **Dónde se rompe la comparación:** sin la etiqueta, MapStruct usa el método para **cualquier** conversión con la misma firma.
- **Ejemplo:** `@Named("enmascarar") default String enmascarar(String telefono)`.
- **Error típico:** escribir un método `String → String` sin `@Named`: se aplica a todos los textos del DTO.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

En una oficina, pasar datos del expediente al comprobante es trabajo repetitivo. Un empleado cansado se salta una
casilla o copia una de más. Si en vez de eso alguien escribe la plantilla una vez, y una máquina la llena siempre
igual, los errores dejan de ser aleatorios.

Un **procesador de anotaciones** es esa máquina, y trabaja en el momento de compilar. **Lombok** escribe los
métodos repetitivos de una clase: *getters*, *setters*, el *builder*. **MapStruct** escribe el código de copia entre
el modelo y los DTOs.

La regla más importante del tema es la **política de destino sin mapear**. Con `ERROR`, cada casilla del destino
necesita una decisión explícita: «se llena con tal campo» o «se deja vacía a propósito». Un campo nuevo del modelo
nunca aparece solo en la respuesta.

La otra lección es sobre generalización. Si le enseñas a la máquina «así se enmascara un texto» sin decirle para
qué campo, lo aplicará a todos. **@Named** limita la herramienta a su uso.

##### 2. Definición formal y vocabulario

`javac` ejecuta los **procesadores de anotaciones** que encuentra en el *classpath* de procesadores. En Gradle, esa
ruta es la configuración `annotationProcessor`, separada de `compileOnly` e `implementation`.

**Lombok** se declara dos veces: `compileOnly` (para que el código compile contra sus anotaciones) y
`annotationProcessor` (para que se ejecute). No viaja en el jar final. La BOM de Spring Boot 4.2 fija su versión en
1.18.48.

**MapStruct** son dos artefactos. `mapstruct` trae las anotaciones y viaja con la aplicación. `mapstruct-processor`
genera las implementaciones. Con `defaultComponentModel=spring`, la clase generada lleva `@Component` y se inyecta
como cualquier bean.

``lombok-mapstruct-binding` es un puente. Según la documentación de MapStruct, permite que MapStruct vea los
*getters*, *setters* y *builders* que Lombok genera en la misma compilación. El código generado lo confirma: el mapeo
de entrada usa el *builder* de Lombok (`envio.destinatarioNombre(...)`).

**@Named** y `qualifiedByName` restringen un método de transformación a los mapeos que lo piden.

##### 3. Cómo funciona por dentro, paso a paso

Cuando ejecutas `./gradlew compileJava`:

1. Gradle arranca `javac` del JDK 25 con tres procesadores, en el orden declarado: Lombok, el puente y MapStruct.
2. `javac` analiza el código fuente y construye el árbol sintáctico. Lombok, en la primera ronda, agrega los métodos
   de `@Getter`, `@Setter` y `@Builder` al árbol de `Envio`.
3. MapStruct encuentra `@Mapper` en `EnvioMapper`. Por cada método, lista las propiedades del destino y busca una
   fuente con el mismo nombre o un `@Mapping` explícito.
4. Si una propiedad del destino no tiene fuente ni `ignore = true`, la política `ERROR` produce un error de
   compilación con el nombre de la propiedad.
5. Si todo cuadra, escribe `EnvioMapperImpl.java` en `build/generated/sources/annotationProcessor/java/main`, y
   `javac` lo compila en la ronda siguiente.

```mermaid
flowchart LR
  S["código fuente: Envio con @Getter @Builder, EnvioMapper con @Mapper"] --> L["Lombok agrega getters, setters y builder"]
  L --> B["lombok-mapstruct-binding"]
  B --> M{"MapStruct: ¿cada destino tiene fuente o ignore?"}
  M -->|"no"| E["error: Unmapped target property"]
  M -->|"sí"| G["genera EnvioMapperImpl con @Component"]
  G --> C["javac compila la clase generada"]
  C --> R["en ejecución: un bean más, sin reflexión"]
```

El código generado es Java plano. Para `aRespuesta` declara una variable por propiedad, llama a cada *getter* y usa
el constructor canónico del `record`. Puedes leerlo, depurarlo y ver exactamente qué se copia.

Para elegir cómo convertir un valor, MapStruct busca métodos en la interfaz con la firma adecuada. Un método
`default String enmascarar(String)` sin calificador es candidato para **toda** propiedad `String → String`. Con
`@Named`, deja de ser candidato automático.

##### 4. Reglas, variantes y casos límite

La política por defecto es `WARN`. Las advertencias aparecen en la compilación y casi nadie las lee. Fíjala en
`ERROR` desde el primer día, como opción del compilador en Gradle o en `@Mapper(unmappedTargetPolicy = ...)`.

Para un `record` de destino, MapStruct usa el constructor canónico. Para una clase con *builder* de Lombok,
prefiere el *builder* si existe. Para una clase con *setters*, usa el constructor vacío y los *setters*.

Lombok depende de APIs internas de `javac`. Con JDK 25, la versión 1.18.48 compila, pero la JVM del compilador
advierte que Lombok llamó a `sun.misc.Unsafe::objectFieldOffset`, un método «terminally deprecated». El aviso no
rompe la compilación hoy; anuncia que una versión futura del JDK lo quitará.

Con el *daemon* de Gradle, ese aviso aparece solo la primera vez que el proceso del compilador carga Lombok. Si no lo
ves, ejecuta con `--no-daemon`.

Para los DTOs, prefiere `record` antes que Lombok. Lombok sigue siendo útil para clases mutables con muchos campos,
como el modelo interno o, en el Módulo 4, las entidades JPA (con cuidado: `@Data` en entidades genera `equals` y
`hashCode` problemáticos).

##### 5. Relación con lo que ya sabes y lo que viene

En Java, Módulo 19, Tema 1 viste anotaciones leídas en tiempo de ejecución por reflexión. Los procesadores de este
tema leen anotaciones en tiempo de compilación: el resultado es código, no reflexión.

En Java, Módulo 8, Tema 2 viste las configuraciones de Gradle. `annotationProcessor` es una más, con su propio
*classpath*.

El Tema 1 explicó por qué separar DTOs; este tema automatiza la separación sin perder control. En el Módulo 4, el
mismo mapeador convertirá entidades JPA a DTOs dentro de una transacción, antes de que la carga perezosa falle.

#### Problema resuelto 4.1
Genera con MapStruct los tres mapeos del módulo (modelo a respuesta, modelo a resumen y solicitud a modelo), con la
política `ERROR`, y lee el código generado.

**Razonamiento:**
1. Los nombres que coinciden se copian solos; los que no (`destinatarioNombre` → `destinatario`) llevan `@Mapping`.
2. En la entrada, todo lo que asigna el servidor se ignora explícitamente: así queda escrito en el código.
3. El enmascarado del teléfono es un método propio con `@Named`, usado solo por `telefonoEnmascarado`.
4. Una prueba sin Spring crea el mapeador con `Mappers.getMapper` y verifica los dos riesgos: enmascarar de más y
   aceptar campos reservados.

```java
package com.academia.envios.mapeo;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import com.academia.envios.dominio.Envio;
import com.academia.envios.dto.CrearEnvioRequest;
import com.academia.envios.dto.EnvioResponse;
import com.academia.envios.dto.EnvioResumen;

// MapStruct escribe la implementación (EnvioMapperImpl) al compilar. Con unmappedTargetPolicy=ERROR,
// cada campo de destino debe estar mapeado o ignorado EXPLÍCITAMENTE.
@Mapper
public interface EnvioMapper {

    @Mapping(target = "destinatario", source = "destinatarioNombre")
    @Mapping(target = "telefonoEnmascarado", source = "destinatarioTelefono", qualifiedByName = "enmascarar")
    EnvioResponse aRespuesta(Envio envio);

    EnvioResumen aResumen(Envio envio);

    // Los campos que el cliente NO controla se ignoran a propósito: el servicio los asigna
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "numeroGuia", ignore = true)
    @Mapping(target = "estado", ignore = true)
    @Mapping(target = "costoInterno", ignore = true)
    @Mapping(target = "notasInternas", ignore = true)
    @Mapping(target = "creadoEn", ignore = true)
    @Mapping(target = "destinatarioNombre", source = "destinatario.nombre")
    @Mapping(target = "destinatarioTelefono", source = "destinatario.telefono")
    @Mapping(target = "direccion", source = "destinatario.direccion")
    Envio aEntidad(CrearEnvioRequest solicitud);

    // @Named: sin él, MapStruct usaría este método para CUALQUIER String -> String (ver Error común)
    @Named("enmascarar")
    default String enmascarar(String telefono) {
        return telefono == null ? null : "*******" + telefono.substring(telefono.length() - 3);
    }
}
```

El método `aRespuesta` que generó MapStruct, tal como quedó en
`build/generated/sources/annotationProcessor/java/main/com/academia/envios/mapeo/EnvioMapperImpl.java`:

```java
@Component
public class EnvioMapperImpl implements EnvioMapper {

    @Override
    public EnvioResponse aRespuesta(Envio envio) {
        if ( envio == null ) {
            return null;
        }

        String destinatario = null;
        String telefonoEnmascarado = null;
        // ... (una variable por componente)

        destinatario = envio.getDestinatarioNombre();
        telefonoEnmascarado = enmascarar( envio.getDestinatarioTelefono() );
        numeroGuia = envio.getNumeroGuia();
        // ...

        EnvioResponse envioResponse = new EnvioResponse( numeroGuia, remitente, destinatario, telefonoEnmascarado, ciudadDestino, pesoKg, valorDeclarado, estado, creadoEn );

        return envioResponse;
    }
    // ...
}
```

```java
package com.academia.envios.mapeo;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;
import org.mapstruct.factory.Mappers;

import com.academia.envios.dominio.Envio;
import com.academia.envios.dto.CrearEnvioRequest;

// El mapeador generado se prueba sin Spring: Mappers.getMapper crea la implementación
class EnvioMapperTest {

    private final EnvioMapper mapper = Mappers.getMapper(EnvioMapper.class);

    @Test
    void soloElTelefonoSeEnmascara() {
        var envio = Envio.builder().numeroGuia("EN-4471").remitente("Tienda Aurora").destinatarioNombre("Laura Gómez")
                .destinatarioTelefono("3104567890").ciudadDestino("Cali").build();
        var r = mapper.aRespuesta(envio);
        assertThat(r.numeroGuia()).isEqualTo("EN-4471");
        assertThat(r.remitente()).isEqualTo("Tienda Aurora");
        assertThat(r.telefonoEnmascarado()).isEqualTo("*******890");
    }

    @Test
    void laSolicitudNoPuedeTraerCostoNiEstado() {
        var solicitud = new CrearEnvioRequest("Tienda Aurora",
                new CrearEnvioRequest.DestinatarioDto("Laura", "3104567890", "Cra 45"), "Cali", 1, BigDecimal.TEN);
        Envio e = mapper.aEntidad(solicitud);
        assertThat(e.getCostoInterno()).isNull();
        assertThat(e.getEstado()).isNull();
        assertThat(e.getDireccion()).isEqualTo("Cra 45");
    }
}
```

Si borras la línea `@Mapping(target = "costoInterno", ignore = true)`:

```text
$ ./gradlew -q compileJava 2>&1 | grep -v -E '^WARNING' | head -4
~/labs/spring/sb2/src/main/java/com/academia/envios/mapeo/EnvioMapper.java:32: error: Unmapped target property: "costoInterno".
    Envio aEntidad(CrearEnvioRequest solicitud);
          ^
1 error
```

Y el aviso de Lombok con JDK 25:

```text
$ ./gradlew -q --no-daemon clean compileJava 2>&1 | grep -v -i 'daemon' | head -4
WARNING: A terminally deprecated method in sun.misc.Unsafe has been called
WARNING: sun.misc.Unsafe::objectFieldOffset has been called by lombok.permit.Permit
WARNING: Please consider reporting this to the maintainers of class lombok.permit.Permit
WARNING: sun.misc.Unsafe::objectFieldOffset will be removed in a future release
```

**Explicación por partes.**
- **Código generado:** cada copia es una llamada a un *getter*, sin reflexión. El teléfono pasa por `enmascarar`;
  ningún otro campo.
- **Error de compilación:** `Unmapped target property: "costoInterno"`, con el archivo y la línea del método. El
  campo reservado obliga a decidir.
- **Aviso de Lombok:** cuatro líneas `WARNING` del JDK; la compilación termina bien.
- **Prueba:** `laSolicitudNoPuedeTraerCostoNiEstado` confirma que el mapeo de entrada deja `costoInterno` y `estado`
  en `null` para que los asigne el servicio.

> **Error común.** Escribir el método de enmascarado sin `@Named` (versión guardada en
> `errores/EnvioMapperSinNamed.java`). Compila sin avisos, y MapStruct lo aplica a **todos** los `String`:

```text
$ curl -s localhost:8120/api/envios/EN-4401 | jq .
{
  "numeroGuia": "*******401",
  "remitente": "*******ora",
  "destinatario": "*******e 1",
  "telefonoEnmascarado": null,
  "ciudadDestino": "*******otá",
  "pesoKg": 2.0,
  "valorDeclarado": 100000,
  "estado": "ENTREGADO",
  "creadoEn": "2026-11-26T07:08:39.287317398Z"
}
```

> La guía, el remitente, el destinatario y la ciudad salieron enmascarados. (`telefonoEnmascarado` salió `null`
> porque esa consulta se hizo después del ataque del Tema 1, que había borrado el teléfono de `EN-4401`.) El código
> que generó MapStruct en esa versión muestra el alcance real del error:

```text
$ ./gradlew -q compileJava 2>/dev/null; grep -n 'enmascarar(' build/generated/sources/annotationProcessor/java/main/com/academia/envios/mapeo/EnvioMapperImpl.java
36:        destinatario = enmascarar( envio.getDestinatarioNombre() );
37:        numeroGuia = enmascarar( envio.getNumeroGuia() );
38:        remitente = enmascarar( envio.getRemitente() );
39:        ciudadDestino = enmascarar( envio.getCiudadDestino() );
45:        String telefonoEnmascarado = enmascarar(envio.getDestinatarioTelefono());
62:        numeroGuia = enmascarar( envio.getNumeroGuia() );
63:        ciudadDestino = enmascarar( envio.getCiudadDestino() );
79:        envio.destinatarioNombre( enmascarar( solicitudDestinatarioNombre( solicitud ) ) );
80:        envio.destinatarioTelefono( enmascarar( solicitudDestinatarioTelefono( solicitud ) ) );
81:        envio.direccion( enmascarar( solicitudDestinatarioDireccion( solicitud ) ) );
82:        envio.remitente( enmascarar( solicitud.remitente() ) );
83:        envio.ciudadDestino( enmascarar( solicitud.ciudadDestino() ) );
```

> Las líneas 79 a 83 son las peores: al **crear** un envío, el nombre, el teléfono, la dirección, el remitente y la
> ciudad se habrían guardado ya enmascarados. La prueba `soloElTelefonoSeEnmascara` detecta este error.

> **Buena práctica.** Pon `unmappedTargetPolicy=ERROR` en el *build* para todo el proyecto. Cada `ignore = true`
> queda escrito y revisable en el código.

> **Prevenir errores.** Prueba los mapeadores sin Spring con `Mappers.getMapper(...)`. Son pruebas de milisegundos
> que vigilan exactamente lo que el Tema 1 quería proteger.

#### Checkpoint 4.1
¿Por qué `mapstruct` va en `implementation` y `mapstruct-processor` en `annotationProcessor`, pero Lombok va en
`compileOnly` y `annotationProcessor`?

Respuesta: tu propio código usa clases de `mapstruct` (la anotación `@Mapper` en la interfaz y `Mappers.getMapper`
en la prueba), así que deben estar al compilar y al ejecutar; el procesador solo actúa al compilar. Lombok no deja
ninguna referencia a sus clases en el *bytecode*: solo hace falta mientras `javac` trabaja.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Dependencias y opciones
Agrega a `build.gradle.kts` las tres líneas `annotationProcessor` en orden y el bloque `tasks.withType<JavaCompile>`
con las dos opciones de MapStruct.

#### Paso 2 · El mapeador
Escribe `EnvioMapper`. Ejecuta `./gradlew compileJava` y abre `EnvioMapperImpl.java` en
`build/generated/sources/annotationProcessor/java/main/com/academia/envios/mapeo/`.

#### Paso 3 · Provoca el error
Borra el `ignore` de `costoInterno`, compila y lee el error. Restáuralo.

#### Paso 4 · La prueba del mapeador
Escribe `EnvioMapperTest` y ejecútala con `./gradlew test --tests '*EnvioMapperTest'`.

#### Resumen
- Un **procesador de anotaciones** genera código durante `javac`; en Gradle se declara con `annotationProcessor`.
- **Lombok** genera métodos repetitivos; con JDK 25 avisa por `sun.misc.Unsafe`, sin romper la compilación.
- **MapStruct** genera mapeadores en Java plano, legibles y sin reflexión.
- La **política de destino sin mapear** en `ERROR` obliga a decidir cada campo.
- Un método de transformación sin **@Named** se aplica a todas las propiedades con su firma.
- `lombok-mapstruct-binding` permite que MapStruct vea lo que Lombok genera.

#### Ejercicio verificable 1
Borra `@Mapping(target = "costoInterno", ignore = true)` y compila. ¿Qué error obtienes?

Respuesta esperada: `EnvioMapper.java:32: error: Unmapped target property: "costoInterno".`

#### Ejercicio verificable 2
Con la versión sin `@Named`, ¿qué valor muestra `numeroGuia` en `GET /api/envios/EN-4401`?

Respuesta esperada: `*******401`. El método de enmascarado se aplicó a todas las propiedades de texto.

#### Ejercicio verificable 3
¿Qué versión de Lombok usa el proyecto y por qué no está escrita en `build.gradle.kts`?

Respuesta esperada: `1.18.48` (`./gradlew -q dependencies --configuration compileClasspath` muestra
`org.projectlombok:lombok -> 1.18.48`). La fija la BOM de Spring Boot 4.2.0.

#### En el trabajo
MapStruct es la librería de mapeo más usada en proyectos Spring empresariales, precisamente porque los errores
aparecen al compilar. Los equipos suelen revisar los `ignore = true` en las revisiones de código: cada uno es una
decisión de seguridad o de diseño escrita en una línea.

</details>

### Tema 5: OpenAPI con springdoc: el contrato como prueba · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- publicar el documento OpenAPI 3.1 de la API y su interfaz Swagger UI con springdoc;
- explicar cómo springdoc deduce rutas, esquemas y restricciones a partir del código;
- guardar el contrato aprobado como instantánea y compararlo en una prueba;
- reconocer dos trampas reales: el servidor que cambia según el host y las restricciones que se traducen mal.

**Conceptos clave:** OpenAPI, springdoc, Swagger UI, contrato, prueba de instantánea

#### El problema
El equipo de la aplicación móvil y dos socios integran con la API de envíos. Cada uno pregunta lo mismo: qué campos
son obligatorios, qué formato tiene el teléfono, cuántos resultados por página. Un documento en un wiki se
desactualizó en la segunda semana. Y un cambio «pequeño» de `@Max(50)` a `@Max(100)` llegó a producción sin que
nadie avisara a los socios. ¿Cómo se genera la documentación desde el código, y cómo se evita que el contrato
cambie sin que alguien lo decida?

#### Glosario del tema

**OpenAPI**
- **Definición técnica:** especificación (versión 3.1 en esta edición) que describe una API HTTP en JSON o YAML: rutas, operaciones, parámetros, esquemas de cuerpos, respuestas y servidores.
- **En palabras sencillas:** el plano de la API, legible por personas y por programas.
- **Dónde se rompe la comparación:** un plano describe; no impide que el edificio real sea distinto.
- **Ejemplo:** `"openapi":"3.1.0"` en `/v3/api-docs`.
- **Error típico:** escribir el documento a mano aparte del código: diverge en semanas.

**springdoc**
- **Definición técnica:** librería (`springdoc-openapi-starter-webmvc-ui`) que inspecciona en tiempo de ejecución los controladores, los DTOs y sus anotaciones de validación, y publica el documento OpenAPI en `/v3/api-docs`.
- **En palabras sencillas:** un dibujante que recorre el edificio terminado y saca el plano.
- **Dónde se rompe la comparación:** el dibujante interpreta: algunas reglas (`@NotBlank` junto a `@Size`) las dibuja distinto de lo que significan.
- **Ejemplo:** `@Pattern(regexp = "3\\d{9}")` aparece como `"pattern": "3\\d{9}"`.
- **Error típico:** dejar `/v3/api-docs` y Swagger UI públicos en producción sin decidirlo; springdoc lo advierte al arrancar.

**Swagger UI**
- **Definición técnica:** interfaz web que lee un documento OpenAPI y permite explorar y probar la API desde el navegador; springdoc la sirve en `/swagger-ui/index.html`.
- **En palabras sencillas:** el plano interactivo: haces clic en una ruta y la pruebas.
- **Dónde se rompe la comparación:** las peticiones que haces desde la interfaz son reales: crean datos.
- **Ejemplo:** `/swagger-ui.html` redirige con `302` a `/swagger-ui/index.html`.
- **Error típico:** probar desde Swagger UI contra producción «solo para ver».

**contrato**
- **Definición técnica:** el acuerdo público de la API (rutas, formas de petición y respuesta, restricciones, códigos) del que dependen los clientes; un cambio incompatible rompe a quien lo consume.
- **En palabras sencillas:** lo que prometiste a los demás.
- **Dónde se rompe la comparación:** algunos cambios son compatibles (agregar un campo opcional a la respuesta) y otros no (subir un límite que un cliente valida).
- **Ejemplo:** el archivo aprobado `src/test/resources/contrato/openapi.json`, de 285 líneas.
- **Error típico:** tratar el contrato como un efecto secundario del código en vez de algo que se revisa.

**prueba de instantánea**
- **Definición técnica:** prueba que compara la salida actual (aquí, el JSON de `/v3/api-docs`) con una versión aprobada guardada en el repositorio, y falla ante cualquier diferencia.
- **En palabras sencillas:** una foto del plano aprobado; si el plano nuevo no coincide, alguien tiene que mirar.
- **Dónde se rompe la comparación:** la foto no dice si el cambio es bueno o malo; solo obliga a decidirlo y a actualizarla a propósito.
- **Ejemplo:** `ContratoOpenApiTest` con `JSONAssert.assertEquals(aprobado, actual, JSONCompareMode.STRICT)`.
- **Error típico:** regenerar la instantánea automáticamente en cada *build*: la prueba deja de proteger.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Cuando un arquitecto entrega un edificio, entrega también el plano. Si el plano lo dibuja otra persona después,
seguro tendrá diferencias. Lo ideal es que el plano salga del edificio mismo, medido, y que cualquier cambio en el
edificio quede visible en el plano.

**springdoc** mide la API construida y produce el plano en formato **OpenAPI**. Lee tus controladores, tus DTOs y
las restricciones de Bean Validation del Tema 2. **Swagger UI** muestra ese plano de forma interactiva.

Pero un plano generado cambia solo cuando cambia el código. Eso es bueno para la exactitud y malo para la
estabilidad: un cambio inocente modifica el **contrato** sin que nadie lo decida.

La **prueba de instantánea** cierra ese hueco. Guarda el plano aprobado en el repositorio. Si el plano nuevo es
distinto, la prueba falla y alguien debe revisar el cambio y actualizar la foto a propósito.

##### 2. Definición formal y vocabulario

**OpenAPI** 3.1 organiza el documento en `info` (título, versión), `servers`, `paths` (rutas con sus operaciones) y
`components.schemas` (los modelos de datos). springdoc 3.2.1 produce OpenAPI 3.1.0.

**springdoc** se integra con Spring MVC. El *starter* `springdoc-openapi-starter-webmvc-ui` trae el generador y
**Swagger UI**. En esta edición no aparece en Initializr para Spring Boot 4.2: se agrega a mano. Su POM declara la
propiedad `spring-boot.version` en `4.2.0`.

Un bean `OpenAPI` personaliza lo que el código no dice: título, descripción, contacto y servidores. La propiedad
`springdoc.paths-to-exclude` deja fuera rutas internas, como el antipatrón `/api/v0`.

Una **prueba de instantánea** del **contrato** usa MockMvc para pedir `/v3/api-docs` y JSONAssert para compararlo.
`JSONCompareMode.STRICT` exige los mismos campos y valores, sin importar el orden de las claves.

##### 3. Cómo funciona por dentro, paso a paso

La primera petición a `/v3/api-docs` dispara la generación:

1. springdoc obtiene de Spring MVC el mapa de *handlers*: cada ruta y verbo con su método de controlador.
2. Por cada método crea una operación OpenAPI. Los parámetros salen de `@PathVariable`, `@RequestParam` y
   `@RequestBody`; las respuestas, del tipo de retorno.
3. Por cada tipo de parámetro o retorno, el conversor de modelos (de la librería `swagger-core`) construye un esquema.
   Recorre los componentes del `record` y su tipo JSON.
4. Lee las anotaciones de Jakarta Validation: `@NotBlank`/`@NotNull` agregan el campo a `required`, `@Size` produce
   `minLength`/`maxLength`, `@Pattern` produce `pattern`, `@DecimalMin` produce `minimum`.
5. Aplica tu bean `OpenAPI` (información y servidores) y excluye las rutas configuradas.
6. Guarda el resultado en caché y lo devuelve como JSON.

```mermaid
flowchart TD
  H["mapa de handlers de Spring MVC"] --> O["una operación por ruta y verbo"]
  O --> P["parámetros: @PathVariable, @RequestParam, @RequestBody"]
  P --> S["esquemas de los DTOs con swagger-core"]
  S --> V["restricciones de Bean Validation: required, maxLength, pattern, minimum"]
  V --> C["bean OpenAPI: info y servers"]
  C --> D["/v3/api-docs"]
  D --> U["Swagger UI"]
  D --> T["ContratoOpenApiTest compara con openapi.json aprobado"]
```

Si no declaras `servers`, springdoc lo calcula a partir de **cada petición**: esquema, host y puerto. Por eso la
instantánea tomada con `curl` en `localhost:8120` no coincidió con la de MockMvc, que usa `localhost` sin puerto. Un
servidor fijo en el bean `OpenAPI` elimina esa variación.

##### 4. Reglas, variantes y casos límite

La traducción de restricciones no siempre es fiel. Con `@NotBlank @Size(max = 80)`, el esquema muestra
`"minLength": 0` y el campo en `required`. Un cliente que genere validación desde el contrato aceptaría `""`, aunque
el servidor lo rechaza. Con solo `@NotBlank` (el teléfono) sale `"minLength": 1`.

springdoc escribe dos advertencias al arrancar: `/v3/api-docs` y `/swagger-ui.html` están activos por defecto. En
producción se suelen desactivar (`springdoc.api-docs.enabled=false`, `springdoc.swagger-ui.enabled=false`) o
proteger. La decisión es tuya; el valor por defecto es «abiertos».

La instantánea debe generarse con la misma configuración que usa la prueba. Si cambias propiedades de springdoc,
regenera y revisa. El orden de las claves no importa con JSONAssert, pero sí el orden de los elementos de un arreglo.

No todo cambio del contrato es incompatible. Agregar un campo opcional en una respuesta suele ser seguro. Volver
obligatorio un campo de entrada, quitar una ruta o cambiar un límite no lo es. La prueba no distingue: obliga a que
una persona lo haga.

El Tema 8 muestra cómo springdoc documenta dos métodos de la misma ruta con versiones distintas.

##### 5. Relación con lo que ya sabes y lo que viene

Las restricciones del Tema 2 son la fuente de buena parte del contrato. Los DTOs del Tema 1 son sus esquemas. Los
errores del Tema 3 se pueden documentar con `@ApiResponse`; aquí se dejaron fuera para que el documento sea corto.

En el Módulo 1, Tema 3 usaste ArchUnit para que la arquitectura no se degradara sin aviso. La prueba de contrato
hace lo mismo con la cara pública de la API.

El Tema 6 agrega límites de paginación que el contrato publica. En el Módulo 5, el contrato incluirá el esquema de
seguridad (tokens) que exige cada ruta.

#### Problema resuelto 5.1
Publica el contrato de la API con un título y un servidor propios, excluye el antipatrón y protégelo con una prueba
de instantánea. Comprueba que un cambio de límite rompe la prueba.

**Razonamiento:**
1. El bean `OpenAPI` agrega lo que el código no expresa: título, descripción, contacto y un servidor fijo.
2. `paths-to-exclude` deja `/api/v0/**` fuera del documento público.
3. La instantánea se genera una vez desde la aplicación en marcha, con `jq --sort-keys` para que el archivo sea
   legible en una revisión.
4. La prueba compara en modo estricto; cualquier diferencia indica un cambio de contrato.

```java
package com.academia.envios.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

// Datos generales del contrato; lo demás (rutas, esquemas, restricciones) lo deduce springdoc del código
@Configuration(proxyBeanMethods = false)
public class OpenApiConfig {

    @Bean
    OpenAPI contratoEnvios() {
        return new OpenAPI().info(new Info()
                .title("API de envíos")
                .version("1.0")
                .description("Creación y consulta de envíos con guías EN-NNNN")
                .contact(new Contact().name("Equipo de plataforma").email("plataforma@envios.example")))
                // servidor fijo: si no se declara, springdoc usa el host de CADA petición y el contrato cambia
                .servers(List.of(new Server().url("https://api.envios.example").description("producción")));
    }
}
```

```text
$ curl -s localhost:8120/v3/api-docs | jq -c '{openapi, titulo: .info.title, rutas: (.paths | keys)}'; curl -s localhost:8120/v3/api-docs | jq '.components.schemas.DestinatarioDto'
{"openapi":"3.1.0","titulo":"API de envíos","rutas":["/api/envios","/api/envios/{numeroGuia}"]}
{
  "type": "object",
  "properties": {
    "nombre": {
      "type": "string",
      "maxLength": 80,
      "minLength": 0
    },
    "telefono": {
      "type": "string",
      "minLength": 1,
      "pattern": "3\\d{9}"
    },
    "direccion": {
      "type": "string",
      "maxLength": 120,
      "minLength": 0
    }
  },
  "required": [
    "direccion",
    "nombre",
    "telefono"
  ]
}
```

```text
$ curl -s -o /dev/null -w 'swagger-ui.html -> HTTP %{http_code} -> %{redirect_url}\n' localhost:8120/swagger-ui.html
swagger-ui.html -> HTTP 302 -> http://localhost:8120/swagger-ui/index.html
```

La instantánea aprobada se genera así y se agrega al repositorio:

```text
$ curl -s localhost:8120/v3/api-docs | jq --sort-keys . > src/test/resources/contrato/openapi.json && jq -c '.servers, .info.title' src/test/resources/contrato/openapi.json && wc -l < src/test/resources/contrato/openapi.json
[{"description":"producción","url":"https://api.envios.example"}]
"API de envíos"
285
```

```java
package com.academia.envios.web;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import java.nio.file.Files;
import java.nio.file.Path;

import org.junit.jupiter.api.Test;
import org.skyscreamer.jsonassert.JSONAssert;
import org.skyscreamer.jsonassert.JSONCompareMode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

// El contrato como prueba: si el OpenAPI generado cambia, esta prueba falla y obliga a revisar el cambio
@SpringBootTest
@AutoConfigureMockMvc
class ContratoOpenApiTest {

    @Autowired
    MockMvc mvc;

    @Test
    void elContratoPublicadoNoCambiaSinRevision() throws Exception {
        String actual = mvc.perform(get("/v3/api-docs")).andReturn().getResponse().getContentAsString();
        String aprobado = Files.readString(Path.of("src/test/resources/contrato/openapi.json"));
        // STRICT: mismos campos y mismos valores; el orden de las claves no importa
        JSONAssert.assertEquals(aprobado, actual, JSONCompareMode.STRICT);
    }
}
```

Con la prueba en verde, se cambia `@Max(50)` por `@Max(100)` en `tamano`:

```text
$ ./gradlew test --tests '*ContratoOpenApiTest'   # después de cambiar @Max(50) por @Max(100) en tamano
ContratoOpenApiTest > elContratoPublicadoNoCambiaSinRevision() FAILED
--- mensaje del informe de la prueba:
java.lang.AssertionError: paths./api/envios.get.parameters[2].schema.maximum
Expected: 50
got: 100
```

**Explicación por partes.**
- **Documento:** OpenAPI 3.1.0, título «API de envíos» y solo dos rutas públicas: `/api/v0` quedó fuera.
- **`DestinatarioDto`:** `pattern` del teléfono, `maxLength` del nombre y la dirección, y los tres en `required`.
- **Swagger UI:** `/swagger-ui.html` redirige a `/swagger-ui/index.html`.
- **Fallo:** JSONAssert indica la ruta exacta del cambio, `paths./api/envios.get.parameters[2].schema.maximum`, con
  el valor aprobado (`50`) y el nuevo (`100`).

> **Error común.** Generar la instantánea con `curl` sin declarar `servers`. La prueba falló en su primera ejecución:

```text
$ ./gradlew test --tests '*ContratoOpenApiTest'   # instantánea tomada desde localhost:8120, prueba con MockMvc
ContratoOpenApiTest > elContratoPublicadoNoCambiaSinRevision() FAILED
--- mensaje del informe de la prueba:
java.lang.AssertionError: servers[0].url
Expected: http://localhost:8120
     got: http://localhost
```

> springdoc había escrito el host de cada petición. Declara el servidor en el bean `OpenAPI` y regenera la
> instantánea.

> **Error común.** Confiar en que el contrato refleja `@NotBlank` cuando hay `@Size`. El esquema de `nombre` dice
> `"minLength": 0`. Si un cliente genera validaciones desde el contrato, aceptará texto vacío. Revisa el esquema
> generado de cada campo importante.

> **Buena práctica.** Revisa el diff de `openapi.json` en cada solicitud de cambio como revisas el código. Es la forma
> más rápida de ver qué percibirá un cliente.

> **Prevenir errores.** Decide explícitamente si `/v3/api-docs` y Swagger UI quedan activos en producción. springdoc
> lo advierte con dos líneas `WARN` en cada arranque mientras no lo decidas.

#### Checkpoint 5.1
Si agregas a `EnvioResponse` un campo nuevo `String ciudadOrigen`, ¿falla `ContratoOpenApiTest`? ¿Es un cambio
compatible?

Respuesta: sí falla, porque el esquema `EnvioResponse` cambia y el modo es estricto. Para la mayoría de clientes es un
cambio compatible (un campo más en la respuesta); se revisa, se acepta y se regenera la instantánea.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Dependencia y configuración
Agrega `springdoc-openapi-starter-webmvc-ui:3.2.1`, el bean `OpenAPI` y `springdoc.paths-to-exclude`. Arranca y abre
`http://localhost:8120/swagger-ui/index.html` en el navegador.

#### Paso 2 · La instantánea
Con la aplicación en marcha, ejecuta la orden de `jq --sort-keys` que guarda `src/test/resources/contrato/openapi.json`.

#### Paso 3 · La prueba
Escribe `ContratoOpenApiTest` y ejecútala. Luego cambia un límite, ejecuta de nuevo, lee el mensaje y deshaz el
cambio.

#### Resumen
- **OpenAPI** describe rutas, parámetros, esquemas y servidores de la API.
- **springdoc** genera el documento desde el código y las restricciones de Bean Validation.
- **Swagger UI** permite explorar y probar la API; sus peticiones son reales.
- El **contrato** es lo que prometes a los clientes; un bean `OpenAPI` completa lo que el código no dice.
- Una **prueba de instantánea** obliga a revisar cada cambio del contrato.
- Sin `servers` explícito, el documento cambia según el host de la petición.

#### Ejercicio verificable 1
Cambia `@Max(50)` por `@Max(100)` en `tamano` y ejecuta la prueba de contrato. ¿Qué ruta JSON informa el fallo?

Respuesta esperada: `paths./api/envios.get.parameters[2].schema.maximum`, con `Expected: 50` y `got: 100`.

#### Ejercicio verificable 2
En el documento generado, ¿qué `minLength` tiene el campo `remitente` de `CrearEnvioRequest`?

Respuesta esperada: `0`, porque `@Size(max = 80)` define el mínimo aunque también exista `@NotBlank`.

#### Ejercicio verificable 3
¿Qué código responde `GET /swagger-ui.html` y hacia dónde redirige?

Respuesta esperada: `302`, hacia `http://localhost:8120/swagger-ui/index.html`.

#### En el trabajo
Las empresas que exponen APIs a terceros publican el documento OpenAPI en un portal de desarrolladores y generan
clientes (SDK) a partir de él. Los equipos maduros agregan al *pipeline* una comparación de contratos que distingue
cambios compatibles de incompatibles; la prueba de instantánea es el primer paso, sin herramientas extra.

</details>

### Tema 6: Paginación HTTP con validación y un límite de recursos explícito · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- paginar un listado con parámetros `pagina` y `tamano` validados y con valores por defecto;
- devolver una página con los metadatos que el cliente necesita para navegar;
- justificar un límite máximo de tamaño con números de bytes y de costo;
- comparar tu paginación con la de Spring Data (`Pageable`) y sus valores por defecto.

**Conceptos clave:** paginación, página, tamaño de página, límite de recursos, Pageable

#### El problema
El listado de envíos devolvía todo. Con 57 envíos de prueba no se notaba; con los 2 millones de producción, una
sola petición de un socio mal configurado ocupó la memoria del servidor y tumbó la API durante una hora. ¿Cómo se
reparte un listado en páginas, cuánto es «demasiado» por página, y qué responde la API cuando alguien pide más de lo
permitido?

#### Glosario del tema

**paginación**
- **Definición técnica:** técnica para devolver una colección grande en fragmentos sucesivos, identificados por un número de página y un tamaño (paginación por desplazamiento) o por un cursor.
- **En palabras sencillas:** leer un directorio telefónico de a una hoja.
- **Dónde se rompe la comparación:** si alguien agrega un nombre mientras lees, las hojas siguientes se corren una posición.
- **Ejemplo:** `GET /api/envios?ciudad=Bogotá&tamano=5&pagina=3`.
- **Error típico:** paginar sin orden estable: el mismo elemento aparece en dos páginas o en ninguna.

**página**
- **Definición técnica:** respuesta que contiene un fragmento de la colección y metadatos: número de página, tamaño, total de elementos y total de páginas.
- **En palabras sencillas:** la hoja, con el «hoja 4 de 4» al pie.
- **Dónde se rompe la comparación:** contar el total cuesta una consulta extra en una base de datos real.
- **Ejemplo:** `Pagina<EnvioResumen>(contenido, pagina, tamano, totalElementos, totalPaginas)`.
- **Error típico:** numerar páginas desde 1 en el cliente y desde 0 en el servidor sin documentarlo.

**tamaño de página**
- **Definición técnica:** cantidad máxima de elementos de una página, pedida por el cliente dentro de un rango que el servidor define.
- **En palabras sencillas:** cuántos nombres caben en cada hoja.
- **Dónde se rompe la comparación:** la última hoja puede tener menos.
- **Ejemplo:** `@Min(1) @Max(50) int tamano` con valor por defecto `20`.
- **Error típico:** aceptar `tamano=0` o negativo: divisiones por cero o resultados vacíos inexplicables.

**límite de recursos**
- **Definición técnica:** cota explícita al trabajo que una sola petición puede exigir (filas, bytes, tiempo); OWASP la clasifica como *Unrestricted Resource Consumption* (API4:2023) cuando falta.
- **En palabras sencillas:** «máximo 50 por pedido», para que nadie se lleve todo el inventario de una vez.
- **Dónde se rompe la comparación:** un límite por petición no impide muchas peticiones; eso es limitación de tasa (Módulo 5).
- **Ejemplo:** `tamano=51` responde `400` con «must be less than or equal to 50».
- **Error típico:** «recortar» en silencio a 50 cuando piden 500: el cliente cree que recibió todo.

**Pageable**
- **Definición técnica:** interfaz de Spring Data que representa número de página, tamaño y orden; Spring MVC la resuelve desde `page`, `size` y `sort` cuando Spring Data está en el *classpath*.
- **En palabras sencillas:** el formulario estándar de paginación que trae Spring Data.
- **Dónde se rompe la comparación:** sus límites (`max-page-size`, 2000 por defecto) se aplican sin validar como un error.
- **Ejemplo:** `spring.data.web.pageable.default-page-size` vale `20` y `max-page-size`, `2000`.
- **Error típico:** confiar en el máximo por defecto de 2000 para una API pública.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Un directorio telefónico no se entrega en una sola hoja gigante. Se divide en **páginas** con el mismo número de
nombres, y al pie dice cuántas hay. El lector pide la hoja que quiere y sabe cuándo terminó.

La **paginación** de una API es igual. El cliente pide `pagina` y `tamano`, y recibe esa hoja y los totales. Con eso
puede mostrar «página 4 de 4» o decidir si pide la siguiente.

El **tamaño de página** tiene que tener un techo. Si un cliente pide un millón de filas en una página, el servidor
tiene que leerlas, convertirlas a JSON y enviarlas. Un **límite de recursos** explícito, aquí 50, protege a todos los
clientes de uno solo.

Spring Data ofrece su propio formulario, **Pageable**, con sus propios valores por defecto. Este tema implementa la
paginación a mano, con validación, para que veas cada pieza; el Módulo 4 usará `Pageable` sobre la base de datos.

##### 2. Definición formal y vocabulario

La **paginación** por desplazamiento calcula `desde = pagina × tamano` y toma `tamano` elementos a partir de ahí. En
SQL eso es `OFFSET` y `LIMIT`. Requiere un orden estable: aquí, por número de guía.

La **página** devuelta es el `record` genérico `Pagina<T>` con cinco campos. `totalPaginas` se calcula como el techo
de `totalElementos / tamano`.

El **tamaño de página** se valida con `@Min(1) @Max(50)`. La página, con `@Min(0)` y un techo alto (`@Max(10_000)`)
para evitar desplazamientos absurdos. Ambos tienen valores por defecto en `@RequestParam(defaultValue = ...)`.

El **límite de recursos** es la decisión de diseño: cuánto puede pedir una petición. La respuesta a un exceso es un
`400` con el mismo formato del Tema 3, no un recorte silencioso.

**Pageable** es la abstracción de Spring Data. Según los metadatos de Spring Boot 4.2, sus propiedades por defecto
son `default-page-size=20`, `max-page-size=2000` y numeración desde 0.

##### 3. Cómo funciona por dentro, paso a paso

Para `GET /api/envios?ciudad=Bogotá&tamano=5&pagina=3`:

1. Spring MVC convierte `pagina` y `tamano` de texto a `int`. Si no puede (`tamano=veinte`), responde `400` «Failed to
   convert» sin llegar al método.
2. La validación de método del Tema 2 revisa `@Min` y `@Max`. Si falla, responde `400` con la lista de parámetros.
3. El servicio cuenta los envíos de Bogotá (19) y pide al repositorio la porción desde `3 × 5 = 15`, de 5 elementos.
4. El repositorio filtra, ordena por guía, salta 15 y toma 5. Solo quedan 4.
5. El servicio mapea cada envío a `EnvioResumen`, que tiene 3 campos en vez de 9, y arma la página.
6. Jackson serializa el `record`.

```mermaid
flowchart TD
  Q["GET /api/envios?ciudad=Bogotá&tamano=5&pagina=3"] --> C{"¿se convierten a int?"}
  C -->|"no"| E1["400 Failed to convert"]
  C -->|"sí"| V{"¿@Min y @Max?"}
  V -->|"no"| E2["400 parámetros inválidos"]
  V -->|"sí"| T["contar: 19 de Bogotá"]
  T --> S["ordenar por guía, saltar 15, tomar 5"]
  S --> M["mapear a EnvioResumen"]
  M --> P["Pagina: 4 filas, página 3 de 4"]
```

El costo de la petición crece con el tamaño. En la medición de esta edición, una página de 1 envío pesa 147 bytes y
una de 50 pesa 3 584. Sin límite, el peso crece sin techo, y con él la memoria y el tiempo de serialización.

En una base de datos, el desplazamiento también cuesta: `OFFSET 100000` obliga a recorrer y descartar cien mil filas.
Por eso el techo de `pagina` también importa, y las APIs muy grandes usan paginación por cursor.

##### 4. Reglas, variantes y casos límite

Una página fuera de rango (`pagina=99`) no es un error: devuelve contenido vacío con los totales correctos. El
cliente sabe que terminó por `totalPaginas`.

Rechazar con `400` es preferible a recortar. Si un cliente pide 500 y recibe 50 sin aviso, puede creer que no hay
más datos. `Pageable` de Spring Data recorta a `max-page-size` sin error; por eso conviene bajar ese máximo o validar
antes.

La numeración desde 0 o desde 1 es una decisión del contrato. Spring Data usa 0 por defecto y ofrece
`one-indexed-parameters`. Aquí se usa 0 y queda documentado en OpenAPI (`"minimum": 0`).

El total de elementos puede ser caro. Con millones de filas, `COUNT(*)` cuesta tanto como la consulta. Spring Data
ofrece `Slice`, que solo dice si hay página siguiente, sin total.

La paginación por desplazamiento tiene un problema de consistencia: si entra un envío mientras el cliente pagina, los
siguientes elementos se corren y uno puede repetirse. La paginación por cursor (`despues=EN-4450`) lo evita.

##### 5. Relación con lo que ya sabes y lo que viene

Los parámetros se validan con la validación de método del Tema 2, y sus errores salen con el formato del Tema 3.
El límite aparece en el contrato del Tema 5: fue justamente el cambio que la prueba de instantánea detectó.

`EnvioResumen` es otro DTO de salida (Tema 1): para un listado, menos campos significan menos bytes por fila.

En el Módulo 3 la consulta será SQL con `LIMIT` y `OFFSET`. En el Módulo 4 se usará `Pageable` con Spring Data JPA, y
el tema «páginas DTO» volverá sobre el costo del conteo y de las relaciones.

#### Problema resuelto 6.1
Pagina el listado de envíos con filtro opcional por ciudad, tamaño por defecto de 20 y máximo de 50, y mide el peso
de las respuestas en los bordes del rango.

**Razonamiento:**
1. Validar los dos parámetros con `@Min`/`@Max` y dar valores por defecto.
2. Ordenar siempre por guía para que las páginas sean estables.
3. Devolver `EnvioResumen` y no `EnvioResponse` para que cada fila pese menos.
4. Medir con `curl -w '%{size_download}'` los tamaños 0, 1, 50 y 51.

```java
package com.academia.envios.dto;

import java.util.List;

// Página de resultados con lo justo para navegar
public record Pagina<T>(List<T> contenido, int pagina, int tamano, long totalElementos, int totalPaginas) {
}
```

```java
package com.academia.envios.dto;

import com.academia.envios.dominio.EstadoEnvio;

// Fila del listado: pocos campos para que una página pese poco
public record EnvioResumen(String numeroGuia, String ciudadDestino, EstadoEnvio estado) {
}
```

```java
package com.academia.envios.servicio;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

import org.springframework.stereotype.Service;

import com.academia.envios.dominio.EstadoEnvio;
import com.academia.envios.dominio.Envio;
import com.academia.envios.dto.CrearEnvioRequest;
import com.academia.envios.dto.EnvioResponse;
import com.academia.envios.dto.EnvioResumen;
import com.academia.envios.dto.Pagina;
import com.academia.envios.mapeo.EnvioMapper;
import com.academia.envios.repositorio.RepositorioEnvios;

@Service
public class EnvioService {

    private static final Map<String, Long> COSTO_POR_KILO = Map.of(
            "Bogotá", 2900L, "Medellín", 3300L, "Cali", 3500L, "Barranquilla", 4100L);

    private final RepositorioEnvios repositorio;
    private final EnvioMapper mapper;
    private final Clock reloj;
    private final AtomicInteger siguiente = new AtomicInteger(5001);

    public EnvioService(RepositorioEnvios repositorio, EnvioMapper mapper, Clock reloj) {
        this.repositorio = repositorio;
        this.mapper = mapper;
        this.reloj = reloj;
    }

    public EnvioResponse crear(CrearEnvioRequest solicitud) {
        Long costoKilo = COSTO_POR_KILO.get(solicitud.ciudadDestino());
        if (costoKilo == null) {
            throw new CiudadSinCobertura(solicitud.ciudadDestino());
        }
        Envio envio = mapper.aEntidad(solicitud);
        envio.setNumeroGuia("EN-" + siguiente.getAndIncrement());
        envio.setEstado(EstadoEnvio.CREADO);
        envio.setCostoInterno(BigDecimal.valueOf(Math.round(costoKilo * solicitud.pesoKg())));
        envio.setCreadoEn(Instant.now(reloj));
        return mapper.aRespuesta(repositorio.guardar(envio));
    }

    public EnvioResponse consultar(String numeroGuia) {
        return repositorio.buscar(numeroGuia).map(mapper::aRespuesta)
                .orElseThrow(() -> new EnvioNoEncontrado(numeroGuia));
    }

    public Envio entidad(String numeroGuia) {
        return repositorio.buscar(numeroGuia).orElseThrow(() -> new EnvioNoEncontrado(numeroGuia));
    }

    public Pagina<EnvioResumen> listar(String ciudad, int pagina, int tamano) {
        long total = repositorio.contar(ciudad);
        var contenido = repositorio.pagina(ciudad, pagina * tamano, tamano).stream().map(mapper::aResumen).toList();
        return new Pagina<>(contenido, pagina, tamano, total, (int) Math.ceil(total / (double) tamano));
    }
}
```

```java
package com.academia.envios.repositorio;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

import org.springframework.stereotype.Repository;

import com.academia.envios.dominio.Envio;

// En memoria; en el Módulo 3 esto será una tabla de PostgreSQL
@Repository
public class RepositorioEnvios {

    private final ConcurrentHashMap<String, Envio> porGuia = new ConcurrentHashMap<>();
    private final AtomicLong secuencia = new AtomicLong();

    public Envio guardar(Envio envio) {
        if (envio.getId() == null) {
            envio.setId(secuencia.incrementAndGet());
        }
        porGuia.put(envio.getNumeroGuia(), envio);
        return envio;
    }

    public Optional<Envio> buscar(String numeroGuia) {
        return Optional.ofNullable(porGuia.get(numeroGuia));
    }

    public List<Envio> pagina(String ciudad, int desde, int cuantos) {
        return filtrados(ciudad).skip(desde).limit(cuantos).toList();
    }

    public long contar(String ciudad) {
        return filtrados(ciudad).count();
    }

    private java.util.stream.Stream<Envio> filtrados(String ciudad) {
        return porGuia.values().stream()
                .filter(e -> ciudad == null || e.getCiudadDestino().equalsIgnoreCase(ciudad))
                .sorted(Comparator.comparing(Envio::getNumeroGuia));
    }
}
```

```text
$ curl -s 'localhost:8120/api/envios' | jq -c '{pagina, tamano, totalElementos, totalPaginas, filas: (.contenido|length)}'; curl -s 'localhost:8120/api/envios?ciudad=Bogot%C3%A1&tamano=5&pagina=3' | jq -c .; curl -s 'localhost:8120/api/envios?tamano=50&pagina=99' | jq -c '{pagina, totalPaginas, filas: (.contenido|length)}'
{"pagina":0,"tamano":20,"totalElementos":57,"totalPaginas":3,"filas":20}
{"contenido":[{"numeroGuia":"EN-4448","ciudadDestino":"Bogotá","estado":"CREADO"},{"numeroGuia":"EN-4451","ciudadDestino":"Bogotá","estado":"DEVUELTO"},{"numeroGuia":"EN-4454","ciudadDestino":"Bogotá","estado":"ENTREGADO"},{"numeroGuia":"EN-4457","ciudadDestino":"Bogotá","estado":"EN_RUTA"}],"pagina":3,"tamano":5,"totalElementos":19,"totalPaginas":4}
{"pagina":99,"totalPaginas":2,"filas":0}
```

```text
$ for t in 0 1 50 51; do curl -s -o /dev/null -w "tamano=$t -> HTTP %{http_code}, %{size_download} bytes\n" "localhost:8120/api/envios?tamano=$t"; done; curl -s 'localhost:8120/api/envios?tamano=veinte' | jq -c .
tamano=0 -> HTTP 400, 222 bytes
tamano=1 -> HTTP 200, 147 bytes
tamano=50 -> HTTP 200, 3584 bytes
tamano=51 -> HTTP 400, 220 bytes
{"detail":"Failed to convert 'tamano' with value: 'veinte'","status":400,"title":"Bad Request"}
```

**Explicación por partes.**
- **Por defecto:** página 0 de tamaño 20; 57 envíos en 3 páginas.
- **Bogotá, página 3 de tamaño 5:** 19 envíos en 4 páginas; la última trae 4 filas (`EN-4448` a `EN-4457`).
- **Página 99:** contenido vacío y `totalPaginas` 2 con tamaño 50; no es un error.
- **Bordes:** `0` y `51` se rechazan con `400`; `1` pesa 147 bytes y `50`, 3 584.
- **`veinte`:** la conversión falla antes de validar, con «Failed to convert 'tamano' with value: 'veinte'».

> **Error común.** Paginar sin orden explícito. Un `ConcurrentHashMap` no garantiza orden de recorrido; sin el
> `sorted(Comparator.comparing(Envio::getNumeroGuia))` del repositorio, dos peticiones a la misma página pueden
> devolver envíos distintos. En SQL ocurre lo mismo sin `ORDER BY`.

> **Error común.** Escribir una prueba de paginación que depende de datos que otras pruebas cambian. La primera
> versión de `paginaConLimite` filtraba por Cali y esperaba 19 envíos; falló con `expected:<19> but was:<20>`,
> porque otra prueba del mismo contexto había creado un envío a Cali. Filtra por datos que nadie modifica o aísla
> los datos de cada prueba.

> **Buena práctica.** Publica el máximo en el contrato y en la documentación, y responde `400` al superarlo. Un
> límite explícito y documentado es parte del diseño, no una restricción escondida.

> **Rendimiento.** Una fila de `EnvioResumen` pesa unos 70 bytes en esta API (3 584 / 50). Un solo `EnvioResponse`
> completo, el del `201` del Tema 2, pesa 244 bytes. Para listados, el DTO pequeño es la primera optimización.

#### Checkpoint 6.1
¿Por qué `pagina=99` responde `200` con una lista vacía y `pagina=-1` responde `400`?

Respuesta: `99` es un número de página válido que simplemente está después del final; el cliente lo detecta con
`totalPaginas`. `-1` no tiene sentido en ningún caso y viola `@Min(0)`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · El DTO de página
Crea `Pagina<T>` y `EnvioResumen`, y el método `aResumen` en el mapeador.

#### Paso 2 · Repositorio y servicio
Escribe `pagina` y `contar` en el repositorio, ordenados por guía, y `listar` en el servicio.

#### Paso 3 · El controlador
Agrega `listar` a `EnvioController` con las restricciones. Prueba los bordes con la orden de `curl` del problema
resuelto.

#### Resumen
- La **paginación** por desplazamiento necesita un orden estable.
- Una **página** trae contenido y metadatos: página, tamaño, total de elementos y de páginas.
- El **tamaño de página** se valida con un mínimo y un máximo y tiene valor por defecto.
- Un **límite de recursos** explícito protege la API; se responde `400`, no se recorta en silencio.
- **Pageable** de Spring Data usa por defecto 20 por página y un máximo de 2000, y recorta sin error.
- Una página fuera de rango devuelve contenido vacío; un parámetro inválido, `400`.

#### Ejercicio verificable 1
Pide `GET /api/envios?ciudad=Medellín&tamano=10&pagina=1`. ¿Cuántos elementos totales, cuántas páginas y cuántas
filas trae?

Respuesta esperada: `{"totalElementos":19,"totalPaginas":2,"filas":9}`.

#### Ejercicio verificable 2
¿Qué responde `GET /api/envios?tamano=0`?

Respuesta esperada: `400` (222 bytes), con el error `must be greater than or equal to 1` para `tamano`.

#### Ejercicio verificable 3
¿Qué responde `GET /api/envios?tamano=50&pagina=99`?

Respuesta esperada: `200` con `{"pagina":99,"totalPaginas":2,"filas":0}` al resumirlo con `jq`.

#### En el trabajo
Las APIs públicas de comercio y logística publican siempre un máximo por página (50, 100 o 250 son comunes). Los
incidentes de memoria por «exportar todo por la API» son frecuentes cuando falta. Cuando un socio necesita volúmenes
grandes, la respuesta correcta es un proceso de exportación asíncrono, no subir el límite.

</details>

### Tema 7: JSON con Jackson 3: JsonMapper, fechas y valores por defecto nuevos · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- usar `JsonMapper` de Jackson 3 (paquete `tools.jackson`) y obtener el que configura Spring Boot;
- predecir cómo se escriben `Instant`, `LocalDate`, `Duration` y `BigDecimal` sin configuración;
- enumerar cuatro valores por defecto que cambiaron de Jackson 2 a Jackson 3, comprobados en ejecución;
- leer el error de un `null` en un campo primitivo y decidir si es lo que quieres.

**Conceptos clave:** Jackson 3, JsonMapper, valor por defecto, ISO-8601, excepción no comprobada

#### El problema
Un socio migró su cliente al formato nuevo de la API y envió `"pesoKg": null`. Con la versión anterior de la API,
basada en Jackson 2, eso se convertía en `0.0` en silencio y el envío se cotizaba gratis. Con Spring Boot 4 la misma
petición falla. Además, el equipo que copió ejemplos de internet escribió `import com.fasterxml.jackson.databind...`
y nada compila. ¿Qué cambió en Jackson 3, y cómo sabes qué hace tu `JsonMapper` sin adivinar?

#### Glosario del tema

**Jackson 3**
- **Definición técnica:** versión mayor de la librería de JSON, con paquetes `tools.jackson.*` (antes `com.fasterxml.jackson.*`), soporte de `java.time` integrado y valores por defecto distintos; Spring Boot 4.2 trae la 3.1.8.
- **En palabras sencillas:** la nueva edición del traductor entre objetos Java y JSON.
- **Dónde se rompe la comparación:** las anotaciones siguen en el paquete viejo, `com.fasterxml.jackson.annotation`, del artefacto `jackson-annotations` 2.21.
- **Ejemplo:** `import tools.jackson.databind.json.JsonMapper;`.
- **Error típico:** copiar `import com.fasterxml.jackson.databind.ObjectMapper;` de un tutorial: ese paquete no está en el proyecto.

**JsonMapper**
- **Definición técnica:** la clase de Jackson 3 que lee y escribe JSON; es inmutable una vez construida y se configura con `JsonMapper.builder()`.
- **En palabras sencillas:** el traductor ya configurado; si quieres otra configuración, construyes otro.
- **Dónde se rompe la comparación:** en Jackson 2 se cambiaba la configuración del `ObjectMapper` sobre la marcha; en Jackson 3 no.
- **Ejemplo:** `ctx.getBean(JsonMapper.class)` devuelve el que usa Spring MVC.
- **Error típico:** crear un `JsonMapper` nuevo en cada petición: se pierde la configuración de Spring y se paga su construcción cada vez.

**valor por defecto**
- **Definición técnica:** el estado (activada o no) de cada `SerializationFeature`, `DeserializationFeature`, `MapperFeature` y `DateTimeFeature` cuando nadie lo configura.
- **En palabras sencillas:** cómo se comporta el traductor «de fábrica».
- **Dónde se rompe la comparación:** «de fábrica» cambió entre ediciones: la misma petición se comporta distinto en Jackson 2 y 3.
- **Ejemplo:** `FAIL_ON_NULL_FOR_PRIMITIVES` es `false` en Jackson 2.21.8 y `true` en Jackson 3.1.8.
- **Error típico:** asumir los valores de Jackson 2 en una migración.

**ISO-8601**
- **Definición técnica:** norma internacional para escribir fechas, horas y duraciones como texto (`2026-11-27`, `2026-11-25T21:30:00Z`, `PT1H30M`).
- **En palabras sencillas:** la forma universal de escribir fechas para que todos las entiendan igual.
- **Dónde se rompe la comparación:** una hora sin zona (`LocalDateTime`) no dice en qué lugar del mundo ocurrió.
- **Ejemplo:** Jackson 3 escribe un `Duration` de 90 minutos como `"PT1H30M"`.
- **Error típico:** enviar fechas como números de milisegundos: ilegibles y ambiguos en precisión.

**excepción no comprobada**
- **Definición técnica:** excepción que hereda de `RuntimeException` y no exige `throws` ni `try`; en Jackson 3, `JacksonException` lo es (en Jackson 2 heredaba de `IOException`).
- **En palabras sencillas:** un error que puedes atender, pero el compilador no te obliga.
- **Dónde se rompe la comparación:** que no sea obligatorio atenderla no significa que no ocurra.
- **Ejemplo:** `mapper.writeValueAsString(evento)` en `JacksonDemo` no necesita `try`.
- **Error típico:** dejar sin atender un error de lectura en un proceso por lotes: un registro malo detiene todo el lote.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Imagina que tu empresa cambia de traductor oficial. El nuevo traduce mejor, pero tiene otras costumbres: escribe las
fechas en formato internacional, no acepta casillas vacías donde debe ir un número y ordena ciertos campos. Si no
conoces esas costumbres, te sorprenden en producción.

**Jackson 3** es ese traductor nuevo, y Spring Boot 4 lo trae por defecto. Su objeto principal es **JsonMapper**, que
convierte objetos Java en JSON y al revés. Cada costumbre es un **valor por defecto** que puedes consultar.

Lo más visible son las fechas. Jackson 3 escribe `java.time` en **ISO-8601** sin configurar nada. Y lo más
peligroso es el `null` en un número primitivo: antes se convertía en cero en silencio; ahora falla.

La regla de este tema es no adivinar. Un programa de diez líneas puede imprimir cada valor por defecto del
`JsonMapper` que usas, y compararlo con el de Jackson 2.

##### 2. Definición formal y vocabulario

**Jackson 3** reorganizó los paquetes. `tools.jackson.core` y `tools.jackson.databind` reemplazan a
`com.fasterxml.jackson.core` y `com.fasterxml.jackson.databind`. Las anotaciones (`@JsonProperty`, `@JsonIgnore`)
siguen en `com.fasterxml.jackson.annotation`. El árbol de dependencias muestra `jackson-annotations:2.21` junto a
`jackson-databind:3.1.8`.

**JsonMapper** reemplaza el uso habitual de `ObjectMapper` para JSON. Es inmutable: se configura con un *builder* y,
para cambiar algo, se crea otro con `rebuild()`. Spring Boot registra uno como bean, configurado con las propiedades
`spring.jackson.*`.

Las opciones se agrupan en enumeraciones. `SerializationFeature` y `DeserializationFeature` controlan escritura y
lectura. `MapperFeature` controla la introspección. `DateTimeFeature`, nueva, reúne las opciones de fechas que antes
estaban repartidas.

Las fechas y duraciones de `java.time` se escriben en **ISO-8601** porque el módulo de `java.time` ahora es parte del
núcleo y `WRITE_DATES_AS_TIMESTAMPS` está desactivado. `JacksonException` es una **excepción no comprobada**.

##### 3. Cómo funciona por dentro, paso a paso

Cuando un controlador devuelve un `record`, ocurre esto:

1. Spring MVC elige `JacksonJsonHttpMessageConverter`, que envuelve el bean `JsonMapper` de Spring Boot.
2. El `JsonMapper` busca en su caché un serializador para la clase. Si no hay, lo construye por introspección.
3. Para un `record`, la introspección encuentra los componentes y el constructor canónico. Los componentes del
   constructor van primero y en su orden de declaración (`SORT_CREATOR_PROPERTIES_FIRST`), aunque
   `SORT_PROPERTIES_ALPHABETICALLY` esté activo.
4. Cada componente se escribe con el serializador de su tipo: `Instant` como texto ISO con `Z`, `LocalDate` como
   `aaaa-mm-dd`, `Duration` como `PT...`, `BigDecimal` como número con su escala.
5. Un `Optional.empty()` se escribe como `null`.

```mermaid
flowchart LR
  R["record Evento"] --> C["JacksonJsonHttpMessageConverter"]
  C --> M["JsonMapper de Spring Boot"]
  M --> I["introspección: constructor canónico primero"]
  I --> T["Instant: 2026-11-25T21:30:00Z"]
  I --> L["LocalDate: 2026-11-27"]
  I --> D["Duration: PT1H30M"]
  I --> B["BigDecimal: 180000.00"]
  J["JSON entrante con pesoKg null"] --> M
  M --> X{"FAIL_ON_NULL_FOR_PRIMITIVES"}
  X -->|"true en Jackson 3"| E["MismatchedInputException: 400"]
```

En la lectura, Jackson construye el `record` con su constructor canónico. Para cada propiedad del JSON busca el
componente; si no existe y `FAIL_ON_UNKNOWN_PROPERTIES` está desactivado, la ignora. Si el JSON trae `null` para un
primitivo y `FAIL_ON_NULL_FOR_PRIMITIVES` está activo, lanza `MismatchedInputException`. Spring MVC la envuelve en
`HttpMessageNotReadableException` y responde `400`.

##### 4. Reglas, variantes y casos límite

Estos son los cuatro valores por defecto comprobados en esta edición, con Jackson 2.21.8 y Jackson 3.1.8:
`WRITE_DATES_AS_TIMESTAMPS` pasó de `true` a `false`; `FAIL_ON_UNKNOWN_PROPERTIES`, de `true` a `false`;
`FAIL_ON_NULL_FOR_PRIMITIVES`, de `false` a `true`; y `SORT_PROPERTIES_ALPHABETICALLY`, de `false` a `true`.

El `JsonMapper` de Spring Boot 4.2, sin propiedades `spring.jackson.*`, mostró los mismos cuatro valores que un
`JsonMapper.builder().build()`. Spring Boot ya no necesita desactivar las propiedades desconocidas: Jackson 3 lo hace.

Un `Instant` con nanosegundos se escribe completo (`2026-11-26T07:09:03.443057383Z`). Si tus clientes esperan
milisegundos, trunca al crear el valor o activa `DateTimeFeature.TRUNCATE_TO_MSECS_ON_WRITE`.

Un `BigDecimal` se escribe con su escala: `180000.00` sale con dos decimales. Para dinero eso es lo correcto; si el
cliente lo lee como `double`, pierde exactitud en su lado.

Las excepciones también cambiaron de jerarquía. En Jackson 2, `JacksonException` heredaba de `IOException` y
obligaba a escribir `try` o `throws`. En Jackson 3 hereda de `RuntimeException`: `JacksonDemo` llama a
`writeValueAsString` sin `try`, y el compilador no protesta.

Para configurar el mapper de Spring sin reemplazarlo, usa propiedades (`spring.jackson.deserialization.*`) o un bean
`JsonMapperBuilderCustomizer`. Si declaras tu propio bean `JsonMapper`, desplazas el de Spring Boot y pierdes su
configuración.

##### 5. Relación con lo que ya sabes y lo que viene

En Java, Módulo 6, Tema 2 serializaste con Jackson 2 y registraste a mano el módulo de `java.time`. Con Jackson 3 no
hace falta. En Java, Módulo 0, Tema 8 viste `Instant`, `LocalDate` y `Duration`: aquí se convierten en texto
ISO-8601.

En el Tema 1, los campos extra del JSON se ignoraron: ahora sabes que es un valor por defecto de Jackson 3. Los
errores de lectura del Tema 3 («Failed to read request») vienen de excepciones de este tema.

El Módulo 3 guardará `Instant` en columnas `timestamptz` de PostgreSQL. En módulos de mensajería, el mismo
`JsonMapper` escribirá los eventos de envío.

#### Problema resuelto 7.1
Escribe un programa que imprima cinco valores por defecto de un `JsonMapper` «pelado» y del de Spring Boot, que
serialice un evento con fechas y dinero, y que lea dos JSON problemáticos. Compara con Jackson 2.

**Razonamiento:**
1. `isEnabled(...)` responde el valor actual de cada opción: no hay que adivinar.
2. El mapper de Spring se obtiene arrancando el contexto sin servidor web y pidiendo el bean.
3. Un `record` con `Instant`, `LocalDate`, `Duration`, `BigDecimal` y `Optional` cubre los tipos comunes.
4. Dos lecturas: una con un campo desconocido y otra con `null` en un `double`.
5. Para Jackson 2, un programa de un solo archivo con los jars de la caché de Gradle.

```java
package com.academia.demos;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;

import com.academia.envios.Sb2Application;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.MapperFeature;
import tools.jackson.databind.cfg.DateTimeFeature;
import tools.jackson.databind.json.JsonMapper;

// Jackson 3 (paquete tools.jackson): valores por defecto de un JsonMapper «pelado» frente al de Spring Boot
public class JacksonDemo {

    public record Evento(String guia, double pesoKg, Instant registrado, LocalDate entrega, Duration demora,
                         BigDecimal valor, Optional<String> nota) { }

    static void probar(String nombre, JsonMapper mapper) {
        System.out.println("== " + nombre);
        System.out.println("WRITE_DATES_AS_TIMESTAMPS     = " + mapper.isEnabled(DateTimeFeature.WRITE_DATES_AS_TIMESTAMPS));
        System.out.println("WRITE_DURATIONS_AS_TIMESTAMPS = " + mapper.isEnabled(DateTimeFeature.WRITE_DURATIONS_AS_TIMESTAMPS));
        System.out.println("FAIL_ON_UNKNOWN_PROPERTIES    = " + mapper.isEnabled(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES));
        System.out.println("FAIL_ON_NULL_FOR_PRIMITIVES   = " + mapper.isEnabled(DeserializationFeature.FAIL_ON_NULL_FOR_PRIMITIVES));
        System.out.println("SORT_PROPERTIES_ALPHABETICALLY= " + mapper.isEnabled(MapperFeature.SORT_PROPERTIES_ALPHABETICALLY));
        var evento = new Evento("EN-4471", 2.5, Instant.parse("2026-11-25T21:30:00Z"), LocalDate.of(2026, 11, 27),
                Duration.ofMinutes(90), new BigDecimal("180000.00"), Optional.empty());
        System.out.println("escribe: " + mapper.writeValueAsString(evento));
        leer(mapper, "{\"guia\":\"EN-4472\",\"pesoKg\":1,\"estado\":\"ENTREGADO\"}");
        leer(mapper, "{\"guia\":\"EN-4473\",\"pesoKg\":null}");
    }

    static void leer(JsonMapper mapper, String json) {
        try {
            System.out.println("lee " + json + " -> " + mapper.readValue(json, Evento.class));
        } catch (JacksonException e) {
            System.out.println("lee " + json + " -> " + e.getClass().getSimpleName() + ": "
                    + e.getOriginalMessage());
        }
    }

    public static void main(String[] args) {
        probar("JsonMapper.builder().build()", JsonMapper.builder().build());
        var app = new SpringApplication(Sb2Application.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        try (var ctx = app.run("--spring.main.banner-mode=off", "--logging.level.root=warn")) {
            probar("JsonMapper de Spring Boot", ctx.getBean(JsonMapper.class));
        }
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.JacksonDemo 2>&1 | grep -v WARNING
== JsonMapper.builder().build()
WRITE_DATES_AS_TIMESTAMPS     = false
WRITE_DURATIONS_AS_TIMESTAMPS = false
FAIL_ON_UNKNOWN_PROPERTIES    = false
FAIL_ON_NULL_FOR_PRIMITIVES   = true
SORT_PROPERTIES_ALPHABETICALLY= true
escribe: {"guia":"EN-4471","pesoKg":2.5,"registrado":"2026-11-25T21:30:00Z","entrega":"2026-11-27","demora":"PT1H30M","valor":180000.00,"nota":null}
lee {"guia":"EN-4472","pesoKg":1,"estado":"ENTREGADO"} -> Evento[guia=EN-4472, pesoKg=1.0, registrado=null, entrega=null, demora=null, valor=null, nota=Optional.empty]
lee {"guia":"EN-4473","pesoKg":null} -> MismatchedInputException: Cannot map `null` into type `double` (set `DeserializationFeature.FAIL_ON_NULL_FOR_PRIMITIVES` to 'false' to allow)
== JsonMapper de Spring Boot
WRITE_DATES_AS_TIMESTAMPS     = false
WRITE_DURATIONS_AS_TIMESTAMPS = false
FAIL_ON_UNKNOWN_PROPERTIES    = false
FAIL_ON_NULL_FOR_PRIMITIVES   = true
SORT_PROPERTIES_ALPHABETICALLY= true
escribe: {"guia":"EN-4471","pesoKg":2.5,"registrado":"2026-11-25T21:30:00Z","entrega":"2026-11-27","demora":"PT1H30M","valor":180000.00,"nota":null}
lee {"guia":"EN-4472","pesoKg":1,"estado":"ENTREGADO"} -> Evento[guia=EN-4472, pesoKg=1.0, registrado=null, entrega=null, demora=null, valor=null, nota=Optional.empty]
lee {"guia":"EN-4473","pesoKg":null} -> MismatchedInputException: Cannot map `null` into type `double` (set `DeserializationFeature.FAIL_ON_NULL_FOR_PRIMITIVES` to 'false' to allow)
```

```java
// Programa de un solo archivo: los mismos valores por defecto, en Jackson 2 (paquete com.fasterxml.jackson)
import com.fasterxml.jackson.databind.*;
public class Jackson2Defaults {
    public static void main(String[] a) {
        var m = new ObjectMapper();
        System.out.println("Jackson " + com.fasterxml.jackson.databind.cfg.PackageVersion.VERSION);
        System.out.println("WRITE_DATES_AS_TIMESTAMPS     = " + m.isEnabled(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS));
        System.out.println("FAIL_ON_UNKNOWN_PROPERTIES    = " + m.isEnabled(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES));
        System.out.println("FAIL_ON_NULL_FOR_PRIMITIVES   = " + m.isEnabled(DeserializationFeature.FAIL_ON_NULL_FOR_PRIMITIVES));
        System.out.println("SORT_PROPERTIES_ALPHABETICALLY= " + m.isEnabled(MapperFeature.SORT_PROPERTIES_ALPHABETICALLY));
    }
}
```

```text
$ G=~/.gradle/caches/modules-2/files-2.1/com.fasterxml.jackson.core && java -cp "$(find $G -name "jackson-databind-2.21.8.jar" -o -name "jackson-core-2.21.8.jar" -o -name "jackson-annotations-2.21.jar" | tr "\n" ":")" comparacion/Jackson2Defaults.java
Jackson 2.21.8
WRITE_DATES_AS_TIMESTAMPS     = true
FAIL_ON_UNKNOWN_PROPERTIES    = true
FAIL_ON_NULL_FOR_PRIMITIVES   = false
SORT_PROPERTIES_ALPHABETICALLY= false
```

**Explicación por partes.**
- **Valores:** fechas como texto, desconocidas ignoradas, `null` en primitivo rechazado y orden alfabético activo,
  en los dos mappers de Jackson 3.
- **Jackson 2.21.8:** los cuatro valores son los opuestos.
- **Escritura:** el orden es el del `record` pese al orden alfabético; `demora` sale `PT1H30M`, `valor`
  `180000.00` y `nota` `null`.
- **Lectura 1:** `estado` se ignoró y los campos ausentes quedaron en `null`.
- **Lectura 2:** `MismatchedInputException` con un mensaje que dice exactamente qué opción cambiar.

> **Error común.** Enviar `null` a un número primitivo esperando cero. El resultado es `MismatchedInputException:
> Cannot map `null` into type `double` (set `DeserializationFeature.FAIL_ON_NULL_FOR_PRIMITIVES` to 'false' to
> allow)`, que la API responde como `400`. No desactives la opción para «arreglarlo»: un peso nulo no es un peso cero.

> **Error común.** Importar desde `com.fasterxml.jackson.databind` en un proyecto Spring Boot 4 (archivo
> `errores/ImportViejo.java` copiado a `src/main/java`). El paquete no está en el *classpath*, solo
> `jackson-annotations` 2.21:

```text
$ ./gradlew -q compileJava 2>&1 | grep -v WARNING | head -3
~/labs/spring/sb2/src/main/java/com/academia/demos/ImportViejo.java:4: error: package com.fasterxml.jackson.databind does not exist
import com.fasterxml.jackson.databind.ObjectMapper;
                                     ^
```

> Usa `tools.jackson.databind.json.JsonMapper`.

> **Buena práctica.** Si un campo puede faltar, usa un tipo envoltorio (`Double`, `BigDecimal`) y valídalo con
> `@NotNull`. Así el error lo da Bean Validation, con el formato del Tema 3, y no el lector de JSON.

> **Prevenir errores.** Al migrar de Spring Boot 3 a 4, ejecuta un programa como `JacksonDemo` con tus DTOs reales y
> compara la salida con la de la versión anterior antes de desplegar.

#### Checkpoint 7.1
En la lectura 1, el JSON trae `"pesoKg":1`, un entero, y el `record` declara `double`. ¿Qué valor queda y por qué no
falla?

Respuesta: `pesoKg=1.0`. Jackson convierte un número entero a `double` sin pérdida; solo el `null` en un primitivo
está prohibido por defecto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · El programa de valores
Crea `JacksonDemo` y ejecútalo con `./gradlew -q demo -Pclase=com.academia.demos.JacksonDemo`.

#### Paso 2 · La comparación con Jackson 2
Ejecuta `comparacion/Jackson2Defaults.java` con la orden de la salida (usa los jars que Gradle ya descargó).

#### Paso 3 · Cambia un valor
Arranca la aplicación con `--spring.jackson.deserialization.fail-on-unknown-properties=true` y envía
`peticiones/con-campos-extra.json`. Observa el `400` y vuelve a arrancar sin la opción.

#### Resumen
- **Jackson 3** usa paquetes `tools.jackson.*`; las anotaciones siguen en `com.fasterxml.jackson.annotation`.
- **JsonMapper** es inmutable; Spring Boot registra uno configurado con `spring.jackson.*`.
- Cuatro **valores por defecto** cambiaron frente a Jackson 2.21.8: fechas como texto, desconocidas ignoradas, `null`
  en primitivos rechazado, orden alfabético activo.
- `java.time` se escribe en **ISO-8601** sin módulos extra.
- `JacksonException` es una **excepción no comprobada**.
- Los componentes de un `record` conservan su orden de declaración.

#### Ejercicio verificable 1
Según la salida de `JacksonDemo`, ¿cómo se escribe un `Duration` de 90 minutos?

Respuesta esperada: `"PT1H30M"`.

#### Ejercicio verificable 2
¿Qué valor tiene `FAIL_ON_UNKNOWN_PROPERTIES` en Jackson 2.21.8 y en el `JsonMapper` de Spring Boot 4.2?

Respuesta esperada: `true` en Jackson 2.21.8 y `false` en Jackson 3.1.8 (también en el de Spring Boot).

#### Ejercicio verificable 3
¿Qué excepción y qué mensaje produce `{"guia":"EN-4473","pesoKg":null}` al leerlo como `Evento`?

Respuesta esperada: `MismatchedInputException: Cannot map `null` into type `double` (set
`DeserializationFeature.FAIL_ON_NULL_FOR_PRIMITIVES` to 'false' to allow)`.

#### En el trabajo
La migración a Spring Boot 4 en empresas grandes suele tropezar más con Jackson 3 que con Spring mismo: imports,
serializadores propios y clientes que dependían de fechas numéricas. Los equipos que antes de migrar compararon la
salida JSON de sus DTOs reales detectaron los cambios en sus pruebas y no en producción.

</details>

### Tema 8: Versionado de API nativo de Spring Framework 7 · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- configurar el versionado de API por cabecera con propiedades de Spring Boot 4.2;
- mapear dos métodos a la misma ruta con `version = "1.0"` y `version = "2.0+"`;
- predecir qué responde la API sin cabecera, con una versión soportada y con una no soportada;
- leer cómo springdoc documenta una ruta con varias versiones.

**Conceptos clave:** versión de API, estrategia de resolución, versión base, versiones soportadas, versión por defecto

#### El problema
La aplicación móvil necesita una etiqueta legible del estado («En camino») y la fecha de creación en el seguimiento.
Agregarlas cambia la forma de la respuesta, y hay miles de teléfonos con la versión vieja de la aplicación que no se
actualizarán este mes. Una ruta nueva `/api/v2/...` duplica controladores. ¿Cómo atiendes las dos formas en la
misma ruta, eligiendo por una cabecera, sin escribir `if` en cada método?

#### Glosario del tema

**versión de API**
- **Definición técnica:** identificador de la forma del contrato que espera el cliente; en Spring Framework 7 se compara como versión semántica (`1.0`, `2.1`) y se usa como condición más de la asignación de peticiones.
- **En palabras sencillas:** la edición del formulario que el cliente sabe llenar y leer.
- **Dónde se rompe la comparación:** la versión es de la API, no de la aplicación desplegada.
- **Ejemplo:** `API-Version: 2.0` en la petición.
- **Error típico:** subir la versión por cambios compatibles (un campo nuevo opcional): multiplica métodos sin necesidad.

**estrategia de resolución**
- **Definición técnica:** dónde lee Spring la versión: cabecera, parámetro de consulta, segmento de ruta o parámetro del tipo de medio; en Spring Boot se configura con `spring.mvc.apiversion.use.*`.
- **En palabras sencillas:** en qué casilla del sobre se escribe la edición.
- **Dónde se rompe la comparación:** el segmento de ruta cambia la URL; la cabecera no.
- **Ejemplo:** `spring.mvc.apiversion.use.header: API-Version`.
- **Error típico:** configurar dos estrategias a la vez sin documentar cuál gana.

**versión base**
- **Definición técnica:** versión con sufijo `+` en el mapeo (`version = "2.0+"`), que atiende esa versión y las posteriores soportadas que no tengan un método propio.
- **En palabras sencillas:** «desde la edición 2.0 en adelante, salvo que haya una más específica».
- **Dónde se rompe la comparación:** «posteriores» se limita a las versiones soportadas; una versión desconocida no entra.
- **Ejemplo:** `API-Version: 2.1` cae en el método `2.0+`.
- **Error típico:** escribir `2.0` sin `+` y que cada versión menor nueva exija duplicar el método.

**versiones soportadas**
- **Definición técnica:** lista de versiones que la API acepta (`spring.mvc.apiversion.supported`); una versión fuera de la lista produce `400` con `InvalidApiVersionException`.
- **En palabras sencillas:** las ediciones que todavía atiendes.
- **Dónde se rompe la comparación:** retirar una versión de la lista rompe a sus clientes de inmediato.
- **Ejemplo:** `supported: 1.0, 2.0, 2.1`.
- **Error típico:** olvidar agregar una versión nueva a la lista: sus peticiones fallan aunque el método exista.

**versión por defecto**
- **Definición técnica:** versión que se usa cuando la petición no trae ninguna (`spring.mvc.apiversion.default`).
- **En palabras sencillas:** la edición que asumes si el cliente no dice cuál quiere.
- **Dónde se rompe la comparación:** cambiar la versión por defecto cambia la respuesta de todos los clientes viejos.
- **Ejemplo:** `default: 1.0` mantiene a los teléfonos antiguos en la forma original.
- **Error típico:** poner como defecto la versión más nueva «para estar al día».

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Una oficina de correos cambia su formulario de envío. Durante meses aceptará las dos ediciones: la vieja, que muchos
clientes ya imprimieron, y la nueva. El empleado mira en una esquina del formulario qué edición es y lo procesa con
las reglas correctas.

La **versión de API** es esa marca de edición. La **estrategia de resolución** decide dónde se escribe: aquí, en la
cabecera `API-Version`. El cliente que no escribe nada recibe la **versión por defecto**, la vieja, para que nadie
se rompa.

Spring Framework 7 hace el trabajo del empleado. Tú escribes un método por cada forma de respuesta y le pones la
versión en la anotación. Spring elige el método según la cabecera.

Con una **versión base** (`2.0+`), un método atiende también las ediciones menores siguientes. Y con la lista de
**versiones soportadas**, las ediciones desconocidas se rechazan con un `400` claro.

##### 2. Definición formal y vocabulario

Spring Framework 7 agrega el atributo `version` a `@RequestMapping` y sus variantes. Ese atributo es una condición
más, como la ruta o el verbo. Si varias rutas coinciden, la versión desempata.

La **estrategia de resolución** la implementa un `ApiVersionResolver`. Spring Boot 4.2 ofrece propiedades para las
cuatro estrategias: `use.header`, `use.query-parameter`, `use.path-segment` y `use.media-type-parameter`.

El texto de la versión se convierte con un analizador semántico: `2` y `2.0` equivalen a `2.0.0`. Por eso el error
para `3.0` dice `Invalid API version: '3.0.0'.`

Las **versiones soportadas** se declaran con `spring.mvc.apiversion.supported`. Según los metadatos de Spring Boot,
también se pueden detectar de los controladores (`detect-supported`). La **versión por defecto**, con `default`; y
`required` obliga a enviarla.

La **versión base** se escribe con `+`. Para una petición `2.1`, el método `2.0+` es candidato y el `1.0` no.

##### 3. Cómo funciona por dentro, paso a paso

Para `GET /api/envios/EN-4402/seguimiento` con `API-Version: 2.1`:

1. Antes de buscar el *handler*, Spring MVC resuelve la versión con la estrategia configurada: lee la cabecera.
2. La analiza como `2.1.0` y la valida contra las versiones soportadas. Si no está, lanza
   `InvalidApiVersionException` (`400`).
3. Si no hay cabecera, usa la versión por defecto `1.0`.
4. `RequestMappingHandlerMapping` encuentra los métodos que coinciden por ruta y verbo: `v1` y `v2`.
5. Aplica la condición de versión: `1.0` exige exactamente `1.0`; `2.0+` acepta `2.0` y posteriores. Queda `v2`.
6. El método se ejecuta como cualquier otro.

```mermaid
flowchart TD
  R["GET .../seguimiento"] --> H{"¿cabecera API-Version?"}
  H -->|"no"| D["versión por defecto 1.0"]
  H -->|"sí"| P["analizar como versión semántica"]
  P --> S{"¿está en supported?"}
  S -->|"no"| E["400 Invalid API version"]
  S -->|"sí"| M["candidatos por ruta y verbo: v1 y v2"]
  D --> M
  M --> C{"condición de versión"}
  C -->|"1.0"| V1["SeguimientoV1"]
  C -->|"2.0 o 2.1"| V2["SeguimientoV2 por 2.0+"]
```

Las rutas sin atributo `version` no participan de la condición. Responden igual con cualquier versión soportada, pero
una versión no soportada se rechaza antes de buscar el *handler*, también para ellas.

##### 4. Reglas, variantes y casos límite

Un texto que no es versión (`abc`) también produce `400` con `Invalid API version: 'abc'.`. No hay diferencia entre
«mal escrita» y «no soportada» en la respuesta.

Una versión menor no listada, como `1.5`, se rechaza aunque esté entre dos soportadas. La lista es explícita.

La versión por defecto protege a los clientes antiguos. Cambiarla es un cambio incompatible para todos los que no
envían cabecera, así que se trata como una decisión de contrato.

springdoc 3.2.1 documenta la ruta versionada como **una sola** operación. El parámetro de cabecera lista
`["2.0","1.0"]` (sin `2.1`, que solo existe por la base `2.0+`) y la respuesta es un `oneOf` de los dos esquemas. El
contrato dice «puede ser cualquiera de los dos», no cuál corresponde a cada versión.

Si agregas un método con una versión exacta (`version = "2.1"`) a una ruta que ya tiene la base `2.0+`, la versión
exacta gana para `2.1` y la base sigue atendiendo `2.0`. Se comprobó agregando temporalmente ese método: `2.1`
respondió desde el método nuevo y `2.0` desde `v2`.

Versionar no reemplaza la compatibilidad. La mayoría de cambios (campos nuevos opcionales) no necesitan versión
nueva. Reserva el versionado para cambios que rompen la forma de la respuesta o el significado de un campo.

##### 5. Relación con lo que ya sabes y lo que viene

El versionado es una condición más de la asignación de peticiones, como la ruta y el verbo. Es el mismo mecanismo del
Tema 2 que eligió `EnvioController.crear` para `POST /api/envios`.

Los DTOs del Tema 1 son la razón de versionar: `SeguimientoV1` y `SeguimientoV2` son dos contratos. La prueba de
contrato del Tema 5 detectó la ruta nueva y obligó a regenerar la instantánea. Los errores de versión salen con el
formato del Tema 3.

En módulos posteriores, los clientes HTTP de Spring (`RestClient`) pueden enviar la versión automáticamente con la
misma configuración, y el *gateway* de microservicios puede enrutar por versión.

#### Problema resuelto 8.1
Agrega un seguimiento de envío con dos formas de respuesta en la misma ruta: `1.0` (guía y estado) y `2.0+` (además,
etiqueta legible y fecha), con `1.0` por defecto y las versiones `1.0`, `2.0` y `2.1` soportadas.

**Razonamiento:**
1. Dos `record` de respuesta, uno por forma.
2. Dos métodos con la misma ruta y `version = "1.0"` y `version = "2.0+"`.
3. Tres propiedades: cabecera, lista soportada y versión por defecto.
4. Un guion que pruebe sin cabecera, con tres versiones válidas y con dos inválidas, más una ruta sin versión.

```java
package com.academia.envios.web;

import java.time.Instant;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.academia.envios.dominio.EstadoEnvio;
import com.academia.envios.servicio.EnvioService;

// Versionado nativo de Spring Framework 7: misma ruta, método elegido por la versión pedida
@RestController
@RequestMapping("/api/envios/{numeroGuia}/seguimiento")
public class SeguimientoController {

    public record SeguimientoV1(String numeroGuia, EstadoEnvio estado) { }

    // v2 agrega un texto para mostrar y la fecha; cambia la forma de la respuesta
    public record SeguimientoV2(String numeroGuia, EstadoEnvio estado, String etiqueta, Instant creadoEn) { }

    private final EnvioService servicio;

    public SeguimientoController(EnvioService servicio) {
        this.servicio = servicio;
    }

    @GetMapping(version = "1.0")
    SeguimientoV1 v1(@PathVariable String numeroGuia) {
        var e = servicio.consultar(numeroGuia);
        return new SeguimientoV1(e.numeroGuia(), e.estado());
    }

    // «2.0+»: atiende 2.0 y cualquier versión soportada posterior que no tenga su propio método
    @GetMapping(version = "2.0+")
    SeguimientoV2 v2(@PathVariable String numeroGuia) {
        var e = servicio.consultar(numeroGuia);
        String etiqueta = switch (e.estado()) {
            case CREADO -> "Recibido en bodega";
            case EN_RUTA -> "En camino";
            case ENTREGADO -> "Entregado";
            case DEVUELTO -> "Devuelto al remitente";
        };
        return new SeguimientoV2(e.numeroGuia(), e.estado(), etiqueta, e.creadoEn());
    }
}
```

La parte de `application.yml` que activa el versionado ya apareció en «Prepara el proyecto»: `use.header`,
`supported` y `default` bajo `spring.mvc.apiversion`.

```bash
#!/bin/bash
# versiones.sh: pide el seguimiento de EN-4402 sin cabecera y con varias versiones (la app debe estar en marcha)
for v in "" 1.0 2.0 2.1 3.0 abc; do
  if [ -z "$v" ]; then
    printf '%-18s' "sin cabecera:"; curl -s localhost:8120/api/envios/EN-4402/seguimiento -w ' HTTP %{http_code}\n'
  else
    printf '%-18s' "API-Version: $v"; curl -s -H "API-Version: $v" localhost:8120/api/envios/EN-4402/seguimiento -w ' HTTP %{http_code}\n'
  fi
done
printf '%-18s' "ruta sin versión:"; curl -s -o /dev/null -H 'API-Version: 2.0' 'localhost:8120/api/envios?tamano=1' -w 'GET /api/envios con API-Version 2.0 -> HTTP %{http_code}\n'
```

```text
$ scripts/versiones.sh
sin cabecera:     {"numeroGuia":"EN-4402","estado":"ENTREGADO"} HTTP 200
API-Version: 1.0  {"numeroGuia":"EN-4402","estado":"ENTREGADO"} HTTP 200
API-Version: 2.0  {"numeroGuia":"EN-4402","estado":"ENTREGADO","etiqueta":"Entregado","creadoEn":"2026-11-20T17:00:00Z"} HTTP 200
API-Version: 2.1  {"numeroGuia":"EN-4402","estado":"ENTREGADO","etiqueta":"Entregado","creadoEn":"2026-11-20T17:00:00Z"} HTTP 200
API-Version: 3.0  {"detail":"Invalid API version: '3.0.0'.","status":400,"title":"Bad Request"} HTTP 400
API-Version: abc  {"detail":"Invalid API version: 'abc'.","status":400,"title":"Bad Request"} HTTP 400
ruta sin versión:GET /api/envios con API-Version 2.0 -> HTTP 200
```

Cómo quedó documentada la ruta en el contrato OpenAPI:

```text
$ jq -c '.paths["/api/envios/{numeroGuia}/seguimiento"].get | {operationId, cabecera: .parameters[1], respuesta: .responses["200"].content["*/*"].schema}' src/test/resources/contrato/openapi.json
{"operationId":"v2","cabecera":{"in":"header","name":"API-Version","schema":{"default":null,"enum":["2.0","1.0"],"type":"string"}},"respuesta":{"oneOf":[{"$ref":"#/components/schemas/SeguimientoV1"},{"$ref":"#/components/schemas/SeguimientoV2"}]}}
```

```java
package com.academia.envios.web;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class SeguimientoTest {

    @Autowired
    MockMvc mvc;

    @Test
    void laVersionEligeElMetodo() throws Exception {
        mvc.perform(get("/api/envios/EN-4402/seguimiento"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.etiqueta").doesNotExist());
        mvc.perform(get("/api/envios/EN-4402/seguimiento").header("API-Version", "2.1"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.etiqueta").value("Entregado"));
        mvc.perform(get("/api/envios/EN-4402/seguimiento").header("API-Version", "3.0"))
                .andExpect(status().isBadRequest());
    }
}
```

**Explicación por partes.**
- **Sin cabecera y `1.0`:** la forma original, con dos campos.
- **`2.0` y `2.1`:** la forma nueva; `2.1` llegó al método `2.0+` sin escribir nada más.
- **`3.0` y `abc`:** `400` con el formato `ProblemDetail`; `3.0` aparece como `'3.0.0'`.
- **Ruta sin versión:** `GET /api/envios` respondió `200` con `API-Version: 2.0`.
- **OpenAPI:** una sola operación `v2`, cabecera con `["2.0","1.0"]` y respuesta `oneOf` de los dos esquemas.

> **Error común.** Enviar una versión que no está en la lista soportada. La respuesta es
> `{"detail":"Invalid API version: '3.0.0'.","status":400,"title":"Bad Request"}`. Si acabas de agregar un método
> `3.0`, agrega también `3.0` a `spring.mvc.apiversion.supported`.

> **Error común.** Suponer que el contrato OpenAPI muestra cada versión por separado. springdoc 3.2.1 las fusiona en
> una operación con `oneOf`; si tus socios generan clientes desde el contrato, documenta en la descripción qué forma
> corresponde a cada versión.

> **Buena práctica.** Deja como versión por defecto la más antigua soportada y comunica la retirada de versiones con
> fecha. Los clientes que no envían cabecera nunca deben cambiar de forma sin aviso.

> **Prevenir errores.** Prueba cada versión soportada y al menos una no soportada, como `SeguimientoTest`. El día
> que alguien quite una versión de la lista, la prueba lo detecta.

#### Checkpoint 8.1
Si agregas un tercer método con `version = "2.1"` a la misma ruta, ¿qué método atiende `API-Version: 2.1` y cuál
`API-Version: 2.0`?

Respuesta: `2.1` lo atiende el método nuevo, porque una versión exacta es más específica que la base `2.0+`. `2.0`
sigue en el método `2.0+`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Configuración
Agrega `spring.mvc.apiversion` con `use.header`, `supported` y `default` en `application.yml`.

#### Paso 2 · Los dos métodos
Escribe `SeguimientoController` con los dos `record` y los dos métodos versionados. Arranca la aplicación.

#### Paso 3 · Prueba las versiones
Ejecuta `scripts/versiones.sh`. Agrega `1.5` al bucle y comprueba que también da `400`.

#### Paso 4 · Contrato
Ejecuta `./gradlew test`. La prueba de contrato fallará por la ruta nueva: regenera la instantánea, revisa el diff y
vuelve a ejecutar.

#### Resumen
- Una **versión de API** es una condición más del mapeo, con el atributo `version` de `@GetMapping`.
- La **estrategia de resolución** se configura con `spring.mvc.apiversion.use.*`; aquí, cabecera `API-Version`.
- Una **versión base** con `+` atiende esa versión y las posteriores soportadas sin método propio.
- Las **versiones soportadas** son una lista explícita; las demás reciben `400`.
- La **versión por defecto** atiende a los clientes que no envían cabecera.
- springdoc 3.2.1 fusiona las versiones de una ruta en una operación con `oneOf`.

#### Ejercicio verificable 1
¿Qué responde `GET /api/envios/EN-4402/seguimiento` con `API-Version: 2.1`?

Respuesta esperada: `200` con `{"numeroGuia":"EN-4402","estado":"ENTREGADO","etiqueta":"Entregado","creadoEn":"2026-11-20T17:00:00Z"}`.

#### Ejercicio verificable 2
¿Qué responde con `API-Version: 1.5`?

Respuesta esperada: `400` con `{"detail":"Invalid API version: '1.5.0'.","status":400,"title":"Bad Request"}`.

#### Ejercicio verificable 3
¿Qué valores lista el parámetro `API-Version` en el contrato OpenAPI generado?

Respuesta esperada: `["2.0","1.0"]`, con `"default": null`.

#### En el trabajo
Las APIs con clientes móviles suelen mantener dos o tres versiones a la vez, porque no controlan cuándo se actualizan
los teléfonos. Antes de Spring Framework 7, cada equipo resolvía el versionado con su propia convención; ahora hay un
mecanismo estándar con propiedades de Spring Boot, que facilita que todos los servicios de una empresa lo hagan igual.

</details>

### Proyecto 02: la API de envíos completa

El proyecto reúne los ocho temas en una API de envíos lista para que otros equipos la consuman: DTOs, validación,
errores RFC 9457, mapeo generado, contrato verificado, paginación con límite, JSON con Jackson 3 y versionado. Todo
el código ya apareció en los temas; aquí están los requisitos, las piezas restantes y la evidencia.

**Qué debe cumplir:**
1. Ningún controlador público recibe ni devuelve `Envio`; todo pasa por DTOs (`/api/v0` queda solo como ejemplo del
   antipatrón y fuera del contrato).
2. El `POST` valida cuerpo y objeto anidado y responde `201` con `Location`; los campos de oficina se ignoran.
3. Todos los errores salen como `application/problem+json`, con `type` estable; los `500` solo muestran un incidente.
4. El mapeo lo genera MapStruct con `unmappedTargetPolicy=ERROR`; el teléfono se enmascara y nada más.
5. El contrato OpenAPI está guardado y una prueba falla ante cualquier cambio.
6. El listado pagina con orden estable, tamaño por defecto 20 y máximo 50.
7. El seguimiento responde dos formas según `API-Version`, con `1.0` por defecto.
8. `./gradlew test` pasa con 9 pruebas.

**Las piezas restantes:**

```java
package com.academia.envios.dominio;

public enum EstadoEnvio {
    CREADO, EN_RUTA, ENTREGADO, DEVUELTO
}
```

```java
package com.academia.envios.servicio;

public class CiudadSinCobertura extends RuntimeException {

    public CiudadSinCobertura(String ciudad) {
        super("No hay cobertura en " + ciudad);
    }
}
```

```java
package com.academia.envios.repositorio;

import java.math.BigDecimal;
import java.time.Instant;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.academia.envios.dominio.EstadoEnvio;
import com.academia.envios.dominio.Envio;

// 57 envíos de ejemplo (EN-4401 a EN-4457) para probar consultas y paginación
@Configuration(proxyBeanMethods = false)
public class DatosIniciales {

    private static final String[] CIUDADES = {"Bogotá", "Medellín", "Cali"};

    @Bean
    ApplicationRunner cargarEnvios(RepositorioEnvios repositorio) {
        return args -> {
            for (int i = 1; i <= 57; i++) {
                repositorio.guardar(Envio.builder()
                        .numeroGuia("EN-44%02d".formatted(i))
                        .remitente("Tienda Aurora")
                        .destinatarioNombre("Cliente " + i)
                        .destinatarioTelefono("31000000%02d".formatted(i))
                        .direccion("Calle " + i + " # 10-20")
                        .ciudadDestino(CIUDADES[i % 3])
                        .pesoKg(1 + i % 5)
                        .valorDeclarado(BigDecimal.valueOf(50_000L * (1 + i % 4)))
                        .costoInterno(BigDecimal.valueOf(3_000L * (1 + i % 5)))
                        .notasInternas(i == 1 ? "cliente reclamó dos veces; ofrecer descuento" : null)
                        .estado(EstadoEnvio.values()[i % 4])
                        .creadoEn(Instant.parse("2026-11-20T15:00:00Z").plusSeconds(3600L * i))
                        .build());
            }
        };
    }
}
```

```java
package com.academia.envios;

import java.time.Clock;
import java.time.ZoneId;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class Sb2Application {

	@Bean
	Clock reloj() {
		return Clock.system(ZoneId.of("America/Bogota"));
	}

	public static void main(String[] args) {
		SpringApplication.run(Sb2Application.class, args);
	}
}
```

```json
{
  "remitente": "Tienda Aurora",
  "destinatario": {"nombre": "Laura Gómez", "telefono": "3104567890", "direccion": "Cra 45 # 26-85"},
  "ciudadDestino": "Cali",
  "pesoKg": 1,
  "valorDeclarado": 90000,
  "estado": "ENTREGADO",
  "costoInterno": 0
}
```

**Las pruebas de integración:**

```java
package com.academia.envios.web;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.file.Files;
import java.nio.file.Path;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class EnvioControllerTest {

    @Autowired
    MockMvc mvc;

    private String json(String archivo) throws Exception {
        return Files.readString(Path.of("peticiones", archivo));
    }

    @Test
    void creaConLocationYSinDatosInternos() throws Exception {
        mvc.perform(post("/api/envios").contentType(MediaType.APPLICATION_JSON).content(json("con-campos-extra.json")))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", org.hamcrest.Matchers.matchesPattern(".*/api/envios/EN-\\d{4}")))
                .andExpect(jsonPath("$.estado").value("CREADO"))
                .andExpect(jsonPath("$.costoInterno").doesNotExist())
                .andExpect(jsonPath("$.telefonoEnmascarado").value("*******890"));
    }

    @Test
    void cuatroErroresDeValidacionEnFormatoProblemDetail() throws Exception {
        mvc.perform(post("/api/envios").contentType(MediaType.APPLICATION_JSON).content(json("envio-invalido.json")))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.errores.length()").value(4))
                .andExpect(jsonPath("$.errores[0].campo").value("destinatario.telefono"));
    }

    @Test
    void paginaConLimite() throws Exception {
        mvc.perform(get("/api/envios").param("ciudad", "Bogotá").param("tamano", "5").param("pagina", "3"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElementos").value(19))
                .andExpect(jsonPath("$.totalPaginas").value(4))
                .andExpect(jsonPath("$.contenido.length()").value(4));
        mvc.perform(get("/api/envios").param("tamano", "51")).andExpect(status().isBadRequest());
    }

    @Test
    void guiaInexistenteDa404ConTipo() throws Exception {
        mvc.perform(get("/api/envios/EN-9999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.type").value("https://api.envios.example/problemas/envio-no-encontrado"));
    }
}
```

```java
package com.academia.envios.dto;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;

import jakarta.validation.Valid;
import jakarta.validation.Validation;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import org.junit.jupiter.api.Test;

// Checkpoint 2.1: sin @Valid en el componente anidado, sus restricciones no se revisan
class ValidacionCascadaTest {

    record SinCascada(@NotBlank String remitente, @NotNull CrearEnvioRequest.DestinatarioDto destinatario,
                      @DecimalMin("0.1") double pesoKg, @NotNull @PositiveOrZero BigDecimal valorDeclarado) { }

    record ConCascada(@NotBlank String remitente, @NotNull @Valid CrearEnvioRequest.DestinatarioDto destinatario,
                      @DecimalMin("0.1") double pesoKg, @NotNull @PositiveOrZero BigDecimal valorDeclarado) { }

    @Test
    void laCascadaDependeDeValid() {
        var validador = Validation.buildDefaultValidatorFactory().getValidator();
        var fijo = new CrearEnvioRequest.DestinatarioDto("Laura Gómez", "6014567890", "Cra 45 # 26-85");
        assertThat(validador.validate(new SinCascada("", fijo, 0, BigDecimal.valueOf(-5)))).hasSize(3);
        assertThat(validador.validate(new ConCascada("", fijo, 0, BigDecimal.valueOf(-5)))).hasSize(4);
    }
}
```

```text
$ ./gradlew test 2>&1 | grep -E 'PASSED|FAILED|BUILD|tests completed'
ValidacionCascadaTest > laCascadaDependeDeValid() PASSED
EnvioMapperTest > laSolicitudNoPuedeTraerCostoNiEstado() PASSED
EnvioMapperTest > soloElTelefonoSeEnmascara() PASSED
ContratoOpenApiTest > elContratoPublicadoNoCambiaSinRevision() PASSED
EnvioControllerTest > creaConLocationYSinDatosInternos() PASSED
EnvioControllerTest > paginaConLimite() PASSED
EnvioControllerTest > guiaInexistenteDa404ConTipo() PASSED
EnvioControllerTest > cuatroErroresDeValidacionEnFormatoProblemDetail() PASSED
SeguimientoTest > laVersionEligeElMetodo() PASSED
BUILD SUCCESSFUL in 21s
```

**Tabla de pruebas con evidencia real:**

| # | Requisito | Cómo se comprobó | Resultado |
|---|---|---|---|
| 1 | Sin modelo en el contrato | `curl` a `/api/envios/EN-4401` y `t5-apidocs` | 9 campos sin `id`, costo ni notas; rutas públicas solo `/api/envios*` |
| 2 | `POST` validado | `t2-creado`, `t1-extra`, `ValidacionCascadaTest` | `201` + `Location: .../EN-5002`; estado `CREADO` con campos extra; cascada 3 vs 4 errores |
| 3 | Errores RFC 9457 | `t3-*`, `guiaInexistenteDa404ConTipo` | `404`, `422`, `400` con `errores`, `415`; `500` con `incidente` `fd97f3af` |
| 4 | Mapeo generado | `EnvioMapperTest`, error de compilación | `PASSED`; `Unmapped target property: "costoInterno"` al quitar el `ignore` |
| 5 | Contrato | `ContratoOpenApiTest` | `PASSED`; con `@Max(100)` falla en `...parameters[2].schema.maximum` |
| 6 | Paginación | `t6-*`, `paginaConLimite` | 19 de Bogotá en 4 páginas; `tamano=51` → `400`; 50 filas = 3 584 bytes |
| 7 | Versionado | `versiones.sh`, `SeguimientoTest` | sin cabecera y `1.0`: v1; `2.0` y `2.1`: v2; `3.0`, `abc`, `1.5`: `400` |
| 8 | Pruebas | `./gradlew test` | 9 `PASSED`, `BUILD SUCCESSFUL` |

**Entregables:**
- El proyecto `sb2` con `./gradlew test` en verde (9 pruebas) y `src/test/resources/contrato/openapi.json` aprobado.
- Un `PATCH /api/envios/{numeroGuia}/estado` con su DTO de entrada (`nuevoEstado`), validación, `404` y `409` si la
  transición no es válida (por ejemplo, de `ENTREGADO` a `EN_RUTA`), y la instantánea del contrato actualizada.
- Una prueba que demuestre que `GET /api/envios?ciudad=Cali` no devuelve `costoInterno` en ninguna fila.
- La propiedad `springdoc.swagger-ui.enabled=false` en un perfil `prod` (Módulo 1) y la evidencia de que
  `/swagger-ui.html` responde `404` con ese perfil.
- Un párrafo que explique, con la salida de `JacksonDemo`, qué pasaría con un cliente que envía `"pesoKg": null`.
