# Módulo 8: Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS

> **De dónde venimos:** En el [Módulo 7: Transactional Outbox y CDC](/curso/mensajeria/7) dejaste listo en `~/labs/mensajeria/aurora-msg`: *Simulador ejecutable del Transactional Outbox + Relay en src/13_outbox.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/mensajeria/aurora-msg`** de **Tienda Aurora Mensajería (aurora-msg)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS**.

## Aprende construyendo

### Tema 1: Patrón Saga y transacciones compensatorias cuando un paso falla a mitad de camino · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir explícitamente la acción compensatoria por cada paso modificador de una saga: Ej. `reservarStock` <-> `liberarStock`
- colocar el paso **pivote** (el más propenso a fallar, como el cobro) antes de acciones irreversibles (como despachar un camión): Minimiza compensaciones costosas
- ejecutar una saga real con compensación automática en `src/14_saga_compensacion.mjs`: Verás el rollback semántico en acción

> **Antes de empezar:** Una compra requiere 3 pasos en 3 servicios distintos: 1) Reservar stock, 2) Cobrar tarjeta y 3) Crear envío. ¿Qué pasa si el paso 1 tuvo éxito pero la tarjeta del paso 2 es rechazada?

> **Problema real:** No puedes hacer un `ROLLBACK` SQL en el servicio de Inventario desde el servicio de Pagos: el stock queda «secuestrado» para siempre.

> **Modelo mental:** Una **Saga** divide la transacción larga en pasos locales; por cada paso con efecto reversible defines una **acción compensatoria** (`liberar.stock`). Si falla el pago, la Saga ejecuta las compensaciones en orden inverso dejando el negocio consistente.

#### Cómo funciona

```mermaid
flowchart LR
  S1["1. Reservar stock (OK)"] --> S2["2. Cobrar tarjeta (FALLA)"] --> Comp["3. Compensar: Liberar stock + Cancelar pedido"]
```

1. **Definir explícitamente la acción compensatoria por cada paso modificador de una Saga:** Ej. `reservarStock` <-> `liberarStock`.
2. **Colocar el paso **pivote** (el más propenso a fallar, como el cobro) antes de acciones irreversibles (como despachar un camión):** Minimiza compensaciones costosas.
3. **Ejecutar una Saga real con compensación automática en `src/14_saga_compensacion.mjs`:** Verás el rollback semántico en acción.

#### Glosario del tema
- **Saga:** Secuencia de transacciones locales coordinadas por eventos o comandos donde cada paso tiene una acción compensatoria para deshacer su efecto si un paso posterior falla.
- **Transacción compensatoria:** Operación de negocio nueva que revierte semánticamente un paso previo (ej. emitir un reembolso o liberar stock reservado).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/14_saga_compensacion.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/13_outbox.mjs` · Comando para probarlo: `node src/14_saga_compensacion.mjs`.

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

> **Salida esperada:**
> ```text
> Resultado: { estado: 'CANCELADO_COMPENSADO', stock: 10 }
> ```

> **Trampa común:** Olvidar que las acciones compensatorias también deben ser **idempotentes** y reintentables: si `liberarStock` llega 2 veces, no debe sumar +4 en lugar de +2.

> **Si algo falla:**
> - **Estado intermedio clave:** Usa reservas temporales con TTL (`RESERVADO_PENDIENTE_PAGO`) antes de confirmar la venta definitiva.

> **Dudas frecuentes:**
> - *¿Puedo usar 2PC (Two-Phase Commit) en microservicios HTTP/Kafka?* Casi nunca: bloquea tablas entre servicios, reduce disponibilidad y no funciona con APIs externas como Stripe.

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

> **Antes de empezar:** Hay dos estilos para dirigir una Saga: que los servicios reaccionen solos a eventos (**Coreografía**) o que un director de orquesta mande comandos paso a paso (**Orquestación**).

> **Problema real:** Una coreografía de 9 servicios en cadena se vuelve un «efecto pinball» donde nadie sabe en qué estado quedó un pedido atascado.

> **Modelo mental:** **Coreografía** (como músicos de jazz escuchándose) es ideal para flujos cortos de 2–3 pasos desacoplados. **Orquestación** (como un director de orquesta o Temporal/Step Functions) es superior para flujos complejos de 4+ pasos con compensaciones, timeouts y visibilidad centralizada.

#### Cómo funciona

```mermaid
flowchart LR
  Cor["Coreografía: A -> ev -> B -> ev -> C (simple si 2-3 pasos)"]
  Orq["Orquestación: Orquestador coordina A, B, C y compensaciones (4+ pasos)"]
```

1. **Preferir **Coreografía** para reacciones simples e independientes (ej. al pagar -> enviar email y sumar puntos):** Cero coordinador central.
2. **Preferir **Orquestación** para procesos críticos multi-paso con compensaciones y SLAs (ej. checkout, onboarding KYC):** Un solo lugar muestra el estado exacto de cada proceso.
3. **Combinar ambos estilos en la misma empresa según la complejidad de cada flujo:** No es todo o nada.

#### Glosario del tema
- **Coreografía:** Coordinación distribuida donde cada servicio reacciona autónomamente a eventos publicados sin un controlador central.
- **Orquestación:** Coordinación donde un componente central (orquestador) envía comandos, guarda el estado del flujo y dispara compensaciones en orden.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docs/coreografia-vs-orquestacion.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/14_saga_compensacion.mjs` · Comando para probarlo: `test -f docs/coreografia-vs-orquestacion.md && echo "Guia Coreografia vs Orquestacion lista"`.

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

> **Salida esperada:**
> ```text
> Guia Coreografia vs Orquestacion lista
> ```

> **Trampa común:** Construir un «God Orchestrator» que contiene la lógica interna de negocio de todos los servicios: el orquestador solo coordina **qué paso va después**, nunca calcula impuestos ni valida stock interno.

> **Si algo falla:**
> - **Herramienta moderna a conocer:** **Temporal.io** permite escribir orquestaciones duraderas en código normal (TypeScript, Java, Go) que sobreviven a caídas durante días o meses.

> **Dudas frecuentes:**
> - *¿Cómo evito bucles infinitos en coreografía?* Trazando el grafo de eventos en documentación viva y validando que ningún servicio produzca un ciclo circular sin condición de parada.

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

> **Antes de empezar:** A veces tu tabla de escritura normalizada (pedidos + items + clientes + envíos) es perfecta para transacciones, pero un dashboard de búsqueda rápida con 8 `JOIN` tarda 4 segundos.

> **Problema real:** Una consulta de búsqueda y reportes pesados bloquea las escrituras de nuevos pedidos en la misma base de datos.

> **Modelo mental:** **CQRS (Command Query Responsibility Segregation)** separa el modelo de **escritura** (comandos ACID que emiten eventos) del modelo de **lectura** (vistas desnormalizadas / Elasticsearch / tablas optimizadas actualizadas por eventos).

#### Cómo funciona

```mermaid
flowchart LR
  Cmd["Comandos (Escritura ACID)"] --> DBW["BD Escritura"] -->|"Eventos"| Proj["Proyector"] --> DBR["Read Model (Lectura ultra rápida)"]
```

1. **Aplicar CQRS **solo donde la lectura y la escritura tienen necesidades radicalmente distintas**:** No compliques un CRUD sencillo con CQRS.
2. **Mantener proyecciones idempotentes y reconstruibles desde eventos:** Si quieres añadir una nueva columna de búsqueda, reconstruyes el Read Model sin tocar escrituras.
3. **Aceptar y diseñar la breve consistencia eventual entre escritura y Read Model:** Transparente para el usuario.

#### Glosario del tema
- **CQRS:** Patrón arquitectónico que separa los modelos de escritura (Comandos) y lectura (Consultas) para optimizar y escalar cada lado independientemente.
- **Proyección (Read Model):** Vista o tabla optimizada para consultas rápidas que se construye y actualiza escuchando eventos de dominio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/15_cqrs_proyeccion.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `docs/coreografia-vs-orquestacion.md` · Comando para probarlo: `node src/15_cqrs_proyeccion.mjs`.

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

> **Salida esperada:**
> ```text
> Read Model instantaneo (O(1)): { pedidos: 2, total: 105 }
> ```

> **Trampa común:** Aplicar CQRS + Event Sourcing en toda una aplicación nueva desde el día 1 cuando un monolito con PostgreSQL bien indexado habría bastado.

> **Si algo falla:**
> - **Nota:** CQRS NO obliga a usar Event Sourcing; puedes tener PostgreSQL relacional en escritura + Outbox + Read Model optimizado.

> **Dudas frecuentes:**
> - *¿Cómo se reconstruye un Read Model corrupto?* Limpias la proyección y haces replay del historial de eventos (o una carga inicial desde la BD fuente) con proyector idempotente.

#### Ejercicio verificable 3
¿Cuándo tiene sentido introducir *CQRS* con modelos de lectura proyectados asíncronamente?

**Respuesta esperada:** Cuando los patrones de lectura (búsquedas complejas, dashboards, alto tráfico de consulta) difieren radicalmente de los de escritura y necesitan escalar o estructurarse por separado

</details>

> **Hacia dónde vamos:** Ya tienes listo *Simulador ejecutable de Saga con transacción compensatoria en src/14_saga_compensacion.mjs* dentro de `~/labs/mensajeria/aurora-msg`. En el [Módulo 9: Observabilidad y Escala](/curso/mensajeria/9) continuaremos sobre estos mismos archivos para avanzar a **Observabilidad, trazas distribuidas y rendimiento en mensajería**.
