# Módulo 5: Comunicación entre servicios: REST, gRPC, eventos e idempotencia

> **Tu punto de partida real:** Ya diseñaste el borde de entrada hacia los clientes. Ahora resuelves cómo hablan los servicios entre sí por detrás: elegir con criterio entre **HTTP/REST**, **gRPC** y **eventos asíncronos**, sobrevivir a las **falacias de la red distribuida** e implementar **idempotencia** más **Outbox** sin perder ni duplicar datos.

> **De dónde venimos:** En el [Módulo 4: Borde, Gateway y Rate Limit](/curso/arquitectura/4) cerraste *Diseño del borde con health checks L7, BFF resiliente y política de límites por cuota*. Ahora abres `~/labs/arquitectura/m5` dentro del proyecto **Arquitectura de Tienda Aurora** para dar el siguiente paso lógico: **Comunicación entre servicios: REST, gRPC, eventos e idempotencia**.

## Aprende construyendo

### Tema 1: Cuándo usar HTTP/REST, gRPC binario o mensajería asíncrona según el acoplamiento · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- contrastar **HTTP/REST (JSON)**, **gRPC (Protobuf sobre HTTP/2)** y **Eventos asíncronos** según acoplamiento, latencia y audiencia;
- elegir el protocolo adecuado sin seguir modas tecnológicas;
- identificar el costo de las cadenas síncronas largas (*fan-out síncrono*).

> **Antes de seguir:** Cada estilo de comunicación optimiza algo distinto: REST optimiza interoperabilidad universal; gRPC optimiza contratos tipados y velocidad binaria interna; los eventos optimizan desacople temporal.

> **Problema real:** Un equipo conecta seis microservicios internos en cadena por HTTP/REST (`A -> B -> C -> D -> E`). Cada servicio tiene 99,5 % de disponibilidad individual, pero al depender todos síncronamente en serie, la disponibilidad combinada cae a `0.995^5 = 97,5 %` y el `p99` se multiplica.

> **Modelo mental:** Escoger protocolo es elegir medio de envío: **HTTP/REST** es el correo postal estándar con sobre transparente JSON — cualquier navegador, socio externo o herramienta `curl` lo entiende al instante. **gRPC** es un tubo neumático industrial de alta presión con cápsulas rígidas (**Protobuf**) — rapidísimo y con contrato binario estricto ideal dentro de tu propia fábrica entre servicios internos. **Eventos asíncronos** es el tablón de avisos: nadie espera respuesta en el momento.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["Navegadores / APIs Públicas"] -->|"Interoperabilidad universal"| REST["HTTP/REST + JSON"]
  Int["Servicio A <-> Servicio B (interno, baja latencia)"] -->|"Contrato estricto + streaming"| GRPC["gRPC + Protobuf (HTTP/2)"]
  Evt["Notificar hechos sin esperar respuesta"] -->|"Desacople temporal"| MSG["Eventos (Kafka / RabbitMQ)"]
```

1. **HTTP/REST + JSON:** Ganador por defecto para APIs públicas, móviles, web y webhooks externos donde importa legibilidad, caché HTTP y cero herramientas especiales en el cliente.
2. **gRPC + Protobuf:** Excelente para comunicación interna servicio-a-servicio de alto volumen, contratos fuertemente tipados autogenerados en múltiples lenguajes o *streaming* bidireccional.
3. **Eventos asíncronos:** Obligatorio cuando el emisor no necesita respuesta inmediata para seguir o cuando múltiples consumidores independientes reaccionan al mismo hecho.

#### Glosario del tema
- **gRPC:** Framework RPC de alto rendimiento sobre HTTP/2 que utiliza Protocol Buffers como formato binario de serialización y contrato IDL estricto (`.proto`).
- **Acoplamiento temporal:** Situación en que dos servicios deben estar disponibles y responder simultáneamente para completar una operación síncrona.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m5` · Archivo/entorno terminal en `~/labs/arquitectura/m5` · Estado previo: arrancas limpio en `~/labs/arquitectura/m5` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Calcula en Python cómo cae la disponibilidad compuesta de una cadena síncrona de `N` servicios frente al mismo flujo desacoplado mediante eventos asíncronos:

```bash
python3 - << 'EOF'
def disponibilidad_cadena(disp_individual, num_servicios):
    total = disp_individual ** num_servicios
    minutos_caida_mes = (1 - total) * 30 * 24 * 60
    return round(total * 100, 3), round(minutos_caida_mes, 1)

for n in [1, 3, 5, 8]:
    pct, mins = disponibilidad_cadena(0.999, n)
    print(f"Cadena síncrona de {n} servicios (99.9% c/u): {pct}% -> ~{mins} min caída/mes")
EOF
```

> **Salida esperada:** Muestra cómo pasar de 1 servicio (`99.9%`, ~43 min caída/mes) a una cadena síncrona de 8 servicios derrumba la disponibilidad real a `99.203%` (~344 min de caída al mes).

> **Trampa común:** Elegir gRPC para exponer directamente al navegador sin gateway (`grpc-web` proxy) añadiendo fricción innecesaria de depuración, o usar colas asíncronas para una consulta simple de lectura donde el usuario espera el dato en 50 ms.

> **Si algo falla:**
> - **Necesitas comprobar contratos entre dos servicios REST sin acoplarlos al mismo repositorio:** Usa especificaciones OpenAPI / AsyncAPI y pruebas de contrato dirigidas por el consumidor (*Consumer-Driven Contracts*).

> **Dudas frecuentes:**
> - *¿REST siempre es lento frente a gRPC?* No para la mayoría de APIs CRUD web (donde el 90 % del tiempo lo consume la base de datos o red, no parsear JSON); gRPC marca diferencia real en tráfico interno intenso, cargas binarias compactas y *streaming* HTTP/2.

#### Ejercicio verificable 1
Si un sistema tiene 4 servicios con `99,9 %` de disponibilidad cada uno encadenados de forma síncrona obligatoria, ¿su disponibilidad total es mayor o menor que `99,9 %`?

**Respuesta esperada:** Menor (aproximadamente 99.6%)|menor que 99.9%
</details>

### Tema 2: Falacias de la red distribuida: timeouts parciales y por qué el cliente no sabe si ocurrió · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- enumerar las principales **falacias de la computación distribuida** (la red es confiable, la latencia es cero, el reloj es único);
- demostrar la **ambigüedad del timeout**: por qué un timeout del cliente deja tres escenarios indistinguibles;
- configurar **timeouts acotados** y **reintentos seguros con backoff** evitando amplificar caídas (*retry storms*).

> **Antes de seguir:** En una llamada de función local dentro del mismo proceso, o la función termina bien o lanza una excepción. En una red, existe un tercer resultado aterrador: **no saber qué pasó**.

> **Problema real:** Un cliente llama `POST /cobrar` con timeout de `3 s`. El servidor de pagos cobra la tarjeta en `3.1 s` y envía el `200 OK`, pero el cliente ya cerró el socket por timeout a los `3.0 s`. El usuario ve «Error de conexión, inténtalo de nuevo», pulsa otra vez y le cobran dos veces.

> **Modelo mental:** Pedir por correo certificado sin acuse de recibo es vivir la **ambigüedad del timeout**: si pasan diez minutos sin respuesta, no sabes si (1) tu petición se perdió antes de llegar, (2) el servidor está atascado procesándola todavía, o (3) **el servidor ya la ejecutó con éxito y se perdió la respuesta de vuelta**. Por eso **reintentar a ciegas sin idempotencia duplica efectos**, y **no poner timeout deja hilos colgados para siempre**.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Cliente (Timeout 3s)"] -->|"POST /cobrar"| Net{"Red"}
  Net -->|"Caso 1: Se pierde ida -> No ocurrió"| Srv["Servidor"]
  Net -->|"Caso 2: Lento -> Aún ejecutando"| Srv
  Srv -->|"Caso 3: Ya cobró -> Se pierde respuesta vuelta"| Net
```

1. **Timeout obligatorio en toda llamada saliente:** Ningún cliente HTTP, driver SQL ni SDK externo debe quedar con timeout infinito (`0`). Separa *connect timeout* (corto, ej. `1–2 s`) de *read/request timeout*.
2. **Presupuesto de reintentos acotado:** Reintenta únicamente errores seguros o idempotentes (`GET`, `PUT`, o `POST` con `Idempotency-Key`), máximo 2–3 veces, con backoff + jitter y respetando un **límite total de tiempo (*deadline*)** para no superar el timeout del cliente original.
3. **Cancelación propagada:** Si el usuario original cerró la petición, propaga señales de cancelación (`AbortController` / `Context`) hacia llamadas internas en curso.

#### Glosario del tema
- **Ambigüedad del Timeout:** Incertidumbre fundamental de red donde quien sufre un timeout no puede distinguir si la operación falló antes de ejecutarse, sigue en curso o ya se completó con éxito.
- **Retry Storm:** Colapso multiplicativo provocado cuando varias capas de servicios reintentan simultáneamente ante una ralentización (3 capas x 3 reintentos = 27x tráfico extra).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m5` · Archivo/entorno terminal en `~/labs/arquitectura/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/arquitectura/m5` · Ejecución: `python3 - << 'EOF'`.

Simula en Python el efecto multiplicativo de los reintentos en cascada (*Retry Storm*) y la solución mediante presupuesto de reintentos con `deadline` y capa única de reintento:

```bash
python3 - << 'EOF'
def llamadas_totales(capas, reintentos_por_capa):
    # Cada intento de una capa dispara (1 + reintentos) intentos en la siguiente
    return (1 + reintentos_por_capa) ** capas

print("3 capas reintentando 3 veces c/u por 1 petición:", llamadas_totales(3, 3), "llamadas en el fondo!")
print("Solo capa borde reintentando 2 veces + circuit breaker interno:", 1 + 2, "llamadas acotadas.")
EOF
```

> **Salida esperada:** Demuestra que 3 capas con 3 reintentos cada una convierten `1` petición fallida en `64` golpes contra la base de datos del fondo, frente a `3` golpes acotados cuando solo reintenta una capa con presupuesto claro.

> **Trampa común:** Poner `timeout = 30s` en tu llamada interna mientras el balanceador de entrada corta al cliente a los `10s`: el usuario ya recibió `504 Gateway Timeout`, pero tus servidores internos siguen gastando CPU 20 segundos más para nadie.

> **Si algo falla:**
> - **Un servicio lento hace que el Gateway reintente y sature más el servicio:** Desactiva los reintentos automáticos en capas intermedias si ya reintenta el cliente o el borde, y añade un *Circuit Breaker* (Módulo 7).

> **Dudas frecuentes:**
> - *¿Los métodos HTTP `PUT` y `DELETE` son seguros para reintentar?* Según la especificación HTTP sí son idempotentes por diseño (`PUT /items/1` con estado completo deja el mismo recurso; `DELETE /items/1` lo deja borrado), pero `POST` **nunca** es idempotente salvo que implementes explícitamente una clave de idempotencia.

#### Ejercicio verificable 2
Si una petición `POST /pagos` sufre un timeout a los `3 segundos` en el cliente, ¿por qué reintentar automáticamente sin clave de idempotencia puede causar un cobro doble?

**Respuesta esperada:** Porque el servidor pudo haber completado el pago pero la respuesta se perdió o tardó más de 3 segundos
</details>

### Tema 3: Claves de idempotencia en APIs HTTP y sincronización de datos con patrón Outbox · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diseñar un endpoint `POST` seguro ante reintentos mediante cabecera **`Idempotency-Key`** persistida en servidor;
- detectar conflictos si un cliente reutiliza la misma `Idempotency-Key` con un payload distinto (**validación de hash de cuerpo**);
- combinar **estado atómico + tabla Outbox** dentro de la misma transacción para sincronizar cambios hacia otros servicios sin escritura dual.

> **Antes de seguir:** La idempotencia no es solo para colas Kafka o RabbitMQ: cualquier API HTTP que cree pagos, reservas o envíos recibe reintentos de redes móviles inestables, dobles clics y proxies intermedios.

> **Problema real:** Un usuario en el metro pulsa «Confirmar pedido», pierde señal 4G y su app móvil reintenta el mismo `POST /pedidos` 3 segundos después. Sin `Idempotency-Key`, se crean dos pedidos idénticos y se despachan dos cajas a su casa.

> **Modelo mental:** Una **`Idempotency-Key`** es un número de solicitud impreso arriba del formulario (`Idempotency-Key: 9b1deb4d...`). Cuando llega por primera vez, el servidor anota en su libro contable: «solicitud `9b1deb4d` + huella SHA-256 de su cuerpo -> resultado `201 Created {pedidoId: 500}`». Si el mismo cliente reintenta con la misma clave y los mismos datos, le devuelves exactamente esa copia guardada sin volver a cobrar; si intenta colar la misma clave con otro monto distinto, devuelves `422` / `409` por uso indebido.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["POST /pagos + Idempotency-Key: K1"] --> Hash["Calcular SHA-256 del cuerpo"]
  Hash --> Lookup{"¿Existe K1 en tabla idempotency_keys?"}
  Lookup -->|"No"| Tx["BEGIN: Insertar K1 + Crear pago + Insertar Outbox -> COMMIT"]
  Tx --> Resp1["Responder 201 y guardar respuesta en K1"]
  Lookup -->|"Sí y mismo hash"| Replay["Devolver respuesta guardada (201) sin re-ejecutar"]
  Lookup -->|"Sí pero distinto hash"| Err["422 Unprocessable Entity (conflicto de clave)"]
```

1. **Bloqueo atómico de carrera:** Inserta primero `key` en estado `IN_PROGRESS` (clave primaria única) al iniciar la transacción o usa bloqueo transaccional; si dos reintentos llegan en el mismo milisegundo, el segundo espera o recibe `409 Conflict` temporal en vez de ejecutar doble.
2. **Verificar huella del payload:** Guarda el `SHA-256` del cuerpo original junto a la clave para impedir reutilizar accidentalmente la misma `Idempotency-Key` en una compra diferente.
3. **Outbox integrado:** En la misma transacción que guarda el pedido y la clave de idempotencia, inserta el evento `PedidoCreado` en la tabla `outbox` para sincronizar inventario o facturación sin escritura dual.

#### Glosario del tema
- **`Idempotency-Key`:** Cabecera HTTP que contiene un identificador único generado por el cliente para cada operación mutadora lógica, permitiendo al servidor deduplicar reintentos devolviendo la respuesta original.
- **Transactional Outbox:** Patrón donde los eventos de integración se guardan en una tabla local dentro de la misma transacción ACID que el estado de negocio para publicarse de forma fiable asíncronamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m5` · Archivo/entorno terminal en `~/labs/arquitectura/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/arquitectura/m5` · Ejecución: `node - << 'EOF'`.

Implementa en Node.js + almacenamiento en memoria/transaccional un manejador HTTP de `POST /pagos` con `Idempotency-Key`, detección de cambio de payload y emisión atómica a `outbox`:

```bash
node - << 'EOF'
const crypto = require('node:crypto');

const idempotencyStore = new Map();
const pagos = [];
const outbox = [];

function postPago(idemKey, body) {
  if (!idemKey) return { status: 400, body: { error: 'Falta Idempotency-Key' } };
  const bodyHash = crypto.createHash('sha256').update(JSON.stringify(body)).digest('hex');

  const previo = idempotencyStore.get(idemKey);
  if (previo) {
    if (previo.bodyHash !== bodyHash) return { status: 422, body: { error: 'Idempotency-Key reutilizada con otro payload' } };
    return { ...previo.response, replayed: true };
  }

  // Simula transacción única ACID: pago + outbox + registro de idempotencia
  const pago = { id: `PAY-${pagos.length + 1}`, monto: body.monto };
  pagos.push(pago);
  outbox.push({ eventType: 'PagoRegistrado', pagoId: pago.id });
  const response = { status: 201, body: pago };
  idempotencyStore.set(idemKey, { bodyHash, response });
  return { ...response, replayed: false };
}

console.log('1er envío:', postPago('key-abc', { monto: 50 }));
console.log('Reintento:', postPago('key-abc', { monto: 50 }));
console.log('Key reusada mal:', postPago('key-abc', { monto: 999 }));
console.log('Pagos reales creados:', pagos.length, '| Eventos Outbox:', outbox.length);
EOF
```

> **Salida esperada:** El primer envío crea el pago (`replayed: false`), el reintento devuelve exactamente `PAY-1` (`replayed: true`), el tercer intento con distinto monto falla con `422`, y solo existe `1` pago real y `1` evento en `outbox`.

> **Trampa común:** Guardar los resultados de `Idempotency-Key` en una caché en RAM o Redis independiente de la base de datos SQL del negocio: si la app cae después del `COMMIT` en SQL pero antes de guardar en Redis, un reintento siguiente volverá a cobrar.

> **Si algo falla:**
> - **La tabla `idempotency_keys` crece indefinidamente:** Añade una columna `expires_at` (ej. 24–72 horas según tu ventana de reintento) y purga filas vencidas con un trabajo periódico.

> **Dudas frecuentes:**
> - *¿Quién genera la `Idempotency-Key`?* El **cliente** (app móvil/frontend/servicio llamador) justo antes de disparar la acción lógica, conservando exactamente la misma clave en todos sus reintentos hasta recibir respuesta definitiva.

#### Ejercicio verificable 3
¿Para qué sirve almacenar el hash SHA-256 del cuerpo de la petición junto a cada `Idempotency-Key` en el servidor?

**Respuesta esperada:** Para detectar y rechazar con error si el cliente reutiliza la misma Idempotency-Key con datos diferentes
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Valida la comunicación entre servicios en tu diseño comprobando:
1. Que elegiste entre REST, gRPC y eventos considerando acoplamiento temporal y disponibilidad compuesta.
2. Que toda llamada externa define timeouts explícitos y evita multiplicar reintentos en cascada entre múltiples capas.
3. Que tus endpoints críticos `POST` soportan `Idempotency-Key` verificando coincidencia de payload y persistencia atómica junto a Outbox.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Tabla de decisión comunicacional y endpoint idempotente probado contra reintentos concurrentes* en `~/labs/arquitectura/m5`. En el [Módulo 6: CAP, consenso y SLOs](/curso/arquitectura/6) tomarás exactamente esta base para construir **Consistencia distribuida, CAP/PACELC, consenso y observabilidad**.
