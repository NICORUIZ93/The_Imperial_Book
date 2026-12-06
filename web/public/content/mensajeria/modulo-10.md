# Módulo 10: Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora

> **De dónde venimos:** En el [Módulo 9: Observabilidad y Escala](/curso/mensajeria/9) dejaste listo en `~/labs/mensajeria/aurora-msg`: *Simulador de propagación de trazas asíncronas y checklist de métricas críticas de brokers*. Seguimos trabajando dentro de **la misma carpeta `~/labs/mensajeria/aurora-msg`** de **Tienda Aurora Mensajería (aurora-msg)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora**.

## Aprende construyendo

### Tema 1: Arquitectura completa del flujo de eventos de Tienda Aurora · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- documentar la topología completa en `docs/arquitectura-eda-aurora.md`: Mapa claro de tópicos, contratos, garantías y alertas
- verificar que cada decisión (broker, clave, dlq, compensación) está justificada: Nivel arquitecto de mensajería
- revisar cero acoplamiento circular entre servicios: Arquitectura limpia

> **Antes de empezar:** Antes de ejecutar la suite integradora, consolidamos el mapa completo de cómo interactúan todos los patrones que construiste desde M00.

> **Problema real:** Conocer cada patrón por separado sin ver cómo encajan juntos en una compra real de principio a fin.

> **Modelo mental:** Un pedido nace con **Transactional Outbox** -> viaja con **sobre tipado + `traceparent`** por partición ordenada -> lo procesan consumidores **idempotentes** con **backoff+jitter y DLQ** -> una **Saga** coordina compensaciones si falla el pago -> **CQRS** actualiza el tablero instantáneo.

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

#### Glosario del tema
- **Topología de eventos:** Mapa oficial que documenta qué servicio produce cada evento, su contrato/esquema, su clave de partición y qué servicios lo consumen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docs/arquitectura-eda-aurora.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/16_traza_async.mjs`, `docs/rendimiento-y-seguridad-msg.md` · Comando para probarlo: `test -f docs/arquitectura-eda-aurora.md && echo "Topologia EDA documentada"`.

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

> **Salida esperada:**
> ```text
> Topologia EDA documentada
> ```

> **Trampa común:** Construir eventos ad-hoc sin una topología documentada: al cabo de un año nadie sabe quién consume qué evento ni si es seguro modificarlo.

> **Si algo falla:**
> - **Estándar útil:** **AsyncAPI** es el equivalente a OpenAPI/Swagger para documentar tópicos, colas y contratos de eventos.

> **Dudas frecuentes:**
> - *¿AsyncAPI puede generar validadores y documentación web automática?* Sí, a partir de un único archivo `asyncapi.yaml`.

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

> **Antes de empezar:** Creamos `scripts/verificar_mensajeria_master.sh` para ejecutar todos los módulos que construiste en `~/labs/mensajeria/aurora-msg` y comprobar sus resultados reales en menos de 1 segundo.

> **Problema real:** Dejar un proyecto con decenas de scripts sin una prueba integrada que certifique que todo funciona junto.

> **Modelo mental:** El script corre cada pieza desde la cola básica hasta Outbox, Saga, CQRS y trazas distribuidas, fallando de inmediato (`set -euo pipefail`) si algo no produce la salida esperada.

#### Cómo funciona

```mermaid
flowchart LR
  Test["scripts/verificar_mensajeria_master.sh"] --> Ok["16 módulos verificados en verde"]
```

1. **Escribir `scripts/verificar_mensajeria_master.sh`:** Validación reproducible en 1 comando.
2. **Ejecutar `bash scripts/verificar_mensajeria_master.sh`:** Comprueba todas las salidas esperadas.
3. **Confirmar código de salida `0`:** Proyecto Master validado.

#### Glosario del tema
- **Prueba end-to-end de mensajería:** Verificación automatizada que valida contrato, enrutamiento, deduplicación, manejo de fallos y proyecciones de principio a fin.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `scripts/verificar_mensajeria_master.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/01_cola_basica.mjs`, `src/02_sobre_mensaje.mjs`, `src/03_amortiguador.mjs`, `src/04_competing_consumers.mjs`, `src/05_pubsub_bus.mjs`, `src/06_rabbitmq_router.mjs`, `src/07_kafka_particiones.mjs`, `src/08_consumidor_idempotente.mjs`, `src/09_orden_versiones.mjs`, `src/10_retry_dlq.mjs`, `src/11_dlq_redrive.mjs`, `src/12_contratos.mjs`, `src/13_outbox.mjs`, `src/14_saga_compensacion.mjs`, `src/15_cqrs_proyeccion.mjs`, `src/16_traza_async.mjs`, `docs/arquitectura-eda-aurora.md` · Comando para probarlo: `bash scripts/verificar_mensajeria_master.sh`.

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

> **Salida esperada:**
> ```text
> === PROYECTO MASTER MENSAJERIA AURORA-MSG: 16/16 EN VERDE ===
> ```

> **Trampa común:** Probar la mensajería solo en el «camino feliz» sin simular duplicados, eventos fuera de orden ni caídas del broker.

> **Si algo falla:**
> - **Nota:** En proyectos Java/Node reales complementa esto con **Testcontainers** levantando RabbitMQ o Redpanda reales en tus pruebas de integración.

> **Dudas frecuentes:**
> - *¿Cómo evito pruebas lentas con Testcontainers?* Reutiliza el contenedor entre pruebas de la misma clase y usa tópicos con nombres únicos por test.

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

> **Antes de empezar:** Documenta tu laboratorio completo en `README.md` y confirma la ejecución final en verde.

> **Problema real:** Terminar un curso extenso sin una guía de referencia rápida para tus proyectos reales.

> **Modelo mental:** Empezaste entendiendo una cola con la analogía de la pizzería y terminaste dominando RabbitMQ, Kafka, idempotencia, Outbox, Sagas, CQRS, KEDA y trazas distribuidas.

#### Cómo funciona

```mermaid
flowchart LR
  Cero["M00: Cola básica (0 conocimientos)"] --> Master["M09: EDA Master (Outbox + Kafka + Sagas + CQRS)"]
```

1. **Crear `README.md` en `~/labs/mensajeria/aurora-msg`:** Portada limpia del repositorio de prácticas.
2. **Ejecutar la verificación final en verde:** Evidencia completa.
3. **Aplicar estos patrones en Microservicios, Observabilidad y Arquitectura:** Integración con toda la academia.

#### Glosario del tema
- **Arquitectura orientada a eventos (EDA):** Paradigma donde los servicios se comunican produciendo y reaccionando a eventos de negocio inmutables de forma desacoplada y asíncrona.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `README.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `scripts/verificar_mensajeria_master.sh` · Comando para probarlo: `test -f README.md && bash scripts/verificar_mensajeria_master.sh`.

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

> **Salida esperada:**
> ```text
> === PROYECTO MASTER MENSAJERIA AURORA-MSG: 16/16 EN VERDE ===
> ```

> **Trampa común:** Intentar meter Kafka y Sagas en un proyecto pequeño que se resuelve limpiamente con una sola base de datos PostgreSQL.

> **Si algo falla:**
> - **Siguientes cursos recomendados:** [Microservicios Spring](/curso/spring-microservices/0), [Microservicios Node](/curso/node-microservices/0), [Arquitectura](/curso/arquitectura/0) y [Observabilidad](/curso/observabilidad/0).

> **Dudas frecuentes:**
> - *¿Cuándo es momento de añadir un broker a un proyecto?* Cuando tienes trabajo pesado en segundo plano, picos de carga impredecibles o varios servicios que deben reaccionar de forma desacoplada a los mismos hechos.

#### Ejercicio verificable 3
¿Cuál es la combinación estándar de dos patrones que resuelve de extremo a extremo el Dual-Write Problem y los mensajes duplicados en sistemas orientados a eventos?

**Respuesta esperada:** Transactional Outbox en el productor combinado con Consumidor Idempotente (Inbox Pattern) en el consumidor

</details>

> **Hacia dónde vamos:** Completaste el recorrido de cero a master de **Tienda Aurora Mensajería (aurora-msg)** dentro de `~/labs/mensajeria/aurora-msg` con *Suite verificadora scripts/verificar_mensajeria_master.sh y README.md profesional* verificado y listo para portafolio o producción.
