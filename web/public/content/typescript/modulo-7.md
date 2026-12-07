# Módulo 7: Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Patrón Result<T, E> tipado para flujos sin excepciones ocultas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
TypeScript añade un sistema de **tipos estructurales en tiempo de compilación** encima de JavaScript (se borra por completo al transpilar a JS). Dos tipos son compatibles si comparten la misma forma estructural; usar uniones discriminadas, genéricos y `unknown` traslada errores de producción al editor antes de ejecutar una línea. En este módulo aplicas exactamente ese principio al trabajar con **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw**.

**Ficha conceptual (las 5 preguntas clave para Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw** dentro de `typescript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw** en proyectos de typescript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `typescript`. |
| **Por qué se aplica aquí** | Porque dominar **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw**. |


### Tema 1: Patrón Result<T, E> tipado para flujos sin excepciones ocultas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear helpers genéricos `ok(valor)` y `err(error)`: Limpios y sin dependencias externas
- acompañar con una unión de errores de dominio (`"no_existe" | "sin_stock"`): El llamador conoce todos los casos posibles
- probar el flujo completo asíncrono: Cero excepciones silenciosas

**Problema real:** Un `try/catch` captura errores inesperados y de negocio mezclados sin saber qué fallos puede devolver un servicio.

**Modelo mental:** Con `Result<T, E>` (como en Rust/Kotlin), el éxito trae `{ ok: true, valor: T }` y el fallo trae `{ ok: false, error: E }` con un `E` estrictamente tipado.

#### Cómo funciona

```mermaid
flowchart LR
  Call["reservarStock(sku, cant)"] --> R["Promise<Result<Reserva, ErrorStock>>"]
  R -->|"ok: true"| Ok["Reserva"]
  R -->|"ok: false"| Err["'NO_EXISTE' | 'SIN_STOCK'"]
```

1. **Crear helpers genéricos `ok(valor)` y `err(error)`:** Limpios y sin dependencias externas.
2. **Acompañar con una unión de errores de dominio (`"NO_EXISTE" | "SIN_STOCK"`):** El llamador conoce todos los casos posibles.
3. **Probar el flujo completo asíncrono:** Cero excepciones silenciosas.

#### Conceptos clave
- **`Result<T, E>`:** Unión discriminada que modela explícitamente éxito (`T`) o error tipado (`E`) en el tipo de retorno.
- **Error tipado:** Unión de causas concretas de negocio verificable con `switch` exhaustivo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/20_async_result.ts`:

```ts
export type Result<T, E> =
  | { readonly ok: true; readonly valor: T }
  | { readonly ok: false; readonly error: E };

export const ok = <T>(valor: T): Result<T, never> => ({ ok: true, valor });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

export type ErrorStock = 'NO_EXISTE' | 'SIN_STOCK';

export async function reservarStock(
  inventario: ReadonlyMap<string, number>,
  sku: string,
  cantidad: number
): Promise<Result<{ sku: string; restante: number }, ErrorStock>> {
  const actual = inventario.get(sku);
  if (actual === undefined) return err('NO_EXISTE');
  if (actual < cantidad) return err('SIN_STOCK');
  return ok({ sku, restante: actual - cantidad });
}

const inv = new Map([['CAF-001', 5]]);
console.log(await reservarStock(inv, 'CAF-001', 2));
console.log(await reservarStock(inv, 'CAF-001', 99));
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/20_async_result.ts
```

Mira la claridad: sin `try/catch`, quien llama a `reservarStock` sabe por el propio tipo que los únicos fallos posibles son `"NO_EXISTE"` o `"SIN_STOCK"`.

**Salida esperada:**
```text
{ ok: true, valor: { sku: 'CAF-001', restante: 3 } }
{ ok: false, error: 'SIN_STOCK' }
```

> **Trampa común:** Ignorar la propiedad `if (!res.ok)` y tratar de leer `res.valor`: TypeScript lo prohíbe hasta que compruebes `res.ok`.

**Si algo falla:**
- **Librería popular:** Si quieres encadenadores `.map`/`.andThen` listos en un equipo grande, `neverthrow` implementa exactamente este patrón.

#### Ejercicio verificable 1
¿Por qué `Promise<Result<Reserva, ErrorStock>>` documenta mejor los fallos esperados de un servicio que lanzar excepciones con `throw`?

**Respuesta esperada:** Porque TypeScript no tiene cláusulas throws en las firmas y Result hace explícitos y verificables todos los errores de dominio en el tipo de retorno

</details>

### Tema 2: Concurrencia tipada con Promise.all, Promise.allSettled y AbortSignal · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aprovechar la inferencia de tuplas en `promise.all`: Tipos exactos por posición sin casts
- usar `promise.allsettled` con narrowing `r.status === "fulfilled"`: Tolerante a fallos parciales
- aceptar `signal?: abortsignal` en operaciones asíncronas largas: Cancelación estándar web y Node

**Problema real:** Hacer `await` en serie uno tras otro duplica el tiempo de respuesta cuando ambas consultas son independientes.

**Modelo mental:** Usa `Promise.all` cuando todas son obligatorias, `Promise.allSettled` cuando algunas son opcionales (degradación parcial) y pasa siempre un `AbortSignal` para poder cancelar.

#### Cómo funciona

```mermaid
flowchart LR
  A["Promise.all([precio, envio])"] --> Tup["Tupla tipada [number, number] en paralelo"]
```

1. **Aprovechar la inferencia de tuplas en `Promise.all`:** Tipos exactos por posición sin casts.
2. **Usar `Promise.allSettled` con narrowing `r.status === "fulfilled"`:** Tolerante a fallos parciales.
3. **Aceptar `signal?: AbortSignal` en operaciones asíncronas largas:** Cancelación estándar web y Node.

#### Conceptos clave
- **Inferencia de tupla en `Promise.all`:** Capacidad de TypeScript de conservar el tipo distinto de cada promesa del arreglo por posición.
- **`AbortSignal`:** Señal estándar para cancelar `fetch`, timers o tareas asíncronas cooperativamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/21_concurrencia.ts`:

```ts
async function obtenerPrecio(): Promise<number> { return 1490; }
async function obtenerEnvio(): Promise<number> { return 500; }

const [precio, envio] = await Promise.all([obtenerPrecio(), obtenerEnvio()]);
console.log('Total paralelo:', precio + envio);
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/21_concurrencia.ts
```

Tanto `precio` como `envio` se infieren como `number` exacto sin ninguna anotación extra.

**Salida esperada:**
```text
Total paralelo: 1990
```

> **Trampa común:** Usar `async` dentro de `Array.prototype.forEach(async x => ...)`: `forEach` NO espera las promesas; usa `for (const x of lista)` (secuencial) o `Promise.all(lista.map(...))` (paralelo).

**Si algo falla:**
- **Límite de concurrencia:** Para 1 000 URLs no hagas `Promise.all` de golpe (satura sockets); procesa en lotes o con `p-limit`.

#### Ejercicio verificable 2
¿Por qué nunca debes pasar una función `async` a `lista.forEach(async item => ...)` esperando que el bucle espere cada promesa?

**Respuesta esperada:** Porque forEach ignora la promesa devuelta y continúa sin esperar; debes usar for..of o Promise.all(lista.map(...))

</details>

### Tema 3: Iteradores asíncronos (AsyncIterable) para streaming y paginación · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar `async function*` devolviendo `asyncgenerator<t>`: Streaming natural con backpressure
- consumir limpiamente con `for await (const item of ...)`: Puedes detenerte con `break` en cualquier página sin descargar el resto
- probar paginación perezosa en `src/22_async_iterable.ts`: Ejecución limpia y tipada

**Problema real:** Un script acumula 100 páginas en un `Producto[]` gigante y Node cae con `JavaScript heap out of memory`.

**Modelo mental:** `async function*` + `for await (const lote of paginar())` procesa página por página manteniendo el consumo de RAM plano y tipado.

#### Cómo funciona

```mermaid
flowchart LR
  Gen["async function* paginar(): AsyncGenerator<string[]>"] --> Loop["for await (const pagina of ...)"]
```

1. **Declarar `async function*` devolviendo `AsyncGenerator<T>`:** Streaming natural con backpressure.
2. **Consumir limpiamente con `for await (const item of ...)`:** Puedes detenerte con `break` en cualquier página sin descargar el resto.
3. **Probar paginación perezosa en `src/22_async_iterable.ts`:** Ejecución limpia y tipada.

#### Conceptos clave
- **`AsyncGenerator<T>`:** Generador que produce valores asíncronos uno a uno usando `yield` y se consume con `for await...of`.
- **Consumo bajo demanda:** Solicitar la siguiente página solo después de terminar de procesar la actual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/22_async_iterable.ts`:

```ts
async function* paginarCatalogo(): AsyncGenerator<readonly string[]> {
  yield ['CAF-001', 'TAZ-002'];
  yield ['TEC-003', 'RAT-004'];
}

let vistos = 0;
for await (const lote of paginarCatalogo()) {
  vistos += lote.length;
}
console.log('Productos recorridos en streaming:', vistos);
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/22_async_iterable.ts
```

Puedes procesar millones de filas de una base de datos o API paginada con memoria constante `O(tamaño_lote)`.

**Salida esperada:**
```text
Productos recorridos en streaming: 4
```

**Trampa común:** Acumular todos los resultados de un `for await` dentro de un arreglo gigante anulando el beneficio del streaming.

**Si algo falla:**
- **Nota:** Si sales del bucle `for await` con `break`, el bloque `finally` del generador corre automáticamente para cerrar recursos.

#### Ejercicio verificable 3
¿Qué ventaja de memoria ofrece `async function*` + `for await` al recorrer una API paginada de 100 000 productos?

**Respuesta esperada:** Procesa una página a la vez con memoria constante en lugar de cargar todos los productos simultáneamente en RAM

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Patrón Result<T, E> tipado para flujos sin excepciones ocultas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una interfaz define `id?: string` y el código hace `id!.trim()` asumiendo que siempre viene. ¿Qué riesgo oculta el operador `!` y cómo lo resuelves de forma segura?

#### Procedimiento recomendado antes de programar (Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/typescript/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/typescript/8).
