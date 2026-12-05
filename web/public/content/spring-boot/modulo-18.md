# Módulo 18: Proyecto integrador con Spring Boot

> Integra en una sola arquitectura defendible contratos HTTP con DTOs, validación de entrada, persistencia transaccional con migraciones Flyway, seguridad, observabilidad básica y pruebas de humo (*smoke tests*) reproducibles.

## Aprende construyendo

### Tema 1: Diseño del dominio y contratos · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- diseñar un contrato HTTP limpio antes de escribir entidades JPA;
- separar DTOs de entrada/salida del modelo interno para evitar filtraciones y acoplamiento;
- definir códigos HTTP y formato estándar de errores desde el primer commit.

**Conceptos clave:** `DTO`, `Bean Validation`, `ProblemDetail`, `contrato primero`

> **Problema real:** Un equipo empieza exponiendo directamente su `@Entity GuiaJpa` desde el controlador. Meses después, agregar una columna privada en base de datos expone datos sensibles en el JSON público y cualquier cambio de tabla rompe clientes móviles antiguos.

> **Modelo mental:** El contrato HTTP + DTO es el menú impreso del restaurante: el cliente pide por el menú (`CrearGuiaRequest`) y recibe el plato presentado (`GuiaResponse`), mientras la cocina (entidades JPA y tablas) puede reorganizarse por dentro sin cambiarle la carta al comensal.

#### Glosario del tema

**ProblemDetail**
- **Definición técnica:** Representación estándar RFC 9457 incorporada en Spring Framework 6+ / Spring Boot 3+ para respuestas de error HTTP estructuradas (`type`, `title`, `status`, `detail`).
- **En palabras sencillas:** Una plantilla oficial única para devolver errores JSON comprensibles y homogéneos en toda la API.
- **Dónde se rompe la comparación:** Devolver `stacktrace` o mensajes internos de SQL dentro de `detail` filtra detalles de seguridad en producción; traduce excepciones técnicas en un `@RestControllerAdvice`.
- **Ejemplo:** `return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, "Guía no encontrada");`.
- **Error típico:** Cada controlador inventa un formato distinto (`{ error: ... }`, `{ msg: ... }`, texto plano).

#### ► CÓMO FUNCIONA

```mermaid
flowchart LR
  C["Cliente HTTP"] -->|"POST /guias (DTO validado)"| API["RestController"]
  API -->|"Mapea al dominio"| S["Servicio Transaccional"]
  S --> D["Dominio / Reglas"]
  S --> R["Repositorio"]
```

```java
public record CrearGuiaRequest(
    @NotBlank String destinatario,
    @Positive double pesoKg
) {}
```

> **Trampa común:** Nunca reutilices una entidad `@Entity` como argumento `@RequestBody` en el controlador; cualquier campo adicional enviado por un atacante (*mass assignment*) puede sobrescribir columnas no deseadas.

#### Checkpoint 1.1
¿Qué anotación de Spring centraliza la captura de excepciones de dominio para transformarlas en respuestas `ProblemDetail` consistentes?

Respuesta: `@RestControllerAdvice` combinada con métodos `@ExceptionHandler(...)`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Define el contrato `POST /guias` y `GET /guias/{id}`
Declara `CrearGuiaRequest` y `GuiaResponse` como Java `record` inmutables con `jakarta.validation` (`@NotBlank`, `@Positive`), antes de crear tablas o repositorios.

#### Ejercicio verificable 1
Avanzado. ¿Qué tipo moderno de Java permite declarar DTOs inmutables y concisos con constructor canónico en una sola línea en Spring Boot 3?

<details>
<summary>Ver solución comentada</summary>

`record` define clases portadoras de datos inmutables por diseño, compatibles con Jackson y Bean Validation desde Spring Boot 3+.

</details>

**Respuesta esperada:** record

</details>

### Tema 2: Persistencia, transacciones y migraciones · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- delimitar transacciones en la capa de aplicación con `@Transactional` para mantener consistencia atómica;
- gestionar evolución de esquema de base de datos con migraciones versionadas Flyway;
- impedir corrupción de esquema en producción evitando `ddl-auto=create` o `update`.

**Conceptos clave:** `@Transactional`, `Flyway`, `ddl-auto=validate`, `integridad referencial`

> **Problema real:** El sistema inserta la guía en la tabla `guias` pero falla al guardar el registro de auditoría porque la conexión se corta o el método no era transaccional. Queda una guía huérfana sin rastro de auditoría.

> **Modelo mental:** `@Transactional` es un contrato «todo o nada» ante notario: o quedan firmadas tanto la guía como su registro de auditoría en la misma operación, o ambas se revierten (*rollback*) como si nada hubiera pasado.

#### Glosario del tema

**Flyway**
- **Definición técnica:** Herramienta de migraciones versionadas que ejecuta scripts SQL ordenados (`V1__init.sql`, `V2__...`) una sola vez y registra su checksum en la tabla `flyway_schema_history`.
- **En palabras sencillas:** Un historial de cambios controlado para tu base de datos, equivalente a Git para tus tablas SQL.
- **Dónde se rompe la comparación:** Editar un archivo `V1__init.sql` que ya se ejecutó en staging hace fallar el checksum de Flyway al arrancar; siempre crea una nueva migración `V2__...`.
- **Ejemplo:** `spring.jpa.hibernate.ddl-auto=validate` combinado con `src/main/resources/db/migration/V1__guias.sql`.
- **Error típico:** Dejar `spring.jpa.hibernate.ddl-auto=update` en producción confiando en que Hibernate modifique tablas con millones de filas.

#### ► CÓMO FUNCIONA

```java
@Service
public class GuiaService {
  @Transactional
  public GuiaResponse crear(CrearGuiaRequest req) {
    Guia guardada = guiaRepo.save(Guia.nueva(req.destinatario(), req.pesoKg()));
    auditoriaRepo.save(Auditoria.creacion(guardada.getId()));
    return GuiaResponse.desde(guardada);
  }
}
```

> **Trampa común:** Llamar un método `@Transactional` desde otro método de la **misma clase** (`this.guardarInterno()`) no pasa por el proxy de Spring y la transacción NO se abre.

#### Checkpoint 2.1
¿Qué valor debes configurar en `spring.jpa.hibernate.ddl-auto` en producción cuando las tablas las crea Flyway?

Respuesta: `validate` (o `none`), para comprobar que las entidades coinciden con el esquema migrado sin alterar columnas automáticamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Separa el esquema en migración versionada
Crea `V1__crear_tablas_guias.sql` con restricciones explícitas (`NOT NULL`, `CHECK (peso_kg > 0)`, `FOREIGN KEY`) y deja `ddl-auto=validate` en `application.properties`.

#### Ejercicio verificable 2
Avanzado. ¿Qué valor de `spring.jpa.hibernate.ddl-auto` verifica el esquema creado por Flyway al arrancar sin modificar tablas automáticamente?

<details>
<summary>Ver solución comentada</summary>

`validate` comprueba que columnas y tipos mapeados por JPA existen en la base de datos y falla rápido al arrancar si la migración quedó incompleta.

</details>

**Respuesta esperada:** validate

</details>

### Tema 3: Seguridad, observabilidad y resiliencia · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- proteger endpoints con reglas explícitas de autorización sin desactivar la seguridad global;
- exponer métricas, salud (`actuator/health`) y logs correlacionados desde el arranque;
- configurar timeouts acotados en integraciones HTTP salientes (`RestClient` / `WebClient`).

**Conceptos clave:** `Spring Security`, `Actuator`, `timeout`, `MDC / traceId`

> **Problema real:** Un servicio pasa semanas sin timeout hacia un proveedor externo. Cuando ese proveedor tarda 60 segundos en responder, Tomcat agota sus 200 hilos de atención y toda la API entera deja de responder incluso en `/actuator/health`.

> **Modelo mental:** Seguridad es la cerradura de la puerta, Actuator el tablero de instrumentos con temperatura del motor y los timeouts son el cronómetro que corta cualquier espera antes de quemar todo el motor.

#### Glosario del tema

**Spring Boot Actuator**
- **Definición técnica:** Módulo oficial (`spring-boot-starter-actuator`) que expone endpoints operativos (`/actuator/health`, `/actuator/metrics`, `/actuator/prometheus`) para monitorización y sondas de Kubernetes.
- **En palabras sencillas:** El tablero de diagnóstico integrado de tu servicio para saber si está sano, cuánta memoria usa y cuántos errores responde.
- **Dónde se rompe la comparación:** Exponer `/actuator/*` completo sin autenticación (`exposure.include=*`) filtra variables de entorno y configuración; limita la exposición pública únicamente a `health` y `prometheus` protegido.
- **Ejemplo:** `management.endpoints.web.exposure.include=health,metrics,prometheus`.
- **Error típico:** Poner `management.endpoints.web.exposure.include=*` y olvidar proteger `/actuator/**` en `SecurityFilterChain`.

#### ► CÓMO FUNCIONA

Configura timeouts explícitos de conexión y lectura en `RestClient`, habilita probes `liveness` y `readiness` en Actuator e incluye un identificador de correlación en logs estructurados.

> **Trampa común:** Usar `RestTemplate` o `RestClient` por defecto sin timeout explícito puede dejar hilos bloqueados indefinidamente ante conexiones colgadas.

#### Checkpoint 3.1
¿Qué endpoints de Actuator se exponen típicamente para que un balanceador o Kubernetes verifique si la app está lista para recibir tráfico?

Respuesta: `/actuator/health` (incluyendo `/actuator/health/readiness` y `/actuator/health/liveness`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Configura exposición mínima segura de Actuator
Declara en `application.properties`:
```properties
management.endpoints.web.exposure.include=health,metrics
management.endpoint.health.probes.enabled=true
```

#### Ejercicio verificable 3
Avanzado. ¿Qué ruta estándar de Spring Boot Actuator consultan los balanceadores para verificar el estado de salud de la aplicación?

<details>
<summary>Ver solución comentada</summary>

`/actuator/health` devuelve el estado agregado (`UP` / `DOWN`) de la aplicación y sus indicadores registrados (base de datos, disco, brokers).

</details>

**Respuesta esperada:** /actuator/health

</details>

### Tema 4: Smoke end-to-end y entrega reproducible · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- empaquetar el artefacto ejecutable final y verificar su arranque limpio sin entorno IDE;
- ejecutar un flujo mínimo reproducible (*smoke test*) de creación, consulta y salud HTTP;
- documentar criterios objetivos de terminado antes de dar un módulo por listo.

**Conceptos clave:** `smoke test`, `fat JAR`, `SpringBootTest`, `reproducibilidad`

> **Problema real:** El código pasa pruebas unitarias con mocks de repositorios, pero al empaquetar el `.jar` y arrancarlo falla porque falta una migración Flyway o una propiedad obligatoria en `application.properties`.

> **Modelo mental:** Un smoke test es encender la llave del auto tras armarlo en el taller: no reemplaza una prueba de pista de 500 km, pero confirma al instante que el motor arranca, el tablero responde y no hay fugas graves.

#### Glosario del tema

**smoke test**
- **Definición técnica:** Verificación automatizada rápida sobre el artefacto compilado o arrancado para comprobar que el sistema levanta y los flujos críticos básicos responden.
- **En palabras sencillas:** La prueba mínima rápida que confirma que el programa compilado arranca de verdad y atiende su caso principal sin estallar.
- **Dónde se rompe la comparación:** Si el smoke test solo prueba `/health` pero nunca toca la base de datos ni crea un recurso real, no detecta errores SQL ni de serialización.
- **Ejemplo:** Empaquetar el `.jar`, levantar la app y ejecutar `POST /guias` → `201 Created` seguido de `GET /guias/{id}` → `200 OK`.
- **Error típico:** Declarar «en mi IDE sí corre» sin haber probado el `.jar` empaquetado fuera del editor.

#### ► CÓMO FUNCIONA

```bash
./mvnw -q package
java -jar target/app.jar
curl -fsS http://localhost:8080/actuator/health
```

**Requisito del entorno:** Este smoke completo se ejecuta en tu entorno local una vez completado el proyecto integrador del curso con su base de datos y configuración de seguridad activas.

> **Trampa común:** Compilar siempre con `-DskipTests` oculta fallos de contexto de Spring que `@SpringBootTest` detectaría antes de empaquetar.

#### Checkpoint 4.1
¿Qué comando de Maven empaqueta el JAR ejecutable ejecutando la suite de pruebas antes de entregar el artefacto?

Respuesta: `./mvnw package` (o `mvn package`) sin `-DskipTests`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Checklist operativo final
Verifica en tu proyecto integrador:
1. Contratos DTO + Bean Validation + `ProblemDetail`.
2. Persistencia transaccional + migraciones Flyway + `ddl-auto=validate`.
3. Seguridad en `SecurityFilterChain`, timeouts configurados y `/actuator/health`.

#### Resumen
- Diseña contratos y errores antes de tocar tablas JPA.
- Delimita transacciones en el servicio y versiona el esquema con Flyway.
- Valida el artefacto final arrancado con smoke test end-to-end reproducible.

#### Ejercicio verificable 4
Avanzado. ¿Cómo se llama la prueba mínima y rápida que verifica que el artefacto empaquetado arranca y atiende su flujo crítico sin fallos?

<details>
<summary>Ver solución comentada</summary>

Un **smoke test** valida que el contexto completo de Spring Boot arranca, conecta con sus dependencias mínimas y responde correctamente en rutas clave.

</details>

**Respuesta esperada:** smoke test

#### En el trabajo
Un servicio Spring Boot listo para producción no se distingue por cuántas librerías instala, sino por contratos claros, migraciones seguras, timeouts estrictos, métricas accionables y un smoke test automatizado en CI.

</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Al terminar el módulo debes tener tu servicio integrador compilando con pruebas en verde, migraciones Flyway limpias y un smoke reproducible sobre el artefacto `.jar` ejecutable.
