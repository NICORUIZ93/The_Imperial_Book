# Módulo 6: Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Escalado horizontal (Stateless), Balanceadores y réplicas de lectura**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura de software trata sobre las **decisiones difíciles de cambiar**: fronteras entre módulos, dirección de dependencias y flujo de datos. La regla de oro es proteger las reglas del negocio (dominio) de los detalles cambiantes (frameworks, bases de datos, APIs externas) logrando alta cohesión interna y bajo acoplamiento entre fronteras. En este módulo aplicas exactamente ese principio al trabajar con **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos**.

**Ficha conceptual (las 5 preguntas clave para Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos** dentro de `arquitectura`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos** en proyectos de arquitectura. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `arquitectura`. |
| **Por qué se aplica aquí** | Porque dominar **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos**. |


### Tema 1: Escalado horizontal (Stateless), Balanceadores y réplicas de lectura · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- hacer tu servidor 100 % **stateless** (cero archivos locales ni sesiones en memoria ram): Requisito #1 para autoescalar
- separar lecturas pesadas hacia **read replicas** (asumiendo breve lag de replicación): Alivia a la BD primaria
- servir assets estáticos e imágenes desde una **cdn** en el borde: Reduce 80 % de tráfico directo a tu origen

**Problema real:** Al añadir una segunda instancia del backend, los usuarios se desconectan aleatoriamente porque la sesión estaba guardada en la memoria RAM del servidor 1.

**Modelo mental:** Saca todo estado compartido fuera de la RAM de la app hacia almacenes compartidos (**Redis** para sesiones/caché, **S3/GCS** para archivos subidos, **PostgreSQL + Read Replicas** para datos). Así cualquier instancia puede atender cualquier petición.

#### Cómo funciona

```mermaid
flowchart LR
  LB["Load Balancer"] --> A1["App 1 (Stateless)"] & A2["App 2 (Stateless)"]
  A1 & A2 --> Redis["Redis (Sesiones/Caché)"]
  A1 & A2 --> DB["BD Primaria (Write) -> Réplicas (Read)"]
```

1. **Hacer tu servidor 100 % **Stateless** (cero archivos locales ni sesiones en memoria RAM):** Requisito #1 para autoescalar.
2. **Separar lecturas pesadas hacia **Read Replicas** (asumiendo breve lag de replicación):** Alivia a la BD primaria.
3. **Servir assets estáticos e imágenes desde una **CDN** en el borde:** Reduce 80 % de tráfico directo a tu origen.

#### Conceptos clave
- **Stateless:** Diseño en el que una instancia de aplicación no conserva estado de usuario entre peticiones en su memoria o disco local, permitiendo que cualquier réplica atienda cualquier solicitud.

![Flujo animado de limitador de peticiones (Rate Limiter)](content/figures/animados/limitador-de-peticiones.svg)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/escalabilidad-stateless.md`:

```markdown
# Checklist de escalabilidad horizontal
1. Cero sesiones en RAM local (usar Redis o JWT corto).
2. Cero archivos subidos en disco local (usar S3/GCS + CDN).
3. Pool de conexiones acotado + Read Replicas para consultas analíticas.
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/escalabilidad-stateless.md && echo "Checklist stateless listo"
```

Tu aplicación puede crecer de 1 a 50 instancias en segundos sin perder sesiones ni archivos.

**Salida esperada:**
```text
Checklist stateless listo
```

> **Trampa común:** Activar *Sticky Sessions* en el Load Balancer como parche permanente en lugar de externalizar sesiones a Redis: arruina el balanceo y desconecta usuarios cuando un pod se reinicia.

**Si algo falla:**
- **Cuello de botella #1 al escalar apps:** La base de datos SQL (conexiones). Usa un connection pooler como **PgBouncer** cuando tengas decenas de réplicas.

#### Ejercicio verificable 1
¿Por qué una aplicación web que guarda sesiones de usuario en una variable en RAM impide escalar horizontalmente con limpieza?

**Respuesta esperada:** Porque cuando el Load Balancer envía la siguiente petición del usuario a otra réplica, esa réplica no tiene la sesión en su memoria y el usuario pierde su estado

</details>

### Tema 2: Estrategias de Caché (Cache-Aside, Write-Through), TTL e invalidación sin pesadillas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar **cache-aside** con ttl obligatorio (nunca claves eternas sin política de expiración): Limita el máximo tiempo de datos obsoletos
- añadir jitter al ttl (`300s + random(0..30s)`) para evitar expiraciones simultáneas masivas: Mitiga *Cache Stampede*
- implementar cache-aside con invalidación en `src/09_cache_aside.mjs`: Verás hits, misses e invalidación real

**Problema real:** Un equipo cachea datos sin TTL ni invalidación y los usuarios ven precios viejos durante 3 días; o expira una clave popular y 5 000 peticiones golpean juntas a la BD (*Cache Stampede*).

**Modelo mental:** En **Cache-Aside (Lazy Loading)**: 1) buscas en caché; si hay *hit*, devuelves en 1 ms; 2) si hay *miss*, lees de BD, guardas en caché con **TTL + pequeño jitter** y devuelves. Al actualizar un producto, **invalidas (borras)** su clave de caché.

#### Cómo funciona

```mermaid
flowchart LR
  App["App"] -->|"1. GET key"| C{"¿En Caché?"}
  C -->|"Hit (1 ms)"| Out["Respuesta rápida"]
  C -->|"Miss"| DB["2. Leer BD -> 3. SET caché con TTL"] --> Out
```

1. **Usar **Cache-Aside** con TTL obligatorio (nunca claves eternas sin política de expiración):** Limita el máximo tiempo de datos obsoletos.
2. **Añadir jitter al TTL (`300s + random(0..30s)`) para evitar expiraciones simultáneas masivas:** Mitiga *Cache Stampede*.
3. **Implementar Cache-Aside con invalidación en `src/09_cache_aside.mjs`:** Verás hits, misses e invalidación real.

#### Conceptos clave
- **Cache-Aside:** Patrón donde la aplicación consulta primero la caché y, ante un fallo (miss), consulta la base de datos y rellena la caché con un tiempo de vida (TTL).
- **Cache Stampede (Thundering Herd):** Fenómeno donde al expirar una clave muy solicitada miles de peticiones concurrentes golpean simultáneamente a la base de datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `src/09_cache_aside.mjs`:

```js
const db = { 'SKU-1': { nombre: 'Teclado', precio: 50 } };
const cache = new Map();
let lecturasDb = 0;

export function obtenerProducto(sku, ahora = Date.now()) {
  const hit = cache.get(sku);
  if (hit && hit.expiraEn > ahora) return { fuente: 'CACHE', data: hit.data };
  lecturasDb++;
  const data = db[sku];
  cache.set(sku, { data, expiraEn: ahora + 60_000 });
  return { fuente: 'BD', data };
}
export function actualizarPrecio(sku, precio) {
  db[sku].precio = precio;
  cache.delete(sku); // invalidacion inmediata
}
console.log(obtenerProducto('SKU-1').fuente, obtenerProducto('SKU-1').fuente);
actualizarPrecio('SKU-1', 45);
console.log('Tras invalidar:', obtenerProducto('SKU-1').fuente, 'lecturasBD:', lecturasDb);
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
node src/09_cache_aside.mjs
```

La segunda lectura fue 100 % desde caché; tras actualizar el precio, la invalidación forzó una lectura fresca.

**Salida esperada:**
```text
BD CACHE
Tras invalidar: BD lecturasBD: 2
```

> **Trampa común:** Cachear datos que cambian cada segundo por usuario (como el saldo exacto durante un cobro) o confiar en caché sin definir política de evicción (`maxmemory-policy allkeys-lru` en Redis).

**Si algo falla:**
- **Contra Cache Stampede en claves ultra-calientes:** Usa un *singleflight lock* (solo 1 petición va a la BD mientras las demás esperan su resultado) o refresco en segundo plano antes de expirar.

#### Ejercicio verificable 2
En el patrón *Cache-Aside*, ¿qué debe hacer tu aplicación cuando modifica el precio de un producto en la base de datos?

**Respuesta esperada:** Invalidar (eliminar) o actualizar la clave correspondiente en caché y mantener siempre un TTL de respaldo para evitar servir datos obsoletos

</details>

### Tema 3: Teorema CAP / PACELC y patrones de Resiliencia (Timeout, Bulkhead, Circuit Breaker) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- poner **timeout explícito** en el 100 % de clientes http, sql y redis: Sin timeout no existe resiliencia
- aislar recursos con **bulkhead** (como compartimentos estancos de un barco): si el servicio de recomendaciones se cuelga, no consume los hilos del checkout: Contiene el radio de impacto
- entender **pacelc**: incluso sin particiones (e), eliges entre baja **latencia (l)** o fuerte **consistencia (c)**: Modelo mental completo

**Problema real:** Una llamada HTTP sin timeout hacia un servicio de envíos lento bloquea los 200 hilos del servidor de Pedidos y tumba TODA la tienda online (**fallo en cascada**).

**Modelo mental:** **CAP** dice que **durante una partición de red (P)** debes elegir entre **Consistencia estricta (C)** (rechazar escrituras para no divergir) o **Disponibilidad (A)** (responder con datos posiblemente desactualizados). Y para evitar fallos en cascada protege TODA llamada de red con **Timeout + Circuit Breaker + Bulkhead (aislamiento de pools)** + **Degradación elegante**.

#### Cómo funciona

```mermaid
flowchart LR
  Req["Llamada externa"] --> TO["1. Timeout estricto (2s)"] --> CB["2. Circuit Breaker"] --> BH["3. Bulkhead (pool aislado)"] --> Fall["4. Fallback / Degradación elegante"]
```

1. **Poner **timeout explícito** en el 100 % de clientes HTTP, SQL y Redis:** Sin timeout no existe resiliencia.
2. **Aislar recursos con **Bulkhead** (como compartimentos estancos de un barco): si el servicio de recomendaciones se cuelga, no consume los hilos del checkout:** Contiene el radio de impacto.
3. **Entender **PACELC**: incluso sin particiones (E), eliges entre baja **Latencia (L)** o fuerte **Consistencia (C)**:** Modelo mental completo.

#### Conceptos clave
- **Teorema CAP:** En presencia de una partición de red (P), un sistema distribuido solo puede garantizar Consistencia lineal (C) o Disponibilidad total (A), no ambas a la vez.
- **Bulkhead (Mamparo):** Patrón de resiliencia que aísla pools de hilos, conexiones o colas por dependencia para que un componente lento no hunda el resto de la aplicación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `src/10_circuit_breaker.mjs`:

```js
export function crearCircuitBreaker(umbralFallos = 2) {
  let fallos = 0;
  let estado = 'CLOSED';
  return (fn, fallback) => {
    if (estado === 'OPEN') return fallback();
    try {
      const res = fn();
      fallos = 0;
      return res;
    } catch {
      fallos++;
      if (fallos >= umbralFallos) estado = 'OPEN';
      return fallback();
    }
  };
}
const cb = crearCircuitBreaker(2);
const fallar = () => { throw new Error('503'); };
console.log(cb(fallar, () => 'fallback-1'), cb(fallar, () => 'fallback-2'), cb(() => 'ok', () => 'CIRCUITO_ABIERTO'));
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
node src/10_circuit_breaker.mjs
```

Tras 2 fallos seguidos, el circuito se abre (`OPEN`) y responde al instante con degradación elegante sin seguir saturando al servicio caído.

**Salida esperada:**
```text
fallback-1 fallback-2 CIRCUITO_ABIERTO
```

**Trampa común:** Agregar reintentos automáticos ciegos en 3 capas en cascada (Frontend ×3 -> Gateway ×3 -> Servicio ×3 = **27× tráfico multiplicado** que remata al servidor!).

**Si algo falla:**
- **Regla de reintentos:** Reintenta solo operaciones **idempotentes**, en **un solo nivel**, con backoff + jitter y un *retry budget* acotado.

#### Ejercicio verificable 3
¿Por qué el patrón **Bulkhead** toma su nombre de los compartimentos estancos de un barco?

**Respuesta esperada:** Porque aísla pools de hilos o conexiones por dependencia de modo que si una integración falla o se vuelve lenta, el daño queda contenido y no hunde toda la aplicación

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Escalado horizontal (Stateless), Balanceadores y réplicas de lectura**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
La capa de dominio importa anotaciones de JPA/HTTP directamente, acoplando las reglas de negocio al framework y a la base de datos.

#### Procedimiento recomendado antes de programar (Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura de software desacopla el dominio del detalle de infraestructura (Arquitectura Hexagonal / Clean), define contratos explícitos entre módulos y evalúa *trade-offs* de latencia, consistencia y acoplamiento.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la capa de dominio no importe frameworks/DB y que los contratos se prueben con adaptadores en memoria.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/arquitectura/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/arquitectura/7).
