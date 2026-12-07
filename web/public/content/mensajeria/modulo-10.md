# Módulo 10: Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Arquitectura completa del flujo de eventos de Tienda Aurora**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Los sistemas de mensajería asíncrona desacoplan productores y consumidores en el tiempo y en capacidad de carga mediante colas o *topics* persistentes. En entornos distribuidos la red falla y reintenta: por eso la garantía realista suele ser **at-least-once**, haciendo obligatoria la **idempotencia** en los consumidores y el uso de *Dead Letter Queues*. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora**.

**Ficha conceptual (las 5 preguntas clave para Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora** dentro de `mensajeria`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora** en proyectos de mensajeria. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `mensajeria`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora**. |


### Tema 1: Arquitectura completa del flujo de eventos de Tienda Aurora · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- documentar la topología completa en `docs/arquitectura-eda-aurora.md`: Mapa claro de tópicos, contratos, garantías y alertas
- verificar que cada decisión (broker, clave, dlq, compensación) está justificada: Nivel arquitecto de mensajería
- revisar cero acoplamiento circular entre servicios: Arquitectura limpia

**Problema real:** Conocer cada patrón por separado sin ver cómo encajan juntos en una compra real de principio a fin.

**Modelo mental:** Un pedido nace con **Transactional Outbox** -> viaja con **sobre tipado + `traceparent`** por partición ordenada -> lo procesan consumidores **idempotentes** con **backoff+jitter y DLQ** -> una **Saga** coordina compensaciones si falla el pago -> **CQRS** actualiza el tablero instantáneo.

#### Cómo funciona

```mermaid
flowchart LR
  API["API Pedidos + Outbox"] --> B["Broker (Particiones + Contratos)"]
  B --> Inv["Inventario (Idempotente + Saga)"]
  B --> Fac["Facturación (Retry + DLQ)"]
  B --> Rep["Proyección CQRS (O(1))"]
```

1. **Documentar la topología completa en `docs/arquitectura-eda-aurora.md`:** Mapa claro de tópicos, contratos, garantías y alertas.
2. **Verificar que cada decisión (broker, clave, DLQ, compensación) está justificada:** Nivel arquitecto de mensajería.
3. **Revisar cero acoplamiento circular entre servicios:** Arquitectura limpia.

#### Conceptos clave
- **Topología de eventos:** Mapa oficial que documenta qué servicio produce cada evento, su contrato/esquema, su clave de partición y qué servicios lo consumen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/arquitectura-eda-aurora.md`:

```markdown
# Topología EDA — Tienda Aurora
1. **Emisión confiable:** Transactional Outbox (`src/13_outbox.mjs`) con sobre trazable (`src/02_sobre_mensaje.mjs`, `src/16_traza_async.mjs`).
2. **Distribución:** Enrutamiento Topic/Particiones (`src/06_rabbitmq_router.mjs`, `src/07_kafka_particiones.mjs`) con contratos (`src/12_contratos.mjs`).
3. **Consumo resiliente:** Idempotencia (`src/08_consumidor_idempotente.mjs`), versiones (`src/09_orden_versiones.mjs`), Retry+DLQ+Redrive (`src/10_retry_dlq.mjs`, `src/11_dlq_redrive.mjs`).
4. **Negocio distribuido:** Saga con compensación (`src/14_saga_compensacion.mjs`) y CQRS (`src/15_cqrs_proyeccion.mjs`).
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/arquitectura-eda-aurora.md && echo "Topologia EDA documentada"
```

Cada módulo del curso se conecta en una arquitectura coherente de extremo a extremo.

**Salida esperada:**
```text
Topologia EDA documentada
```

> **Trampa común:** Construir eventos ad-hoc sin una topología documentada: al cabo de un año nadie sabe quién consume qué evento ni si es seguro modificarlo.

**Si algo falla:**
- **Estándar útil:** **AsyncAPI** es el equivalente a OpenAPI/Swagger para documentar tópicos, colas y contratos de eventos.

#### Ejercicio verificable 1
¿Qué especificación estándar cumple en arquitecturas de mensajería y eventos el mismo papel que OpenAPI/Swagger cumple en APIs REST?

**Respuesta esperada:** AsyncAPI

</details>

### Tema 2: Suite automatizada verificadora de los 16 laboratorios de mensajería · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir `scripts/verificar_mensajeria_master.sh`: Validación reproducible en 1 comando
- ejecutar `bash scripts/verificar_mensajeria_master.sh`: Comprueba todas las salidas esperadas
- confirmar código de salida `0`: Proyecto Master validado

**Problema real:** Dejar un proyecto con decenas de scripts sin una prueba integrada que certifique que todo funciona junto.

**Modelo mental:** El script corre cada pieza desde la cola básica hasta Outbox, Saga, CQRS y trazas distribuidas, fallando de inmediato (`set -euo pipefail`) si algo no produce la salida esperada.

#### Cómo funciona

```mermaid
flowchart LR
  Test["scripts/verificar_mensajeria_master.sh"] --> Ok["16 módulos verificados en verde"]
```

1. **Escribir `scripts/verificar_mensajeria_master.sh`:** Validación reproducible en 1 comando.
2. **Ejecutar `bash scripts/verificar_mensajeria_master.sh`:** Comprueba todas las salidas esperadas.
3. **Confirmar código de salida `0`:** Proyecto Master validado.

#### Conceptos clave
- **Prueba end-to-end de mensajería:** Verificación automatizada que valida contrato, enrutamiento, deduplicación, manejo de fallos y proyecciones de principio a fin.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `scripts/verificar_mensajeria_master.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
node src/01_cola_basica.mjs | grep -q "PED-2"
node src/02_sobre_mensaje.mjs | grep -q "pedido.creado.v1"
node src/03_amortiguador.mjs | grep -q "Lote 4"
node src/04_competing_consumers.mjs | grep -q "FAC-6"
node src/05_pubsub_bus.mjs | grep -q "Facturacion"
node src/06_rabbitmq_router.mjs | grep -q "q.envios_co"
node src/07_kafka_particiones.mjs | grep -q "enviado"
node src/08_consumidor_idempotente.mjs | grep -q "DUPLICADO_IGNORADO"
node src/09_orden_versiones.mjs | grep -q "IGNORADO_OBSOLETO"
node src/10_retry_dlq.mjs | grep -q "M2(3x)"
node src/11_dlq_redrive.mjs | grep -q "DLQ restante: 0"
node src/12_contratos.mjs | grep -q "v1 + campo opcional: true"
node src/13_outbox.mjs | grep -q "Pendientes outbox: 0"
node src/14_saga_compensacion.mjs | grep -q "CANCELADO_COMPENSADO"
node src/15_cqrs_proyeccion.mjs | grep -q "total: 105"
node src/16_traza_async.mjs | grep -q "traceId=4bf92f3577b34da6a3ce929d0e0e4736"
echo "=== PROYECTO MASTER MENSAJERIA AURORA-MSG: 16/16 EN VERDE ==="
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
bash scripts/verificar_mensajeria_master.sh
```

Todos los patrones desde cero hasta arquitectura Master pasan su prueba automatizada.

**Salida esperada:**
```text
=== PROYECTO MASTER MENSAJERIA AURORA-MSG: 16/16 EN VERDE ===
```

> **Trampa común:** Probar la mensajería solo en el «camino feliz» sin simular duplicados, eventos fuera de orden ni caídas del broker.

**Si algo falla:**
- **Nota:** En proyectos Java/Node reales complementa esto con **Testcontainers** levantando RabbitMQ o Redpanda reales en tus pruebas de integración.

#### Ejercicio verificable 2
¿Qué escenarios de fallo reales debes incluir siempre en tus pruebas automatizadas de mensajería además del camino feliz?

**Respuesta esperada:** Mensajes duplicados (idempotencia), eventos fuera de orden, fallos transitorios con reintento/DLQ y compensación de Sagas

</details>

### Tema 3: Cierre del curso: README.md y próximos pasos hacia sistemas distribuidos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `readme.md` en `~/labs/mensajeria/aurora-msg`: Portada limpia del repositorio de prácticas
- ejecutar la verificación final en verde: Evidencia completa
- aplicar estos patrones en microservicios, observabilidad y arquitectura: Integración con toda la academia

**Problema real:** Terminar un curso extenso sin una guía de referencia rápida para tus proyectos reales.

**Modelo mental:** Empezaste entendiendo una cola con la analogía de la pizzería y terminaste dominando RabbitMQ, Kafka, idempotencia, Outbox, Sagas, CQRS, KEDA y trazas distribuidas.

#### Cómo funciona

```mermaid
flowchart LR
  Cero["M00: Cola básica (0 conocimientos)"] --> Master["M09: EDA Master (Outbox + Kafka + Sagas + CQRS)"]
```

1. **Crear `README.md` en `~/labs/mensajeria/aurora-msg`:** Portada limpia del repositorio de prácticas.
2. **Ejecutar la verificación final en verde:** Evidencia completa.
3. **Aplicar estos patrones en Microservicios, Observabilidad y Arquitectura:** Integración con toda la academia.

#### Conceptos clave
- **Arquitectura orientada a eventos (EDA):** Paradigma donde los servicios se comunican produciendo y reaccionando a eventos de negocio inmutables de forma desacoplada y asíncrona.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `README.md`:

```markdown
# Tienda Aurora Mensajería (aurora-msg) — Cero a Master
- **Suite completa (16 patrones ejecutables):** `bash scripts/verificar_mensajeria_master.sh`
- **Brokers locales:** `docker-compose.rabbitmq.yml` y `docker-compose.kafka.yml`
- **Topología EDA:** `docs/arquitectura-eda-aurora.md`
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f README.md && bash scripts/verificar_mensajeria_master.sh
```

Completaste el curso de Mensajería y Colas de cero a nivel Master.

**Salida esperada:**
```text
=== PROYECTO MASTER MENSAJERIA AURORA-MSG: 16/16 EN VERDE ===
```

**Trampa común:** Intentar meter Kafka y Sagas en un proyecto pequeño que se resuelve limpiamente con una sola base de datos PostgreSQL.

**Si algo falla:**
- **Siguientes cursos recomendados:** [Microservicios Spring](/curso/spring-microservices/0), [Microservicios Node](/curso/node-microservices/0), [Arquitectura](/curso/arquitectura/0) y [Observabilidad](/curso/observabilidad/0).

#### Ejercicio verificable 3
¿Cuál es la combinación estándar de dos patrones que resuelve de extremo a extremo el Dual-Write Problem y los mensajes duplicados en sistemas orientados a eventos?

**Respuesta esperada:** Transactional Outbox en el productor combinado con Consumidor Idempotente (Inbox Pattern) en el consumidor

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Arquitectura completa del flujo de eventos de Tienda Aurora**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un productor reintenta enviar el mismo evento por timeout sin clave de idempotencia y el consumidor cobra dos veces al cliente.

#### Procedimiento recomendado antes de programar (Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/mensajeria/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **mensajeria**.
