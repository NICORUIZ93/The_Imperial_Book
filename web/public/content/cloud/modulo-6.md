# Módulo 6: Bases de datos NoSQL con DynamoDB

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Bases de datos NoSQL con DynamoDB**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué es NoSQL y cuándo usarlo**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Bases de datos NoSQL con DynamoDB**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Bases de datos NoSQL con DynamoDB**.

**Ficha conceptual (las 5 preguntas clave para Bases de datos NoSQL con DynamoDB):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Bases de datos NoSQL con DynamoDB** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Bases de datos NoSQL con DynamoDB** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Bases de datos NoSQL con DynamoDB** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Bases de datos NoSQL con DynamoDB**. |


### Tema 1: Qué es NoSQL y cuándo usarlo · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: justificar cuándo usar DynamoDB (NoSQL) frente a SQL, crear una tabla con facturación bajo demanda y comprobar que dos ítems distintos pueden tener atributos diferentes. Prerrequisitos: Módulo 1 (`floci start`, `eval $(floci env)`).

**Problema real:** En aplicaciones con picos masivos de tráfico o eventos heterogéneos (como telemetría de entregas con campos opcionales según el tipo de paquete), las migraciones `ALTER TABLE` y los `JOIN` de bases relacionales tradicionales bloquean escrituras y generan cuellos de botella difíciles de escalar horizontalmente.

**Modelo mental:** DynamoDB organiza los datos en particiones físicas distribuidas usando un hash de la clave de partición; cada ítem es un documento independiente sin esquema fijo (excepto sus atributos clave) diseñado alrededor de los patrones de acceso conocidos de antemano.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph SQL["Base de datos relacional (SQL) — esquema fijo, todas las filas tienen las mismas columnas"]
        direction TB
        R1["id=1, titulo=A, estado=pendiente"]
        R2["id=2, titulo=B, estado=hecho"]
    end
    subgraph DDB["DynamoDB (NoSQL)"]
        direction TB
        D1["id: 1 · titulo: A · estado: pendiente"]
        D2["id: 2 · titulo: B · estado: hecho · prioridad: alta (atributo extra)"]
    end
```

1. **Esquema rígido en SQL:** En una base relacional todas las filas comparten exactamente las mismas columnas definidas de antemano; agregar `prioridad` requiere una migración `ALTER TABLE` que afecta a toda la tabla.
2. **Esquema flexible por item en DynamoDB:** Cada item solo debe cumplir la clave primaria obligatoria (`id`), permitiendo que el item `2` incluya `prioridad: alta` sin modificar el item `1` ni detener el servicio.
3. **Causa y efecto en arquitectura:** Esta flexibilidad acelera la evolución de modelos de datos y facilita el particionamiento horizontal, siempre que diseñes las claves según tus consultas reales desde el principio.

#### Conceptos clave
- **Modo `PAY_PER_REQUEST`:** Modalidad *on-demand* de DynamoDB donde pagas por cada lectura/escritura consumida sin aprovisionar capacidad fija previa.
- **Partición física:** Unidad interna de almacenamiento SSD respaldada por una clave hash que permite lecturas y escrituras en milisegundos sin importar el tamaño total de la tabla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Elegir un atributo con baja cardinalidad como clave de partición (por ejemplo `estado="pendiente"`) concentra casi todo el tráfico en una sola partición física (*hot key*), generando estrangulamiento (*throttling*) incluso cuando el resto de la tabla está ociosa.

```error-output
An error occurred (ValidationException) when calling the PutItem operation: One or more parameter values were invalid: Missing the key sequence in the item
```

```bash
# ❌ INCORRECTO: falta 'sequence'
aws dynamodb put-item --table-name ShipmentEvents --item \
  '{"shipmentId":{"S":"env-4471"},"tipo":{"S":"creado"}}'

# ✅ CORRECTO: ambas claves presentes
aws dynamodb put-item --table-name ShipmentEvents --item \
  '{"shipmentId":{"S":"env-4471"},"sequence":{"N":"1"},"tipo":{"S":"creado"}}'
```

```bash
aws dynamodb create-table --table-name ShipmentEvents \
  --attribute-definitions AttributeName=shipmentId,AttributeType=S AttributeName=sequence,AttributeType=N \
  --key-schema AttributeName=shipmentId,KeyType=HASH AttributeName=sequence,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST
aws dynamodb put-item --table-name ShipmentEvents --item \
  '{"shipmentId":{"S":"env-4471"},"sequence":{"N":"1"},"tipo":{"S":"creado"},"origen":{"S":"bodega-norte"}}'
aws dynamodb put-item --table-name ShipmentEvents --item \
  '{"shipmentId":{"S":"env-4471"},"sequence":{"N":"2"},"tipo":{"S":"entregado"},"fotoKey":{"S":"envio-4471/entrega-001.jpg"},"firmaCliente":{"BOOL":true}}'
```

#### Ejercicio verificable 1
Inserta un tercer ítem en `ShipmentEvents` para `shipmentId="env-4471"` con `sequence=3` y un atributo nuevo `notaReceptor` que no existe en los ítems 1 y 2, y luego lee todos los ítems de `env-4471` con `query`.

**Respuesta esperada:** `put-item` finaliza sin errores sin haber modificado el esquema de la tabla, y `query` devuelve los 3 ítems mostrando atributos distintos en cada uno.

</details>

### Tema 2: Tablas, items y atributos · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: distinguir en la tabla `ShipmentEvents` qué atributos forman parte obligatoria del esquema de claves, leer ítems puntuales con `get-item` e inspeccionar el `KeySchema` de la tabla. Prerrequisitos: Módulo 1 (`floci start`, `eval $(floci env)`), Tema 1 de este módulo.

**Problema real:** Declarar todos los atributos en `--attribute-definitions` durante `create-table` (por costumbre SQL) falla con `ValidationException` porque DynamoDB solo permite definir ahí los atributos que realmente participan en la clave primaria o en índices.

**Modelo mental:** Una tabla DynamoDB es una colección de ítems (máximo 400 KB por ítem); cada ítem es un mapa de atributos donde la clave primaria identifica unívocamente al registro y `put-item` sobre la misma clave reemplaza el ítem completo si no hay expresión condicional.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    T["Tabla: Tareas (clave primaria: id)"]
    T --> I1["Item 1: id t-001, Comprar leche, pendiente"]
    T --> I2["Item 2: id t-002, Pagar factura, hecho, prioridad alta"]
```

1. **Tabla definida por su clave primaria:** Al crear la tabla `Tareas` solo declaras el nombre y tipo de la clave primaria (`id`); DynamoDB usa ese atributo para ubicar y distribuir cada registro en sus particiones.
2. **Items con atributos variables:** `Item 1` (`t-001`) guarda tres atributos básicos y `Item 2` (`t-002`) añade `prioridad: alta` en la misma tabla sin exigir valores nulos en el resto de items.
3. **Acceso directo por clave:** Gracias a que cada `id` es único, `get-item` localiza cualquier tarea en tiempo constante independientemente de cuántos millones de tareas haya almacenadas.

#### Conceptos clave
- **Ítem:** Registro individual dentro de una tabla DynamoDB, equivalente conceptual a una fila o documento JSON, limitado a 400 KB incluyendo nombres y valores.
- **`KeySchema`:** Definición de los atributos obligatorios de clave (`HASH` y opcionalmente `RANGE`) que debe incluir todo ítem al insertarse o consultarse por clave exacta.
- **`get-item`:** Operación de lectura directa por clave primaria completa que recupera un único ítem en tiempo constante (O(1)).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Llamar a `get-item` enviando únicamente `shipmentId` cuando la tabla tiene clave compuesta (`shipmentId` + `sequence`), o usar `put-item` para cambiar un solo campo olvidando que `put-item` sobrescribe todo el ítem existente en esa clave (a diferencia de `update-item`).

```
Clave elegida (Primaria o GSI): ________
HASH: ________
RANGE: ________ (o NONE si solo HASH)
Justificación en 2 líneas: ________
Unidades de lectura Scan vs Query: ________ vs ________
```

```bash
aws dynamodb list-tables
aws dynamodb describe-table --table-name ShipmentEvents --query "Table.KeySchema"
aws dynamodb get-item --table-name ShipmentEvents \
  --key '{"shipmentId":{"S":"env-4471"},"sequence":{"N":"1"}}'
```

#### Ejercicio verificable 2
Ejecuta `get-item` pasando solo `{"shipmentId":{"S":"env-4471"}}` (sin `sequence`) para observar el error de clave incompleta, y luego repítelo con ambos atributos de clave más `--projection-expression "tipo, origen"`.

**Respuesta esperada:** La primera llamada falla con `ValidationException` por falta del elemento clave `sequence`; la segunda devuelve únicamente los atributos `tipo` y `origen` del ítem `sequence=1`.

</details>

### Tema 3: Tipos de datos — S, N, B, BOOL, NULL, L, M · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: modelar estructuras anidadas en DynamoDB usando descriptores de tipo explícitos (`S`, `N`, `B`, `BOOL`, `NULL`, `L`, `M`) y prevenir errores de ordenamiento numérico causados por guardar números como cadenas. Prerrequisitos: Módulo 1 (`floci start`, `eval $(floci env)`), Temas 1-2 de este módulo.

**Problema real:** Si un servicio guarda un campo numérico como string (`{"S":"2"}` y `{"S":"10"}`) en un atributo de ordenamiento, las consultas de rango fallan silenciosamente ordenando `"10"` antes que `"2"` por orden alfabético en lugar de numérico.

**Modelo mental:** La API base de DynamoDB es explícitamente tipada en JSON mediante envoltorios de un carácter (`S` texto, `N` número serializado como string, `BOOL` booleano, `L` lista heterogénea, `M` mapa anidado); incluso cuando `N` viaja entre comillas en JSON, DynamoDB lo indexa y compara aritméticamente.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    I["Item con distintos tipos de dato"]
    I --> A1["id: S = &quot;t-001&quot;"]
    I --> A2["prioridad: N = 3"]
    I --> A3["completada: BOOL = false"]
    I --> A4["etiquetas: L"]
    A4 --> A4a["S = &quot;urgente&quot;"]
    A4 --> A4b["S = &quot;casa&quot;"]
    I --> A5["direccion: M"]
    A5 --> A5a["ciudad: S = &quot;Bogotá&quot;"]
    A5 --> A5b["cp: S = &quot;110111&quot;"]
```

1. **Escalares con descriptor de tipo explícito:** A nivel de API/CLI de DynamoDB cada valor lleva su etiqueta de tipo: `S` para cadenas (`"t-001"`), `N` para números enviados como texto de precisión exacta (`"3"`) y `BOOL` para booleanos (`false`).
2. **Colecciones anidadas (`L` y `M`):** El atributo `etiquetas` usa una lista ordenada `L` con elementos tipados (`"urgente"`, `"casa"`), mientras `direccion` usa un mapa `M` para agrupar subatributos con nombre (`ciudad`, `cp`) dentro del mismo item.
3. **Por qué importa el tipado:** Mantener tipos coherentes evita fallos silenciosos al comparar rangos u ordenar, y permite actualizar un campo anidado (`direccion.ciudad`) sin reescribir el item entero.

#### Conceptos clave
- **Descriptor de tipo (`S`, `N`, `BOOL`):** Etiqueta explícita del protocolo de DynamoDB que indica cómo almacenar, validar y ordenar cada valor escalar.
- **Tipos documento (`L` y `M`):** Estructuras anidadas de lista ordenada (`L`) y mapa clave-valor (`M`) soportadas hasta 32 niveles de profundidad dentro de un mismo ítem.
- **`ExpressionAttributeNames` (`#s`):** Mapa de alias obligatorio cuando un nombre de atributo coincide con palabras reservadas de DynamoDB (como `sequence`, `status` o `timestamp`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Usar palabras reservadas de DynamoDB (como `status`, `data` o `timestamp`) directamente en expresiones sin alias `#campo` provoca `ValidationException`, y enviar números en JSON sin comillas dentro de `{"N": 2}` falla porque el protocolo exige `{"N": "2"}`.

```
Foto 1: { formato: "jpg", tamaño: 1243 bytes, timestamp: "2026-10-06T14:23:15Z", resolucion: "1920x1080" }
Foto 2: { formato: "webp", tamaño: 891 bytes, timestamp: "2026-10-06T14:23:22Z", resolucion: "1920x1080" }
```

```json
{
  "shipmentId": { "S": "env-4471" },
  "fotos": {
    "L": [
      {
        "M": {
          "ruta": { "S": "envio-4471/entrega-001.jpg" },
          "formato": { "S": "jpg" },
          "tamaño": { "N": "1243" },
          "timestamp": { "S": "2026-10-06T14:23:15Z" },
          "resolucion": { "S": "1920x1080" }
        }
      },
      ...
    ]
  }
}
```

```error-output
# Sin error en put-item (DynamoDB lo acepta)
# Pero error cuando intentas ordenar:
aws dynamodb query --table-name ShipmentEvents \
  --key-condition-expression "shipmentId = :id AND #s BETWEEN :start AND :end" \
  --expression-attribute-names '{"#s":"sequence"}' \
  --expression-attribute-values '{":id":{"S":"env-4471"},":start":{"N":"1"},":end":{"N":"10"}}' 

# El problema: si guardaste sequence como {"S":"2"} en vez de {"N":"2"},
# el BETWEEN falla en comparar números correctamente (ordena "10" < "2" lexicográficamente)
```

```bash
# ❌ INCORRECTO: tipo mismatch
aws dynamodb put-item --table-name ShipmentEvents --item \
  '{"shipmentId":{"S":"env-4471"},"sequence":{"S":"2"}}'  # String, no número!

# ✅ CORRECTO: tipo correcto
aws dynamodb put-item --table-name ShipmentEvents --item \
  '{"shipmentId":{"S":"env-4471"},"sequence":{"N":"2"}}'  # Número
```

```bash
# Si guardaste sequence como S y luego haces:
aws dynamodb query --table-name ShipmentEvents \
  --key-condition-expression "sequence BETWEEN :s1 AND :s10" \
  --expression-attribute-values '{":s1":{"N":"1"},":s10":{"N":"10"}}'

# Resultado INCORRECTO: ordena lexicográficamente
# Devuelve: "1", "10", "2", "3", etc. (como strings)
# Esperado: 1, 2, 3, ..., 10 (números)
```

```bash
# Scan para traer items problemáticos
aws dynamodb scan --table-name ShipmentEvents \
  --projection-expression "shipmentId, #s" \
  --expression-attribute-names '{"#s":"sequence"}' > items.json

# Reescribir con el tipo correcto: cada item vuelve con sequence como número (N)
jq -c '.Items[] | {shipmentId, sequence: {N: (.sequence.S // .sequence.N)}}' items.json |
while read -r item; do
  aws dynamodb put-item --table-name ShipmentEvents --item "$item"
done
```

#### Ejercicio verificable 3
Inserta en `ShipmentEvents` un ítem con `shipmentId="env-4471"`, `sequence={"N":"10"}`, y un atributo `fotos` de tipo lista (`L`) que contenga dos mapas (`M`) completos usando los datos de Foto 1 y Foto 2 del ejemplo, y ejecuta la consulta `BETWEEN 1 AND 10`.

**Respuesta esperada:** `query` con `BETWEEN :start AND :end` (`1` a `10`) devuelve los ítems ordenados numéricamente (`1`, `2`, ..., `10`) e incluye el atributo `fotos` como lista de dos mapas.

</details>

### Tema 4: Clave primaria simple (HASH) vs compuesta (HASH + RANGE) · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: diferenciar cuándo modelar una tabla con clave primaria simple (`HASH`) y cuándo usar clave compuesta (`HASH` + `RANGE`) para consultar colecciones de ítems ordenados en `ShipmentEvents`. Prerrequisitos: Módulo 1 (`floci start`, `eval $(floci env)`), Temas 1-3 de este módulo.

**Problema real:** Si `ShipmentEvents` usara únicamente `shipmentId` como clave simple `HASH`, cada nuevo evento (`asignado`, `en camino`, `entregado`) sobrescribiría el evento anterior y perderías por completo la línea de tiempo del envío.

**Modelo mental:** La clave `HASH` (Partition Key) decide en qué partición física vive el grupo de ítems (colección de ítems), mientras que la clave `RANGE` (Sort Key) los mantiene ordenados físicamente dentro de esa partición para habilitar consultas por prefijo o rango (`BETWEEN`, `>=`, `begins_with`).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph SIMP["Clave simple (solo HASH) — Tabla: Usuarios — cada id es único"]
        direction TB
        U1["id (HASH) = u-001"]
        U2["id (HASH) = u-002"]
    end
    subgraph COMP["Clave compuesta (HASH + RANGE) — Tabla: Pedidos"]
        direction TB
        P1["usuario_id=u-001, fecha_pedido=2026-01-05"]
        P2["usuario_id=u-001, fecha_pedido=2026-02-14 ← mismo HASH, distinto RANGE"]
        P3["usuario_id=u-002, fecha_pedido=2026-01-20"]
    end
```

1. **Clave simple (solo `HASH`):** En `Usuarios`, el `id` (`u-001`, `u-002`) identifica de forma única cada item; no pueden existir dos usuarios con el mismo `HASH` y el acceso es uno a uno.
2. **Clave compuesta (`HASH` + `RANGE`):** En `Pedidos`, la partición la determina `usuario_id` y el orden dentro de ella lo define `fecha_pedido`, de modo que `u-001` puede tener varios pedidos distintos mientras la pareja `(usuario_id, fecha_pedido)` sea única.
3. **Causa y efecto al consultar:** Con clave compuesta puedes recuperar todos los pedidos de `u-001` en un rango de fechas en una sola `Query` ordenada y eficiente, sin escanear pedidos de otros usuarios.

#### REGLA PRÁCTICA
Usa clave simple (solo HASH) cuando cada entidad es un único ítem identificado por un valor único, como Usuarios; usa clave compuesta (HASH + RANGE) cuando un mismo HASH agrupa varios ítems relacionados que necesitas ordenar o filtrar, como los pedidos de un mismo usuario por fecha.

#### Conceptos clave
- **Partition Key (`HASH`):** Atributo cuyo valor pasa por una función hash interna para ubicar la partición física del ítem; en consultas `Query` siempre exige igualdad exacta (`=`).
- **Sort Key (`RANGE`):** Segundo atributo opcional de la clave primaria que ordena los ítems con el mismo `HASH` y permite filtros de rango eficaces.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Intentar cambiar la clave primaria (`HASH` o `RANGE`) de una tabla DynamoDB después de crearla; el `KeySchema` de la tabla base es inmutable tras su creación, por lo que cualquier error de diseño en la clave obliga a crear una tabla nueva y migrar los datos.

```bash
aws dynamodb query --table-name ShipmentEvents \
  --key-condition-expression "shipmentId = :id" \
  --expression-attribute-values '{":id":{"S":"env-4471"}}'
```

#### Ejercicio verificable 4
Consulta todos los eventos de `env-4471` ordenados de forma descendente usando `--no-scan-index-forward` y filtrando únicamente los de `sequence >= 2` dentro de `--key-condition-expression`.

**Respuesta esperada:** `query` devuelve los ítems de `env-4471` con `sequence >= 2` ordenados de mayor a menor secuencia sin necesidad de leer otros `shipmentId`.

</details>

### Tema 5: Índices secundarios globales (GSI) y locales (LSI) · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: diferenciar índices secundarios globales (GSI) y locales (LSI), crear el índice `EstadoIndex` sobre `ShipmentEvents` y consultar eficientemente por `estado` sin recorrer toda la tabla. Prerrequisitos: Módulo 1 (`floci start`, `eval $(floci env)`), Tema 4 de este módulo.

**Problema real:** Cuando el equipo de operaciones pide listar "todos los envíos en estado `entregado`" y tu tabla solo tiene clave `shipmentId`, no puedes usar `Query` sobre la tabla base y terminas ejecutando un `Scan` costoso y lento cada vez que carga el panel.

**Modelo mental:** Un GSI crea una réplica asíncrona (consistencia eventual) proyectada con un nuevo par `HASH`/`RANGE` independiente de la tabla base; un LSI reutiliza exactamente el mismo `HASH` con otro `RANGE` (consistencia fuerte posible, pero solo se puede crear al nacer la tabla y limita cada colección a 10 GB).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    Primary["Tabla base<br/>HASH: shipmentId<br/>RANGE: sequence"]
    Primary -->|"eventual consistency"| GSI["GSI EstadoIndex<br/>HASH: estado<br/>RANGE: sequence"]
    Primary -->|"strong consistency"| LSI["LSI opcional<br/>Misma HASH<br/>RANGE distinto<br/>Límite 10GB"]
```

1. **Tabla base orientada al patrón principal:** La tabla almacena los eventos agrupados por `shipmentId` (`HASH`) y ordenados por `sequence` (`RANGE`), ideal para reconstruir la historia de un envío concreto.
2. **GSI (`EstadoIndex`) para consultas por otro eje:** Crea una estructura independiente con `estado` como nueva `HASH`; DynamoDB replica los cambios de forma asíncrona (*eventual consistency*), permitiéndote listar todos los envíos en cierto estado sin hacer `Scan`.
3. **LSI para orden alternativo en la misma partición:** Mantiene el mismo `shipmentId` (`HASH`) pero cambia la `RANGE`, admite lecturas fuertemente consistentes y debe declararse al crear la tabla respetando el límite de 10 GB por colección de partición.

#### Conceptos clave
- **Proyección (`ProjectionType`):** Conjunto de atributos copiados al índice (`ALL`, `KEYS_ONLY` o `INCLUDE`) para equilibrar costo de almacenamiento frente a necesidad de lecturas adicionales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Intentar pasar `--consistent-read` al consultar un GSI (lo cual falla porque los GSI solo admiten consistencia eventual) o subestimar que si un GSI tiene poca capacidad de escritura aprovisionada puede estrangular las escrituras en la tabla base.

```mermaid
flowchart TD
    BASE["Tabla base: Pedidos (HASH: usuario_id, RANGE: fecha_pedido)"]
    BASE --> GSI["GSI por estado: HASH estado, RANGE fecha_pedido"]
    GSI --> GP["permite consultar pedidos enviados por fecha"]
    BASE --> LSI["LSI por monto: HASH usuario_id, RANGE monto_total"]
    LSI --> LP["permite consultar pedidos del usuario ordenados por monto"]
```

```bash
aws dynamodb update-table --table-name ShipmentEvents \
  --attribute-definitions AttributeName=shipmentId,AttributeType=S AttributeName=sequence,AttributeType=N AttributeName=estado,AttributeType=S \
  --global-secondary-index-updates '[{"Create":{"IndexName":"EstadoIndex","KeySchema":[{"AttributeName":"estado","KeyType":"HASH"},{"AttributeName":"sequence","KeyType":"RANGE"}],"Projection":{"ProjectionType":"ALL"}}}]'
aws dynamodb put-item --table-name ShipmentEvents --item \
  '{"shipmentId":{"S":"env-4471"},"sequence":{"N":"4"},"tipo":{"S":"entregado"},"estado":{"S":"entregado"}}'
aws dynamodb query --table-name ShipmentEvents --index-name EstadoIndex \
  --key-condition-expression "estado = :e" --expression-attribute-values '{":e":{"S":"entregado"}}'
```

#### Ejercicio verificable 5
Inserta un ítem en `ShipmentEvents` con `shipmentId="env-4472"`, `sequence=1`, `estado="en_ruta"`, y consulta `EstadoIndex` filtrando `estado = "en_ruta"` junto con `--consistent-read` para observar el rechazo y luego sin esa bandera.

**Respuesta esperada:** La consulta con `--consistent-read` sobre el GSI falla con `ValidationException` (consistencia fuerte no soportada en GSI), y sin esa bandera devuelve el ítem `env-4472`.

</details>

### Tema 6: Query vs Scan · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: medir la diferencia real en ítems examinados y capacidad consumida entre `Query` y `Scan` sobre `ShipmentEvents`, y diagnosticar cuándo una consulta requiere crear un índice. Prerrequisitos: Módulo 1 (`floci start`, `eval $(floci env)`), Temas 2 y 4 de este módulo.

**Problema real:** Un `Scan` con `--filter-expression` puede devolver solo 2 ítems al cliente mientras lee y factura millones de ítems de toda la tabla, disparando los costos de RCU y degradando la latencia p95 en producción.

**Modelo mental:** `Query` va directo a la partición exacta del `HASH` solicitado y lee solo esos ítems (`ScannedCount ≈ Count`); `Scan` barre secuencialmente todas las particiones de la tabla completa y aplica el filtro *después* de haber leído y cobrado cada página de datos.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    Q["Query usuario_id = u-001; lee solo items de esa particion"]
    S["Scan estado pendiente; examina todos los items de la tabla"]
```

1. **`Query` dirigida a una partición:** Al especificar `usuario_id = u-001`, DynamoDB salta directamente a la partición física correspondiente y lee solo los items de ese usuario, manteniendo latencia y costo proporcionales únicamente a los resultados devueltos.
2. **`Scan` sobre toda la tabla:** Al buscar `estado = pendiente` sin índice, DynamoDB lee cada página de la tabla entera y descarta lo que no coincide solo después de haber consumido capacidad de lectura.
3. **Regla operativa:** En tablas grandes un `Scan` dispara latencia y factura; cuando necesites filtrar por un atributo que no es clave primaria, crea un GSI y reemplázalo por una `Query`.

#### REGLA PRÁCTICA
Si conoces la clave de partición que buscas, usa Query: lee solo esa partición. Si necesitas filtrar por un atributo que no es la clave, un Scan examina toda la tabla antes de filtrar — suele ser la señal de que falta un índice secundario adecuado.

#### Conceptos clave
- **`ScannedCount` vs `Count`:** `ScannedCount` indica cuántos ítems leyó y cobró DynamoDB antes de aplicar filtros; `Count` indica cuántos pasaron el filtro y llegaron en la respuesta.
- **`FilterExpression`:** Filtro aplicado en servidor *después* de leer los ítems en un `Query` o `Scan`; reduce el ancho de banda devuelto, pero NO reduce las RCU consumidas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Creer que añadir `--limit 10` o `--filter-expression` a un `Scan` lo vuelve rápido y barato; con `FilterExpression`, DynamoDB lee hasta 1 MB por página de toda la tabla aunque ningún ítem cumpla la condición, consumiendo RCU completas.

```
Nombre del GSI: ________
HASH: ________
RANGE: ________
Justificación: ________
Costo estimado Scan vs Query: ________
```

```bash
aws dynamodb scan --table-name ShipmentEvents --select COUNT
aws dynamodb query --table-name ShipmentEvents \
  --key-condition-expression "shipmentId = :id" \
  --expression-attribute-values '{":id":{"S":"env-4471"}}' --select COUNT
```

#### Ejercicio verificable 6
Ejecuta un `scan` sobre `ShipmentEvents` filtrando por `shipmentId = "env-4471"` con `--filter-expression` y `--return-consumed-capacity TOTAL`, y compáralo con el `query` equivalente sobre la misma tabla comparando `ScannedCount` y `Count`.

**Respuesta esperada:** El `scan` reporta `ScannedCount` igual al total de ítems de la tabla (incluyendo `env-4472`), mientras que el `query` reporta `ScannedCount` igual a `Count` (solo los ítems de `env-4471`).

</details>

#### Laboratorio 4.1 — CRUD completo en DynamoDB

Crea la tabla `Envios` (PK `envioId`), inserta un ítem, actualízalo de forma condicional y verifica su lectura directa por clave:

```bash
aws dynamodb create-table --table-name Envios \
  --attribute-definitions AttributeName=envioId,AttributeType=S \
  --key-schema AttributeName=envioId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST

aws dynamodb put-item --table-name Envios \
  --item '{"envioId":{"S":"ENV-401"},"estado":{"S":"CREADO"},"version":{"N":"1"}}'
aws dynamodb update-item --table-name Envios \
  --key '{"envioId":{"S":"ENV-401"}}' \
  --update-expression "SET estado = :e, version = version + :uno" \
  --condition-expression "version = :esperada" \
  --expression-attribute-values '{":e":{"S":"EN_RUTA"},":uno":{"N":"1"},":esperada":{"N":"1"}}'
aws dynamodb get-item --table-name Envios --key '{"envioId":{"S":"ENV-401"}}'
```

#### Laboratorio 4.2 — `Query` vs `Scan`

Compara una lectura indexada con `Query` por clave primaria frente a `Scan` (que recorre toda la tabla y consume RCU completas), midiendo `ScannedCount` vs `Count` en la respuesta `--return-consumed-capacity TOTAL`:

```bash
aws dynamodb query --table-name Envios --key-condition-expression "envioId = :id" \
  --expression-attribute-values '{":id":{"S":"ENV-401"}}' --return-consumed-capacity TOTAL
aws dynamodb scan --table-name Envios --filter-expression "estado = :e" \
  --expression-attribute-values '{":e":{"S":"EN_RUTA"}}' --return-consumed-capacity TOTAL
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué es NoSQL y cuándo usarlo**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Bases de datos NoSQL con DynamoDB** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucket de almacenamiento o base de datos se crea con acceso público (`0.0.0.0/0`) durante pruebas y nunca se restringe a la subred privada.

#### Procedimiento recomendado antes de programar (Bases de datos NoSQL con DynamoDB)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Bases de datos NoSQL con DynamoDB** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Bases de datos NoSQL con DynamoDB** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Bases de datos NoSQL con DynamoDB** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Bases de datos NoSQL con DynamoDB** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Bases de datos NoSQL con DynamoDB** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Bases de datos NoSQL con DynamoDB** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/cloud/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/cloud/7).
