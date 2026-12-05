# Módulo 22: Microservicios avanzados: Sagas, contratos e idempotencia

> Domina los tres pilares inevitables cuando un flujo cruza varios servicios: coordinación por **Sagas con compensaciones**, evolución segura de **contratos de API/eventos** y operación confiable con **idempotencia, reintentos acotados y DLQ**.

## Aprende construyendo

### Tema 1: Consistencia eventual y sagas con compensación · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar por qué las transacciones distribuidas 2PC (*Two-Phase Commit*) bloquean y escalan mal en microservicios;
- modelar un flujo largo como secuencia de transacciones locales con acciones compensatorias (**Saga**);
- distinguir entre coreografía por eventos y orquestación explícita.

**Conceptos clave:** `Saga`, `consistencia eventual`, `acción compensatoria`, `2PC`

> **Problema real:** Al confirmar una compra, el sistema descuenta el inventario en Servicio B y luego intenta cobrar en Servicio C, pero el cobro falla por fondos insuficientes. Sin compensación automática, el pedido falla pero el inventario queda bloqueado indefinidamente.

> **Modelo mental:** Una **Saga** es como planear una boda con proveedores independientes: primero reservas salón, luego catering y luego música en transacciones separadas; si la música se cancela al final, no puedes viajar atrás en el tiempo mágicamente, sino ejecutar **acciones compensatorias** (llamar al catering y salón para anular las reservas ya hechas).

#### Glosario del tema

**Saga**
- **Definición técnica:** Patrón de coordinación distribuida donde un proceso de negocio se ejecuta como una secuencia de transacciones locales; si una falla, se ejecutan compensaciones semánticas en los pasos anteriores.
- **En palabras sencillas:** Dividir un flujo largo en pasos locales y tener preparado un «paso de deshacer» para cada etapa ya confirmada si algo falla después.
- **Dónde se rompe la comparación:** Una compensación no siempre borra el pasado; por ejemplo, si ya enviaste un correo o emitiste un cobro, la compensación es emitir un reembolso o un correo de cancelación (nuevo hecho contable).
- **Ejemplo:** `CrearPedido` → `ReservarInventario` → `Cobrar` (falla) → `LiberarInventario` → `CancelarPedido`.
- **Error típico:** Intentar usar bloqueos distribuidos 2PC/XA sobre microservicios HTTP/mensajería de alta latencia.

#### ► CÓMO FUNCIONA

```mermaid
flowchart LR
  A["1. Crear pedido (LOCAL)"] --> B["2. Reservar stock (LOCAL)"]
  B --> C["3. Cobrar pago (LOCAL)"]
  C -->|"Fallo"| D["Compensar: Liberar stock"]
  D --> E["Compensar: Cancelar pedido"]
```

> **Trampa común:** No diseñes una Saga sin definir qué ocurre si falla la propia compensación; las acciones compensatorias deben ser **reintentables e idempotentes**.

#### Checkpoint 1.1
Si falla el paso de cobro después de haber reservado stock en otro servicio, ¿cómo revierte una Saga esa reserva?

Respuesta: Ejecutando una transacción compensatoria explícita (`LiberarInventario`) en el servicio de inventario, seguida de `CancelarPedido`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Modela cada paso con su compensación asociada
Antes de codificar colas o estados, escribe una tabla con las columnas `Paso`, `Transacción local`, `Evento/Estado de éxito` y `Acción compensatoria`.

#### Ejercicio verificable 1
Avanzado. ¿Qué nombre recibe la operación que revierte semánticamente el efecto de un paso previo exitoso cuando falla una etapa posterior en una Saga?

<details>
<summary>Ver solución comentada</summary>

Una **acción compensatoria** (o transacción compensatoria) anula en términos de dominio un paso ya confirmado en otro servicio sin depender de locks distribuidos.

</details>

**Respuesta esperada:** acción compensatoria

</details>

### Tema 2: Contratos de API y compatibilidad entre versiones · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- distinguir cambios compatibles (*additive changes*) de cambios destructivos (*breaking changes*);
- aplicar el patrón *Expand and Contract* para evolucionar campos sin detener consumidores;
- proteger integraciones mediante pruebas automáticas de contrato.

**Conceptos clave:** `contrato`, `backward compatible`, `Expand and Contract`, `contract tests`

> **Problema real:** El equipo de Catálogo renombra el campo `precio` a `amountCents` en su JSON y despliega un viernes. Facturación, Envío y Reportes siguen leyendo `precio` y empiezan a facturar `null` o `0` durante horas.

> **Modelo mental:** Cambiar un contrato en producción sin avisar es cambiar el enchufe de la pared a medianoche sin cambiar las clavijas de ningún electrodoméstico de la casa. Con **Expand and Contract**, primero instalas un adaptador doble (soportas el campo viejo y el nuevo a la vez), luego actualizas clientes y al final retiras el viejo.

#### Glosario del tema

**compatibilidad hacia atrás (backward compatibility)**
- **Definición técnica:** Propiedad de una nueva versión de contrato que permite a consumidores antiguos seguir funcionando sin modificaciones.
- **En palabras sencillas:** Mejorar una API o evento agregando capacidades sin romper a quienes todavía consumen el formato anterior.
- **Dónde se rompe la comparación:** Hacer obligatorio un campo nuevo en una petición existente o cambiar un número por un objeto sigue rompiendo a clientes antiguos.
- **Ejemplo:** Publicar ambos campos `precio` (deprecado) y `amountCents` durante una ventana de migración antes de retirar `precio`.
- **Error típico:** Renombrar o borrar campos de un payload ya consumido por otros equipos en el mismo despliegue.

#### ► CÓMO FUNCIONA

```mermaid
flowchart LR
  V1["v1: { precio }"] --> E["Expand: { precio, amountCents }"]
  E -->|"Migran todos los clientes"| C["Contract: { amountCents }"]
```

> **Trampa común:** Nunca asumas que puedes desplegar todos los microservicios «al mismo tiempo» en producción; el despliegue distribuido siempre convive con versiones mezcladas durante minutos u horas.

#### Checkpoint 2.1
Si necesitas renombrar un campo JSON ya consumido por otros servicios sin causar caídas durante el despliegue, ¿qué estrategia sigues?

Respuesta: *Expand and Contract*: primero añades el campo nuevo manteniendo el antiguo; luego migras todos los consumidores al nuevo y finalmente retiras el campo antiguo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Clasifica cambios seguros vs destructivos
- Seguro: añadir un campo opcional en la respuesta.
- Destructivo: eliminar un campo existente, cambiar su tipo o volver obligatorio un campo nuevo en entrada.

#### Ejercicio verificable 2
Avanzado. ¿Qué estrategia de evolución en 3 pasos agrega primero el nuevo campo manteniendo el anterior hasta migrar a los consumidores?

<details>
<summary>Ver solución comentada</summary>

**Expand and Contract** evita despliegues acoplados (*big bang*) permitiendo que productores y consumidores evolucionen de forma independiente.

</details>

**Respuesta esperada:** Expand and Contract

</details>

### Tema 3: Operación distribuida: idempotencia, reintentos y DLQ · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- diseñar consumidores y endpoints **idempotentes** ante entregas repetidas (*at-least-once*);
- acotar reintentos con espera exponencial + jitter y derivar mensajes venenosos a una **DLQ**;
- almacenar claves de deduplicación de forma persistente (nunca solo en memoria).

**Conceptos clave:** `idempotencia`, `at-least-once`, `idempotency key`, `DLQ`

> **Problema real:** Un webhook o mensaje de cola llega dos veces por un corte de red justo antes del `ACK`. El consumidor no guarda el `eventId` ya atendido y cobra dos veces al cliente por el mismo pedido.

> **Modelo mental:** La idempotencia es un libro de registro con número de factura único en la entrada: aunque el cartero traiga la misma carta tres veces por lluvia, revisas el libro, ves que esa carta ya fue sellada y devuelves el mismo recibo sin volver a cobrar.

#### Glosario del tema

**idempotencia**
- **Definición técnica:** Propiedad de una operación cuyo efecto observable sobre el estado del sistema es idéntico al ejecutarse una o múltiples veces con el mismo identificador.
- **En palabras sencillas:** Poder repetir una petición o evento varias veces con total seguridad de que no duplicará cobros, registros ni envíos.
- **Dónde se rompe la comparación:** Usar un `HashSet` en memoria RAM del proceso se borra al reiniciar el contenedor; en producción la deduplicación vive en base de datos con restricción `UNIQUE` o almacén persistente.
- **Ejemplo:** Insertar `event_id` en tabla `inbox_events` con `PRIMARY KEY (event_id)` dentro de la misma transacción del efecto.
- **Error típico:** Activar reintentos automáticos en red o colas sin implementar primero idempotencia en el destino.

#### ► CÓMO FUNCIONA

```java
// Ejemplo mínimo conceptual en Java (en producción usar tabla/constraint persistente)
import java.util.*;

public class DemoIdem {
  static final Set<String> seen = new HashSet<>();
  static String procesar(String id) {
    if (!seen.add(id)) return "dup";
    return "ok";
  }
  public static void main(String[] args) {
    System.out.println(procesar("E1"));
    System.out.println(procesar("E1"));
  }
}
```

```bash
javac DemoIdem.java
java DemoIdem
```

```text
ok
dup
```

> **Trampa común:** Reintentar infinitamente un mensaje malformado (*poison pill*) atasca toda la partición o cola; define un máximo de intentos y mueve el mensaje fallido a una **DLQ** (*Dead-Letter Queue*) con alerta operativa.

#### Checkpoint 3.1
¿Por qué una tabla de deduplicación en memoria (`new HashSet<>()`) es insuficiente en producción?

Respuesta: Porque se pierde en cuanto el servicio se reinicia, escala a varias réplicas o balancea entre instancias distintas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Ejecuta el ejemplo mínimo y trasládalo a persistencia real
Ejecuta `DemoIdem.java` para comprobar la salida `ok` y `dup`; en tu proyecto real respalda esa verificación con una columna `UNIQUE` en base de datos dentro de la misma transacción.

#### Resumen
- Modela procesos multi-servicio con **Sagas** y acciones compensatorias reintentables.
- Evoluciona contratos sin downtime con **Expand and Contract**.
- Combina entrega *at-least-once* con **idempotencia persistente**, reintentos acotados y **DLQ**.

#### Ejercicio verificable 3
Avanzado. ¿Cómo se llama la cola auxiliar donde se apartan los mensajes inválidos tras agotar el máximo de reintentos para no bloquear al resto de la cola?

<details>
<summary>Ver solución comentada</summary>

Una **DLQ** (*Dead-Letter Queue*) aísla los mensajes que fallan repetidamente (*poison pills*), permitiendo que el consumidor siga procesando mensajes sanos y habilitando auditoría posterior.

</details>

**Respuesta esperada:** DLQ

#### En el trabajo
En arquitecturas distribuidas reales, el fallo parcial y la duplicación de mensajes son eventos cotidianos, no anomalías raras; diseñar contratos compatibles, idempotencia y DLQ desde el día uno evita incidentes graves en producción.

</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Al terminar este módulo debes poder diseñar una Saga con compensaciones documentadas, aplicar Expand & Contract sobre un JSON real y garantizar que un consumidor procesa duplicados sin duplicar efectos.
