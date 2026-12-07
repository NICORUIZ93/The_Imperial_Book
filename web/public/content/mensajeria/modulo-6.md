# Módulo 6: Contratos de eventos, Schema Registry y evolución sin romper consumidores

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Contratos de eventos, Schema Registry y evolución sin romper consumidores**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Por qué los eventos son una API pública: contratos estrictos y Schema Registry**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Contratos de eventos, Schema Registry y evolución sin romper consumidores**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Los sistemas de mensajería asíncrona desacoplan productores y consumidores en el tiempo y en capacidad de carga mediante colas o *topics* persistentes. En entornos distribuidos la red falla y reintenta: por eso la garantía realista suele ser **at-least-once**, haciendo obligatoria la **idempotencia** en los consumidores y el uso de *Dead Letter Queues*. En este módulo aplicas exactamente ese principio al trabajar con **Contratos de eventos, Schema Registry y evolución sin romper consumidores**.

**Ficha conceptual (las 5 preguntas clave para Contratos de eventos, Schema Registry y evolución sin romper consumidores):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Contratos de eventos, Schema Registry y evolución sin romper consumidores** dentro de `mensajeria`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Contratos de eventos, Schema Registry y evolución sin romper consumidores** en proyectos de mensajeria. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `mensajeria`. |
| **Por qué se aplica aquí** | Porque dominar **Contratos de eventos, Schema Registry y evolución sin romper consumidores** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Contratos de eventos, Schema Registry y evolución sin romper consumidores**. |


### Tema 1: Por qué los eventos son una API pública: contratos estrictos y Schema Registry · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir esquema formal (`required`, tipos, formatos) para cada evento de dominio: Cero adivinanzas leyendo código de otro equipo
- validar mensajes tanto al producir como al consumir: Detecta violaciones de contrato al instante
- probar validación de contrato en `src/12_contratos.mjs`: Verificación ejecutable real

**Problema real:** Un cambio inocente de nombre de campo en un microservicio rompe 4 consumidores en producción al mismo tiempo.

**Modelo mental:** Un evento publicado es un **contrato público** igual que un endpoint REST. Un **Schema Registry** guarda el esquema oficial (Avro, Protobuf o JSON Schema) y rechaza automáticamente cualquier cambio incompatible en CI antes de desplegar.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["Productor"] -->|"Valida contra Schema v2"| Reg["Schema Registry (Compatibilidad BACKWARD)"] --> Broker["Broker"]
```

1. **Definir esquema formal (`required`, tipos, formatos) para cada evento de dominio:** Cero adivinanzas leyendo código de otro equipo.
2. **Validar mensajes tanto al producir como al consumir:** Detecta violaciones de contrato al instante.
3. **Probar validación de contrato en `src/12_contratos.mjs`:** Verificación ejecutable real.

#### Conceptos clave
- **Schema Registry:** Servicio centralizado que almacena, versiona y valida la compatibilidad de los esquemas de eventos entre productores y consumidores.

```anatomy
outbox-transaccional
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/12_contratos.mjs`:

```js
export function validarPedidoCreadoV1(ev) {
  if (typeof ev?.pedidoId !== 'string' || ev.pedidoId.length === 0) throw new Error('pedidoId invalido');
  if (typeof ev?.total !== 'number' || ev.total < 0) throw new Error('total invalido');
  if (ev.cupon !== undefined && typeof ev.cupon !== 'string') throw new Error('cupon debe ser string opcional');
  return true;
}
console.log('v1 basico:', validarPedidoCreadoV1({ pedidoId: 'P-1', total: 50 }));
console.log('v1 + campo opcional:', validarPedidoCreadoV1({ pedidoId: 'P-1', total: 50, cupon: 'AURORA10' }));
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/12_contratos.mjs
```

El validador acepta tanto eventos antiguos como eventos enriquecidos con un nuevo campo opcional `cupon`.

**Salida esperada:**
```text
v1 basico: true
v1 + campo opcional: true
```

> **Trampa común:** Publicar directamente tus entidades internas de base de datos (tablas ORM) como eventos: cada migración SQL rompe a todos los consumidores.

**Si algo falla:**
- **Regla de oro:** Usa DTOs de eventos explícitos y estables, desacoplados del esquema interno de tu BD.

#### Ejercicio verificable 1
¿Qué problema previene introducir un *Schema Registry* con validación de compatibilidad en CI?

**Respuesta esperada:** Impide desplegar cambios de esquema que rompan silenciosamente a los servicios consumidores existentes

</details>

### Tema 2: Compatibilidad Backward, Forward y Full + patrón Expand-Contract · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- añadir siempre nuevos campos como **opcionales con valor por defecto**: Preserva compatibilidad *Backward*
- configurar consumidores para **ignorar campos desconocidos**: Preserva compatibilidad *Forward*
- usar **expand-contract** (o nuevo tópico `v2`) para cambios incompatibles: Cero despliegues coordinados *Big Bang*

**Problema real:** Un equipo elimina un campo requerido en v2 y los consumidores que aún corrían v1 comienzan a lanzar `NullPointerException`.

**Modelo mental:** **Backward compatible** = consumidor nuevo lee eventos viejos (añade campos opcionales con default). **Forward compatible** = consumidor viejo lee eventos nuevos (ignora campos desconocidos). Para renombrar un campo usa **Expand-Contract**: 1) emite ambos (`total` y `montoTotal`), 2) migra consumidores, 3) retira `total`.

#### Cómo funciona

```mermaid
flowchart LR
  E["1. Expand: emitir campo viejo + nuevo"] --> M["2. Migrar todos los consumidores"] --> C["3. Contract: retirar campo viejo"]
```

1. **Añadir siempre nuevos campos como **opcionales con valor por defecto**:** Preserva compatibilidad *Backward*.
2. **Configurar consumidores para **ignorar campos desconocidos**:** Preserva compatibilidad *Forward*.
3. **Usar **Expand-Contract** (o nuevo tópico `v2`) para cambios incompatibles:** Cero despliegues coordinados *Big Bang*.

#### Conceptos clave
- **Expand-Contract:** Técnica de evolución sin cortes donde primero se añade el nuevo campo junto al antiguo, se migran todos los consumidores y solo al final se retira el antiguo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/evolucion-esquemas.md`:

```markdown
# Reglas de evolución segura de eventos
- Permitido sin nueva versión: añadir campos opcionales con default.
- Prohibido sin Expand-Contract: renombrar campos, cambiar tipos (`string -> number`) o borrar campos usados.
- Consumidores deben ignorar propiedades desconocidas.
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/evolucion-esquemas.md && echo "Reglas evolucion esquemas listas"
```

Cualquier equipo puede desplegar a su ritmo sin romper a otros servicios.

**Salida esperada:**
```text
Reglas evolucion esquemas listas
```

> **Trampa común:** Cambiar el tipo de un campo existente (ej. `precio: "19.99"` a `precio: 1999` en centavos) bajo el mismo nombre de campo: es el bug más caro y difícil de detectar.

**Si algo falla:**
- **Mejor práctica:** Si cambias de dólares decimales a centavos enteros, crea un campo nuevo `totalCentavos` con Expand-Contract.

#### Ejercicio verificable 2
¿Por qué los consumidores de eventos deben configurarse para ignorar campos desconocidos en el JSON/esquema?

**Respuesta esperada:** Para mantener compatibilidad hacia adelante (Forward Compatibility) y no fallar cuando el productor añada nuevos campos opcionales en futuras versiones

</details>

### Tema 3: Eventos delgados (Notification) vs Eventos gordos (Event-Carried State Transfer) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar **ecst** cuando los consumidores necesitan autonomía y resiliencia sin golpear al emisor: Evita acoplamiento temporal
- usar **thin event** cuando el dato es sensible/volátil (ej. saldo bancario actual o pii sujeta a permisos estrictos): Menos exposición de datos en el broker
- evaluar siempre qué campos mínimos necesita realmente cada consumidor: Evita inflar eventos con 80 campos basura

**Problema real:** Cinco consumidores reciben `{ pedidoId }` y todos bombardean simultáneamente por HTTP a la API de Pedidos para preguntar los detalles, tumbándola en picos.

**Modelo mental:** En **Thin Event (Notification)** envías solo el ID (máxima frescura y privacidad, pero obliga a consultar al emisor). En **ECST (Event-Carried State Transfer)** incluyes el snapshot necesario (`pedidoId, clienteId, total, items`) para que cada consumidor trabaje de forma 100 % autónoma aunque Pedidos esté temporalmente caído.

#### Cómo funciona

```mermaid
flowchart LR
  Thin["Thin: { pedidoId } -> Consumidor llama HTTP al origen"]
  Fat["ECST: { pedidoId, total, items } -> Consumidor 100% autónomo"]
```

1. **Usar **ECST** cuando los consumidores necesitan autonomía y resiliencia sin golpear al emisor:** Evita acoplamiento temporal.
2. **Usar **Thin Event** cuando el dato es sensible/volátil (ej. saldo bancario actual o PII sujeta a permisos estrictos):** Menos exposición de datos en el broker.
3. **Evaluar siempre qué campos mínimos necesita realmente cada consumidor:** Evita inflar eventos con 80 campos basura.

#### Conceptos clave
- **ECST (Event-Carried State Transfer):** Estilo de eventos donde el mensaje transporta suficiente información de estado para que los consumidores actúen sin volver a llamar al servicio emisor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/thin-vs-ecst.md`:

```markdown
# Thin Event vs ECST
- **Thin Event:** ideal para datos muy sensibles o que cambian cada segundo (el consumidor consulta la fuente de verdad bajo demanda).
- **ECST:** ideal para autonomía, baja latencia y desacoplamiento real entre microservicios.
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/thin-vs-ecst.md && echo "Guia Thin vs ECST lista"
```

Sabes equilibrar autonomía frente a tamaño y privacidad del evento.

**Salida esperada:**
```text
Guia Thin vs ECST lista
```

**Trampa común:** Enviar contraseñas, tokens o números de tarjeta completos en eventos ECST compartidos por 10 servicios en un bus.

**Si algo falla:**
- **Nota:** Si un evento contiene PII necesaria, cifra o tokeniza esos campos y aplica retención acotada en el broker.

#### Ejercicio verificable 3
¿Qué problema operativo ayuda a evitar el patrón *Event-Carried State Transfer (ECST)* frente a eventos mínimos que solo envían un ID?

**Respuesta esperada:** Evita que múltiples consumidores tengan que bombardear por HTTP al servicio productor para consultar los detalles, logrando mayor autonomía y resiliencia

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Por qué los eventos son una API pública: contratos estrictos y Schema Registry**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Contratos de eventos, Schema Registry y evolución sin romper consumidores** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un consumidor de Kafka/RabbitMQ confirma el mensaje (*ack*) antes de procesarlo en base de datos; si el proceso cae a mitad, el mensaje se pierde para siempre.

#### Procedimiento recomendado antes de programar (Contratos de eventos, Schema Registry y evolución sin romper consumidores)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Contratos de eventos, Schema Registry y evolución sin romper consumidores** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Contratos de eventos, Schema Registry y evolución sin romper consumidores** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Contratos de eventos, Schema Registry y evolución sin romper consumidores** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Contratos de eventos, Schema Registry y evolución sin romper consumidores** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Contratos de eventos, Schema Registry y evolución sin romper consumidores** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Contratos de eventos, Schema Registry y evolución sin romper consumidores** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/mensajeria/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/mensajeria/7).
