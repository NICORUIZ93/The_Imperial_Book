# Módulo 7: Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Reintentos seguros con backoff exponencial y jitter (sin tormentas)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting**.

**Ficha conceptual (las 5 preguntas clave para Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting**. |


### Tema 1: Reintentos seguros con backoff exponencial y jitter (sin tormentas) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reintentar solo errores transitorios (`502/503/504/red`): Jamás reintentes un `400` ni un `404`
- sumar jitter aleatorio en cada intento: Desincroniza a los clientes concurrentes
- acotar a 2–3 intentos máximos: Respeta el presupuesto total de timeout del usuario

**Problema real:** 1 000 instancias reintentan todas al segundo exacto `2.0s` generando una estampida (*thundering herd*).

**Modelo mental:** El **jitter** agrega unos milisegundos aleatorios a cada espera para que los reintentos lleguen escalonados y den respiro al servidor que se recupera.

#### Cómo funciona

```mermaid
flowchart LR
  Fail["Fallo 503 / red"] --> Wait["Espera 2^n * base + random(jitter)"]
  Wait -->|"Máx 3 intentos"| Retry["Reintentar solo si idempotente"]
```

1. **Reintentar solo errores transitorios (`502/503/504/red`):** Jamás reintentes un `400` ni un `404`.
2. **Sumar jitter aleatorio en cada intento:** Desincroniza a los clientes concurrentes.
3. **Acotar a 2–3 intentos máximos:** Respeta el presupuesto total de timeout del usuario.

#### Conceptos clave
- **Jitter:** Pequeña variación aleatoria añadida al tiempo de espera entre reintentos para evitar picos sincronizados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/resiliencia-retry.mjs`:

```js
export async function conReintento(fn, { maxIntentos = 3, baseMs = 100 } = {}) {
  let ultimoError;
  for (let intento = 0; intento < maxIntentos; intento++) {
    try {
      return await fn();
    } catch (err) {
      ultimoError = err;
      if (intento + 1 === maxIntentos) break;
      const espera = baseMs * (2 ** intento) + Math.floor(Math.random() * 50);
      await new Promise((r) => setTimeout(r, espera));
    }
  }
  throw ultimoError;
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/resiliencia-retry.mjs
```

Cada intento duplica el tiempo base (`100ms`, `200ms`) más un jitter aleatorio de `0..49ms` y se detiene al tercer fallo.

**Salida esperada:**
```text
Sintaxis válida en resiliencia-retry.mjs
```

> **Trampa común:** Reintentar un `POST /cobrar` sin `Idempotency-Key`: puedes cobrar dos veces al mismo cliente.

**Si algo falla:**
- **Demasiados reintentos en cadena (A->B->C):** Si cada capa reintenta 3 veces, un fallo en C multiplica el tráfico por 27x; reintenta solo en el punto más cercano a la llamada.

#### Ejercicio verificable 1
¿Por qué añadimos un componente aleatorio (*jitter*) al backoff exponencial entre reintentos?

**Respuesta esperada:** Para evitar que todos los clientes reintenten al mismo instante y provoquen una estampida (thundering herd)

</details>

### Tema 2: Circuit Breaker (CLOSED, OPEN, HALF_OPEN) para evitar fallos en cascada · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir umbral de fallos y tiempo de enfriamiento (`resetms`): Ejemplo: 5 fallos seguidos -> abrir 15 segundos
- separar fallos de infraestructura de `404` de negocio: Un SKU inválido no debe abrir el fusible
- emitir métrica cuando cambia el estado del circuito: Así observabilidad te avisa al instante

**Problema real:** La caída de un servicio secundario de recomendaciones congela toda la tienda principal.

**Modelo mental:** El **Circuit Breaker** es el fusible eléctrico de tu casa: tras varios fallos seguidos se abre (`OPEN`), falla instantáneamente en 1 ms sin saturar al vecino y tras unos segundos prueba 1 llamada (`HALF_OPEN`).

#### Cómo funciona

```mermaid
flowchart LR
  C["CLOSED (normal)"] -->|"N fallos"| O["OPEN (falla rápido)"]
  O -->|"Cooldown"| H["HALF_OPEN (prueba 1)"]
  H -->|"OK"| C
```

1. **Definir umbral de fallos y tiempo de enfriamiento (`resetMs`):** Ejemplo: 5 fallos seguidos -> abrir 15 segundos.
2. **Separar fallos de infraestructura de `404` de negocio:** Un SKU inválido no debe abrir el fusible.
3. **Emitir métrica cuando cambia el estado del circuito:** Así observabilidad te avisa al instante.

#### Conceptos clave
- **Circuit Breaker:** Patrón que corta temporalmente llamadas a una dependencia fallida para evitar colapsos en cascada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/circuit-breaker.mjs`:

```js
export class CircuitBreakerSimple {
  constructor({ umbralFallos = 3, enfriamientoMs = 10_000 } = {}) {
    this.umbralFallos = umbralFallos;
    this.enfriamientoMs = enfriamientoMs;
    this.fallos = 0;
    this.abiertoHasta = 0;
  }

  async ejecutar(fn, fallback) {
    if (Date.now() < this.abiertoHasta) return fallback();
    try {
      const res = await fn();
      this.fallos = 0;
      return res;
    } catch {
      this.fallos++;
      if (this.fallos >= this.umbralFallos) this.abiertoHasta = Date.now() + this.enfriamientoMs;
      return fallback();
    }
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/circuit-breaker.mjs
```

Entender estas 20 líneas hace transparente cualquier librería como `opossum` o `cockatiel` en producción.

**Salida esperada:**
```text
Sintaxis válida en circuit-breaker.mjs
```

> **Trampa común:** Devolver un fallback engañoso en operaciones críticas (por ejemplo aprobar un pago cuando el servicio de fraude no responde).

**Si algo falla:**
- **El circuito oscila entre abierto y cerrado:** Aumenta `enfriamientoMs` o exige 2 éxitos seguidos en `HALF_OPEN` antes de cerrar.

#### Ejercicio verificable 2
¿Qué hace un Circuit Breaker cuando se encuentra en estado `OPEN`?

**Respuesta esperada:** Rechaza o desvía al fallback las llamadas de inmediato sin esperar a la dependencia caída hasta cumplir el tiempo de enfriamiento

</details>

### Tema 3: Rate Limiting (Token Bucket) y protección con 429 Too Many Requests · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- limitar por clave (`clienteid` o ip): Evita que un cliente ruidoso afecte al resto
- incluir cabecera `retry-after`: Indica al cliente legítimo cuántos segundos esperar
- usar redis cuando hay varias réplicas: Un contador en memoria solo cuenta en una instancia; Redis comparte la cuota global

**Problema real:** Un bot envía 5 000 peticiones por segundo a `/api/v1/productos` y deja sin CPU a los clientes legítimos.

**Modelo mental:** Un **Rate Limiter** es el torniquete del metro: deja pasar un flujo constante permitido por usuario/IP y responde `429 Too Many Requests` con `Retry-After` a quien excede su cuota.

#### Cómo funciona

```mermaid
flowchart LR
  Req["Petición cliente"] --> Lim{"¿Tiene cuota?"}
  Lim -->|"Sí"| Ok["Procesar"]
  Lim -->|"No"| R429["429 Too Many Requests + Retry-After"]
```

1. **Limitar por clave (`clienteId` o IP):** Evita que un cliente ruidoso afecte al resto.
2. **Incluir cabecera `Retry-After`:** Indica al cliente legítimo cuántos segundos esperar.
3. **Usar Redis cuando hay varias réplicas:** Un contador en memoria solo cuenta en una instancia; Redis comparte la cuota global.

#### Conceptos clave
- **HTTP `429 Too Many Requests`:** Código estándar que indica al cliente que superó la tasa permitida de solicitudes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/rate-limiter.mjs`:

```js
export function crearVentanaFija({ limite = 60, ventanaMs = 60_000 } = {}) {
  const cubo = new Map();
  return function permitir(clave, ahora = Date.now()) {
    const reg = cubo.get(clave);
    if (!reg || ahora >= reg.expira) {
      cubo.set(clave, { cuenta: 1, expira: ahora + ventanaMs });
      return true;
    }
    if (reg.cuenta >= limite) return false;
    reg.cuenta++;
    return true;
  };
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/rate-limiter.mjs
```

En producción sustituirás este `Map` local por un comando atómico en Redis (`INCR` + `EXPIRE` o script Lua) para compartir cuotas entre réplicas.

**Salida esperada:**
```text
Sintaxis válida en rate-limiter.mjs
```

**Trampa común:** Bloquear también `/health` con el rate limiter: Kubernetes marcará tu Pod como muerto y lo reiniciará en bucle.

**Si algo falla:**
- **Fuga de memoria en un `Map` de rate limit:** Limpia periódicamente las entradas expiradas o delega el TTL directamente a Redis.

#### Ejercicio verificable 3
¿Por qué un rate limiter guardado en un `Map` en memoria de Node no basta cuando despliegas 5 réplicas del servicio?

**Respuesta esperada:** Porque cada réplica llevaría su propio contador independiente; se necesita un almacén compartido como Redis

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Reintentos seguros con backoff exponencial y jitter (sin tormentas)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dos servicios validan contratos JSON de memoria sin esquemas compartidos ni pruebas de contrato; un cambio de campo rompe al consumidor en producción.

#### Procedimiento recomendado antes de programar (Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/node-microservices/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/node-microservices/8).
