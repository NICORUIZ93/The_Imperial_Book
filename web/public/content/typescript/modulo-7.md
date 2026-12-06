# Módulo 7: Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw

> **De dónde venimos:** En el [Módulo 6: tsconfig y validación runtime](/curso/typescript/6) dejaste listo en `~/labs/typescript/aurora-ts`: *Configuración strict hardening y validador de frontera de entrada en src/19_validacion_frontera.ts*. Seguimos trabajando dentro de **la misma carpeta `~/labs/typescript/aurora-ts`** de **Tienda Aurora TypeScript (aurora-ts)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw**.

## Aprende construyendo

### Tema 1: Patrón Result<T, E> tipado para flujos sin excepciones ocultas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear helpers genéricos `ok(valor)` y `err(error)`: Limpios y sin dependencias externas
- acompañar con una unión de errores de dominio (`"no_existe" | "sin_stock"`): El llamador conoce todos los casos posibles
- probar el flujo completo asíncrono: Cero excepciones silenciosas

> **Antes de empezar:** En TypeScript las funciones no declaran qué excepciones pueden lanzar (`throws` no existe). Devolver `Promise<Result<T, ErrorDominio>>` hace explícito cada posible error en la firma.

> **Problema real:** Un `try/catch` captura errores inesperados y de negocio mezclados sin saber qué fallos puede devolver un servicio.

> **Modelo mental:** Con `Result<T, E>` (como en Rust/Kotlin), el éxito trae `{ ok: true, valor: T }` y el fallo trae `{ ok: false, error: E }` con un `E` estrictamente tipado.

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

#### Glosario del tema
- **`Result<T, E>`:** Unión discriminada que modela explícitamente éxito (`T`) o error tipado (`E`) en el tipo de retorno.
- **Error tipado:** Unión de causas concretas de negocio verificable con `switch` exhaustivo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/20_async_result.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && node src/20_async_result.ts`.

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

> **Salida esperada:**
> ```text
> { ok: true, valor: { sku: 'CAF-001', restante: 3 } }
> { ok: false, error: 'SIN_STOCK' }
> ```

> **Trampa común:** Ignorar la propiedad `if (!res.ok)` y tratar de leer `res.valor`: TypeScript lo prohíbe hasta que compruebes `res.ok`.

> **Si algo falla:**
> - **Librería popular:** Si quieres encadenadores `.map`/`.andThen` listos en un equipo grande, `neverthrow` implementa exactamente este patrón.

> **Dudas frecuentes:**
> - *¿Cuándo sí usar `throw`?* Para bugs irrecuperables o en capas adaptadoras que traducen fallos a respuestas HTTP.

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

> **Antes de empezar:** TypeScript preserva las tuplas exactas en `Promise.all([p1, p2])`: si `p1` devuelve `Producto` y `p2` devuelve `number`, `const [prod, envio] = await Promise.all([p1, p2])` tiene tipos exactos `[Producto, number]`.

> **Problema real:** Hacer `await` en serie uno tras otro duplica el tiempo de respuesta cuando ambas consultas son independientes.

> **Modelo mental:** Usa `Promise.all` cuando todas son obligatorias, `Promise.allSettled` cuando algunas son opcionales (degradación parcial) y pasa siempre un `AbortSignal` para poder cancelar.

#### Cómo funciona

```mermaid
flowchart LR
  A["Promise.all([precio, envio])"] --> Tup["Tupla tipada [number, number] en paralelo"]
```

1. **Aprovechar la inferencia de tuplas en `Promise.all`:** Tipos exactos por posición sin casts.
2. **Usar `Promise.allSettled` con narrowing `r.status === "fulfilled"`:** Tolerante a fallos parciales.
3. **Aceptar `signal?: AbortSignal` en operaciones asíncronas largas:** Cancelación estándar web y Node.

#### Glosario del tema
- **Inferencia de tupla en `Promise.all`:** Capacidad de TypeScript de conservar el tipo distinto de cada promesa del arreglo por posición.
- **`AbortSignal`:** Señal estándar para cancelar `fetch`, timers o tareas asíncronas cooperativamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/21_concurrencia.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && node src/21_concurrencia.ts`.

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

> **Salida esperada:**
> ```text
> Total paralelo: 1990
> ```

> **Trampa común:** Usar `async` dentro de `Array.prototype.forEach(async x => ...)`: `forEach` NO espera las promesas; usa `for (const x of lista)` (secuencial) o `Promise.all(lista.map(...))` (paralelo).

> **Si algo falla:**
> - **Límite de concurrencia:** Para 1 000 URLs no hagas `Promise.all` de golpe (satura sockets); procesa en lotes o con `p-limit`.

> **Dudas frecuentes:**
> - *¿`async` siempre devuelve `Promise`?* Sí: `async function f(): Promise<number>` envuelve automáticamente el retorno en una `Promise`.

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

> **Antes de empezar:** Cuando lees una API paginada de 50 000 productos, cargarlos todos en un arreglo colapsa la memoria. Un generador `async function*` entrega una página a la vez bajo demanda.

> **Problema real:** Un script acumula 100 páginas en un `Producto[]` gigante y Node cae con `JavaScript heap out of memory`.

> **Modelo mental:** `async function*` + `for await (const lote of paginar())` procesa página por página manteniendo el consumo de RAM plano y tipado.

#### Cómo funciona

```mermaid
flowchart LR
  Gen["async function* paginar(): AsyncGenerator<string[]>"] --> Loop["for await (const pagina of ...)"]
```

1. **Declarar `async function*` devolviendo `AsyncGenerator<T>`:** Streaming natural con backpressure.
2. **Consumir limpiamente con `for await (const item of ...)`:** Puedes detenerte con `break` en cualquier página sin descargar el resto.
3. **Probar paginación perezosa en `src/22_async_iterable.ts`:** Ejecución limpia y tipada.

#### Glosario del tema
- **`AsyncGenerator<T>`:** Generador que produce valores asíncronos uno a uno usando `yield` y se consume con `for await...of`.
- **Consumo bajo demanda:** Solicitar la siguiente página solo después de terminar de procesar la actual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/22_async_iterable.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && node src/22_async_iterable.ts`.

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

> **Salida esperada:**
> ```text
> Productos recorridos en streaming: 4
> ```

> **Trampa común:** Acumular todos los resultados de un `for await` dentro de un arreglo gigante anulando el beneficio del streaming.

> **Si algo falla:**
> - **Nota:** Si sales del bucle `for await` con `break`, el bloque `finally` del generador corre automáticamente para cerrar recursos.

> **Dudas frecuentes:**
> - *¿Sirve para Server-Sent Events (SSE) o respuestas streaming de IA?* Sí: es exactamente el patrón de lectura de streams modernos.

#### Ejercicio verificable 3
¿Qué ventaja de memoria ofrece `async function*` + `for await` al recorrer una API paginada de 100 000 productos?

**Respuesta esperada:** Procesa una página a la vez con memoria constante en lugar de cargar todos los productos simultáneamente en RAM

</details>

> **Hacia dónde vamos:** Ya tienes listo *Cliente asíncrono tipado y patrón Result<T, E> en src/20_async_result.ts* dentro de `~/labs/typescript/aurora-ts`. En el [Módulo 8: Testing y contratos TS](/curso/typescript/8) continuaremos sobre estos mismos archivos para avanzar a **Testing tipado y contratos Full-Stack (API <-> Frontend)**.
