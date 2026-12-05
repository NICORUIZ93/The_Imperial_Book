# Módulo 0: Síncrono vs Asíncrono: tu primera cola desde cero

> **Tu punto de partida real:** Empiezas desde cero absoluto en mensajería distribuida. Aquí entiendes por qué encadenar llamadas HTTP síncronas hace frágil a un sistema, construyes tu primera cola FIFO funcional desde cero y aprendes a distinguir cuándo enviar un **comando** y cuándo publicar un **evento**.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)**. Crea tu espacio de trabajo con `mkdir -p ~/labs/mensajeria/m0 && cd ~/labs/mensajeria/m0` (herramientas base: HTTP, Colas FIFO, Node.js, Python); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

### Tema 1: Acoplamiento temporal en HTTP síncrono frente a colas asíncronas · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar qué es el **acoplamiento temporal** en una petición HTTP síncrona;
- calcular cómo los picos de tráfico y la lentitud de terceros tumban hilos del servidor;
- justificar cuándo responder `202 Accepted` usando una cola mejora la disponibilidad.

> **Antes de seguir:** En una llamada HTTP tradicional (`POST /comprar`), el cliente abre una conexión y espera con el reloj corriendo hasta que todos los pasos internos terminen.

> **Problema real:** Un usuario pulsa «Finalizar compra». Tu API guarda el pedido en `50 ms`, cobra la tarjeta en `400 ms`, pero luego intenta generar una factura PDF (`3 s`) y enviar un correo por un proveedor lento (`5 s`). Si el proveedor de correo cae, ¡el usuario ve un error `504 Timeout` aunque ya le cobraste!

> **Modelo mental:** Llamar síncronamente a cuatro servicios es como hacer una llamada telefónica donde no puedes colgar hasta que el taller repare tu coche, lo lave y te envíe la factura. Usar una **cola asíncrona** es dejar una nota en el buzón del taller (`202 Accepted` en `60 ms`): el cliente sigue su día libremente y un trabajador especializado procesa cada nota en segundo plano a su propio ritmo.

#### Cómo funciona

```mermaid
flowchart LR
  C["Cliente HTTP"] -->|"POST /pedidos"| API["API rápida (guarda pedido + encola)"]
  API -->|"202 Accepted (60 ms)"| C
  API -->|"Encola trabajo"| Q["Cola FIFO (Buffer)"]
  Q -->|"Consume a su ritmo"| W["Worker (PDF + Correo)"]
```

1. **Desacoplamiento temporal:** Productor y consumidor no necesitan estar disponibles exactamente en el mismo milisegundo; si el worker se reinicia, los mensajes esperan a salvo en la cola.
2. **Suavizado de picos (*Load Leveling*):** Si llegan 1.000 pedidos en un segundo, la API los acepta rápido en la cola y los workers los procesan de forma constante a 50 por segundo sin fundir la base de datos.
3. **Aislamiento de fallos:** Un fallo en el envío de correo ya no hace fallar el guardado del pedido.

#### Glosario del tema
- **Acoplamiento temporal:** Dependencia directa en tiempo real donde el emisor queda bloqueado esperando que el receptor esté vivo y responda en el mismo instante.
- **Load Leveling:** Uso de una cola como amortiguador entre productores rápidos con ráfagas y consumidores con capacidad limitada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m0` · Archivo/entorno terminal en `~/labs/mensajeria/m0` · Estado previo: arrancas limpio en `~/labs/mensajeria/m0` tras completar la preparación inicial del capítulo · Ejecución: `node - << 'EOF'`.

Ejecuta una simulación comparativa en Node.js midiendo la latencia de respuesta percibida por 5 usuarios concurrentes en modo síncrono frente a modo asíncrono con cola:

```bash
node - << 'EOF'
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function flujoSincrono(id) {
  const t0 = Date.now();
  await esperar(20);  // Guardar pedido
  await esperar(120); // Generar PDF + enviar email
  return { id, status: 200, ms: Date.now() - t0 };
}

const cola = [];
async function flujoAsincrono(id) {
  const t0 = Date.now();
  await esperar(20); // Guardar pedido
  cola.push({ pedidoId: id });
  return { id, status: 202, ms: Date.now() - t0 };
}

(async () => {
  const sync = await Promise.all([1, 2, 3].map(flujoSincrono));
  const asyncRes = await Promise.all([1, 2, 3].map(flujoAsincrono));
  console.log('Síncrono:', sync);
  console.log('Asíncrono:', asyncRes, '| En cola:', cola.length);
})();
EOF
```

> **Salida esperada:** Las peticiones síncronas tardan ~`140 ms` (y crecerían a varios segundos ante fallos externos), mientras que las asíncronas responden `202` en ~`20 ms` dejando los 3 trabajos listos en la cola.

> **Trampa común:** Volver asíncrono algo que el usuario sí necesita como respuesta inmediata para continuar (por ejemplo, validar si una contraseña o saldo inicial es válido antes de confirmar). Usa asincronía para trabajo secundario o lento, y `202 Accepted` con estado consultable cuando sea un proceso largo.

> **Si algo falla:**
> - **El frontend espera un resultado final justo tras `202 Accepted`:** Devuelve un `jobId` junto a una URL de estado (`GET /pedidos/123`) o notifica al terminar vía WebSocket/Server-Sent Events.

> **Dudas frecuentes:**
> - *¿Asíncrono significa que nunca falla?* No; significa que cuando el trabajo en segundo plano falla, el sistema puede reintentarlo automáticamente sin obligar al usuario a volver a hacer clic.

#### Ejercicio verificable 1
¿Qué código de estado HTTP resulta más adecuado cuando una API acepta una tarea pesada y la encola para procesarla en segundo plano?

**Respuesta esperada:** 202|202 Accepted
</details>

### Tema 2: Productor, cola y consumidor: tu primer flujo en memoria y con cola persistente · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- identificar los tres roles mínimos de cualquier sistema de colas (**Productor**, **Broker/Cola** y **Consumidor**);
- explicar qué ocurre si usas una cola en RAM frente a una cola persistente en disco cuando se corta la luz;
- implementar un ciclo completo FIFO (*First-In, First-Out*) con registro persistente en archivo.

> **Antes de seguir:** Un `Array` en memoria dentro de tu servidor Node/Python parece una cola, pero desaparece en cero segundos si el proceso se reinicia.

> **Problema real:** Un equipo guarda las tareas pendientes de facturación en una lista global en memoria (`jobs = []`). Al desplegar una nueva versión de la aplicación, el contenedor se reinicia y se pierden 400 facturas que nunca volvieron a procesarse.

> **Modelo mental:** Una cola en memoria es anotar pedidos en una pizarra con tiza dentro de una tienda que se borra al cerrar la persiana; una **cola persistente** (RabbitMQ, Kafka, SQS o incluso un archivo WAL en disco) anota cada pedido en un cuaderno de papel antes de responder al cliente, de modo que al volver a abrir la tienda todos los trabajos pendientes siguen ahí en orden.

#### Cómo funciona

```mermaid
flowchart LR
  P["Productor"] -->|"1. enqueue(mensaje)"| B["Cola persistente (FIFO en disco)"]
  B -->|"2. dequeue() entrega orden"| C1["Consumidor 1"]
  B -->|"Compiten por mensajes"| C2["Consumidor 2"]
```

1. **Productor (*Producer*):** Serializa un mensaje autocontenido (por ejemplo JSON con `id`, `tipo`, `payload`) y lo deposita en la cola sin saber qué worker lo tomará.
2. **Cola (*Queue*):** Almacena mensajes en orden FIFO y los conserva hasta confirmar que un consumidor terminó su trabajo.
3. **Consumidor (*Consumer / Worker*):** Extrae un mensaje, ejecuta la lógica y notifica al broker para borrarlo o avanzar el puntero.

#### Glosario del tema
- **Productor:** Proceso que crea y envía mensajes hacia una cola o tópico sin acoplarse a quién los ejecutará.
- **FIFO (First-In, First-Out):** Política de cola donde el primer mensaje en entrar es el primero en entregarse al consumidor disponible.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m0` · Archivo/entorno terminal en `~/labs/mensajeria/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/mensajeria/m0` · Ejecución: `python3 - << 'EOF'`.

Construye en Python una cola FIFO mínima persistente en disco (`/tmp/cola-lab.jsonl`) donde el productor escribe mensajes y el consumidor los lee y vacía en orden, sobreviviendo a reinicios entre comandos:

```bash
python3 - << 'EOF'
import json, pathlib

cola_path = pathlib.Path("/tmp/cola-lab.jsonl")
cola_path.write_text("", encoding="utf-8")

def producir(evento):
    with cola_path.open("a", encoding="utf-8") as f:
        f.write(json.dumps(evento) + "\n")

def consumir_todo():
    lineas = cola_path.read_text(encoding="utf-8").splitlines()
    for i, linea in enumerate(lineas, 1):
        msg = json.loads(linea)
        print(f"Procesando #{i}: {msg['tipo']} -> {msg['pedidoId']}")
    cola_path.unlink(missing_ok=True)

producir({"tipo": "ENVIAR_EMAIL", "pedidoId": "ORD-101"})
producir({"tipo": "GENERAR_PDF", "pedidoId": "ORD-102"})
consumir_todo()
EOF
```

> **Salida esperada:** Imprime en orden exacto `Procesando #1: ENVIAR_EMAIL -> ORD-101` y `Procesando #2: GENERAR_PDF -> ORD-102` y limpia el archivo temporal.

> **Trampa común:** Borrar el mensaje de la cola **antes** de procesarlo (como ocurriría si lees el archivo entero y lo borras antes del bucle): si el consumidor falla en el elemento #2, el elemento #2 y los siguientes se pierden para siempre.

> **Si algo falla:**
> - **Dos consumidores leen el mismo archivo al mismo tiempo y duplican trabajo:** Un archivo plano sin bloqueos no coordina concurrencia entre procesos; por eso en producción usamos brokers dedicados como **RabbitMQ**, **Kafka** o **SQS** que bloquean/reparten entregas atómicamente.

> **Dudas frecuentes:**
> - *¿Cuánto peso debe llevar cada mensaje en la cola?* Mantenlo ligero (unos pocos kilobytes con IDs y datos clave). Si hay archivos grandes, usa el patrón *Claim Check* (Módulo 5).

#### Ejercicio verificable 2
¿Por qué una lista en memoria RAM dentro del proceso web no sirve como cola confiable en producción?

**Respuesta esperada:** Porque si el proceso se reinicia o cae se pierden todos los mensajes pendientes|se pierden los mensajes en RAM al reiniciar
</details>

### Tema 3: Comandos frente a eventos de dominio: quién decide qué ocurre · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diferenciar un **Comando** (orden imperativa dirigida a un responsable) de un **Evento** (hecho inmutable que ya ocurrió);
- nombrar mensajes correctamente (`ProcesarPago` vs `PagoAprobado`);
- elegir cuándo conviene publicar un evento para desacoplar múltiples servicios frente a enviar un comando directo.

> **Antes de seguir:** Confundir comandos y eventos es el error de diseño más caro en arquitecturas orientadas a mensajes porque acopla al emisor con reglas que no le pertenecen.

> **Problema real:** El servicio de Pedidos publica un mensaje llamado `CrearFacturaYRestarStock`. Meses después, el equipo de Logística necesita reaccionar cuando se vende algo, y el servicio de Pedidos tiene que modificar su propio código para empezar a mandar otro comando más.

> **Modelo mental:** Un **Comando** es dar una orden directa a una persona: «*Juan, envía el correo al cliente 42*» (imperativo, va a un destinatario concreto y puede ser rechazado). Un **Evento** es anunciar un hecho por megafonía: «*El pedido 42 ha sido pagado*» (en pasado, quien necesite actuar —Facturación, Email, Analítica— escucha el anuncio sin que el anunciante sepa quién está oyendo).

#### Cómo funciona

```mermaid
flowchart LR
  Cmd["Comando: CobrarPedido (imperativo)"] -->|"Va a 1 receptor"| Pagos["Servicio de Pagos"]
  Pagos -->|"Si tiene éxito, emite"| Evt["Evento: PedidoPagado (pasado, hecho)"]
  Evt -->|"Múltiples suscriptores"| Fact["Facturación"]
  Evt --> Mail["Notificaciones"]
```

1. **Comandos (imperativos):** Se nombran en infinitivo/imperativo (`EnviarCorreo`, `ReservarStock`), tienen un único consumidor dueño de esa acción y pueden fallar por validación.
2. **Eventos (hechos en pasado):** Se nombran en participio pasado (`PedidoCreado`, `UsuarioRegistrado`), representan algo ya consumado e inmutable y admiten cero o muchos suscriptores independientes.
3. **Regla de oro:** El productor de un **evento** no ordena qué deben hacer los demás; solo informa qué pasó junto a un `eventId` único y `occurredAt`.

#### Glosario del tema
- **Comando:** Mensaje que solicita ejecutar una acción específica en un destinatario concreto y puede ser aceptado o rechazado.
- **Evento de dominio:** Registro inmutable de un hecho de negocio que ya sucedió en el pasado y se anuncia a cualquier consumidor interesado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m0` · Archivo/entorno terminal en `~/labs/mensajeria/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/mensajeria/m0` · Ejecución: `node - << 'EOF'`.

Escribe y ejecuta un pequeño enrutador en Node.js que distinga la estructura de un Comando frente a un Evento de dominio con metadatos obligatorios:

```bash
node - << 'EOF'
const crypto = require('node:crypto');

function crearComando(nombre, destino, payload) {
  return { kind: 'COMMAND', id: crypto.randomUUID(), name: nombre, target: destino, payload };
}

function crearEvento(nombre, agregadoId, payload) {
  return { kind: 'EVENT', eventId: crypto.randomUUID(), type: nombre, occurredAt: new Date().toISOString(), aggregateId: agregadoId, payload };
}

console.log('Comando:', crearComando('CobrarPedido', 'pagos-queue', { pedidoId: 'P-9', monto: 49 }));
console.log('Evento: ', crearEvento('PedidoPagado', 'P-9', { monto: 49, moneda: 'USD' }));
EOF
```

> **Salida esperada:** Imprime ambos objetos JSON mostrando que el comando especifica `target` y verbo imperativo (`CobrarPedido`), mientras el evento lleva `eventId`, `occurredAt` y verbo en pasado (`PedidoPagado`).

> **Trampa común:** Llamar `PedidoCreado` a un mensaje, pero usarlo en realidad como orden imperativa esperando que el receptor «valide y rechace» la creación. Un evento anuncia algo que ya quedó guardado en el emisor.

> **Si algo falla:**
> - **Dudas sobre si un mensaje es comando o evento:** Pregunta: «si nadie escucha este mensaje hoy, ¿la acción original ya ocurrió?». Si la respuesta es sí, es un **evento**; si el trabajo queda sin hacerse, es un **comando**.

> **Dudas frecuentes:**
> - *¿Un consumidor de eventos nunca valida nada?* Valida el formato del mensaje y sus propias reglas locales, pero no puede «deshacer en el pasado» el hecho anunciado; si algo falla en su lado, reintenta, alerta o dispara una acción compensatoria.

#### Ejercicio verificable 3
Dado el par de nombres `EnviarFactura` y `FacturaEnviada`, ¿cuál corresponde a un Comando y cuál a un Evento de dominio?

**Respuesta esperada:** EnviarFactura es un comando y FacturaEnviada es un evento
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu arranque en mensajería verificando estos tres criterios:
1. Identifica un proceso lento en tu API actual (envío de correo, PDF, webhook externo) que debería desacoplarse mediante respuesta `202 Accepted` y cola.
2. Verifica que todo mensaje en cola incluya un identificador único (`id` / `eventId`) y formato serializable explícito.
3. Nombra tus comandos en imperativo (`GenerarReporte`) y tus eventos en pasado (`ReporteGenerado`).

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Prototipo productor-cola-consumidor funcionando con separación clara entre comandos y eventos* en `~/labs/mensajeria/m0`. En el [Módulo 1: RabbitMQ y AMQP](/curso/mensajeria/1) tomarás exactamente esta base para construir **Fundamentos de RabbitMQ: Exchanges, Bindings, colas y ACK manual**.
