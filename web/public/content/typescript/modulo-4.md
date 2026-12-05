# Módulo 4: Asincronía tipada, patrón `Result<T, E>` y cancelación

> **Tu punto de partida real:** Ya modelas dominios infalibles en código síncrono. Ahora llevas esa misma seguridad a operaciones asíncronas de red y base de datos: eliminas excepciones silenciosas en promesas con **`Result<T, E>`**, controlas timeouts y cancelaciones con **`AbortSignal`** y desacoplas infraestructura mediante puertos e importaciones limpias (`verbatimModuleSyntax`).

> **De dónde venimos:** En el [Módulo 3: Modelado de dominio](/curso/typescript/3) cerraste *Módulo de dominio con máquina de estados exhaustiva mediante assertNever e identificadores branded*. Ahora abres `~/labs/typescript/m4` dentro del proyecto **Migración a TypeScript** para dar el siguiente paso lógico: **Asincronía tipada, patrón Result<T, E> y cancelación**.

## Aprende construyendo

### Tema 1: Promesas tipadas, `async`/`await` y errores explícitos con `Result<T, E>` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- entender por qué `Promise<T>` solo tipa el **caso exitoso** e ignora qué errores puede lanzar;
- modelar errores esperados de negocio como un **tipo explícito** con **`Result<T, E>`**;
- manejar bloques `catch (err)` en modo `strict` donde `err` es `unknown` sin hacer casts peligrosos.

> **Antes de seguir:** En TypeScript la firma `async function debitar(monto: number): Promise<Recibo>` **no te dice en absoluto** si puede fallar por saldo insuficiente o cuenta bloqueada; cualquier fallo por `throw` es invisible para quien llama a la función.

> **Problema real:** Un servicio lanza `throw new SaldoInsuficienteError()` dentro de una función `async`. El controlador olvida poner `try/catch`, la excepción no capturada tumba el endpoint con error `500`, o dentro del `catch (e)` alguien escribe `e.message` suponiendo que `e` es `Error` cuando alguien lanzó un texto o `null`.

> **Modelo mental:** Reserva **`throw`** para fallos catastróficos inesperados (bugs, memoria agotada, fallo grave de red). Para errores predecibles del dominio ("no hay fondos", "cupón vencido"), devuelve una caja sellada **`Result<T, E>`** que es simplemente una unión discriminada con dos caras: `{ ok: true; value: T } | { ok: false; error: E }`. Ahora la firma `Promise<Result<Recibo, ErrorDebito>>` **obliga en compilación** a revisar `.ok` antes de leer `.value` o `.error`!

#### Cómo funciona

```mermaid
flowchart LR
  Call["await debitar(cuenta, 100)"] --> Res{"Result<Recibo, ErrorDebito>"}
  Res -->|"res.ok === true"| Val["res.value: Recibo (seguro)"]
  Res -->|"res.ok === false"| Err["res.error: 'SIN_FONDOS' | 'CUENTA_CERRADA'"]
```

1. **Definición mínima de `Result<T, E>`:** `type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };` con pequeños helpers `ok(v)` y `err(e)`.
2. **`useUnknownInCatchVariables`:** Bajo `strict: true`, `catch (err)` tipa `err` como `unknown`; valida siempre con `err instanceof Error ? err.message : String(err)`.
3. **Composición limpia:** Quien llama a un servicio que retorna `Result<T, E>` sabe exactamente qué códigos de error de negocio pueden ocurrir sin inspeccionar la implementación interna.

#### Glosario del tema
- **Patrón `Result<T, E>`:** Tipo unión discriminado que representa explícitamente el éxito (`T`) o el fallo esperado (`E`) como valor de retorno en lugar de lanzar excepciones invisibles.
- **`useUnknownInCatchVariables`:** Regla incluida en `"strict": true` que tipa las variables de bloques `catch (err)` como `unknown` en lugar de `any` para forzar validación segura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m4` · Archivo/entorno `tsconfig.json` · Estado previo: arrancas limpio en `~/labs/typescript/m4` tras completar la preparación inicial del capítulo · Ejecución: `npx tsx tsconfig.json`.

Implementa `Result<T, E>`, helpers `ok`/`err` y una función asíncrona `debitar` que devuelva errores discriminados explícitos en lugar de lanzar excepciones de negocio:

```ts
type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

type ErrorDebito =
  | { tipo: "saldo_insuficiente"; disponible: number }
  | { tipo: "monto_invalido" };

async function debitar(saldoActual: number, monto: number): Promise<Result<number, ErrorDebito>> {
  if (monto <= 0) return err({ tipo: "monto_invalido" });
  if (monto > saldoActual) return err({ tipo: "saldo_insuficiente", disponible: saldoActual });
  return ok(saldoActual - monto);
}

async function main() {
  const resultado = await debitar(100, 150);
  if (!resultado.ok) {
    if (resultado.error.tipo === "saldo_insuficiente") {
      console.log(`Rechazado: solo hay ${resultado.error.disponible}`);
    } else {
      console.log("Rechazado: monto debe ser positivo");
    }
    return;
  }
  console.log(`Nuevo saldo: ${resultado.value}`);
}

main();
```

> **Salida esperada:** Imprime `Rechazado: solo hay 100` sin ningún `try/catch` ruidoso y con seguridad total de tipos sobre `resultado.error.disponible`.

> **Trampa común:** Envolver llamadas de librería que lanzan errores inesperados dentro de `try/catch` devolviendo `err("falló")` y **ocultar** la pila original de un bug de programación (`TypeError: undefined is not a function`): captura solo errores conocidos o conserva la causa original en el log antes de mapear a `err(...)`.

> **Si algo falla:**
> - **`ok(10)` no es asignable a `Result<number, ErrorDebito>`:** Asegúrate de tipar `ok<T>(v: T): Result<T, never>` y `err<E>(e: E): Result<never, E>` usando `never` en el lado opuesto para que encajen con cualquier `Result<T, E>`.

> **Dudas frecuentes:**
> - *¿Por qué `Promise.resolve(...)` o `async` nunca permite anidar `Promise<Promise<T>>`?* Porque las promesas de JavaScript aplana automáticamente promesas anidadas (`Awaited<T>`), así que `async` siempre devuelve un único nivel `Promise<T>`.

#### Ejercicio verificable 1
Bajo `"strict": true` en `tsconfig.json`, ¿con qué tipo asigna TypeScript automáticamente la variable `e` dentro de un bloque `try { ... } catch (e) { ... }`?

**Respuesta esperada:** unknown
</details>

### Tema 2: Concurrencia acotada, `Promise.allSettled` y cancelación con `AbortSignal` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- elegir con criterio entre **`Promise.all`**, **`Promise.allSettled`** y **`Promise.race`** según si toleras fallos parciales;
- evitar saturar bases de datos o APIs ejecutando tareas con **concurrencia acotada**;
- cancelar operaciones HTTP y temporizadores reales en curso mediante **`AbortController`** y **`AbortSignal.timeout`**.

> **Antes de seguir:** Usar `Promise.race([fetch(url), timeoutPromise])` **no cancela** la petición `fetch` subyacente: la petición HTTP sigue abierta consumiendo sockets y memoria en segundo plano aunque hayas ignorado su respuesta!

> **Problema real:** Necesitas consultar 500 URLs externas. Si haces `await` en un bucle `for`, tarda 100 segundos; si lanzas `Promise.all(urls.map(fetch))` de golpe, abres 500 conexiones simultáneas, te bloquean por rate-limit (`429`) y el primer fallo aborta toda la lista tirando los 499 resultados ya obtenidos.

> **Modelo mental:** **`Promise.allSettled`** espera a que **todas** las promesas terminen (éxito o fallo) entregándote un resumen discriminado `{ status: "fulfilled", value } | { status: "rejected", reason }`. Para no lanzar 500 peticiones a la vez, construyes un pequeño **pool de trabajadores** (*worker pool* de concurrencia `N = 5`) donde solo 5 corren en paralelo. Y para cortar de verdad una operación lenta sin dejar fugas, pasas un **`AbortSignal`** (`AbortSignal.timeout(3000)` o `AbortController.signal`) al `fetch` o función cancelable para que aborte el socket físico al instante.

#### Cómo funciona

```mermaid
flowchart LR
  Pool["Cola de 50 tareas (concurrencia = 3) + AbortSignal"] --> W1["Worker 1"]
  Pool --> W2["Worker 2"]
  Pool --> W3["Worker 3"]
  Sig["AbortSignal.timeout(2000)"] -->|"Si expira o aborta"| Stop["Cancela fetch real y detiene nuevos turnos"]
```

1. **`Promise.all` vs `allSettled`:** Usa `Promise.all` cuando el fallo de una sola pieza invalide toda la operación; usa `Promise.allSettled` cuando quieras recoger éxitos parciales y reportar fallos individuales.
2. **Cancelación real (`AbortSignal`):** `fetch(url, { signal })` y muchas APIs modernas de Node (`timers/promises`, `fs`, streams) escuchan `signal`; al llamar `controller.abort()`, la operación se detiene de raíz rechazando con `AbortError`.
3. **Combinar señales (`AbortSignal.any`):** En Node 20+ y navegadores modernos, `AbortSignal.any([signalUsuario, AbortSignal.timeout(5000)])` cancela tanto si el usuario cancela como si vence el timeout.

#### Glosario del tema
- **`Promise.allSettled`:** Combinador que espera a todas las promesas de entrada sin cortocircuitar en rechazos, devolviendo un arreglo con objetos `{ status: "fulfilled" | "rejected" }`.
- **`AbortSignal` / `AbortController`:** API estándar de la plataforma web y Node.js para propagar señales de cancelación y timeouts reales hacia tareas asíncronas en curso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m4` · Archivo/entorno `src/index.ts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/typescript/m4` · Ejecución: `npx tsx src/index.ts`.

Implementa un ejecutor genérico con concurrencia acotada y soporte de `AbortSignal` (`mapWithConcurrency`), junto con un ejemplo de `Promise.allSettled` y `AbortSignal.timeout`:

```ts
async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limite: number,
  worker: (item: T, signal: AbortSignal) => Promise<R>,
  signal: AbortSignal = AbortSignal.timeout(5000)
): Promise<PromiseSettledResult<R>[]> {
  const resultados: PromiseSettledResult<R>[] = new Array(items.length);
  let indiceSiguiente = 0;

  async function ejecutarTrabajador() {
    while (indiceSiguiente < items.length) {
      if (signal.aborted) {
        throw new Error("Operación cancelada por AbortSignal");
      }
      const idx = indiceSiguiente++;
      try {
        const valor = await worker(items[idx]!, signal);
        resultados[idx] = { status: "fulfilled", value: valor };
      } catch (reason) {
        resultados[idx] = { status: "rejected", reason };
      }
    }
  }

  const workers = Array.from({ length: Math.min(limite, items.length) }, ejecutarTrabajador);
  await Promise.all(workers);
  return resultados;
}

async function demo() {
  const salida = await mapWithConcurrency(
    [1, 2, 3, 4],
    2,
    async (n) => {
      if (n === 3) throw new Error("Fallo en item 3");
      return n * 10;
    }
  );
  console.log(salida);
}

demo();
```

> **Salida esperada:** Ejecuta máximo `2` tareas simultáneamente y devuelve los 4 resultados completos: `fulfilled` (`10`, `20`, `40`) y `rejected` únicamente en el índice `2` (`Fallo en item 3`) sin perder los demás.

> **Trampa común:** Olvidar pasar `signal` dentro de las llamadas hijas (como `fetch(url, { signal })`): si solo chequeas `signal.aborted` al inicio del bucle, una petición colgada durante 60 segundos seguirá colgada sin enterarse de que expiró el timeout.

> **Si algo falla:**
> - **`signal.aborted` da error al comprobar `items[idx]` bajo `noUncheckedIndexedAccess`:** Como verificamos `indiceSiguiente < items.length` antes de incrementarlo, o bien compruebas `const item = items[idx]; if (item === undefined) continue;`, evitas cualquier aserción `!`.
> - **`AbortSignal.timeout` no existe en versiones muy viejas de Node (< 17.3):** Actualiza a Node LTS (20/22) o usa `const ac = new AbortController(); setTimeout(() => ac.abort(), ms)`.

> **Dudas frecuentes:**
> - *¿Cómo distingo en `catch (e)` un timeout/cancelación de un error de red normal?* Comprueba `(e instanceof DOMException && e.name === "AbortError") || (e instanceof Error && e.name === "TimeoutError")` (o inspecciona `signal.reason`).

#### Ejercicio verificable 2
¿Por qué `Promise.race([fetch(url), esperarTimeout(3000)])` es inferior a pasar `{ signal: AbortSignal.timeout(3000) }` directo al `fetch`?

**Respuesta esperada:** Porque Promise.race ignora el resultado tras 3000ms pero deja la petición fetch corriendo en red sin cancelarla, mientras AbortSignal sí la aborta realmente
</details>

### Tema 3: Inversión de dependencias con puertos `interface` y `verbatimModuleSyntax` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- desacoplar tus casos de uso de librerías concretas (HTTP, SQL, reloj del sistema) definiendo **puertos (`interface`)**;
- escribir pruebas unitarias rápidas en memoria inyectando implementaciones falsas (*fakes*) tipadas sin librerías pesadas de mocking;
- evitar errores de bundlers ESM/Node usando **`import type`** y la opción **`verbatimModuleSyntax: true`** en `tsconfig.json`.

> **Antes de seguir:** Si un caso de uso importa directamente `fetch` o un cliente de PostgreSQL por dentro, no puedes probar tu lógica de negocio sin levantar red o base de datos. Invertir dependencias con interfaces simples lo vuelve testeable en 1 milisegundo.

> **Problema real:** Un módulo importa `import { Usuario } from "./tipos.js"` (donde `Usuario` es una `interface`) y lo compila `esbuild`, `swc` o Node `--experimental-strip-types`. Como no pusiste `import type`, la herramienta transpiladora por archivo individual no sabe que `Usuario` no existe en tiempo de ejecución y emite un `import { Usuario }` roto que falla con `SyntaxError: does not provide an export named 'Usuario'`.

> **Modelo mental:** Un **puerto (`interface RepositorioPagos`)** es un enchufe estándar en la pared de tu lógica de dominio: al caso de uso no le importa si detrás hay un adaptador real conectado a PostgreSQL o un adaptador falso en memoria (`Map`) para tus tests. Y **`verbatimModuleSyntax: true`** en `tsconfig.json` es una regla sencilla y clarísima: **todo lo que solo exista como tipo en tiempo de compilación (`interface`, `type`) DEBE importarse con `import type`**, garantizando que cualquier bundler o Node lo borre de forma 100 % predecible.

#### Cómo funciona

```mermaid
flowchart LR
  UseCase["Caso de uso: procesarOrden(repo: OrdenRepo, reloj: Reloj)"] -->|"Depende solo de interfaces (import type)"| Port["Puerto: interface OrdenRepo"]
  Prod["Adaptador PostgresOrdenRepo"] -.->|"implements"| Port
  Test["Adaptador MemoriaOrdenRepo"] -.->|"implements"| Port
```

1. **Inversión de dependencias sin complejidad:** En TypeScript no necesitas frameworks pesados de inyección de dependencias: basta pasar un objeto que cumpla `interface Puerto` como parámetro de tu función fábrica o clase (`crearServicio(deps: { repo: OrdenRepo })`).
2. **Regla estricta `verbatimModuleSyntax`:** `import type { Usuario } from "./modelos.js";` o `import { type Usuario, crearUsuario } from "./modelos.js";` garantiza cero imports fantasma en JavaScript emitido.
3. **Pruebas sin mocking frágil:** Implementar `class RepoMemoria implements OrdenRepo` toma diez líneas y verifica contratos reales en compilación mucho mejor que `jest.fn()` llenos de `any`.

#### Glosario del tema
- **Puerto (Inversión de dependencias):** `interface` definida en la capa de dominio/aplicación que describe qué necesita de la infraestructura sin acoplarse a ninguna implementación concreta.
- **`verbatimModuleSyntax`:** Opción de `tsconfig.json` que prohíbe eliminar silenciosamente importaciones normales de tipos, exigiendo escribir explícitamente `import type` para evitar errores en transpilers ESM.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m4` · Archivo/entorno `tsconfig.json` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/typescript/m4` · Ejecución: `npx tsx tsconfig.json`.

Estructura un caso de uso desacoplado por puerto (`interface Notificador`), un adaptador en memoria para tests y sintaxis limpia compatible con `verbatimModuleSyntax: true`:

```ts
// tipos.ts (simulado en un único bloque modular)
export interface Notificador {
  enviar(destino: string, mensaje: string): Promise<void>;
}

// servicio.ts -> usaría: import type { Notificador } from "./tipos.js";
export function crearServicioBienvenida(notificador: Notificador) {
  return async function darBienvenida(email: string): Promise<{ enviado: boolean }> {
    if (!email.includes("@")) return { enviado: false };
    await notificador.enviar(email, "Bienvenido a Academia Floci");
    return { enviado: true };
  };
}

// test-en-memoria.ts
const enviados: Array<{ destino: string; mensaje: string }> = [];
const notificadorMemoria: Notificador = {
  async enviar(destino, mensaje) {
    enviados.push({ destino, mensaje });
  },
};

async function probar() {
  const darBienvenida = crearServicioBienvenida(notificadorMemoria);
  const res = await darBienvenida("ana@floci.dev");
  console.log(res, enviados);
}

probar();
```

> **Salida esperada:** Imprime `{ enviado: true } [ { destino: 'ana@floci.dev', mensaje: 'Bienvenido a Academia Floci' } ]`, probando toda la lógica asíncrona instantáneamente sin enviar correos reales ni mockear globals.

> **Trampa común:** Olvidar añadir `type` al importar interfaces/tipos cuando activas `verbatimModuleSyntax: true`, obteniendo el error `'Notificador' is a type and must be imported using a type-only import`.

> **Si algo falla:**
> - **Con `moduleResolution: "NodeNext"`, TypeScript te pide extensión `.js` en tus imports relativos aunque tu archivo fuente sea `.ts`:** Es el estándar de ESM en TypeScript cuando emite `.js`; escribe `import type { Notificador } from "./tipos.js"` porque ese será el nombre real del archivo al ejecutarse en Node. (Si usas un bundler como Vite/tsup sin emitir directo para Node, puedes usar `"moduleResolution": "Bundler"`).

> **Dudas frecuentes:**
> - *¿Puedo mezclar valores e interfaces en una sola línea `import` bajo `verbatimModuleSyntax`?* Sí: usa `import { crearServicio, type Notificador } from "./servicio.js";`, así `tsc` borra únicamente `type Notificador` y conserva `crearServicio`.

#### Ejercicio verificable 3
Cuando activas `"verbatimModuleSyntax": true` en `tsconfig.json`, ¿qué sintaxis obligatoria debes usar al importar una `interface` o `type` desde otro archivo?

**Respuesta esperada:** import type
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu dominio de asincronía tipada construyendo `sincronizador.ts`:
1. Define `Result<T, E>` y una función `descargarItem(id: string, signal: AbortSignal): Promise<Result<string, "timeout" | "no_encontrado">>`.
2. Procesa un arreglo de 6 IDs con concurrencia máxima de `2` usando `Promise.allSettled` y `AbortSignal.timeout(2000)`.
3. Separa el proveedor de descarga detrás de un puerto `interface ProveedorDatos` importado con `import type`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Servicio asíncrono tipado con Result<T, E>, cancelación por AbortSignal y arquitectura desacoplada por puertos* en `~/labs/typescript/m4`. En el [Módulo 5: Tipos mapeados e infer](/curso/typescript/5) tomarás exactamente esta base para construir **Tipos mapeados, Template Literals e inferencia avanzada**.
