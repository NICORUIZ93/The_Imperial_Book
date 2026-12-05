# Módulo 6: Contratos de eventos, Schema Registry y evolución compatible

> **Tu punto de partida real:** Ya integras múltiples consumidores mediante colas y eventos. Ahora resuelves uno de los problemas más dolorosos cuando crecen los equipos: el productor cambia un campo de JSON (`userId` -> `account_id`) y rompe silenciosamente a cuatro servicios consumidores en producción. Aquí dominas los **contratos explícitos**, **Schema Registry** y las reglas de **compatibilidad evolutiva**.

> **De dónde venimos:** En el [Módulo 5: Patrones de integración](/curso/mensajeria/5) cerraste *Suite de tres patrones de integración (Fan-out, Request-Reply y Claim Check) ejecutables*. Ahora abres `~/labs/mensajeria/m6` dentro del proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** para dar el siguiente paso lógico: **Contratos de eventos, Schema Registry y evolución compatible**.

## Aprende construyendo

### Tema 1: Contratos explícitos en eventos frente a JSON implícito frágil en producción · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué un evento publicado es una **API pública** hacia todos sus suscriptores;
- distinguir entre un esquema implícito (código ad-hoc sin validar) y un **contrato versionado explícito**;
- definir metadatos estándar (*envelope*) separados del payload de dominio.

> **Antes de seguir:** En una API REST puedes mirar logs de acceso para saber quién llama a `/v1/pedidos`; en mensajería asíncrona, decenas de grupos pueden leer tus eventos sin que el productor los conozca.

> **Problema real:** El equipo de Ventas renombra `total` a `totalCents` y cambia el tipo de `createdAt` de entero Unix a texto ISO-8601. Las pruebas unitarias de Ventas pasan en verde, pero al desplegar, el consumidor de Facturación empieza a lanzar `NaN` y errores en silencio enviando todos los pedidos a la DLQ.

> **Modelo mental:** Publicar eventos sin contrato es enviar piezas de Lego sin medidas estándar: hoy encajan por pura suerte, mañana alguien cambia el ancho un milímetro y se cae la torre entera. Un **contrato explícito** separa un sobre estándar invariable (**envelope**: `eventId`, `eventType`, `schemaVersion`, `occurredAt`) del contenido tipado (`data`) validado automáticamente antes de publicarse.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["Productor v2"] --> Val{"Validador contra Contrato v2"}
  Val -->|"Inválido"| Reject["Falla en build / productor (no contamina topic)"]
  Val -->|"Válido"| Topic["Topic con mensajes 100% conformes"]
  Topic --> Cons["Consumidores seguros sin sorpresas de tipo"]
```

1. **Sobre estándar (*CloudEvents / Envelope*):** Separa metadatos de transporte (`id`, `source`, `type`, `time`, `datacontenttype`) de los datos de negocio (`data`).
2. **Validación en productor y consumidor:** Valida en el productor antes de publicar (para no envenenar el topic) y tolera campos desconocidos en el consumidor (*Tolerant Reader*).
3. **Prohibido reutilizar nombres con distinto significado:** Si cambias la unidad de `precio` de dólares a centavos, crea un campo nuevo (`precioCents`), jamás cambies el significado de un campo existente.

#### Glosario del tema
- **Contrato de evento:** Especificación formal y versionada (Avro, Protobuf o JSON Schema) que define nombres, tipos, nulabilidad y semántica exacta de un evento.
- **Tolerant Reader:** Principio de diseño según el cual un consumidor lee únicamente los campos que necesita e ignora propiedades nuevas desconocidas sin fallar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m6` · Archivo/entorno terminal en `~/labs/mensajeria/m6` · Estado previo: arrancas limpio en `~/labs/mensajeria/m6` tras completar la preparación inicial del capítulo · Ejecución: `node - << 'EOF'`.

Implementa un validador estricto de contrato tipo *CloudEvents* en Node.js que impida publicar eventos sin metadatos obligatorios o con tipos inválidos:

```bash
node - << 'EOF'
function validarEventoPago(ev) {
  const errores = [];
  if (typeof ev.eventId !== 'string' || !ev.eventId) errores.push('Falta eventId');
  if (ev.type !== 'com.tienda.pago.aprobado') errores.push('Tipo no reconocido');
  if (!ev.data || typeof ev.data.pedidoId !== 'string') errores.push('Falta data.pedidoId');
  if (typeof ev.data?.montoCents !== 'number' || !Number.isInteger(ev.data.montoCents) || ev.data.montoCents <= 0) {
    errores.push('montoCents debe ser entero positivo');
  }
  if (errores.length) throw new Error('Contrato violado: ' + errores.join(', '));
  return true;
}

console.log('Válido:', validarEventoPago({
  eventId: 'evt-1', type: 'com.tienda.pago.aprobado', data: { pedidoId: 'P-1', montoCents: 4900 }
}));
try {
  validarEventoPago({ eventId: 'evt-2', type: 'com.tienda.pago.aprobado', data: { pedidoId: 'P-2', montoCents: '49.00' } });
} catch (e) {
  console.log('Rechazado antes de publicar:', e.message);
}
EOF
```

> **Salida esperada:** Acepta el evento con `montoCents: 4900` entero y bloquea el segundo evento antes de llegar al broker por enviar un string `'49.00'`.

> **Trampa común:** Usar `float` (`49.99`) para dinero o validar solo «que sea JSON» sin comprobar tipos ni campos requeridos, trasladando el fallo horas después a todos los consumidores.

> **Si algo falla:**
> - **Un consumidor antiguo falla cuando añades un campo nuevo inocente:** Probablemente configuraste validación estricta tipo `additionalProperties: false` en el consumidor, violando el patrón *Tolerant Reader*. El productor valida estricto; el consumidor ignora campos extra desconocidos.

> **Dudas frecuentes:**
> - *¿Qué formato elijo entre Avro, Protobuf y JSON Schema?* Avro y Protobuf ofrecen serialización binaria compacta (con Schema ID de 5 bytes en el mensaje) y reglas muy claras de evolución en Schema Registry; JSON Schema es más legible si necesitas depurar texto plano o no usas librerías binarias.

#### Ejercicio verificable 1
¿Por qué cambiar el significado de un campo existente (por ejemplo pasar `monto` de dólares a centavos) rompe a todos los consumidores aunque el tipo siga siendo numérico?

**Respuesta esperada:** Porque rompe la compatibilidad semántica|los consumidores viejos seguirán interpretando el número como dólares
</details>

### Tema 2: Schema Registry con Avro/JSON Schema: compatibilidad `BACKWARD`, `FORWARD` y `FULL` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo funciona un **Schema Registry** adjuntando solo un `schema_id` (4 bytes) en cada mensaje en lugar de repetir el esquema entero;
- distinguir exactamente las reglas **`BACKWARD`**, **`FORWARD`** y **`FULL`**;
- decidir qué regla usar cuando productores y consumidores se despliegan en orden distinto.

> **Antes de seguir:** En Kafka no puedes actualizar al mismo segundo todos los productores y todos los consumidores, además tienes mensajes antiguos en el log que siguen en disco con la versión `v1`.

> **Problema real:** Actualizas primero al consumidor para leer `v2`, pero aún hay eventos `v1` en el topic que no traen el campo nuevo `moneda`, haciendo explotar al consumidor. O actualizas primero al productor a `v2` y el consumidor `v1` viejo falla al intentar leer mensajes nuevos.

> **Modelo mental:** **Schema Registry** es la aduana de formatos de tu clúster: antes de aceptar un esquema `v2`, lo compara automáticamente contra `v1` según la regla elegida:
> - **`BACKWARD`:** El lector nuevo (`v2`) puede leer datos viejos (`v1`) — exige actualizar consumidores primero.
> - **`FORWARD`:** El lector viejo (`v1`) puede leer datos nuevos (`v2`) — exige actualizar productores primero.
> - **`FULL`:** Funciona en ambos sentidos a la vez — permite desplegar productor o consumidor en cualquier orden!

#### Cómo funciona

```mermaid
flowchart LR
  Prod["Productor registra esquema"] --> Reg{"Schema Registry"}
  Reg -->|"Rechaza si rompe compatibilidad"| Err["409 Incompatible Schema"]
  Reg -->|"Compatible: devuelve ID=42"| Msg["Mensaje = [MagicByte + ID=42 + Bytes Avro]"]
  Msg --> Cons["Consumidor consulta ID=42 (con caché local)"]
```

1. **Ahorro extremo de ancho de banda:** El productor registra el esquema una sola vez, recibe un entero (`id: 42`) y cada mensaje lleva únicamente `[0x00][4 bytes ID][payload binario]`.
2. **Regla `BACKWARD` (por defecto en Schema Registry):** Permite añadir campos con `default` y borrar campos opcionales; obliga a desplegar consumidores `v2` antes que productores `v2` (o leer mensajes `v1` históricos tras un *rewind*).
3. **Regla `FULL`:** Combina `BACKWARD` + `FORWARD`: tanto añadir como quitar campos solo se permite si el campo es **opcional con valor `default`** (ej. en Avro `["null", "string"]` con `"default": null`).

#### Glosario del tema
- **Schema Registry:** Repositorio centralizado y versionado de esquemas que asigna IDs únicos y bloquea registros incompatibles según políticas configuradas por *subject*.
- **Compatibilidad `FULL`:** Garantía bidireccional donde esquemas nuevos leen datos viejos y esquemas viejos leen datos nuevos sin errores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m6` · Archivo/entorno terminal en `~/labs/mensajeria/m6` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/mensajeria/m6` · Ejecución: `python3 - << 'EOF'`.

Implementa un verificador de compatibilidad Avro simplificado en Python (`BACKWARD`, `FORWARD` y `FULL`) que evalúe la transición `v1 -> v2` y bloquee campos requeridos sin `default`:

```bash
python3 - << 'EOF'
def check_compat(v1_fields, v2_fields, mode="FULL"):
    v1 = {f["name"]: f for f in v1_fields}
    v2 = {f["name"]: f for f in v2_fields}
    errores = []
    if mode in ("BACKWARD", "FULL"):
        for name, f in v2.items():
            if name not in v1 and "default" not in f:
                errores.append(f"BACKWARD roto: campo nuevo '{name}' sin default")
    if mode in ("FORWARD", "FULL"):
        for name, f in v1.items():
            if name not in v2 and "default" not in f:
                errores.append(f"FORWARD roto: campo eliminado '{name}' sin default en v1")
    return (len(errores) == 0, errores)

v1 = [{"name": "pedidoId", "type": "string"}, {"name": "totalCents", "type": "int"}]
v2_mal = v1 + [{"name": "moneda", "type": "string"}]
v2_bien = v1 + [{"name": "moneda", "type": ["null", "string"], "default": None}]

print("v2 sin default (FULL):", check_compat(v1, v2_mal, "FULL"))
print("v2 con default (FULL):", check_compat(v1, v2_bien, "FULL"))
EOF
```

> **Salida esperada:** Rechaza `v2_mal` con `BACKWARD roto: campo nuevo 'moneda' sin default` y aprueba `v2_bien` porque incluye `"default": None`.

> **Trampa común:** En Avro escribir `"type": ["null", "string"]` olvidando `"default": null`: que un tipo acepte `null` no lo vuelve opcional en evolución de esquemas si falta la propiedad `"default"`.

> **Si algo falla:**
> - **Conflicto de nombres en Registry con múltiples tipos de evento en un solo topic:** Cambia la estrategia de nombres de *subject* de `TopicNameStrategy` a `RecordNameStrategy` (o `TopicRecordNameStrategy`) si realmente necesitas múltiples esquemas distintos ordenados en el mismo topic.

> **Dudas frecuentes:**
> - *¿`BACKWARD_TRANSITIVE` o `FULL_TRANSITIVE` en qué cambian?* Sin `_TRANSITIVE`, el Registry compara solo `vN` contra `v(N-1)`; con `_TRANSITIVE`, verifica compatibilidad contra **todas** las versiones históricas (`v1, v2, ..., vN-1`), imprescindible en topics Kafka con retención larga o *compactación*.

#### Ejercicio verificable 2
Si necesitas que tanto los consumidores antiguos (`v1`) puedan leer mensajes nuevos (`v2`) como los consumidores nuevos (`v2`) puedan leer mensajes antiguos (`v1`), ¿qué modo de compatibilidad debes exigir en Schema Registry?

**Respuesta esperada:** FULL|FULL_TRANSITIVE
</details>

### Tema 3: Evolución segura de campos, valores por defecto y estrategias para cambios incompatibles · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- ejecutar un cambio incompatible de forma segura sin romper producción (patrón **Expand and Contract** / nuevo topic);
- elegir el orden correcto de despliegue según la compatibilidad activa;
- diseñar políticas de versionado que no llenen el código de `if (version === ...)` eternos.

> **Antes de seguir:** Habrá momentos en que un cambio de dominio sea genuinamente incompatible (dividir un campo complejo, cambiar tipos base o reorganizar una entidad entera). Forzarlo sobre el mismo campo destruirá a tus consumidores.

> **Problema real:** Necesitas reemplazar el campo `direccionTexto: string` por un objeto estructurado `direccion: { calle, ciudad, cp }`. Al cambiar el tipo en el mismo esquema, Schema Registry rechaza el registro (con razón) y un compañero propone desactivar el chequeo de compatibilidad «solo por esta vez».

> **Modelo mental:** En lugar de derribar un puente mientras pasan coches, construyes el carril nuevo al lado (**Expandir**): añades el campo nuevo `direccionObj` manteniendo vivo `direccionTexto` durante una ventana de migración; cuando todos los consumidores leen `direccionObj` y los mensajes viejos expiraron, dejas de escribir `direccionTexto` (**Contraer**). Si todo el evento cambia de raíz, publicas en un topic nuevo (`pedidos.v2`).

#### Cómo funciona

```mermaid
flowchart LR
  V1["v1: { direccionTexto }"] -->|"1. Expandir (FULL): añadir campo opcional"| V2["v2: { direccionTexto, direccionObj? }"]
  V2 -->|"2. Migrar todos los consumidores a leer direccionObj"| V3["v3: Consumidores ya no leen direccionTexto"]
  V3 -->|"3. Contraer o crear topic v2 limpio"| V4["Retirar campo viejo tras expirar retención"]
```

1. **Nunca apagues compatibilidad en producción:** Desactivar la regla para forzar un cambio incompatible hace fallar silenciosamente a los consumidores viejos que intenten deserializar el stream.
2. **Expandir y Contraer (*Expand & Contract*):** Para renombrar o reestructurar un campo, añade primero el nuevo campo opcional con `default`, rellena ambos en el productor durante la transición, migra consumidores y retira el campo obsoleto después.
3. **Nuevo Topic para cambios mayores (`v2`):** Si el cambio altera múltiples campos obligatorios o el significado del agregado, publica dualmente en `entidad.v1` y `entidad.v2` temporalmente mientras migran los equipos.

#### Glosario del tema
- **Expand and Contract:** Estrategia gradual de evolución de esquemas en múltiples pasos que añade el nuevo formato compatible, migra lectores en paralelo y retira el formato legado al final.
- **Dual-Publishing:** Publicación temporal simultánea hacia versión `v1` y `v2` (dos topics o campos paralelos) para permitir migraciones sin ventana de caída.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m6` · Archivo/entorno terminal en `~/labs/mensajeria/m6` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/mensajeria/m6` · Ejecución: `node - << 'EOF'`.

Simula en Node.js el ciclo **Expand & Contract** garantizando que un consumidor legado `v1` y un consumidor moderno `v2` convivan sin errores durante toda la migración:

```bash
node - << 'EOF'
// Paso Expand: el productor escribe ambos formatos compatibles
function producirExpand(pedidoId, calle, ciudad) {
  return {
    pedidoId,
    direccionTexto: `${calle}, ${ciudad}`, // Legado para v1
    direccionObj: { calle, ciudad },       // Nuevo para v2
  };
}

function consumidorV1(ev) { return `V1 usa texto: ${ev.direccionTexto}`; }
function consumidorV2(ev) {
  const dir = ev.direccionObj ? `${ev.direccionObj.calle} (${ev.direccionObj.ciudad})` : ev.direccionTexto;
  return `V2 usa objeto (con fallback a v1): ${dir}`;
}

const msgExpand = producirExpand('P-7', 'Av. Central 10', 'Madrid');
const msgViejo = { pedidoId: 'P-6', direccionTexto: 'Calle Sur 4, Lima' };

console.log(consumidorV1(msgExpand));
console.log(consumidorV2(msgViejo));
console.log(consumidorV2(msgExpand));
EOF
```

> **Salida esperada:** `consumidorV1` lee sin fallar el evento expandido, y `consumidorV2` lee tanto eventos históricos `v1` (gracias al fallback) como eventos nuevos `v2`.

> **Trampa común:** Retirar el campo viejo `direccionTexto` al día siguiente de desplegar `v2`, mientras el topic Kafka aún conserva 6 días de eventos históricos con solo `direccionTexto` y un consumidor nuevo hace *replay* desde cero.

> **Si algo falla:**
> - **El consumidor nuevo falla al hacer *replay* de la semana pasada:** Revisa que tu fallback en código maneje `null` / campos antiguos durante toda la ventana de `retention.ms` del topic.

> **Dudas frecuentes:**
> - *¿Cuánto tiempo debe durar la fase de coexistencia antes de contraer?* Como mínimo hasta que el 100 % de los consumidores activos haya migrado **más** el tiempo completo de retención del topic si se hacen replays.

#### Ejercicio verificable 3
Si deseas cambiar el tipo de un campo de `string` a un objeto estructurado en un evento Kafka usado por varios equipos sin romper compatibilidad ni apagar el Registry, ¿qué estrategia debes aplicar?

**Respuesta esperada:** Expand and Contract (añadir nuevo campo opcional y migrar gradualmente) o publicar en nuevo topic v2
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Verifica la gobernanza de tus contratos de eventos:
1. Confirma que cada evento incluye sobre estándar (`eventId`, `type`, `occurredAt`) separado del payload de dominio.
2. Configura compatibilidad `BACKWARD` o `FULL` (preferiblemente `_TRANSITIVE`) en tus esquemas con valores `default` obligatorios en campos nuevos.
3. Documenta una guía corta de **Expand & Contract** para que ningún equipo renombre ni cambie tipos sobre campos existentes en producción.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Registro local de esquemas con verificador automático de compatibilidad BACKWARD/FORWARD/FULL* en `~/labs/mensajeria/m6`. En el [Módulo 7: Sagas, CDC y Replay](/curso/mensajeria/7) tomarás exactamente esta base para construir **Sagas, Outbox con CDC Debezium, replay e idempotencia en producción**.
