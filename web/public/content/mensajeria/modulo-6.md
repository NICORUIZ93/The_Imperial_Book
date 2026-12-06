# Módulo 6: Contratos de eventos, Schema Registry y evolución sin romper consumidores

> **De dónde venimos:** En el [Módulo 5: Retries y DLQ](/curso/mensajeria/5) dejaste listo en `~/labs/mensajeria/aurora-msg`: *Motor ejecutable de reintentos con backoff + jitter y enrutamiento a DLQ en src/10_retry_dlq.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/mensajeria/aurora-msg`** de **Tienda Aurora Mensajería (aurora-msg)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Contratos de eventos, Schema Registry y evolución sin romper consumidores**.

## Aprende construyendo

### Tema 1: Por qué los eventos son una API pública: contratos estrictos y Schema Registry · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir esquema formal (`required`, tipos, formatos) para cada evento de dominio: Cero adivinanzas leyendo código de otro equipo
- validar mensajes tanto al producir como al consumir: Detecta violaciones de contrato al instante
- probar validación de contrato en `src/12_contratos.mjs`: Verificación ejecutable real

> **Antes de empezar:** Si mañana renombras el campo `total` a `montoTotal` en `pedido.pagado`, rompes silenciosamente a Facturación, Analítica y Contabilidad que dependían de ese evento.

> **Problema real:** Un cambio inocente de nombre de campo en un microservicio rompe 4 consumidores en producción al mismo tiempo.

> **Modelo mental:** Un evento publicado es un **contrato público** igual que un endpoint REST. Un **Schema Registry** guarda el esquema oficial (Avro, Protobuf o JSON Schema) y rechaza automáticamente cualquier cambio incompatible en CI antes de desplegar.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["Productor"] -->|"Valida contra Schema v2"| Reg["Schema Registry (Compatibilidad BACKWARD)"] --> Broker["Broker"]
```

1. **Definir esquema formal (`required`, tipos, formatos) para cada evento de dominio:** Cero adivinanzas leyendo código de otro equipo.
2. **Validar mensajes tanto al producir como al consumir:** Detecta violaciones de contrato al instante.
3. **Probar validación de contrato en `src/12_contratos.mjs`:** Verificación ejecutable real.

#### Glosario del tema
- **Schema Registry:** Servicio centralizado que almacena, versiona y valida la compatibilidad de los esquemas de eventos entre productores y consumidores.


```anatomy
outbox-transaccional
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/12_contratos.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/02_sobre_mensaje.mjs` · Comando para probarlo: `node src/12_contratos.mjs`.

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

> **Salida esperada:**
> ```text
> v1 basico: true
> v1 + campo opcional: true
> ```

> **Trampa común:** Publicar directamente tus entidades internas de base de datos (tablas ORM) como eventos: cada migración SQL rompe a todos los consumidores.

> **Si algo falla:**
> - **Regla de oro:** Usa DTOs de eventos explícitos y estables, desacoplados del esquema interno de tu BD.

> **Dudas frecuentes:**
> - *¿Avro, Protobuf o JSON Schema?* JSON Schema es el más legible para empezar; **Protobuf** y **Avro** son binarios, mucho más compactos y veloces para alto volumen en Kafka.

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

> **Antes de empezar:** En producción no puedes actualizar al productor y a los 10 consumidores en el mismo milisegundo; siempre convivirán versiones viejas y nuevas durante minutos o días.

> **Problema real:** Un equipo elimina un campo requerido en v2 y los consumidores que aún corrían v1 comienzan a lanzar `NullPointerException`.

> **Modelo mental:** **Backward compatible** = consumidor nuevo lee eventos viejos (añade campos opcionales con default). **Forward compatible** = consumidor viejo lee eventos nuevos (ignora campos desconocidos). Para renombrar un campo usa **Expand-Contract**: 1) emite ambos (`total` y `montoTotal`), 2) migra consumidores, 3) retira `total`.

#### Cómo funciona

```mermaid
flowchart LR
  E["1. Expand: emitir campo viejo + nuevo"] --> M["2. Migrar todos los consumidores"] --> C["3. Contract: retirar campo viejo"]
```

1. **Añadir siempre nuevos campos como **opcionales con valor por defecto**:** Preserva compatibilidad *Backward*.
2. **Configurar consumidores para **ignorar campos desconocidos**:** Preserva compatibilidad *Forward*.
3. **Usar **Expand-Contract** (o nuevo tópico `v2`) para cambios incompatibles:** Cero despliegues coordinados *Big Bang*.

#### Glosario del tema
- **Expand-Contract:** Técnica de evolución sin cortes donde primero se añade el nuevo campo junto al antiguo, se migran todos los consumidores y solo al final se retira el antiguo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docs/evolucion-esquemas.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/12_contratos.mjs` · Comando para probarlo: `test -f docs/evolucion-esquemas.md && echo "Reglas evolucion esquemas listas"`.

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

> **Salida esperada:**
> ```text
> Reglas evolucion esquemas listas
> ```

> **Trampa común:** Cambiar el tipo de un campo existente (ej. `precio: "19.99"` a `precio: 1999` en centavos) bajo el mismo nombre de campo: es el bug más caro y difícil de detectar.

> **Si algo falla:**
> - **Mejor práctica:** Si cambias de dólares decimales a centavos enteros, crea un campo nuevo `totalCentavos` con Expand-Contract.

> **Dudas frecuentes:**
> - *¿Qué formato conviene para dinero en eventos?* Entero en centavos (`totalCentavos: 1999`) + código de moneda ISO (`moneda: "USD"`), evitando errores de punto flotante.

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

> **Antes de empezar:** ¿Tu evento `pedido.creado` debe llevar solo `{ pedidoId }` o todos los datos del pedido (`cliente`, `items`, `total`)?

> **Problema real:** Cinco consumidores reciben `{ pedidoId }` y todos bombardean simultáneamente por HTTP a la API de Pedidos para preguntar los detalles, tumbándola en picos.

> **Modelo mental:** En **Thin Event (Notification)** envías solo el ID (máxima frescura y privacidad, pero obliga a consultar al emisor). En **ECST (Event-Carried State Transfer)** incluyes el snapshot necesario (`pedidoId, clienteId, total, items`) para que cada consumidor trabaje de forma 100 % autónoma aunque Pedidos esté temporalmente caído.

#### Cómo funciona

```mermaid
flowchart LR
  Thin["Thin: { pedidoId } -> Consumidor llama HTTP al origen"]
  Fat["ECST: { pedidoId, total, items } -> Consumidor 100% autónomo"]
```

1. **Usar **ECST** cuando los consumidores necesitan autonomía y resiliencia sin golpear al emisor:** Evita acoplamiento temporal.
2. **Usar **Thin Event** cuando el dato es sensible/volátil (ej. saldo bancario actual o PII sujeta a permisos estrictos):** Menos exposición de datos en el broker.
3. **Evaluar siempre qué campos mínimos necesita realmente cada consumidor:** Evita inflar eventos con 80 campos basura.

#### Glosario del tema
- **ECST (Event-Carried State Transfer):** Estilo de eventos donde el mensaje transporta suficiente información de estado para que los consumidores actúen sin volver a llamar al servicio emisor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docs/thin-vs-ecst.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `docs/evolucion-esquemas.md` · Comando para probarlo: `test -f docs/thin-vs-ecst.md && echo "Guia Thin vs ECST lista"`.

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

> **Salida esperada:**
> ```text
> Guia Thin vs ECST lista
> ```

> **Trampa común:** Enviar contraseñas, tokens o números de tarjeta completos en eventos ECST compartidos por 10 servicios en un bus.

> **Si algo falla:**
> - **Nota:** Si un evento contiene PII necesaria, cifra o tokeniza esos campos y aplica retención acotada en el broker.

> **Dudas frecuentes:**
> - *¿Qué es un Event Sourcing event?* Un evento que es la fuente primaria de verdad del propio servicio; no lo mezcles directamente con tus eventos públicos de integración (usa una capa de traducción).

#### Ejercicio verificable 3
¿Qué problema operativo ayuda a evitar el patrón *Event-Carried State Transfer (ECST)* frente a eventos mínimos que solo envían un ID?

**Respuesta esperada:** Evita que múltiples consumidores tengan que bombardear por HTTP al servicio productor para consultar los detalles, logrando mayor autonomía y resiliencia

</details>

> **Hacia dónde vamos:** Ya tienes listo *Validador de contratos de eventos y prueba de compatibilidad hacia atrás en src/12_contratos.mjs* dentro de `~/labs/mensajeria/aurora-msg`. En el [Módulo 7: Transactional Outbox y CDC](/curso/mensajeria/7) continuaremos sobre estos mismos archivos para avanzar a **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem**.
