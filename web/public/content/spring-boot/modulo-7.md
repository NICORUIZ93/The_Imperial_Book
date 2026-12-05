# Módulo 7: Configuración, observabilidad y operación

> En producción un servicio no solo responde endpoints: debe validar su configuración al arrancar (*fail-fast*), unificar respuestas de error sin filtrar trazas internas, exponer probes sanas de liveness/readiness en Actuator, emitir métricas útiles en Micrometer y registrar logs estructurados JSON.

## Aprende construyendo

### Tema 1: Configuración tipada con @ConfigurationProperties · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- agrupar configuraciones relacionadas usando Java `record` + `@ConfigurationProperties`;
- validar tipos y valores requeridos desde el arranque con `@Validated` y `@NotBlank`;
- reemplazar `@Value("${...}")` dispersos que dificultan pruebas unitarias y mantenimiento.

**Conceptos clave:** `@ConfigurationProperties`, `Java record`, `@Validated`, `binding tipado`

> **Problema real:** Quince clases distintas usan `@Value("${api.timeout}")`. Un desarrollador cambia el nombre a `academia.client.timeout` y la aplicación compila, arranca y explota dos horas después al ejecutar una rama poco usada.

> **Modelo mental:** `@Value` disperso es anotar teléfonos en post-its pegados por toda la oficina; `@ConfigurationProperties` es reunir toda la agenda de un módulo en una sola ficha tipada y verificada al abrir la puerta.

#### Glosario del tema

**@ConfigurationProperties**
- **Definición técnica:** Anotación de Spring Boot que enlaza propiedades jerárquicas (`application.yml` / variables de entorno) hacia campos tipados e inmutables en un bean o `record`.
- **En palabras sencillas:** Agrupar ajustes relacionados del sistema en un objeto Java con tipos reales (`Duration`, `URI`, `int`) en lugar de leer strings sueltos.
- **Dónde se rompe la comparación:** Olvidar registrar `@ConfigurationPropertiesScan` o `@EnableConfigurationProperties` hace que el bean no se cree y falle la inyección en arranque.
- **Ejemplo:** `@ConfigurationProperties(prefix = "academia.client") public record ClientProps(String baseUrl, Duration timeout) {}`.
- **Error típico:** Mezclar `@Value` sin defaults con `@ConfigurationProperties` para el mismo prefijo.

#### ► CÓMO FUNCIONA

```java
@ConfigurationProperties(prefix = "academia.client")
public record ClientProps(String baseUrl, Duration timeout) {}
```

Spring Boot convierte automáticamente cadenas como `5s` o `500ms` a `java.time.Duration` y enlaza variables de entorno (`ACADEMIA_CLIENT_BASE_URL`).

> **Trampa común:** Añadir `@NotBlank` en un `record` de propiedades sin anotarlo con `@Validated` hace que Spring ignore las anotaciones de Bean Validation al arrancar.

#### Checkpoint 1.1
¿Qué tipo de `java.time` enlaza Spring Boot automáticamente cuando escribes `academia.client.timeout=5s`?

Respuesta: `java.time.Duration`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Reemplaza propiedades sueltas por un `record` tipado
Activa `@ConfigurationPropertiesScan` en la clase principal y valida que la propiedad `Duration` y `URI` se inyecten por constructor.

#### Ejercicio verificable 1
Intermedio. ¿Qué anotación de Spring Boot agrupa un bloque completo de propiedades bajo un prefijo común en una clase o `record`?

<details>
<summary>Ver solución comentada</summary>

`@ConfigurationProperties(prefix = "...")` enlaza propiedades externas de forma tipada y centralizada.

</details>

**Respuesta esperada:** @ConfigurationProperties

</details>

### Tema 2: Fallar rápido al arranque (Fail-fast) · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- detectar errores de configuración faltante o inválida antes de recibir el primer usuario;
- usar validaciones explícitas en arranque para abortar despliegues rotos en segundos;
- comprobar el comportamiento *fail-fast* con una demostración mínima en Java.

**Conceptos clave:** `fail-fast`, `validación de arranque`, `despliegue seguro`

> **Problema real:** Se despliega un contenedor nuevo en producción sin la variable `PAYMENT_API_KEY`. El servicio dice «arrancado OK», recibe tráfico real durante media hora y todos los cobros fallan hasta que un cliente llama por teléfono.

> **Modelo mental:** Fail-fast es la revisión previa al despegue de un avión: si falta combustible o falla un sensor, prefieres abortar en pista antes de despegar que descubrirlo a 10.000 metros de altura.

#### ► CÓMO FUNCIONA

```java
public class DemoFail {
  static String required(String v) {
    if (v == null || v.isBlank()) throw new IllegalStateException("missing");
    return v;
  }

  public static void main(String[] args) {
    System.out.println(required("ok"));
    try {
      required("");
    } catch (Exception e) {
      System.out.println("fail-fast");
    }
  }
}
```

> **Trampa común:** Poner valores por defecto falsos como `"changeme"` o `"http://localhost"` en credenciales productivas esconde errores de despliegue y rompe el principio *fail-fast*.

#### Checkpoint 2.1
¿Por qué es preferible que el proceso aborte al arrancar si falta una variable crítica de entorno?

Respuesta: Porque Kubernetes / el orquestador detiene el despliegue defectuoso de inmediato conservando intacta la versión anterior sana, en lugar de servir errores a usuarios reales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Ejecuta el ejemplo en Java puro
```bash
javac DemoFail.java
java DemoFail
```

```text
ok
fail-fast
```

#### Ejercicio verificable 2
Intermedio. ¿Cómo se conoce al principio de diseño según el cual un servicio valida sus requisitos al iniciar y aborta de inmediato si algo falta en vez de fallar luego con tráfico real?

<details>
<summary>Ver solución comentada</summary>

**Fail-fast** evita despliegues silenciosamente rotos detectando configuraciones inválidas en el segundo cero del arranque.

</details>

**Respuesta esperada:** fail-fast

</details>

### Tema 3: Manejo global de errores y FailureAnalyzer · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- unificar respuestas de error HTTP con el mismo contrato entre `dev`, `stage` y `prod`;
- interpretar el reporte de `FailureAnalyzer` que imprime Spring Boot ante fallos de arranque;
- proteger detalles internos del servidor evitando `stacktrace` en respuestas al cliente.

**Conceptos clave:** `ProblemDetail`, `@RestControllerAdvice`, `FailureAnalyzer`

> **Problema real:** En desarrollo un endpoint falla devolviendo un JSON largo de Spring con trazas internas, mientras que en producción otra excepción devuelve una página HTML blanca, rompiendo el cliente frontend.

> **Modelo mental:** `@RestControllerAdvice` es el traductor oficial en la puerta de salida para errores HTTP en vivo; `FailureAnalyzer` es el técnico que imprime `DESCRIPTION` + `ACTION` legible en consola cuando el motor ni siquiera pudo arrancar.

#### ► CÓMO FUNCIONA

Cuando ocurre un fallo de puerto ocupado o bean faltante al arrancar, `FailureAnalyzer` resume:
- **DESCRIPTION:** Qué falló exactamente (ej. puerto `8080` ya en uso).
- **ACTION:** Qué debes cambiar para corregirlo.

> **Trampa común:** Ignorar la sección `ACTION:` en los logs de arranque de Spring Boot y mirar solo las últimas líneas del stack trace hace perder mucho tiempo depurando.

#### Checkpoint 3.1
¿Qué sección de la consola de Spring Boot muestra la recomendación concreta cuando actúa un `FailureAnalyzer`?

Respuesta: La sección `ACTION:` impresa tras `APPLICATION FAILED TO START`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Provoca y lee un `FailureAnalyzer` en local
Arranca dos copias de tu app en el puerto `8080` para observar cómo Spring Boot traduce el error de socket en un mensaje claro con `DESCRIPTION` y `ACTION`.

#### Ejercicio verificable 3
Intermedio. ¿Qué componente interno de Spring Boot transforma excepciones frecuentes de arranque (como puerto ocupado o bean no encontrado) en mensajes con `DESCRIPTION` y `ACTION`?

<details>
<summary>Ver solución comentada</summary>

`FailureAnalyzer` intercepta excepciones de arranque conocidas para explicar causa y solución accionable en consola.

</details>

**Respuesta esperada:** FailureAnalyzer

</details>

### Tema 4: Actuator, Micrometer y sondas liveness/readiness · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- distinguir **Liveness** (¿reiniciar contenedor?) de **Readiness** (¿quitar temporalmente del balanceador?);
- instrumentar contadores y timers de negocio con **Micrometer** evitando cardinalidad alta;
- exponer endpoints operativos seguros en `spring-boot-starter-actuator`.

**Conceptos clave:** `liveness`, `readiness`, `Micrometer`, `cardinalidad`

> **Problema real:** Un equipo conecta su chequeo de base de datos a la sonda de **liveness**. Cuando PostgreSQL tarda 10 segundos en failover, Kubernetes piensa que todos los pods están muertos, los reinicia todos en bucle y empeora la caída.

> **Modelo mental:** **Readiness** es el cartel «Temporalmente no aceptamos clientes» mientras reparas la tubería externa; **Liveness** es reiniciar el proceso entero solo si está congelado internamente y no puede recuperarse jamás por sí solo.

#### Glosario del tema

**cardinalidad en métricas**
- **Definición técnica:** Cantidad de combinaciones únicas de valores posibles en las etiquetas (*tags*) de una métrica temporal.
- **En palabras sencillas:** Cuántas series separadas obligas a guardar en memoria por cada etiqueta que agregas a un contador.
- **Dónde se rompe la comparación:** Poner `userId` o `orderId` como tag en Micrometer crea millones de series distintas y colapsa Prometheus y la memoria de la JVM.
- **Ejemplo:** `Counter.builder("guias.creadas").tag("tipo", "express").register(meterRegistry).increment();` (baja cardinalidad).
- **Error típico:** Etiquetar métricas de Prometheus con IDs únicos de usuario, petición o timestamps.

#### ► CÓMO FUNCIONA

```mermaid
flowchart TD
  L["Liveness falla (proceso bloqueado)"] --> R["Reinicia el contenedor"]
  RD["Readiness falla (DB caída temporal)"] --> NR["Balanceador corta tráfico sin reiniciar"]
```

```java
Counter.builder("guias.creadas").register(meterRegistry).increment();
```

> **Trampa común:** Nunca pongas dependencias externas (base de datos, Redis, APIs de terceros) dentro del indicador `liveness`; pertenecen a `readiness`.

#### Checkpoint 4.1
Si la base de datos se reinicia durante 8 segundos, ¿cuál de las dos sondas (`liveness` o `readiness`) debería pasar a `DOWN`?

Respuesta: `readiness` (para pausar tráfico entrante sin matar ni reiniciar tus contenedores en cascada).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Habilita sondas separadas y métrica segura
Configura `management.endpoint.health.probes.enabled=true` y usa únicamente tags de pocos valores fijos en `Counter.builder(...)`.

#### Ejercicio verificable 4
Avanzado. ¿Qué sonda de Kubernetes indica simplemente si el contenedor debe dejar de recibir tráfico temporalmente sin ser reiniciado?

<details>
<summary>Ver solución comentada</summary>

**Readiness** retira la instancia del balanceador mientras se recupera una dependencia o termina el calentamiento, sin destruir el contenedor.

</details>

**Respuesta esperada:** readiness

</details>

### Tema 5: Logging estructurado en producción · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- diferenciar formato legible para terminal local frente a logs JSON parseables en producción;
- ajustar niveles dinámicos por paquete (`logging.level.com.academia=DEBUG`);
- redactar campos sensibles (`PII`, tokens, contraseñas) antes de emitir líneas de log.

**Conceptos clave:** `logging estructurado`, `JSON logs`, `PII masking`, `niveles`

#### ► CÓMO FUNCIONA

En desarrollo necesitas texto conciso para leer en pantalla; en producción necesitas JSON estructurado (`timestamp`, `level`, `logger`, `traceId`, `message`) para filtrar en segundos desde Grafana Loki / OpenSearch / CloudWatch.

```properties
logging.level.com.academia=INFO
logging.structured.format.console=ecs
```

**Requisito del entorno:** El soporte nativo `logging.structured.format` depende de la versión exacta de Spring Boot (`3.4+`); verifica el formato generado en tu proyecto al activar JSON.

> **Trampa común:** Volcar el DTO completo de un request en logs de error puede registrar contraseñas, tokens JWT o documentos de identidad en archivos persistentes.

#### Checkpoint 5.1
¿Por qué en producción se prefiere emitir logs en JSON de una línea por evento en lugar de bloques multilínea de texto libre?

Respuesta: Porque permite indexar y filtrar exactamente por `traceId`, `level` o `status` en herramientas centralizadas sin regex frágiles y sin partir stack traces en eventos separados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Revisa niveles y redacción
Deja `INFO` como nivel base en producción y verifica que ningún `toString()` de modelos con secretos o PII aparezca en mensajes de log.

#### Resumen
- Configura con `@ConfigurationProperties` y valida al arrancar (*fail-fast*).
- Lee `FailureAnalyzer` al fallar el arranque y unifica errores HTTP con `ProblemDetail`.
- Separa `liveness`/`readiness`, vigila cardinalidad en Micrometer y emite JSON estructurado sin secretos.

#### Ejercicio verificable 5
Avanzado. ¿Qué problema grave provoca incluir identificadores únicos por usuario (`userId`, `orderId`) como tags de una métrica en Micrometer/Prometheus?

<details>
<summary>Ver solución comentada</summary>

Dispara **cardinalidad alta**, multiplicando series temporales en memoria hasta degradar o tumbar tanto la aplicación como el servidor de métricas.

</details>

**Respuesta esperada:** cardinalidad alta

#### En el trabajo
Diseñar configuración tipada, sondas limpias y métricas de baja cardinalidad desde el inicio convierte despliegues de alto tráfico en operaciones predecibles y fáciles de diagnosticar.

</details>
