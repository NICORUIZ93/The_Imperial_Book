# Módulo 13: Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Documentación viva: ADRs inmutables y diagramas C4 en Git**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps**.

**Ficha conceptual (las 5 preguntas clave para Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps**. |


### Tema 1: Documentación viva: ADRs inmutables y diagramas C4 en Git · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir un ADR breve (Contexto, Decisión, Consecuencias) junto al código fuente
- comunicar la arquitectura en niveles C4 (Contexto -> Contenedores -> Componentes) usando Mermaid
- tratar los ADRs pasados como inmutables (una nueva decisión añade `ADR-002` que sustituye a `ADR-001`)

**Problema real:** Las decisiones arquitectónicas viven en chats perdidos o wikis obsoletas; cada año el equipo vuelve a cometer errores ya descartados anteriormente.

**Modelo mental:** Un **ADR** en `docs/adr/` es el libro de bitácora del capitán: en 30 líneas de Markdown versionadas en Git explica *por qué* se tomó la decisión y qué trade-offs se aceptaron.

#### Cómo funciona

```mermaid
flowchart LR
  C1["C1 Contexto (Clientes -> Tienda Aurora)"] --> C2["C2 Contenedores (gateway, catalogo, pedidos, pagos, Kafka)"]
  C2 --> C3["C3 Componentes internos de pedidos-service"]
```

1. **Guardar en `docs/adr/0001-outbox-para-pedidos.md`:** Revisión por Pull Request igual que el código.
2. **Incluir siempre «Consecuencias negativas aceptadas»:** Una decisión sin desventajas documentadas no fue analizada honestamente.
3. **Dibujar C2 en Mermaid dentro del README:** Se actualiza en segundos y nunca queda encerrado en un archivo binario viejo.

#### Conceptos clave
- **ADR (Architecture Decision Record):** Registro corto e inmutable en Git que captura una decisión técnica relevante, su contexto y sus compromisos.
- **Modelo C4:** Notación jerárquica de diagramas de arquitectura: Contexto, Contenedores, Componentes y Código.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p docs/adr
```

**Paso 2 — Escribe `docs/adr/0001-database-per-service.md`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```markdown
# ADR-0001: Base de datos exclusiva por microservicio

- **Estado:** Aceptado
- **Contexto:** `catalogo-service`, `pedidos-service` y `pagos-service` necesitan desplegar cambios de esquema sin coordinarse entre equipos.
- **Decisión:** Cada microservicio posee su propia base/esquema PostgreSQL con credenciales exclusivas y migraciones Flyway independientes.
- **Consecuencias:** Se eliminan bloqueos de despliegue y acoplamiento SQL; a cambio, las consultas entre dominios requieren contratos HTTP, snapshots o consistencia eventual con Outbox.
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat docs/adr/0001-database-per-service.md
```

En menos de 10 líneas cualquier ingeniero nuevo entiende la regla, el motivo y el costo aceptado.

**Salida esperada:**
```text
ADR-0001 versionado en docs/adr/0001-database-per-service.md
```

> **Trampa común:** Editar un ADR aceptado meses atrás borrando la historia: crea siempre un ADR nuevo con estado «Sustituye a ADR-0001».

**Si algo falla:**
- **Nadie actualiza los diagramas:** Mantén diagramas C1 y C2 en Mermaid dentro del mismo repositorio y exige actualizarlos en el PR que agrega un nuevo servicio.

#### Ejercicio verificable 1
¿Por qué un ADR aceptado anteriormente no debe sobrescribirse cuando cambia la arquitectura?

**Respuesta esperada:** Para conservar el historial de decisiones y motivos creando un nuevo ADR que marque al anterior como sustituido

</details>

### Tema 2: Fitness Functions automatizadas en CI con ArchUnit · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- convertir reglas arquitectónicas («los controladores no acceden a repositorios», «cero inyección por campo `@Autowired`») en pruebas JUnit automáticas
- ejecutar reglas **ArchUnit** dentro de `./gradlew check` para impedir degradación progresiva
- combinar ArchUnit con Spring Modulith en cada microservicio

**Problema real:** Un desarrollador inyecta `PedidoRepository` directo en `PedidoController` saltándose las validaciones y transacciones del `@Service`, y pasa desapercibido en revisión.

**Modelo mental:** Una **Fitness Function** con ArchUnit es una alarma automática pegada a `./gradlew test`: verifica el bytecode compilado de tus clases y falla el build en el segundo en que alguien viola una frontera arquitectónica.

#### Cómo funciona

```mermaid
flowchart LR
  Code["Bytecode compilado"] --> AU["ArchUnit JUnit Test"]
  AU -->|"Controller -> Repository"| Fail["CI FAILED (regla violada)"]
  AU -->|"Controller -> Service -> Repository"| Pass["CI PASSED"]
```

1. **Añadir `testImplementation("com.tngtech.archunit:archunit-junit5:1.3.0")`:** Corre en menos de 1 segundo sobre `.class` compilados.
2. **Prohibir `@Autowired` sobre campos:** `GeneralCodingRules.NO_CLASSES_SHOULD_USE_FIELD_INJECTION` fuerza inyección por constructor en todo el equipo.
3. **Verificar capas y ausencia de ciclos:** Garantiza arquitectura limpia sin depender de la memoria humana en cada Code Review.

#### Conceptos clave
- **Fitness Function:** Prueba automatizada que evalúa objetivamente una característica arquitectónica (acoplamiento, capas, latencia, tamaño de imagen).
- **ArchUnit:** Librería Java que permite escribir aserciones JUnit sobre paquetes, dependencias, anotaciones y capas analizando bytecode.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/test/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/test/java/com/aurora/pedidos/ArquitecturaArchUnitTest.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.*;
import com.tngtech.archunit.lang.ArchRule;
import com.tngtech.archunit.library.GeneralCodingRules;

@AnalyzeClasses(packages = "com.aurora.pedidos", importOptions = ImportOption.DoNotIncludeTests.class)
class ArquitecturaArchUnitTest {
    @ArchTest
    static final ArchRule sinInyeccionPorCampo = GeneralCodingRules.NO_CLASSES_SHOULD_USE_FIELD_INJECTION;

    @ArchTest
    static final ArchRule sinUsoDeSystemOut = GeneralCodingRules.NO_CLASSES_SHOULD_ACCESS_STANDARD_STREAMS;
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew test --tests com.aurora.pedidos.ArquitecturaArchUnitTest
```

Si alguien deja un `System.out.println` olvidado o un `@Autowired` en campo privado, `./gradlew test` falla señalando exactamente la clase y línea infractora.

**Salida esperada:**
```text
ArquitecturaArchUnitTest PASSED
```

> **Trampa común:** Añadir 50 reglas rígidas de golpe sobre un proyecto legado sin adoptarlas gradualmente (usa `FreezingArchRule` para congelar violaciones antiguas e impedir nuevas).

**Si algo falla:**
- **ArchUnit analiza clases de test y falla en `System.out`:** Incluye `importOptions = ImportOption.DoNotIncludeTests.class` como en el ejemplo.

#### Ejercicio verificable 2
¿Qué ventaja tiene expresar reglas de arquitectura como pruebas ArchUnit en CI en vez de solo escribirlas en un manual?

**Respuesta esperada:** Se verifican automáticamente en cada build impidiendo que la arquitectura se degrade silenciosamente

</details>

### Tema 3: FinOps para microservicios: Right-Sizing y Observability Tax · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- medir y reducir el desperdicio de cómputo (*over-provisioning*) ajustando `requests`/`limits` reales
- evitar el «impuesto de observabilidad» (*Observability Tax*) causado por logs `DEBUG`, alta cardinalidad y 100 % tracing sin muestreo
- etiquetar cada microservicio (`team`, `service`, `env`) para atribuir costes por dominio

**Problema real:** La factura mensual de Datadog/CloudWatch supera a la factura de los propios servidores porque todos los microservicios emiten logs verbosos y etiquetas de alta cardinalidad.

**Modelo mental:** **FinOps** es la contabilidad técnica del sistema: cada megabyte de RAM reservado, cada GB de logs y cada serie de métricas cuesta dinero real cada mes; dimensionar por evidencia paga mejoras de arquitectura.

#### Cómo funciona

```mermaid
flowchart LR
  Cost["Coste mensual aurora-ms"] --> C1["Cómputo: right-sizing requests/limits + HPA"]
  Cost --> C2["Red: evitar llamadas chatty cross-AZ"]
  Cost --> C3["Observabilidad: tail sampling + 0 alta cardinalidad"]
```

1. **Revisar uso p95 real de CPU/RAM:** Si un pod reserva `2 GiB` y usa `320 MiB` en pico, ajusta a `512–640 MiB`.
2. **Aplicar *tail sampling* en trazas:** Guarda el 100 % de las trazas con error o lentas (>500 ms) y solo 5–10 % de las trazas rápidas exitosas.
3. **Etiquetar costes por servicio:** Labels Kubernetes `app.kubernetes.io/part-of: aurora-ms` y `owner: equipo-pedidos`.

#### Conceptos clave
- **FinOps:** Práctica cultural y técnica de medir, atribuir y optimizar el coste cloud por unidad de negocio (ej. coste por cada 1,000 pedidos).
- **Observability Tax:** Crecimiento desproporcionado de la factura de logs, métricas y trazas cuando se ingesta ruido sin control de cardinalidad ni muestreo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p docs
```

**Paso 2 — Escribe `docs/finops-checklist.md`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```markdown
# Checklist FinOps - aurora-ms
1. CPU/RAM requests ajustados al p95 real (+25% margen).
2. Muestreo de trazas: 100% errores/lentas + <=10% exitosas rápidas.
3. Cero tags de alta cardinalidad (pedidoId, userId) en métricas Prometheus.
4. Retención acotada en logs (14–30 días) y purga de outbox_events publicados.
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat docs/finops-checklist.md
```

Revisar estos 4 puntos cada trimestre suele reducir entre un 30 % y 60 % la factura de infraestructura y telemetría sin sacrificar fiabilidad.

**Salida esperada:**
```text
Checklist FinOps versionado para aurora-ms
```

**Trampa común:** Recortar `limits.memory` por debajo del Heap + Metaspace real solo para ahorrar unos dólares: provoca `OOMKilled` en horas pico.

**Si algo falla:**
- **Factura de transferencia de red alta en AWS/GCP:** Mantén servicios con tráfico intenso en la misma región y activa *topology-aware routing* en Kubernetes cuando aplique.

#### Ejercicio verificable 3
¿Qué estrategia de muestreo de trazas conserva el 100 % de las peticiones lentas o con error mientras reduce drásticamente el coste de observabilidad?

**Respuesta esperada:** Tail sampling

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Documentación viva: ADRs inmutables y diagramas C4 en Git**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dos microservicios comparten las mismas tablas en una sola base de datos acoplando despliegues y esquemas.

#### Procedimiento recomendado antes de programar (Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 12](/curso/spring-microservices/12) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 14](/curso/spring-microservices/14).
