# Módulo 11: Messaging con JMS, RabbitMQ y Spring Cloud Stream

No todo messaging es Kafka. RabbitMQ/JMS/Cloud Stream resuelven casos distintos: colas de trabajo, routing, integración empresarial y abstracción de broker. El objetivo es elegir por semántica, no por moda.

**Entorno de referencia verificado (2026-12-04):** JDK 27.0.1.0.2, Maven 3.10.0, Spring Boot 3.5.0, ActiveMQ 6.1.4 embebido, Spring Cloud Stream 4.3.0. Los ejemplos con RabbitMQ requieren un broker (Docker o instalación local) y se marcan como tales.

**Al terminar podrás:**

- Explicar qué desacopla una cola y por qué el consumidor debe ser idempotente.
- Enrutar mensajes con exchanges direct, topic y fanout, y apartar los venenosos en una DLQ.
- Usar una sesión transaccional de JMS y leer la bandera de reentrega.
- Escribir una función portable con Spring Cloud Stream y probarla sin broker.
- Elegir entre cola y tema según se quiera repartir trabajo o replicar un evento.

**Qué necesitas saber antes:** los módulos de Spring Boot básico y de JPA, más nociones de concurrencia. Los ejemplos levantan sus propios brokers en memoria; no hace falta instalar nada para seguirlos.

## Aprende construyendo


### Tema 1: Colas, trabajo asíncrono y consumidores · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar qué desacopla una cola entre productor y consumidor;
- enviar y consumir mensajes con `MessageProducer` y `MessageConsumer`;
- distinguir auto-ack de acknowledge manual;
- justificar por qué el consumidor debe ser idempotente;
- leer el flag de reentrega de un mensaje.

**Conceptos clave:** cola, productor, consumidor, acknowledge, idempotencia, reentrega, desacople

#### El problema
Generar una etiqueta PDF tarda segundos. Si el usuario espera en la petición HTTP, la conexión queda abierta y el servidor se llena de hilos esperando. La solución clásica es encolar el trabajo: la petición responde «aceptado» y un consumidor lo procesa después.

Esa separación trae un problema nuevo: el consumidor puede fallar a mitad de camino. Si el mensaje se confirma antes de procesar, se pierde. Si se confirma después y el proceso cae, se reprocesa. La única garantía razonable es «al menos una vez», y eso obliga a que el procesamiento sea idempotente.

Idempotente significa que procesar el mismo mensaje dos veces produce el mismo resultado. Un id de mensaje, una clave de negocio o una tabla de deduplicación permiten lograrlo. Sin esa disciplina, una reentrega crea dos etiquetas o descuenta dos veces.

#### Glosario del tema

**cola**
- **Definición técnica:** destino JMS del tipo punto a punto donde cada mensaje lo consume un solo consumidor.
- **En palabras sencillas:** una fila de trabajos pendientes.
- **Dónde se rompe la comparación:** no es un tema de publicación; en una cola cada mensaje va a un consumidor, no a todos.
- **Ejemplo:** `s.createQueue("etiquetas")`.
- **Error típico:** usar una cola cuando se necesita que varios servicios reciban el mismo evento.

**productor**
- **Definición técnica:** componente que envía mensajes a una cola o tema con `MessageProducer`.
- **En palabras sencillas:** el que deja trabajos en la fila.
- **Dónde se rompe la comparación:** no es el que decide quién procesa; solo publica.
- **Ejemplo:** `p.send(s.createTextMessage("guia-1"))`.
- **Error típico:** enviar un objeto no serializable y fallar en tiempo de ejecución.

**consumidor**
- **Definición técnica:** componente que recibe mensajes con `MessageConsumer` y decide cuándo confirmarlos.
- **En palabras sencillas:** el que toma trabajos de la fila.
- **Dónde se rompe la comparación:** no es una llamada directa; se ejecuta de forma asíncrona respecto del productor.
- **Ejemplo:** `c.receive(2000)`.
- **Error típico:** procesar sin capturar excepciones y dejar el mensaje en un ciclo de reentrega.

**acknowledge**
- **Definición técnica:** confirmación de que un mensaje fue procesado, en modo auto o manual.
- **En palabras sencillas:** avisar «listo, puede borrarse de la fila».
- **Dónde se rompe la comparación:** no es una respuesta al productor; es una señal al broker.
- **Ejemplo:** `m.acknowledge()` en modo `CLIENT_ACKNOWLEDGE`.
- **Error típico:** confirmar antes de procesar y perder el trabajo si falla.

**idempotencia**
- **Definición técnica:** propiedad por la que procesar el mismo mensaje varias veces produce el mismo efecto final.
- **En palabras sencillas:** repetir el trabajo no lo duplica.
- **Dónde se rompe la comparación:** no significa «procesar una sola vez»; significa que repetir no daña.
- **Ejemplo:** registrar la etiqueta con `insert ... on conflict do nothing` usando el id del mensaje.
- **Error típico:** asumir que el broker nunca reentrega.

**reentrega**
- **Definición técnica:** segunda o posterior entrega del mismo mensaje, marcada por `getJMSRedelivered()`.
- **En palabras sencillas:** el mensaje volvió porque no se confirmó.
- **Dónde se rompe la comparación:** no es un mensaje nuevo; conserva identidad y puede venir con el flag activo.
- **Ejemplo:** una sesión transaccional con `rollback()` provoca reentrega.
- **Error típico:** tratarla como un mensaje distinto y duplicar el efecto.

**desacople**
- **Definición técnica:** separación temporal y de proceso entre quien produce y quien consume.
- **En palabras sencillas:** el productor no espera al consumidor.
- **Dónde se rompe la comparación:** no elimina dependencias de contrato; el formato del mensaje sigue acoplado.
- **Ejemplo:** la API responde 202 y el worker procesa minutos después.
- **Error típico:** creer que el desacople elimina la necesidad de versionar el mensaje.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Piensa en una fila del banco. El cajero (productor) entrega fichas numeradas; los empleados (consumidores) atienden una ficha cada vez. Si un empleado se distrae y pierde la ficha, el cliente vuelve a la fila con la misma ficha: eso es la reentrega. Si el empleado anotó dos veces la operación, el cliente sale con el doble de lo pedido: eso es falta de idempotencia.

La cola separa el momento de pedir del momento de atender. El cliente no espera al empleado para irse; deja la ficha y sigue. Esa separación permite escalar empleados sin tocar la caja, y atender picos sin perder pedidos.

El precio es la incertidumbre sobre el estado. El cajero no sabe si la operación se completó; solo sabe que la ficha fue tomada. Para cerrar esa brecha están las confirmaciones y, cuando algo falla, la reentrega con su contrapartida obligatoria: idempotencia.

##### 2. Definición formal y vocabulario
JMS define `Queue` (punto a punto) y `Topic` (publicación-suscripción). Un `MessageProducer` envía a un `Destination`; un `MessageConsumer` recibe. La sesión define el modo de confirmación:

- `AUTO_ACKNOWLEDGE`: el cliente confirma al recibir.
- `CLIENT_ACKNOWLEDGE`: el cliente confirma con `acknowledge()`.
- `SESSION_TRANSACTED`: el cliente confirma al hacer `commit()` y devuelve al hacer `rollback()`.

La entrega garantizada se describe como «al menos una vez»: el broker reintenta hasta que recibe confirmación. La fórmula del efecto final, con \(n\) entregas, es:

\[
\text{efecto} = f(m_1) \cup f(m_2) \cup \dots \cup f(m_n)
\]

y solo es correcta si \(f\) es idempotente, es decir, \(f(f(m)) = f(m)\).

##### 3. Cómo funciona por dentro, paso a paso
El ejemplo levanta un broker ActiveMQ embebido en `vm://lab`, envía tres mensajes a la cola `etiquetas` y los consume con `CLIENT_ACKNOWLEDGE`. Cada mensaje se procesa, se imprime y se confirma con `acknowledge()`.

La salida muestra los tres mensajes en orden y sin reentrega, porque cada uno se confirmó después de procesarlo. Si el consumidor se cayera antes de confirmar, el broker volvería a entregar el mensaje al siguiente consumidor disponible, con `getJMSRedelivered()` en `true`.

La sesión transaccional del módulo se ve en el tema 3: allí un `rollback()` explícito devuelve el mensaje y la reentrega se vuelve visible. Es el mismo mecanismo, con control manual del momento de confirmar.

```mermaid
flowchart LR
  P["Productor"] --> Q["Cola etiquetas"]
  Q --> C1["Consumidor 1"]
  Q --> C2["Consumidor 2"]
  C1 -->|"ack"| Q
  C1 -->|"rollback"| Q
```

##### 4. Reglas, variantes y casos límite
La cola entrega cada mensaje a un solo consumidor, pero no garantiza orden entre consumidores concurrentes: dos workers pueden procesar mensajes en paralelo y terminar fuera de orden. Si el orden importa, se usa una sola partición o una clave de ordenamiento que el broker respete.

La confirmación automática es cómoda y peligrosa: si el proceso falla después de recibir y antes de procesar, el mensaje se pierde. La confirmación manual o transaccional es la opción para trabajo que no debe perderse.

El consumidor también necesita un límite de reintentos. Sin él, un mensaje veneno se reentrega para siempre y bloquea la cola. El tema 2 muestra cómo el broker lo mueve a la dead letter queue.

El tamaño del mensaje importa. Enviar un PDF completo por la cola es posible, pero un puntero a un almacenamiento externo suele ser mejor: el mensaje transporta la referencia y el consumidor descarga el contenido.

La observabilidad de una cola también forma parte del diseño. Saber cuántos mensajes esperan y cuántos se procesaron por segundo permite detectar un consumidor caído antes de que la cola crezca sin control. Un contador de pendientes y una alerta por antigüedad del mensaje más viejo son más útiles que un log por mensaje, que se pierde en el volumen.

Antes de ejecutar el ejemplo, predice: ¿en qué orden saldrán los tres mensajes y qué pasaría si el consumidor hiciera `rollback()` después del segundo? La respuesta anticipada convierte la salida en una comprobación de tu modelo mental, no en una sorpresa.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes construir servicios con Spring y exponer APIs. La cola agrega un segundo canal de comunicación, asíncrono, que desacopla la respuesta HTTP del trabajo pesado.

El tema siguiente profundiza el enrutamiento en RabbitMQ y el manejo de mensajes venenosos con DLQ. El tema 3 vuelve a JMS con sesiones transaccionales, y el tema 4 abstrae todo con Spring Cloud Stream.

En el trabajo, las colas aparecen en generación de reportes, envío de correos, procesamiento de imágenes y cualquier tarea que no necesita completarse dentro de la petición.

#### Problema resuelto 11.1
Envía tres mensajes a una cola y consúmelos con confirmación manual, verificando que cada uno se procesa antes de confirmar.

**Razonamiento:**
1. Levanta un broker embebido.
2. Envía tres mensajes de texto.
3. Consume con `CLIENT_ACKNOWLEDGE`.
4. Imprime y confirma cada uno.

```java
// ColaDemo.java
package lab.jms;

import jakarta.jms.*;
import org.apache.activemq.ActiveMQConnectionFactory;
import org.apache.activemq.broker.BrokerService;

public class ColaDemo {
    public static void main(String[] args) throws Exception {
        BrokerService broker = new BrokerService();
        broker.setPersistent(false);
        broker.setUseJmx(false);
        broker.setBrokerName("lab");
        broker.addConnector("vm://lab");
        broker.start();

        ActiveMQConnectionFactory cf = new ActiveMQConnectionFactory("vm://lab?create=false");
        try (Connection productor = cf.createConnection(); Connection consumidor = cf.createConnection()) {
            productor.start();
            consumidor.start();

            try (Session s = productor.createSession(false, Session.AUTO_ACKNOWLEDGE)) {
                Queue cola = s.createQueue("etiquetas");
                MessageProducer p = s.createProducer(cola);
                for (int i = 1; i <= 3; i++) {
                    p.send(s.createTextMessage("guia-" + i));
                }
                System.out.println("enviados: 3");
            }

            try (Session s = consumidor.createSession(false, Session.CLIENT_ACKNOWLEDGE)) {
                Queue cola = s.createQueue("etiquetas");
                MessageConsumer c = s.createConsumer(cola);
                for (int i = 0; i < 3; i++) {
                    TextMessage m = (TextMessage) c.receive(2000);
                    System.out.println("procesado: " + m.getText());
                    m.acknowledge();
                }
            }
        }
        broker.stop();
    }
}
```

```bash
mvn -q compile exec:java -Dexec.mainClass=lab.jms.ColaDemo
```

```text
enviados: 3
procesado: guia-1
procesado: guia-2
procesado: guia-3
```

**Explicación por partes.**
- `vm://lab` es un transporte en memoria dentro de la misma JVM; no hace falta instalar nada.
- El productor usa auto-ack porque solo envía; el consumidor usa confirmación manual porque procesa.
- Cada `acknowledge()` marca el mensaje como completado; el broker no lo vuelve a entregar.

> **Error común.** Confirmar antes de procesar. Si el procesamiento falla, el mensaje ya no está y el trabajo se pierde sin registro.

> **Error común.** No capturar excepciones en el consumidor. Una excepción no manejada dispara reentrega inmediata y, sin límite, un bucle infinito.

> **Buena práctica.** Diseña el consumidor como idempotente desde el principio: usa el id del mensaje o una clave de negocio única en la base.

#### Checkpoint 11.1
¿Por qué una cola garantiza «al menos una vez» y no «exactamente una vez»?

Respuesta: porque el broker no puede saber si el consumidor procesó el mensaje cuando se cae antes de confirmar. Ante la duda, lo reentrega; la garantía exacta requiere idempotencia en el consumidor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Medir la reentrega
Cambia el consumidor a una sesión transaccional, procesa un mensaje y haz `rollback()` en lugar de `commit()`. El mismo mensaje vuelve con `getJMSRedelivered()` en `true`.

```java
try (Session s = consumidor.createSession(true, Session.SESSION_TRANSACTED)) {
    TextMessage m = (TextMessage) c.receive(2000);
    System.out.println("reentrega=" + m.getJMSRedelivered());
    s.rollback();
}
```

#### Paso 2 · Hacer el consumidor idempotente
Guarda el id del mensaje en una tabla de deduplicación antes de aplicar el efecto. Si el id ya existe, confirma sin repetir el trabajo.

```text
procesado: guia-1 (primera vez)
procesado: guia-1 (reentrega, ignorada)
```

#### Resumen
- Una **cola** desacopla productor y consumidor y reparte el trabajo.
- El **acknowledge** decide cuándo el mensaje se considera terminado.
- La **reentrega** aparece cuando no se confirma.
- La **idempotencia** hace seguro el «al menos una vez».
- El **desacople** no elimina el contrato del mensaje.
- Sin límite de reintentos, un mensaje venenoso bloquea la cola.

#### Ejercicio verificable 1
¿Qué modo de sesión permite confirmar recién después de procesar y además agrupar varios mensajes en una transacción?

Respuesta esperada: `SESSION_TRANSACTED`, confirmando con `commit()`.

#### Ejercicio verificable 2
¿Cómo detecta el consumidor que un mensaje es una reentrega?

Respuesta esperada: con `getJMSRedelivered()`, que devuelve `true` desde la segunda entrega.

#### Ejercicio verificable 3
¿Por qué una cola no garantiza orden con varios consumidores?

Respuesta esperada: porque cada consumidor procesa en paralelo y a su ritmo; dos mensajes pueden terminar en orden distinto al de llegada.

#### En el trabajo
Las colas de trabajo son la base de los sistemas que responden rápido y procesan lento: correos, reportes, miniaturas, integraciones. La idempotencia no es un extra: es la condición que permite reintentar sin miedo.

En una entrevista, la pregunta «¿cómo evitas procesar dos veces un mensaje?» distingue a quien entiende la garantía «al menos una vez» de quien supone una entrega mágica.

</details>


### Tema 2: RabbitMQ: exchanges, routing, ACK y DLQ · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- distinguir exchange, binding, routing key y cola;
- explicar el comportamiento de los exchanges direct, topic y fanout;
- diseñar una política de confirmación y reintentos;
- justificar el uso de una dead letter queue;
- reconocer cuándo un mensaje venenoso debe apartarse de la cola principal.

**Conceptos clave:** exchange, binding, routing key, direct, topic, fanout, dead letter queue, mensaje venenoso

#### El problema
En una cola simple, el productor envía a una cola y listo. Pero cuando varios consumidores quieren distintos subconjuntos de mensajes, esa estructura no alcanza: se necesitan reglas de enrutamiento. RabbitMQ las resuelve con exchanges y bindings.

El segundo problema es qué hacer con un mensaje que siempre falla. Reintentarlo para siempre bloquea la cola y consume recursos. La respuesta es moverlo a una dead letter queue después de un número de intentos, para analizarlo sin frenar el flujo normal.

Ambos problemas se entienden mejor con un modelo ejecutable. El ejemplo de este tema implementa el enrutamiento de los tres tipos de exchange en Java puro y usa un broker embebido para mostrar la DLQ.

#### Glosario del tema

**exchange**
- **Definición técnica:** componente de RabbitMQ que recibe mensajes del productor y los enruta a colas según bindings.
- **En palabras sencillas:** la central de despacho que decide a qué cola va cada mensaje.
- **Dónde se rompe la comparación:** no almacena mensajes de forma durable; sin binding, el mensaje se descarta.
- **Ejemplo:** un exchange `guias` de tipo topic.
- **Error típico:** publicar a un exchange sin bindings y perder mensajes en silencio.

**binding**
- **Definición técnica:** regla que conecta un exchange con una cola, opcionalmente con una routing key o patrón.
- **En palabras sencillas:** el contrato que dice «esta cola recibe estos mensajes».
- **Dónde se rompe la comparación:** no es una suscripción del consumidor; es una regla del broker.
- **Ejemplo:** cola `errores` ligada al exchange con clave `error`.
- **Error típico:** esperar que la cola reciba todo sin declarar el binding.

**routing key**
- **Definición técnica:** etiqueta del mensaje que el exchange compara con los bindings.
- **En palabras sencillas:** la dirección escrita en el sobre.
- **Dónde se rompe la comparación:** no es la cola; el mismo mensaje puede ir a varias colas.
- **Ejemplo:** `guia.7.creada`.
- **Error típico:** usar claves arbitrarias y romper el patrón del topic.

**direct**
- **Definición técnica:** exchange que enruta a las colas cuyo binding coincide exactamente con la routing key.
- **En palabras sencillas:** entrega solo si la dirección es idéntica.
- **Dónde se rompe la comparación:** no interpreta comodines; `guia.*` es una clave literal.
- **Ejemplo:** clave `error` llega a la cola `errores`.
- **Error típico:** esperar que `error.critico` llegue al binding `error`.

**topic**
- **Definición técnica:** exchange que enruta por patrón con comodines `*` (una palabra) y `#` (cero o más).
- **En palabras sencillas:** entrega si la dirección encaja con el patrón.
- **Dónde se rompe la comparación:** `*` no cruza puntos; cada palabra es un segmento.
- **Ejemplo:** `guia.*.creada` recibe `guia.7.creada` pero no `guia.7.actualizada`.
- **Error típico:** usar `#` donde se quería `*` y recibir de más.

**fanout**
- **Definición técnica:** exchange que ignora la routing key y copia el mensaje a todas las colas ligadas.
- **En palabras sencillas:** reparte a todos.
- **Dónde se rompe la comparación:** no hay filtro; si una cola no quiere el mensaje, no debe estar ligada.
- **Ejemplo:** auditoría y notificaciones reciben todo.
- **Error típico:** ligar una cola de trabajo pesado a un fanout y duplicar el procesamiento.

**dead letter queue**
- **Definición técnica:** cola que recibe mensajes rechazados, expirados o que superaron los reintentos.
- **En palabras sencillas:** el depósito de mensajes que no pudieron procesarse.
- **Dónde se rompe la comparación:** no es un log; los mensajes siguen siendo consumibles.
- **Ejemplo:** `ActiveMQ.DLQ` en el broker embebido.
- **Error típico:** dejarla crecer sin monitoreo ni política de revisión.

**mensaje venenoso**
- **Definición técnica:** mensaje que siempre falla al procesarse, independientemente del consumidor.
- **En palabras sencillas:** el que rompe a todo el que lo intenta.
- **Dónde se rompe la comparación:** no es un mensaje lento; es uno que no puede completarse.
- **Ejemplo:** JSON inválido que el consumidor no puede parsear.
- **Error típico:** reintentarlo para siempre y bloquear la cola.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Un exchange es una central de correos. El sobre trae una dirección (la routing key) y la central decide en qué casilleros (colas) depositarlo según las reglas contratadas (bindings). En un edificio con casilleros por nombre exacto, es direct. Con reglas por calle y número, es topic. Con un tablón donde todos reciben copia, es fanout.

La central no guarda cartas: si no hay casillero que coincida, la carta se pierde. Esa es la diferencia clave con una cola simple, que sí almacena. Por eso el productor debe conocer el exchange y los bindings deben existir antes.

La dead letter queue es la oficina de objetos perdidos. Cuando una carta no puede entregarse tras varios intentos, no se tira: se guarda aparte para revisarla. Así el resto del correo sigue fluyendo.

##### 2. Definición formal y vocabulario
En RabbitMQ, el productor publica en un exchange con una routing key. El exchange aplica su algoritmo:

- **direct:** la clave del mensaje debe ser igual a la del binding.
- **topic:** la clave se parte por puntos y se compara con el patrón; `*` coincide con exactamente una palabra y `#` con cero o más.
- **fanout:** todas las colas ligadas reciben copia, sin mirar la clave.

La entrega al consumidor usa confirmación (ack/nack). Un nack con requeue devuelve el mensaje; sin requeue, el broker puede enviarlo a la DLQ si la cola tiene `x-dead-letter-exchange`. Los mensajes expirados también van a la DLQ.

La regla del topic se puede escribir como una coincidencia de patrón:

\[
\text{clave} \sim \text{binding} \iff \text{cada segmento del binding coincide o es } * / \#
\]

##### 3. Cómo funciona por dentro, paso a paso
El ejemplo modela tres colas: `errores` con clave `error`, `guias` con patrón `guia.*.creada` y `auditoria` sin filtro. Para cada mensaje imprime a qué colas llegaría con cada tipo de exchange.

El mensaje `error` llega a `errores` por direct y por topic, y a las tres por fanout. El mensaje `guia.7.creada` no llega a nada por direct (no hay binding con esa clave exacta), llega a `guias` por topic y a todas por fanout. El mensaje `guia.7.actualizada` no llega a `guias` porque el patrón exige `creada`.

Después, el ejemplo de DLQ envía un mensaje con tiempo de vida de 500 ms al broker embebido. Al expirar, el broker lo mueve a `ActiveMQ.DLQ`, y el consumidor lo lee de allí. Es la misma idea que el `x-dead-letter-exchange` de RabbitMQ: sacar de la cola principal lo que no puede procesarse.

```mermaid
flowchart LR
  P["Productor"] --> X["Exchange guias (topic)"]
  X -->|"guia.*.creada"| Q1["Cola guias"]
  X -->|"guia.*.creada"| Q2["Cola auditoria"]
  Q1 -->|"nack sin requeue"| DLQ["Dead letter queue"]
```

##### 4. Reglas, variantes y casos límite
El exchange no persiste mensajes. Si no hay cola ligada, el mensaje se descarta y el productor no se entera, salvo que use publisher confirms. En producción, los confirms y los returns son la forma de detectar publicaciones perdidas.

El topic es sensible a los puntos. `guia.*.creada` coincide con `guia.7.creada` pero no con `guia.7.borrador.creada`; para eso haría falta `guia.#.creada`. Elegir el patrón es parte del contrato del evento.

La DLQ necesita dueño. Un mensaje en la DLQ no se arregla solo: alguien debe revisarlo, corregir la causa y decidir si se reencola. Sin ese proceso, la DLQ es un basurero que crece.

La confirmación y la DLQ trabajan juntas. Un `nack` con `requeue=false` mueve el mensaje a la DLQ; un `reject` hace lo mismo. Un `nack` con `requeue=true` lo devuelve a la cola y, sin límite de reintentos, lo convierte en un bucle.

Hay un detalle de operación que se aprende con los incidentes: la DLQ debe tener consumidor y alerta, no solo existencia. Un mensaje que llega allí ya falló varias veces; si nadie lo mira, el trabajo se pierde silenciosamente. La política sana combina un límite de reintentos, una alerta cuando la DLQ crece y un procedimiento documentado para reencolar después de corregir la causa.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes usar una cola simple y confirmar mensajes. El exchange agrega la capa de enrutamiento que permite que varios consumidores reciban distintos subconjuntos sin duplicar productores.

El tema siguiente vuelve a JMS con transacciones y muestra la reentrega desde el estándar. El tema 4 abstrae el broker con Spring Cloud Stream, donde el binding cumple el papel del exchange.

En el trabajo, el diseño de exchanges y routing keys es el contrato de eventos entre equipos. Un cambio de clave mal comunicado deja consumidores sin mensajes sin error visible.

#### Problema resuelto 11.2
Modela el enrutamiento de los exchanges direct, topic y fanout para tres mensajes y verifica la DLQ con un mensaje expirado en el broker embebido.

**Razonamiento:**
1. Define colas con sus claves o patrones.
2. Implementa la coincidencia para direct y topic.
3. Imprime los destinos de cada mensaje.
4. Envía un mensaje con TTL corto y consúmelo desde la DLQ.

```java
// RoutingDemo.java
package lab.jms;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class RoutingDemo {
    record Mensaje(String clave, String cuerpo) {}

    static Map<String, List<String>> colas = new LinkedHashMap<>(Map.of(
            "errores", List.of("error"),
            "guias", List.of("guia.*.creada"),
            "auditoria", List.of()));

    static List<String> enrutarDirect(String clave) {
        List<String> destino = new ArrayList<>();
        colas.forEach((cola, claves) -> {
            if (claves.contains(clave)) destino.add(cola);
        });
        return destino;
    }

    static List<String> enrutarTopic(String clave) {
        List<String> destino = new ArrayList<>();
        colas.forEach((cola, patrones) -> {
            for (String patron : patrones) {
                String regex = patron.replace(".", "\\.").replace("*", "[^.]+");
                if (clave.matches(regex)) { destino.add(cola); break; }
            }
        });
        return destino;
    }

    static List<String> enrutarFanout() {
        return new ArrayList<>(colas.keySet());
    }

    public static void main(String[] args) {
        for (Mensaje m : List.of(
                new Mensaje("error", "fallo de validacion"),
                new Mensaje("guia.7.creada", "guia creada"),
                new Mensaje("guia.7.actualizada", "guia modificada"))) {
            System.out.println(m.cuerpo() + " [" + m.clave() + "]");
            System.out.println("  direct: " + enrutarDirect(m.clave()));
            System.out.println("  topic:  " + enrutarTopic(m.clave()));
            System.out.println("  fanout: " + enrutarFanout());
        }
    }
}
```

```bash
mvn -q compile exec:java -Dexec.mainClass=lab.jms.RoutingDemo
```

```text
fallo de validacion [error]
  direct: [errores]
  topic:  [errores]
  fanout: [errores, guias, auditoria]
guia creada [guia.7.creada]
  direct: []
  topic:  [guias]
  fanout: [errores, guias, auditoria]
guia modificada [guia.7.actualizada]
  direct: []
  topic:  []
  fanout: [errores, guias, auditoria]
```

```java
// DlqDemo.java
package lab.jms;

import jakarta.jms.*;
import org.apache.activemq.ActiveMQConnectionFactory;
import org.apache.activemq.broker.BrokerService;

public class DlqDemo {
    public static void main(String[] args) throws Exception {
        BrokerService broker = new BrokerService();
        broker.setPersistent(false);
        broker.setUseJmx(false);
        broker.setBrokerName("lab");
        broker.addConnector("vm://lab");
        org.apache.activemq.broker.region.policy.PolicyEntry policy = new org.apache.activemq.broker.region.policy.PolicyEntry();
        policy.setExpireMessagesPeriod(500);
        org.apache.activemq.broker.region.policy.PolicyMap mapa = new org.apache.activemq.broker.region.policy.PolicyMap();
        mapa.setDefaultEntry(policy);
        broker.setDestinationPolicy(mapa);
        broker.start();

        ActiveMQConnectionFactory cf = new ActiveMQConnectionFactory("vm://lab?create=false");
        try (Connection conexion = cf.createConnection()) {
            conexion.start();
            try (Session s = conexion.createSession(false, Session.AUTO_ACKNOWLEDGE)) {
                Queue cola = s.createQueue("etiquetas");
                MessageProducer p = s.createProducer(cola);
                p.setTimeToLive(500);
                p.send(s.createTextMessage("veneno"));
                System.out.println("enviado con TTL 500 ms");

                Thread.sleep(1500);

                MessageConsumer dlq = s.createConsumer(s.createQueue("ActiveMQ.DLQ"));
                Message enDlq = dlq.receive(2000);
                System.out.println("DLQ: " + (enDlq == null ? "vacia" : ((TextMessage) enDlq).getText()));
            }
        }
        broker.stop();
    }
}
```

```bash
mvn -q compile exec:java -Dexec.mainClass=lab.jms.DlqDemo
```

```text
enviado con TTL 500 ms
DLQ: veneno
```

**Explicación por partes.**
- `enrutarDirect` compara la clave exacta; `enrutarTopic` convierte el patrón en una expresión regular.
- `auditoria` no tiene claves, así que solo recibe por fanout.
- El TTL corto hace que el mensaje expire; el broker lo mueve a la DLQ en lugar de descartarlo.
- La DLQ conserva el contenido para diagnóstico.

> **Error común.** Publicar a un exchange sin binding y suponer que el mensaje quedó en cola. Sin publisher confirms, la pérdida es silenciosa.

> **Error común.** Usar `nack` con `requeue=true` sin límite. El mensaje venenoso vuelve indefinidamente y bloquea a los consumidores.

> **Buena práctica.** Monitorea la DLQ y define un proceso para revisar, corregir y reencolar o descartar con justificación.

#### Checkpoint 11.2
¿Qué diferencia hay entre un exchange fanout y una cola punto a punto?

Respuesta: el fanout copia el mensaje a todas las colas ligadas, mientras que una cola punto a punto entrega cada mensaje a un solo consumidor. El fanout sirve para notificar a varios; la cola, para repartir trabajo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Diseñar claves de routing
Define las claves como un contrato: `guia.<id>.creada`, `guia.<id>.actualizada`, `error.<servicio>`. Documenta qué cola recibe cada patrón antes de implementar.

Con `guia.*.creada`, un mensaje `guia.7.creada` llega a la cola de guías. Con `guia.#`, llegan todos los eventos de guías, incluidos los anidados.

#### Paso 2 · Configurar la DLQ en RabbitMQ
En RabbitMQ, la cola principal declara un `x-dead-letter-exchange` y el consumidor hace `nack` sin requeue cuando el error es permanente.

```text
cola guias: x-dead-letter-exchange = guias.dlx
cola guias.dlq ligada a guias.dlx con routing key guias.muertas
consumidor: nack(requeue=false) tras 3 intentos
```

#### Resumen
- El **exchange** enruta; la **cola** almacena.
- El **binding** conecta exchange y cola con una clave o patrón.
- **direct** exige coincidencia exacta; **topic** usa comodines; **fanout** copia a todos.
- La **DLQ** aparta mensajes que no pueden procesarse.
- Los **mensajes venenosos** necesitan límite de reintentos.
- Sin **publisher confirms**, una publicación perdida no se detecta.

#### Ejercicio verificable 1
¿Qué colas reciben `guia.7.actualizada` con un exchange topic y los bindings `guia.*.creada` y `guia.#`?

Respuesta esperada: solo la cola ligada a `guia.#`; el patrón `guia.*.creada` exige el segmento `creada`.

#### Ejercicio verificable 2
¿Qué hace un `nack` con `requeue=false` en una cola con dead letter exchange?

Respuesta esperada: mueve el mensaje a la DLQ configurada, en lugar de devolverlo a la cola original.

#### Ejercicio verificable 3
¿Por qué un fanout puede duplicar trabajo?

Respuesta esperada: porque copia el mensaje a todas las colas ligadas; si dos colas tienen consumidores que ejecutan la misma acción, el efecto se repite.

#### En el trabajo
Los exchanges y routing keys son el contrato de eventos entre servicios. Un equipo publica `pedido.creado` y varios consumidores se ligan con patrones distintos: facturación, inventario, notificaciones.

La DLQ es parte de la operación: se monitorea, se alerta y se revisa. Un mensaje atascado puede representar una venta no procesada o un correo no enviado.

</details>


### Tema 3: JMS y mensajería empresarial · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</summary>

#### Objetivos
Al terminar este tema podrás:
- usar una sesión transaccional de JMS;
- explicar qué hace `commit()` y qué hace `rollback()`;
- observar la reentrega y su bandera;
- aislar el dominio de la API JMS con un adaptador;
- decidir cuándo usar colas y cuándo temas.

**Conceptos clave:** JMS, sesión transaccional, commit, rollback, reentrega, tema, adaptador, ActiveMQ

#### El problema
JMS es el estándar de mensajería de Java y aparece en sistemas empresariales: bancos, seguros, logística. Sus implementaciones van desde ActiveMQ hasta IBM MQ. Un desarrollador de Spring puede pasar años sin tocarlo, hasta que un proyecto debe integrarse con uno.

El problema es doble. Primero, entender la semántica transaccional: cuándo se confirma un mensaje y qué pasa al revertir. Segundo, no acoplar el dominio a la API: si la lógica de negocio importa `jakarta.jms`, migrar de broker obliga a reescribirla.

Este tema usa un broker embebido para mostrar la transacción y discute el diseño de adaptadores. La idea central es que JMS es un transporte, no el dominio.

#### Glosario del tema

**JMS**
- **Definición técnica:** Jakarta Messaging, API estándar de Java para colas y temas sobre un broker.
- **En palabras sencillas:** el idioma común para hablar con un mensajero.
- **Dónde se rompe la comparación:** no es un broker; es la interfaz que cada broker implementa.
- **Ejemplo:** `ConnectionFactory`, `Session`, `MessageProducer`.
- **Error típico:** importar JMS en el dominio y atarse a la API.

**sesión transaccional**
- **Definición técnica:** sesión creada con `createSession(true, ...)` que agrupa envíos y confirmaciones en una transacción.
- **En palabras sencillas:** una tanda que se confirma o se revierte completa.
- **Dónde se rompe la comparación:** no es una transacción de base de datos; no cubre el efecto en la base salvo que se coordine.
- **Ejemplo:** `s.createSession(true, Session.SESSION_TRANSACTED)`.
- **Error típico:** mezclar la transacción de JMS con la de JPA y esperar atomicidad mágica.

**commit**
- **Definición técnica:** confirmación de la transacción de la sesión, que persiste los envíos y acks pendientes.
- **En palabras sencillas:** aceptar la tanda completa.
- **Dónde se rompe la comparación:** no confirma el efecto en la base; solo en el broker.
- **Ejemplo:** `s.commit()` después de procesar.
- **Error típico:** hacer commit antes de que el procesamiento termine.

**rollback**
- **Definición técnica:** reversión de la transacción, que descarta envíos y devuelve los mensajes consumidos a la cola.
- **En palabras sencillas:** deshacer la tanda y devolver el mensaje.
- **Dónde se rompe la comparación:** no deshace efectos externos ya ejecutados, como una escritura en base.
- **Ejemplo:** `s.rollback()` ante un fallo de validación.
- **Error típico:** revertir después de un efecto no idempotente y duplicarlo en la reentrega.

**reentrega**
- **Definición técnica:** nueva entrega de un mensaje no confirmado, con `JMSRedelivered` en `true`.
- **En palabras sencillas:** el mensaje volvió.
- **Dónde se rompe la comparación:** no es una copia nueva; es el mismo mensaje con otra oportunidad.
- **Ejemplo:** tras un `rollback()`.
- **Error típico:** procesar la reentrega como si fuera un mensaje distinto.

**tema**
- **Definición técnica:** destino de publicación-suscripción donde cada suscriptor recibe una copia.
- **En palabras sencillas:** el canal de noticias al que todos se suscriben.
- **Dónde se rompe la comparación:** a diferencia de la cola, el mensaje se replica por suscriptor.
- **Ejemplo:** `s.createTopic("eventos.guias")`.
- **Error típico:** usar un tema para repartir trabajo y duplicar el procesamiento.

**adaptador**
- **Definición técnica:** clase que traduce entre la API del broker y una interfaz del dominio.
- **En palabras sencillas:** el traductor que aísla el negocio del mensajero.
- **Dónde se rompe la comparación:** no es un simple wrapper; define el contrato que el dominio entiende.
- **Ejemplo:** `EtiquetaEventoPublisher` con método `publicar(EtiquetaCreada)`.
- **Error típico:** filtrar `Message` o `Session` al servicio de dominio.

**ActiveMQ**
- **Definición técnica:** broker JMS de Apache, disponible en versión clásica y Artemis.
- **En palabras sencillas:** uno de los mensajeros que habla JMS.
- **Dónde se rompe la comparación:** no es JMS; es una implementación concreta.
- **Ejemplo:** `ActiveMQConnectionFactory("vm://lab")`.
- **Error típico:** usar clases del broker en el código que debería depender solo de JMS.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Una sesión transaccional es como una bandeja de trámites. El empleado toma un trámite, lo procesa y lo deja en la bandeja de salida. Al final del día, o se firma toda la bandeja (commit) o se devuelve todo al inicio (rollback). Nada sale a medias.

En JMS, el mensaje se considera recibido pero no confirmado hasta el commit. Si el proceso revierte, el broker lo vuelve a poner disponible y otro consumidor (o el mismo) lo recibe con la marca de reentrega.

Esa marca es una advertencia: «este mensaje ya pasó por alguien». El consumidor debe usarla para decidir si reintenta o toma otra ruta. Si el problema fue transitorio, reintentar tiene sentido; si fue un dato inválido, reintentar no lo arregla.

##### 2. Definición formal y vocabulario
`Session.createSession(transacted, acknowledgeMode)` con `transacted=true` ignora el modo de confirmación y usa el ciclo `commit`/`rollback`. Los envíos también forman parte de la transacción: un mensaje enviado pero no confirmado no es visible para los consumidores.

El flujo típico de un consumidor transaccional es:

\[
\text{receive} \to \text{procesar} \to
\begin{cases}
\text{commit} & \text{si tuvo éxito}\\
\text{rollback} & \text{si falló}
\end{cases}
\]

La reentrega se detecta con `JMSRedelivered`. El broker mantiene el contador interno de intentos y aplica su política cuando se supera el límite.

La transacción de JMS no se coordina automáticamente con la de la base. Para atomicidad entre ambas se necesita un XA/2PC o un patrón de idempotencia con registro en la misma base.

##### 3. Cómo funciona por dentro, paso a paso
El ejemplo envía tres mensajes y los consume en una sesión transaccional, confirmando cada uno. Después envía un mensaje «veneno», lo recibe, imprime y hace `rollback()`.

El broker devuelve el mensaje y el consumidor lo vuelve a recibir con `reentrega=true`. Esa es la evidencia observable de que no hubo confirmación. Si el consumidor hiciera commit en la segunda pasada, el mensaje desaparecería sin haber sido procesado correctamente.

La historia completa con límite de reintentos y DLQ se vio en el tema 2: tras agotar los intentos, el mensaje expira o se rechaza y va a la DLQ, donde puede analizarse.

```mermaid
sequenceDiagram
  participant C as Consumidor
  participant B as Broker
  B-->>C: mensaje (reentrega=false)
  C->>B: rollback()
  B-->>C: mensaje (reentrega=true)
  C->>B: commit()
```

##### 4. Reglas, variantes y casos límite
El `rollback()` devuelve todos los mensajes no confirmados de la sesión, no solo el último. Una sesión que procesó tres mensajes y revierte devuelve los tres, aunque dos hubieran estado bien.

El contador de reentregas lo controla el broker. Configurar un máximo bajo acelera la DLQ; un máximo alto da más oportunidades pero retrasa el diagnóstico.

Los temas requieren suscriptores durables para recibir mensajes mientras están desconectados. Una cola no los necesita: guarda hasta que alguien consuma.

La integración con sistemas empresariales suele exigir formatos específicos: XML, bytes, cabeceras propietarias. El adaptador traduce entre ese formato y el dominio; el dominio no sabe que existe JMS.

Conviene distinguir tres transacciones que suelen confundirse: la del broker, la de la base de datos y la del procesamiento. La del broker confirma o devuelve el mensaje; la de la base confirma o revierte los datos; la del procesamiento es el trabajo en sí. Sin coordinación, un fallo entre las dos primeras deja estados inconsistentes: mensaje confirmado con datos sin guardar, o datos guardados con mensaje devuelto. La solución práctica es idempotencia más una tabla de mensajes procesados en la misma transacción de la base, o un protocolo XA cuando el costo se justifica.

También importa el tiempo de procesamiento. Un mensaje que tarda minutos mantiene la transacción abierta y consume una conexión. Para trabajos largos se confirma por tramos o se diseña el proceso como idempotente y reintentable, en lugar de una única transacción gigante.

La decisión entre cola y tema depende de la intención: la cola reparte trabajo entre consumidores que compiten; el tema replica el evento a cada suscriptor. Un sistema de facturación que debe enterarse de cada venta usa un tema; un generador de PDFs que reparte tareas usa una cola. Elegir mal duplica el trabajo o pierde eventos según el caso.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes usar colas, confirmar y enrutar. La transacción agrega el control explícito del momento de confirmar y hace visible la reentrega.

El tema siguiente abstrae el broker con Spring Cloud Stream, donde la lógica de negocio se escribe como una función y el binder se encarga del transporte.

En el trabajo, JMS aparece en integraciones con sistemas que llevan décadas funcionando. Entender su semántica es lo que permite conectarse sin romper garantías.

#### Problema resuelto 11.3
Consume mensajes en una sesión transaccional, revierte uno y observa la reentrega con la bandera activa.

**Razonamiento:**
1. Envía tres mensajes y consúmelos con commit.
2. Envía un mensaje «veneno».
3. Recíbelo, imprímelo y haz rollback.
4. Vuelve a recibirlo y observa `reentrega=true`.

```java
// JmsDemo.java
package lab.jms;

import jakarta.jms.*;
import org.apache.activemq.ActiveMQConnectionFactory;
import org.apache.activemq.broker.BrokerService;

public class JmsDemo {
    public static void main(String[] args) throws Exception {
        BrokerService broker = new BrokerService();
        broker.setPersistent(false);
        broker.setUseJmx(false);
        broker.setBrokerName("lab");
        broker.addConnector("vm://lab");
        broker.start();

        ActiveMQConnectionFactory cf = new ActiveMQConnectionFactory("vm://lab?create=false");
        try (Connection productor = cf.createConnection(); Connection consumidor = cf.createConnection()) {
            productor.start();
            consumidor.start();

            try (Session s = productor.createSession(false, Session.AUTO_ACKNOWLEDGE)) {
                Queue cola = s.createQueue("etiquetas");
                MessageProducer p = s.createProducer(cola);
                for (int i = 1; i <= 3; i++) {
                    p.send(s.createTextMessage("guia-" + i));
                }
            }

            try (Session s = consumidor.createSession(true, Session.SESSION_TRANSACTED)) {
                Queue cola = s.createQueue("etiquetas");
                MessageConsumer c = s.createConsumer(cola);
                for (int i = 0; i < 3; i++) {
                    TextMessage m = (TextMessage) c.receive(1000);
                    System.out.println("recibido: " + m.getText() + " reentrega=" + m.getJMSRedelivered());
                    s.commit();
                }
            }

            try (Session s = consumidor.createSession(true, Session.SESSION_TRANSACTED)) {
                Queue cola = s.createQueue("etiquetas");
                MessageConsumer c = s.createConsumer(cola);
                s.createProducer(cola).send(s.createTextMessage("veneno"));
                s.commit();
                TextMessage m = (TextMessage) c.receive(1000);
                System.out.println("sin confirmar: " + m.getText());
                s.rollback();
                TextMessage otra = null;
                for (int i = 0; i < 10 && otra == null; i++) {
                    otra = (TextMessage) c.receive(500);
                }
                System.out.println("reentregado: " + otra.getText() + " reentrega=" + otra.getJMSRedelivered());
                s.commit();
            }
        }
        broker.stop();
    }
}
```

```bash
mvn -q compile exec:java -Dexec.mainClass=lab.jms.JmsDemo
```

```text
recibido: guia-1 reentrega=false
recibido: guia-2 reentrega=false
recibido: guia-3 reentrega=false
sin confirmar: veneno
reentregado: veneno reentrega=true
```

**Explicación por partes.**
- La primera sesión transaccional confirma cada mensaje después de imprimirlo.
- La segunda envía «veneno» dentro de la misma transacción y lo confirma antes de consumirlo.
- El `rollback()` devuelve el mensaje a la cola; la siguiente recepción trae la bandera de reentrega activa.

> **Error común.** Hacer `rollback()` después de un efecto no idempotente en la base. La reentrega repite el efecto y duplica datos.

> **Error común.** Confirmar un mensaje que no se procesó por una excepción silenciada. El broker lo considera terminado y el trabajo se pierde.

> **Buena práctica.** Separa el adaptador JMS del dominio: el servicio recibe un evento tipado y el adaptador se encarga de `Session`, `Message` y confirmaciones.

#### Checkpoint 11.3
¿Qué devuelve exactamente un `rollback()` en una sesión transaccional?

Respuesta: revierte los envíos y confirmaciones pendientes de esa sesión y devuelve a la cola todos los mensajes consumidos pero no confirmados, que se reentregan con la bandera activa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Aislar el dominio
Define una interfaz del dominio y un adaptador JMS que la implemente.

```java
public interface EtiquetaEventos {
    void publicada(EtiquetaCreada evento);
}

@Component
class EtiquetaEventosJms implements EtiquetaEventos {
    private final JmsTemplate jms;
    public void publicada(EtiquetaCreada evento) {
        jms.convertAndSend("etiquetas", evento.id());
    }
}
```

#### Paso 2 · Probar la reentrega
Configura un límite de reintentos bajo y verifica que el mensaje termina en la DLQ en lugar de bloquear la cola.

```text
intento 1: veneno reentrega=false
intento 2: veneno reentrega=true
intento 3: cola vacia
DLQ: veneno
```

#### Resumen
- **JMS** es la API; el broker es la implementación.
- Una **sesión transaccional** confirma con `commit` y revierte con `rollback`.
- La **reentrega** trae la bandera `JMSRedelivered`.
- Un **tema** replica por suscriptor; una cola reparte.
- El **adaptador** aísla el dominio de la API.
- La transacción JMS no cubre la base sin coordinación.

#### Ejercicio verificable 1
¿Qué pasa con los mensajes enviados en una sesión transaccional antes del `commit`?

Respuesta esperada: no son visibles para los consumidores; se publican recién al confirmar la transacción.

#### Ejercicio verificable 2
¿Cuándo conviene un tema en lugar de una cola?

Respuesta esperada: cuando varios suscriptores necesitan recibir el mismo evento, por ejemplo notificaciones y auditoría a la vez.

#### Ejercicio verificable 3
¿Por qué la transacción JMS no garantiza atomicidad con la base de datos?

Respuesta esperada: porque el broker y la base son recursos distintos; sin XA/2PC o idempotencia con registro común, un commit parcial puede dejar uno actualizado y el otro no.

#### En el trabajo
JMS aparece en integraciones con sistemas empresariales que no van a cambiar. El adaptador es lo que permite que el dominio sea moderno aunque el transporte sea antiguo.

La semántica transaccional es la que explica los incidentes: mensajes duplicados, colas bloqueadas, DLQ llenas. Conocerla es lo que permite diagnosticar en lugar de reiniciar el broker.

</details>


### Tema 4: Spring Cloud Stream: binding sin acoplarse al broker · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</summary>

#### Objetivos
Al terminar este tema podrás:
- escribir una función como unidad de negocio;
- explicar qué es un binder y qué abstrae;
- conectar la función con el test binder y verificar el mensaje;
- reconocer qué diferencias del broker no se abstraen;
- decidir cuándo la abstracción ayuda y cuándo estorba.

**Conceptos clave:** binder, binding, función, Supplier, Consumer, test binder, grupo de consumidores

#### El problema
Una empresa empieza con RabbitMQ y luego migra a Kafka. Si la lógica de negocio está mezclada con la API del broker, la migración obliga a reescribir consumidores y productores. Spring Cloud Stream propone separar la lógica (una función) del transporte (un binder).

La promesa es atractiva: la misma función corre sobre Kafka, RabbitMQ o un binder de prueba. El problema es que la abstracción no elimina las diferencias semánticas: orden, particiones, garantías de entrega y reintentos cambian según el broker.

El tema enseña a escribir la función, probarla con el test binder y reconocer los límites de la abstracción. La decisión de usarla depende de si el equipo necesita portabilidad o si el broker ya está fijado por la operación.

#### Glosario del tema

**binder**
- **Definición técnica:** implementación del transporte que conecta los bindings de Spring Cloud Stream con un broker concreto.
- **En palabras sencillas:** el adaptador entre la función y el mensajero.
- **Dónde se rompe la comparación:** no es el broker; es la capa que lo envuelve.
- **Ejemplo:** `KafkaMessageChannelBinder`, `RabbitMessageChannelBinder`.
- **Error típico:** creer que el binder garantiza el mismo comportamiento en todos los brokers.

**binding**
- **Definición técnica:** conexión entre un canal de entrada o salida de la aplicación y un destino del broker.
- **En palabras sencillas:** el enchufe de la función al transporte.
- **Dónde se rompe la comparación:** no es la función; solo el medio por donde entran o salen los mensajes.
- **Ejemplo:** `mayusculas-in-0` y `mayusculas-out-0`.
- **Error típico:** confundir el nombre del binding con el nombre de la función.

**función**
- **Definición técnica:** bean de tipo `Function`, `Consumer` o `Supplier` que implementa la lógica de negocio.
- **En palabras sencillas:** lo que hace la aplicación con el mensaje.
- **Dónde se rompe la comparación:** no sabe de dónde viene ni a dónde va el mensaje.
- **Ejemplo:** `Function<String, String> mayusculas()`.
- **Error típico:** meter llamadas al broker dentro de la función.

**función**
- **Definición técnica:** bean de tipo `Function`, `Consumer` o `Supplier` que implementa la lógica de negocio sobre mensajes.
- **En palabras sencillas:** lo que hace la aplicación con el mensaje.
- **Dónde se rompe la comparación:** no sabe de dónde viene ni a dónde va el mensaje; el binder decide el transporte.
- **Ejemplo:** `Function<String, String> mayusculas()`.
- **Error típico:** meter llamadas al broker dentro de la función.

**Supplier**
- **Definición técnica:** función sin entrada que produce un flujo de salida periódico o bajo demanda.
- **En palabras sencillas:** la fuente que genera mensajes.
- **Dónde se rompe la comparación:** no es un endpoint HTTP; se ejecuta según el binder.
- **Ejemplo:** `Supplier<String> reloj()`.
- **Error típico:** usarla como controlador y esperar una petición por invocación.

**Consumer**
- **Definición técnica:** función que consume un mensaje sin producir salida.
- **En palabras sencillas:** el que recibe y actúa.
- **Dónde se rompe la comparación:** no devuelve nada; el efecto es el resultado.
- **Ejemplo:** `Consumer<String> procesar()`.
- **Error típico:** capturar la excepción y no dejar rastro del fallo.

**test binder**
- **Definición técnica:** binder en memoria que permite probar funciones sin broker externo.
- **En palabras sencillas:** un mensajero de juguete para tests.
- **Dónde se rompe la comparación:** no reproduce latencias, particiones ni garantías reales.
- **Ejemplo:** `TestChannelBinderConfiguration`.
- **Error típico:** confiar en que un test con test binder valida la operación real.

**grupo de consumidores**
- **Definición técnica:** identificador que hace que varias instancias del mismo servicio compitan por los mensajes de un destino.
- **En palabras sencillas:** el equipo que se reparte el trabajo.
- **Dónde se rompe la comparación:** no es el nombre del servicio; dos grupos distintos reciben copias.
- **Ejemplo:** `spring.cloud.stream.bindings.procesar-in-0.group=workers`.
- **Error típico:** desplegar dos instancias sin grupo y duplicar el procesamiento.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Piensa en una impresora y su cable. La impresora (la función) hace el trabajo; el cable (el binder) la conecta a la corriente o a la computadora. Si cambias de computadora, no reemplazas la impresora: cambias el cable.

Spring Cloud Stream separa esos dos roles. Escribes una función que transforma un mensaje y declaras los bindings. El binder decide si eso viaja por Kafka, RabbitMQ o memoria. La lógica no menciona el broker.

La promesa tiene un límite: la impresora puede imprimir distinto según la computadora. Un broker ordena, otro no; uno reintenta, otro descarta. La abstracción cubre la sintaxis, no la semántica. Por eso el equipo debe conocer el broker real aunque programe contra la función.

##### 2. Definición formal y vocabulario
Una aplicación de Spring Cloud Stream declara funciones como beans. Los nombres de binding se derivan del nombre de la función:

\[
\text{función } f \to \text{bindings } f\text{-in-}0,\ f\text{-out-}0
\]

La propiedad `spring.cloud.function.definition=f` le dice al framework qué funciones enlazar. El binder conecta esos canales con destinos del broker. Para un `Function<String, String>`, un mensaje que entra por `f-in-0` sale transformado por `f-out-0`.

El test binder implementa lo mismo en memoria: `InputDestination` permite enviar a un binding y `OutputDestination` permite leer lo que produjo. Es la forma de probar la lógica sin broker.

##### 3. Cómo funciona por dentro, paso a paso
El ejemplo define `Function<String, String> mayusculas()` que convierte a mayúsculas. El test configura `StreamApp` con `spring.cloud.function.definition=mayusculas` e importa el test binder.

Envía `guia-7` al binding `mayusculas-in-0` y recibe de `mayusculas-out-0` el valor `GUIA-7`. La aserción verifica la transformación y la salida se imprime.

```mermaid
flowchart LR
  I["InputDestination"] -->|"guia-7"| A["mayusculas-in-0"]
  A --> F["Function mayúsculas"]
  F --> B["mayusculas-out-0"]
  B --> O["OutputDestination: GUIA-7"]
```

##### 4. Reglas, variantes y casos límite
Los nombres de binding dependen de la firma. Una `Consumer<T>` solo tiene `-in-0`; un `Supplier<T>`, solo `-out-0`. Un `Function<T, R>` tiene ambos. Si hay varias funciones, la propiedad `spring.cloud.function.definition` selecciona cuáles se enlazan.

El grupo de consumidores cambia la semántica. Sin grupo, cada instancia recibe todos los mensajes (como un tema); con grupo, las instancias se reparten el trabajo (como una cola). Esa diferencia se configura en el binding, no en la función.

La abstracción no cubre particiones, orden ni exactamente una vez. Si el caso de uso depende de esas garantías, hay que configurarlas en el binder real y probarlas contra el broker. El test binder no las reproduce.

El manejo de errores también es del binder: reintentos, DLQ y backoff se configuran por binding. La función solo decide si lanza la excepción o la captura.

La abstracción tiene un costo de diagnóstico. Cuando un mensaje no llega, la causa puede estar en la función, en el binding, en el grupo, en el destino o en el broker. Saber en qué capa mirar ahorra horas: primero se comprueba que la función se ejecutó (log o métrica), después que el binding apunta al destino correcto, y al final el estado del broker. Sin esa separación, se culpa al código de un problema de configuración.

También conviene medir cuándo la abstracción no conviene. Si el equipo usa un solo broker y necesita garantías específicas de él, la capa extra agrega configuración sin beneficio. Si hay varios brokers o se quiere probar la lógica sin infraestructura, el binder paga su costo. La decisión es la misma que en cualquier abstracción: se adopta cuando el cambio que facilita es más frecuente que el detalle que oculta.

Una ventaja concreta en pruebas: con el test binder, la función se verifica en milisegundos y sin contenedores. Esa velocidad permite cubrir ramas de error, mensajes vacíos y transformaciones raras que en un broker real serían caras de reproducir. La prueba de integración contra el broker sigue siendo necesaria, pero deja de ser la única.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes usar colas, exchanges y JMS. Cloud Stream pone una capa de abstracción sobre todo eso y reduce la lógica al mensaje.

El siguiente módulo del track cambia de tema: observabilidad, seguridad y despliegue. El messaging vuelve en los microservicios, donde los eventos conectan servicios.

En el trabajo, Cloud Stream es común en empresas que quieren portabilidad entre brokers o que ya tienen varios equipos publicando eventos con el mismo estándar.

#### Problema resuelto 11.4
Implementa una función de transformación y pruébala con el test binder, verificando el mensaje de salida.

**Razonamiento:**
1. Define `Function<String, String>` como bean.
2. Configura `spring.cloud.function.definition`.
3. Importa `TestChannelBinderConfiguration`.
4. Envía al binding de entrada y lee el de salida.

```java
// Etiquetas.java
package lab.stream;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.function.Function;

@Configuration
public class Etiquetas {
    @Bean
    public Function<String, String> mayusculas() {
        return texto -> texto.toUpperCase();
    }
}
```

```java
// EtiquetasTest.java
package lab.stream;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cloud.stream.binder.test.InputDestination;
import org.springframework.cloud.stream.binder.test.OutputDestination;
import org.springframework.cloud.stream.binder.test.TestChannelBinderConfiguration;
import org.springframework.context.annotation.Import;
import org.springframework.messaging.support.MessageBuilder;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(classes = StreamApp.class,
        properties = "spring.cloud.function.definition=mayusculas")
@Import(TestChannelBinderConfiguration.class)
class EtiquetasTest {
    @Autowired
    InputDestination input;
    @Autowired
    OutputDestination output;

    @Test
    void transformaElMensaje() {
        input.send(MessageBuilder.withPayload("guia-7").build(), "mayusculas-in-0");
        String recibido = new String(output.receive(1000, "mayusculas-out-0").getPayload());
        System.out.println("cloud stream: " + recibido);
        assertThat(recibido).isEqualTo("GUIA-7");
    }
}
```

```bash
mvn test -Dtest=EtiquetasTest
```

```text
cloud stream: GUIA-7
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
```

**Explicación por partes.**
- `StreamApp` es una `@SpringBootApplication` vacía que habilita la autoconfiguración.
- `spring.cloud.function.definition` indica qué función enlazar.
- `InputDestination` y `OutputDestination` simulan el broker en memoria.
- La aserción verifica que la transformación se aplicó antes de leer la salida.

> **Error común.** Usar una clase `@Configuration` cualquiera como fuente de `@SpringBootTest` y quedarse sin autoconfiguración. Necesita una `@SpringBootApplication` o `@EnableAutoConfiguration`.

> **Error común.** Suponer que el test binder valida el orden o las particiones. Es un transporte en memoria sin esas garantías.

> **Buena práctica.** Mantén la función pura y configura el transporte por propiedades. Así puedes probar la lógica sin broker y cambiar de binder sin tocar el código.

#### Checkpoint 11.4
¿Qué abstrae Spring Cloud Stream y qué no?

Respuesta: abstrae el canal de transporte (bindings y binder) para que la lógica sea una función; no abstrae las diferencias semánticas del broker, como orden, particiones, garantías de entrega o política de reintentos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Cambiar de binder sin tocar la función
La misma función corre con el test binder o con un binder real. Solo cambian las dependencias y la configuración de los bindings.

```text
test:   TestChannelBinderConfiguration
kafka:  spring-cloud-stream-binder-kafka
rabbit: spring-cloud-stream-binder-rabbit
```

#### Paso 2 · Configurar grupo y destino
Con un broker real, el destino y el grupo definen si las instancias compiten o reciben copia.

```yaml
spring:
  cloud:
    stream:
      bindings:
        mayusculas-in-0:
          destination: etiquetas
          group: workers
        mayusculas-out-0:
          destination: etiquetas-transformadas
```

#### Resumen
- El **binder** conecta la función con el broker.
- El **binding** es el enchufe de entrada o salida.
- Una **función** es la unidad de negocio, sin dependencia del broker.
- El **test binder** permite probar sin infraestructura.
- El **grupo de consumidores** decide si se comparte o se replica el mensaje.
- La abstracción no cubre las garantías del broker real.

#### Ejercicio verificable 1
¿Cómo se llama el binding de salida de una función `procesar`?

Respuesta esperada: `procesar-out-0`.

#### Ejercicio verificable 2
¿Qué diferencia hay entre un `Consumer` y una `Function` en los bindings?

Respuesta esperada: el `Consumer` solo tiene entrada (`-in-0`); la `Function` tiene entrada y salida (`-in-0` y `-out-0`).

#### Ejercicio verificable 3
¿Por qué dos instancias sin grupo reciben el mismo mensaje?

Respuesta esperada: porque cada instancia tiene un grupo distinto (o ninguno), y el broker trata cada suscripción como independiente; con el mismo grupo, las instancias se reparten los mensajes.

#### En el trabajo
Cloud Stream se usa cuando la lógica de negocio debe sobrevivir a un cambio de broker o cuando varios equipos publican eventos con el mismo formato. La abstracción reduce el código, pero no reemplaza el conocimiento operativo.

En una entrevista, la pregunta «¿qué garantías te da el binder?» separa a quien programó funciones de quien operó el broker. La respuesta honesta es que depende del binder y de la configuración.

</details>

## Cierre

Messaging es semántica de entrega y operación. Elige broker y abstracción según garantías, no solo ergonomía: la cola reparte, el tema replica, el exchange enruta y la DLQ aparta lo que no puede procesarse. La idempotencia es la condición para reintentar sin miedo.

## Checklist

- Diseño idempotencia y ACK.
- Uso DLQ para veneno/permanentes.
- Aíslo protocolo/broker del dominio.
- Conozco diferencias Rabbit/JMS/Kafka/Cloud Stream.
- Sé si necesito cola (reparto) o tema (réplica).
- Monitoreo la DLQ.
