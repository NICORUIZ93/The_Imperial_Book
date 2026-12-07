# Módulo 8: Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Patrón Saga y transacciones compensatorias cuando un paso falla a mitad de camino**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Los sistemas de mensajería asíncrona desacoplan productores y consumidores en el tiempo y en capacidad de carga mediante colas o *topics* persistentes. En entornos distribuidos la red falla y reintenta: por eso la garantía realista suele ser **at-least-once**, haciendo obligatoria la **idempotencia** en los consumidores y el uso de *Dead Letter Queues*. En este módulo aplicas exactamente ese principio al trabajar con **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS**.

**Ficha conceptual (las 5 preguntas clave para Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS** dentro de `mensajeria`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS** en proyectos de mensajeria. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `mensajeria`. |
| **Por qué se aplica aquí** | Porque dominar **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS**. |


### Tema 1: Patrón Saga y transacciones compensatorias cuando un paso falla a mitad de camino · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir explícitamente la acción compensatoria por cada paso modificador de una saga: Ej. `reservarStock` <-> `liberarStock`
- colocar el paso **pivote** (el más propenso a fallar, como el cobro) antes de acciones irreversibles (como despachar un camión): Minimiza compensaciones costosas
- ejecutar una saga real con compensación automática en `src/14_saga_compensacion.mjs`: Verás el rollback semántico en acción

**Problema real:** No puedes hacer un `ROLLBACK` SQL en el servicio de Inventario desde el servicio de Pagos: el stock queda «secuestrado» para siempre.

**Modelo mental:** Una **Saga** divide la transacción larga en pasos locales; por cada paso con efecto reversible defines una **acción compensatoria** (`liberar.stock`). Si falla el pago, la Saga ejecuta las compensaciones en orden inverso dejando el negocio consistente.

#### Cómo funciona

```mermaid
flowchart LR
  S1["1. Reservar stock (OK)"] --> S2["2. Cobrar tarjeta (FALLA)"] --> Comp["3. Compensar: Liberar stock + Cancelar pedido"]
```

1. **Definir explícitamente la acción compensatoria por cada paso modificador de una Saga:** Ej. `reservarStock` <-> `liberarStock`.
2. **Colocar el paso **pivote** (el más propenso a fallar, como el cobro) antes de acciones irreversibles (como despachar un camión):** Minimiza compensaciones costosas.
3. **Ejecutar una Saga real con compensación automática en `src/14_saga_compensacion.mjs`:** Verás el rollback semántico en acción.

#### Conceptos clave
- **Saga:** Secuencia de transacciones locales coordinadas por eventos o comandos donde cada paso tiene una acción compensatoria para deshacer su efecto si un paso posterior falla.
- **Transacción compensatoria:** Operación de negocio nueva que revierte semánticamente un paso previo (ej. emitir un reembolso o liberar stock reservado).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/14_saga_compensacion.mjs`:

```js
let stock = 10;
function ejecutarSagaCompra({ cantidad, pagoExitoso }) {
  stock -= cantidad;
  console.log('[Paso 1] Stock reservado. Stock actual:', stock);
  if (!pagoExitoso) {
    console.log('[Paso 2] Pago rechazado -> Ejecutando compensacion...');
    stock += cantidad;
    return { estado: 'CANCELADO_COMPENSADO', stock };
  }
  return { estado: 'CONFIRMADO', stock };
}
console.log('Resultado:', ejecutarSagaCompra({ cantidad: 2, pagoExitoso: false }));
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/14_saga_compensacion.mjs
```

El stock bajó de 10 a 8 en el Paso 1 y la compensación lo restauró exactamente a 10 tras el rechazo del pago.

**Salida esperada:**
```text
Resultado: { estado: 'CANCELADO_COMPENSADO', stock: 10 }
```

> **Trampa común:** Olvidar que las acciones compensatorias también deben ser **idempotentes** y reintentables: si `liberarStock` llega 2 veces, no debe sumar +4 en lugar de +2.

**Si algo falla:**
- **Estado intermedio clave:** Usa reservas temporales con TTL (`RESERVADO_PENDIENTE_PAGO`) antes de confirmar la venta definitiva.

#### Ejercicio verificable 1
En el patrón Saga, ¿qué es una *transacción compensatoria*?

**Respuesta esperada:** Una operación de negocio explícita (como liberar stock reservado o reembolsar un cobro) que deshace el efecto de un paso previo exitoso cuando un paso posterior de la Saga falla

</details>

### Tema 2: Coreografía (eventos puros) vs Orquestación (coordinador central) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- preferir **coreografía** para reacciones simples e independientes (ej. al pagar -> enviar email y sumar puntos): Cero coordinador central
- preferir **orquestación** para procesos críticos multi-paso con compensaciones y slas (ej. checkout, onboarding kyc): Un solo lugar muestra el estado exacto de cada proceso
- combinar ambos estilos en la misma empresa según la complejidad de cada flujo: No es todo o nada

**Problema real:** Una coreografía de 9 servicios en cadena se vuelve un «efecto pinball» donde nadie sabe en qué estado quedó un pedido atascado.

**Modelo mental:** **Coreografía** (como músicos de jazz escuchándose) es ideal para flujos cortos de 2–3 pasos desacoplados. **Orquestación** (como un director de orquesta o Temporal/Step Functions) es superior para flujos complejos de 4+ pasos con compensaciones, timeouts y visibilidad centralizada.

#### Cómo funciona

```mermaid
flowchart LR
  Cor["Coreografía: A -> ev -> B -> ev -> C (simple si 2-3 pasos)"]
  Orq["Orquestación: Orquestador coordina A, B, C y compensaciones (4+ pasos)"]
```

1. **Preferir **Coreografía** para reacciones simples e independientes (ej. al pagar -> enviar email y sumar puntos):** Cero coordinador central.
2. **Preferir **Orquestación** para procesos críticos multi-paso con compensaciones y SLAs (ej. checkout, onboarding KYC):** Un solo lugar muestra el estado exacto de cada proceso.
3. **Combinar ambos estilos en la misma empresa según la complejidad de cada flujo:** No es todo o nada.

#### Conceptos clave
- **Coreografía:** Coordinación distribuida donde cada servicio reacciona autónomamente a eventos publicados sin un controlador central.
- **Orquestación:** Coordinación donde un componente central (orquestador) envía comandos, guarda el estado del flujo y dispara compensaciones en orden.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/coreografia-vs-orquestacion.md`:

```markdown
# Cuándo usar Coreografía vs Orquestación
- **Coreografía:** flujos simples de 2-3 reacciones independientes sin compensaciones complejas.
- **Orquestación:** flujos de 4+ pasos, compensaciones, esperas/timeouts y necesidad de ver el estado exacto del proceso (ej. Temporal, AWS Step Functions o un servicio Orquestador de Pedidos).
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/coreografia-vs-orquestacion.md && echo "Guia Coreografia vs Orquestacion lista"
```

Evitas caer en el antipatrón de coreografía espagueti en flujos críticos.

**Salida esperada:**
```text
Guia Coreografia vs Orquestacion lista
```

> **Trampa común:** Construir un «God Orchestrator» que contiene la lógica interna de negocio de todos los servicios: el orquestador solo coordina **qué paso va después**, nunca calcula impuestos ni valida stock interno.

**Si algo falla:**
- **Herramienta moderna a conocer:** **Temporal.io** permite escribir orquestaciones duraderas en código normal (TypeScript, Java, Go) que sobreviven a caídas durante días o meses.

#### Ejercicio verificable 2
¿En qué escenario conviene preferir una Saga con **Orquestación** en lugar de **Coreografía**?

**Respuesta esperada:** En flujos complejos de múltiples pasos con compensaciones, timeouts y necesidad de consultar y depurar el estado centralizado del proceso

</details>

### Tema 3: CQRS pragmático con proyecciones asíncronas (Read Models) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aplicar cqrs **solo donde la lectura y la escritura tienen necesidades radicalmente distintas**: No compliques un CRUD sencillo con CQRS
- mantener proyecciones idempotentes y reconstruibles desde eventos: Si quieres añadir una nueva columna de búsqueda, reconstruyes el Read Model sin tocar escrituras
- aceptar y diseñar la breve consistencia eventual entre escritura y read model: Transparente para el usuario

**Problema real:** Una consulta de búsqueda y reportes pesados bloquea las escrituras de nuevos pedidos en la misma base de datos.

**Modelo mental:** **CQRS (Command Query Responsibility Segregation)** separa el modelo de **escritura** (comandos ACID que emiten eventos) del modelo de **lectura** (vistas desnormalizadas / Elasticsearch / tablas optimizadas actualizadas por eventos).

#### Cómo funciona

```mermaid
flowchart LR
  Cmd["Comandos (Escritura ACID)"] --> DBW["BD Escritura"] -->|"Eventos"| Proj["Proyector"] --> DBR["Read Model (Lectura ultra rápida)"]
```

1. **Aplicar CQRS **solo donde la lectura y la escritura tienen necesidades radicalmente distintas**:** No compliques un CRUD sencillo con CQRS.
2. **Mantener proyecciones idempotentes y reconstruibles desde eventos:** Si quieres añadir una nueva columna de búsqueda, reconstruyes el Read Model sin tocar escrituras.
3. **Aceptar y diseñar la breve consistencia eventual entre escritura y Read Model:** Transparente para el usuario.

#### Conceptos clave
- **CQRS:** Patrón arquitectónico que separa los modelos de escritura (Comandos) y lectura (Consultas) para optimizar y escalar cada lado independientemente.
- **Proyección (Read Model):** Vista o tabla optimizada para consultas rápidas que se construye y actualiza escuchando eventos de dominio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/15_cqrs_proyeccion.mjs`:

```js
const vistaVentasPorCliente = new Map();
function proyectarEvento(ev) {
  if (ev.tipo === 'pedido.pagado') {
    const actual = vistaVentasPorCliente.get(ev.cliente) ?? { pedidos: 0, total: 0 };
    vistaVentasPorCliente.set(ev.cliente, { pedidos: actual.pedidos + 1, total: actual.total + ev.total });
  }
}
proyectarEvento({ tipo: 'pedido.pagado', cliente: 'ana', total: 40 });
proyectarEvento({ tipo: 'pedido.pagado', cliente: 'ana', total: 65 });
console.log('Read Model instantaneo (O(1)):', vistaVentasPorCliente.get('ana'));
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/15_cqrs_proyeccion.mjs
```

La lectura del resumen por cliente es O(1) instantánea sin ejecutar `SUM/GROUP BY` sobre millones de filas en cada request.

**Salida esperada:**
```text
Read Model instantaneo (O(1)): { pedidos: 2, total: 105 }
```

**Trampa común:** Aplicar CQRS + Event Sourcing en toda una aplicación nueva desde el día 1 cuando un monolito con PostgreSQL bien indexado habría bastado.

**Si algo falla:**
- **Nota:** CQRS NO obliga a usar Event Sourcing; puedes tener PostgreSQL relacional en escritura + Outbox + Read Model optimizado.

#### Ejercicio verificable 3
¿Cuándo tiene sentido introducir *CQRS* con modelos de lectura proyectados asíncronamente?

**Respuesta esperada:** Cuando los patrones de lectura (búsquedas complejas, dashboards, alto tráfico de consulta) difieren radicalmente de los de escritura y necesitan escalar o estructurarse por separado

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Patrón Saga y transacciones compensatorias cuando un paso falla a mitad de camino**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un mensaje malformado falla infinitamente y bloquea la cola en bucle en lugar de derivarse a una *Dead Letter Queue* (DLQ) tras N reintentos.

#### Procedimiento recomendado antes de programar (Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/mensajeria/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/mensajeria/9).
