# Módulo 3: Asincronía tipada, manejo de errores con `Result` y arquitectura modular

> Sustituye excepciones opacas y cascadas de `try/catch` sin contrato por errores tipados explícitos, concurrencia cancelable con `AbortSignal` e inyección de dependencias desacoplada por interfaces.

## Aprende construyendo

### Tema 1: Errores tipados con el patrón `Result<T, E>` frente a `throw` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diferenciar defectos imprevistos (*bugs*) de fallos esperados de negocio;
- implementar un tipo `Result<T, E>` ligero y componible sin dependencias externas;
- obligar al llamador a manejar cada variante de error antes de acceder al valor exitoso.

> **Problema real:** una función `async function cobrar(): Promise<Recibo>` declara solo `Promise<Recibo>`, pero lanza `TarjetaExpiradaError`, `FondosInsuficientesError` o `TimeoutError`. Quien la invoca olvida capturar alguno y un error esperado termina devolviendo un HTTP 500 genérico.

> **Modelo mental:** en TypeScript, `throw` es invisible en la firma de la función (equivale a un *goto* sin tipo). `Result<T, E>` trae los fallos esperados de vuelta al valor de retorno, igual que un paquete sellado con dos etiquetas posibles: `{ ok: true; value: T }` o `{ ok: false; error: E }`.

#### Cómo funciona

```mermaid
flowchart LR
  Call["cobrar(monto)"] --> Res{"Result&lt;Recibo, ErrorCobro&gt;"}
  Res -->|"ok === true"| Ok["Recibo tipado"]
  Res -->|"ok === false"| Err["ErrorCobro discriminado (switch exhaustivo)"]
```

Reserva `throw` únicamente para invariantes rotos o fallos irrecuperables de infraestructura; usa `Result<T, E>` en casos de uso, validaciones y adaptadores externos.

#### Glosario del tema
- **`Result<T, E>`:** unión discriminada que representa éxito (`ok: true`) o fallo tipado (`ok: false`).
- **Error de dominio:** condición esperada del negocio (stock agotado, saldo insuficiente) que forma parte del contrato público de una función.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Escribe el módulo `result.ts` y aplícalo a una operación bancaria con errores discriminados:

```ts
export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

type ErrorDebito =
  | { tipo: 'MONTO_INVALIDO'; minimo: number }
  | { tipo: 'SALDO_INSUFICIENTE'; disponible: number };

export function debitar(saldo: number, monto: number): Result<number, ErrorDebito> {
  if (monto <= 0) return err({ tipo: 'MONTO_INVALIDO', minimo: 1 });
  if (monto > saldo) return err({ tipo: 'SALDO_INSUFICIENTE', disponible: saldo });
  return ok(saldo - monto);
}

const r = debitar(100, 150);
if (!r.ok) {
  console.error(r.error.tipo); // autocompletado y type-safe
}
```

> **Trampa común:** hacer `catch (e: any)` o `catch (e: Error)` en TypeScript. Con `useUnknownInCatchVariables: true` (activo por defecto en `strict`), `e` es `unknown`; encapsula el parseo con un helper `toError(e)` en los bordes del sistema.

#### Ejercicio verificable 1
En modo `strict: true`, ¿de qué tipo es la variable capturada en `catch (err)` antes de hacer narrowing?

**Respuesta esperada:** unknown
</details>

### Tema 2: Concurrencia acotada, timeouts y cancelación con `AbortSignal` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- propagar cancelaciones reales mediante `AbortController` y `AbortSignal.timeout()`;
- controlar concurrencia con límites fijos en lugar de saturar conexiones con `Promise.all` sin cota;
- distinguir entre `Promise.all`, `Promise.allSettled` y `Promise.race` según tolerancia a fallos parciales.

> **Problema real:** disparas `await Promise.all(ids.map(id => fetchUser(id)))` sobre 5 000 IDs; agotas el pool de conexiones en dos segundos, algunos requests quedan colgados 60 s y los que canceló el usuario siguen consumiendo CPU hasta terminar.

> **Modelo mental:** cada operación asíncrona sin límite de tiempo o concurrencia es una fuga potencial de recursos. `AbortSignal` actúa como un cable de freno compartido por todo el árbol de llamadas: cuando el padre corta la señal, las hojas abortan su socket y liberan memoria de inmediato.

#### Cómo funciona

```mermaid
flowchart LR
  Ctrl["AbortController / timeout(3000)"] -->|"signal"| Worker1["Fetch A (aborta si excede)"]
  Ctrl -->|"signal"| Worker2["Fetch B (aborta si excede)"]
  Queue["Cola con límite N=4"] --> Worker1
  Queue --> Worker2
```

Limitar la cola a `N` workers simultáneos mediante `mapWithConcurrency` impide agotar el pool de conexiones como ocurriría con `Promise.all` sin cota. En paralelo, un mismo `AbortSignal` (creado con `AbortController` o `AbortSignal.timeout(3000)`) se propaga a cada `worker` y `fetch`, verificando `signal.throwIfAborted()` antes de despachar el siguiente elemento. Cuando vence el plazo o se cancela la operación, todos los requests en vuelo abortan sus sockets de inmediato sin dejar fugas de memoria ni CPU.

#### Glosario del tema
- **`AbortSignal`:** token estándar observable que notifica a APIs como `fetch`, `fs/promises` o timers cuando una operación debe cancelarse.
- **Pool de concurrencia:** mecanismo que limita cuántas promesas corren simultáneamente sobre una lista grande de tareas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Implementa un ejecutor concurrente con límite máximo y soporte de `AbortSignal`:

```ts
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  worker: (item: T, signal: AbortSignal) => Promise<R>,
  signal: AbortSignal = new AbortController().signal,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;

  async function runWorker(): Promise<void> {
    while (nextIndex < items.length) {
      signal.throwIfAborted();
      const current = nextIndex++;
      results[current] = await worker(items[current], signal);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => runWorker());
  await Promise.all(workers);
  return results;
}
```

> **Trampa común:** usar `Promise.race([fetch(url), timeout(3000)])` sin pasar `signal` a `fetch`. El `race` resuelve con error a los 3 segundos, pero el `fetch` subyacente sigue abierto hasta que responda el servidor o expire el socket del sistema operativo.

#### Ejercicio verificable 2
¿Qué método estático estándar de `AbortSignal` crea una señal que se aborta automáticamente después de `ms` milisegundos sin tener que crear y limpiar un `setTimeout` manual?

**Respuesta esperada:** AbortSignal.timeout
</details>

### Tema 3: Arquitectura modular, inversión de dependencias y fronteras limpias · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- desacoplar lógica de dominio de adaptadores I/O definiendo interfaces (*ports*) explícitas;
- eliminar importaciones circulares y barriles (*barrel files*) excesivos;
- activar `import type` y `verbatimModuleSyntax` para evitar dependencias accidentales en runtime.

> **Problema real:** tu caso de uso importa directamente el cliente de PostgreSQL; para probar una regla de cálculo en Vitest terminas levantando una base real o parcheando módulos globales con mocks frágiles, mientras Vite incluye librerías de servidor en el bundle del navegador por un `index.ts` central.

> **Modelo mental:** los tipos existen solo en compilación y los valores sobreviven en JavaScript. Al activar `verbatimModuleSyntax`, cada `import type` desaparece al compilar a `.js`, garantizando cero código fantasma y módulos livianos con tree-shaking predecible.

#### Cómo funciona

```mermaid
flowchart LR
  UC["Caso de Uso (depende solo de RepoPort)"] --> Port["interface RepoPort"]
  PgRepo["PostgresRepo implements RepoPort"] -.->|"implementa"| Port
  MemRepo["InMemoryRepo implements RepoPort"] -.->|"test rápido"| Port
```

El caso de uso (como `RegistrarUsuario`) depende únicamente de un puerto abstracto (`RepoPort` o `NotificadorPort`) importado con `import type` bajo `verbatimModuleSyntax`. Tanto el adaptador de producción (`PostgresRepo`) como el doble de pruebas (`InMemoryRepo`) implementan esa interfaz desde fuera hacia el puerto, invirtiendo la dirección de las dependencias. Así ejecutas pruebas unitarias rápidas en memoria sin levantar bases de datos reales y evitas arrastrar librerías de servidor en bundles de cliente.

#### Glosario del tema
- **`verbatimModuleSyntax`:** opción de `tsconfig.json` que exige `import type` cuando un símbolo se usa exclusivamente como anotación de tipo.
- **Inversión de dependencias:** principio por el cual módulos de negocio declaran las interfaces que necesitan en vez de depender de implementaciones concretas de infraestructura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Define un puerto en dominio y dos adaptadores intercambiables (producción y memoria para tests):

```ts
// ports/notificador.port.ts
export interface MensajeCorreo {
  para: string;
  asunto: string;
}

export interface NotificadorPort {
  enviar(mensaje: MensajeCorreo, signal?: AbortSignal): Promise<void>;
}

// use-cases/registrar-usuario.ts
export class RegistrarUsuario {
  constructor(private readonly notificador: NotificadorPort) {}

  async ejecutar(email: string, signal?: AbortSignal): Promise<void> {
    await this.notificador.enviar({ para: email, asunto: 'Bienvenido' }, signal);
  }
}
```

> **Trampa común:** crear archivos `index.ts` re-exportando todo en cada carpeta (`export * from './modulo'`). Además de fomentar ciclos de importación en tiempo de carga, dificultan que bundlers y Node ESM determinen qué archivos pueden descartarse.

#### Ejercicio verificable 3
¿Qué opción de `tsconfig.json` obliga a marcar explícitamente con `import type` todas las importaciones usadas únicamente como tipos para que desaparezcan limpiamente en el JS emitido?

**Respuesta esperada:** verbatimModuleSyntax
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Implementa el flujo `cobrarSuscripcion`:
- Retorna `Result<Recibo, ErrorSuscripcion>` sin lanzar excepciones de negocio;
- Usa `mapWithConcurrency` con límite 3 y `AbortSignal.timeout(5000)` para procesar lotes de facturas;
- Compila con `strict: true`, `useUnknownInCatchVariables: true` y `verbatimModuleSyntax: true`.
