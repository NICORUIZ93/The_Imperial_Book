# Módulo 5: Tipos mapeados, Template Literals e inferencia avanzada

> **Tu punto de partida real:** Ya dominas genéricos, uniones discriminadas y asincronía tipada. Ahora entras al nivel donde construyes librerías y tipos que se transforman automáticamente al cambiar tus modelos: **Mapped Types** (`[K in keyof T]`), **Template Literal Types** con remapeo `as` e inferencia mediante **tipos condicionales (`infer`)**.

> **De dónde venimos:** En el [Módulo 4: Result y asincronía](/curso/typescript/4) cerraste *Servicio asíncrono tipado con Result<T, E>, cancelación por AbortSignal y arquitectura desacoplada por puertos*. Ahora abres `~/labs/typescript/m5` dentro del proyecto **Migración a TypeScript** para dar el siguiente paso lógico: **Tipos mapeados, Template Literals e inferencia avanzada**.

## Aprende construyendo

### Tema 1: Tipos mapeados (`[K in keyof T]`) y modificadores (`+/- readonly`, `?`) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- construir tus propios **tipos mapeados** recorriendo todas las claves de un objeto (`[K in keyof T]`);
- entender cómo están implementados internamente `Partial`, `Required` y `Readonly` en TypeScript;
- añadir o **quitar** modificadores usando prefijos explícitos **`+readonly`**, **`-readonly`**, **`+?`** y **`-?`**.

> **Antes de seguir:** Los utility types `Partial`, `Readonly` y `Record` no están escritos en C++ dentro del compilador: son simples líneas de código TypeScript escritas con **Mapped Types**. Entender cómo funcionan te permite crear cualquier transformación propia a medida.

> **Problema real:** Tienes una entidad con todos sus campos `readonly` (`readonly id: string; readonly nombre: string`), pero en una función constructora interna o formulario necesitas una versión temporal modificable (**Mutable**) o una versión donde todos los campos pasen a ser funciones validadoras (`Validador<Usuario>`).

> **Modelo mental:** Un **Mapped Type** es literalmente un bucle `for ... in` **a nivel de tipos**. La sintaxis `{ [K in keyof T]: NuevaForma }` toma cada nombre de propiedad `K` perteneciente a `T` y genera un nuevo objeto transformado. Además, los prefijos **`+` y `-`** actúan como interruptores sobre modificadores existentes: **`-readonly`** quita la protección de solo lectura (creando `Mutable<T>`), y **`-?`** quita la opcionalidad (como hace `Required<T>`).

#### Cómo funciona

```mermaid
flowchart LR
  Base["T = { readonly id: string; nombre?: string }"] -->|" { [K in keyof T]: boolean } "| Flags["{ readonly id: boolean; nombre?: boolean }"]
  Base -->|" { -readonly [K in keyof T]-?: T[K] } "| MutReq["{ id: string; nombre: string }"]
```

1. **Preservación de modificadores:** Por defecto, `{ [K in keyof T]: NuevoValor }` conserva `readonly` y `?` originales de cada propiedad en `T`.
2. **Quitar modificadores con `-`:** `-readonly` convierte propiedades inmutables en editables; `-?` convierte propiedades opcionales en obligatorias.
3. **Transformar valores con `T[K]`:** Puedes envolver cada propiedad original en otra estructura, por ejemplo `type PromesasDe<T> = { [K in keyof T]: Promise<T[K]> }` o `type ErroresDe<T> = { [K in keyof T]?: string }`.

#### Glosario del tema
- **Tipo mapeado (Mapped type):** Tipo objeto que itera sobre una unión de claves (habitualmente `keyof T`) usando `[K in ...]` para derivar un nuevo tipo transformado.
- **Modificadores de mapeo (`+` / `-`):** Prefijos aplicados a `readonly` o `?` dentro de un tipo mapeado para agregar (`+`, opcional) o eliminar (`-`) dichos atributos en las propiedades resultantes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m5` · Archivo/entorno `src/index.ts` · Estado previo: arrancas limpio en `~/labs/typescript/m5` tras completar la preparación inicial del capítulo · Ejecución: `npx tsx src/index.ts`.

Implementa desde cero tus propios tipos mapeados `Mutable<T>` (quitando `readonly`), `ErroresCampo<T>` (convirtiendo cada campo a mensaje opcional) y `CamposOpcionales<T>`:

```ts
type Mutable<T> = {
  -readonly [K in keyof T]: T[K];
};

type ErroresCampo<T> = {
  [K in keyof T]?: string;
};

interface ConfigInmutable {
  readonly host: string;
  readonly puerto: number;
}

function construirConfig(modificar: (borrador: Mutable<ConfigInmutable>) => void): ConfigInmutable {
  const borrador: Mutable<ConfigInmutable> = { host: "localhost", puerto: 3000 };
  modificar(borrador);
  return borrador;
}

const final = construirConfig((cfg) => {
  cfg.puerto = 8080; // Permitido dentro del builder gracias a -readonly!
});

const errores: ErroresCampo<ConfigInmutable> = {
  puerto: "Debe ser menor a 65535",
};

console.log(final, errores);
```

> **Salida esperada:** Imprime `{ host: 'localhost', puerto: 8080 } { puerto: 'Debe ser menor a 65535' }`. Dentro del callback `cfg.puerto` es mutable gracias a `-readonly`, pero el objeto devuelto `final` vuelve a tener `readonly` bloqueando mutaciones exteriores.

> **Trampa común:** Olvidar que un tipo mapeado `{ [K in keyof T]: ... }` solo actúa en el primer nivel; si `T` tiene objetos anidados `readonly`, esos sub-objetos internos conservarán su `readonly` hasta aplicar recursión (que veremos en el Módulo 7).

> **Si algo falla:**
> - **Aplicas `[K in keyof T]` a un tipo que es una unión de strings o un primitivo en lugar de un objeto:** `keyof string` incluye todos los métodos de `String` (`charAt`, `slice`...); restringe siempre tus transformadores con `T extends object` cuando esperes objetos.

> **Dudas frecuentes:**
> - *¿Cómo hago opcionales solo **algunas** propiedades de un tipo objeto y dejo el resto obligatorias?* Combinando tipos utilitarios/mapeados: `Omit<T, K> & Partial<Pick<T, K>>`.

#### Ejercicio verificable 1
Dentro de un tipo mapeado en TypeScript, ¿qué prefijo exacto colocas delante de `readonly` para **eliminar** la restricción de solo lectura de todas las propiedades de `T`?

**Respuesta esperada:** -readonly
</details>

### Tema 2: Template Literal Types y remapeo de claves con `as` · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- construir combinaciones tipadas de cadenas con **Template Literal Types** (`` `on${Capitalize<E>}` ``);
- renombrar propiedades dinámicamente dentro de un tipo mapeado usando la cláusula **`as`** (`[K in keyof T as ...]`);
- filtrar propiedades específicas dentro de un tipo mapeado proyectando **`never`** en la cláusula `as`.

> **Antes de seguir:** Muchas APIs, eventos DOM, getters o variables de entorno siguen convenciones exactas de nombres (por ejemplo `usuario` -> `getUsuario` o `"click"` -> `"onClick"`). En TypeScript los strings a nivel de tipos también se pueden interpolar y transformar!

> **Problema real:** Tienes una `interface Estado { nombre: string; edad: number }` y quieres generar automáticamente el tipo `{ getNombre: () => string; getEdad: () => number }`, o extraer únicamente las claves cuyo valor sea `number` sin mantener una lista duplicada a mano.

> **Modelo mental:** Los **Template Literal Types** llevan las comillas invertidas `` `${A}_${B}` `` de JavaScript directo al mundo de los tipos: si `A = "GET" | "POST"` y `B = "users" | "orders"`, TypeScript calcula automáticamente el producto cartesiano de las 4 combinaciones! Combinado con **`as`** dentro de un tipo mapeado (`[K in keyof T as \`get\${Capitalize<string & K>}\`]`), puedes transformar los nombres de las claves sobre la marcha, y si alguna clave se mapea **`as never`**, TypeScript la **elimina del objeto resultante**!

#### Cómo funciona

```mermaid
flowchart LR
  Src["T = { nombre: string; edad: number }"] -->|"Mapped + as `get${Capitalize<string & K>}`"| Get["Getters<T> = { getNombre: () => string; getEdad: () => number }"]
  Src -->|"Mapped + as T[K] extends number ? K : never"| Filt["SoloNumeros<T> = { edad: number }"]
```

1. **Helpers de capitalización integrados:** TypeScript trae cuatro intrínsecos de alto rendimiento en el compilador: `Uppercase<S>`, `Lowercase<S>`, `Capitalize<S>` y `Uncapitalize<S>`.
2. **Por qué `string & K`:** `keyof T` devuelve `string | number | symbol`, pero los template literals no aceptan `symbol`; cruzar `string & K` filtra únicamente claves de texto de forma segura.
3. **Filtrado elegante con `as never`:** Si la expresión después de `as` evalúa a `never`, esa propiedad desaparece del tipo resultante (así puedes crear `PickByValue<T, V>` fácilmente).

#### Glosario del tema
- **Template Literal Type:** Tipo de cadena construido mediante interpolación `` `${TipoA}${TipoB}` `` que expande automáticamente combinaciones de uniones literales.
- **Key remapping (`as`):** Cláusula introducida en tipos mapeados (`[K in keyof T as NuevaClave]`) para renombrar o filtrar (devolviendo `never`) propiedades del tipo generado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m5` · Archivo/entorno `src/index.ts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/typescript/m5` · Ejecución: `npx tsx src/index.ts`.

Construye un transformador `Getters<T>` con Template Literals + `Capitalize` + remapeo `as`, y un filtro `SoloPorTipo<T, V>` que descarte claves no coincidentes devolviendo `never`:

```ts
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

type SoloPorTipo<T, TipoValor> = {
  [K in keyof T as T[K] extends TipoValor ? K : never]: T[K];
};

interface Producto {
  id: string;
  titulo: string;
  precio: number;
  stock: number;
}

type ProductoGetters = Getters<Producto>;
type NumerosProducto = SoloPorTipo<Producto, number>; // { precio: number; stock: number }

const getters: ProductoGetters = {
  getId: () => "P-1",
  getTitulo: () => "Monitor",
  getPrecio: () => 299,
  getStock: () => 12,
};

const metricas: NumerosProducto = { precio: 299, stock: 12 };
console.log(getters.getTitulo(), metricas);
```

> **Salida esperada:** `ProductoGetters` exige exactamente las claves `getId`, `getTitulo`, `getPrecio` y `getStock` con sus retornos reales, mientras `NumerosProducto` conserva únicamente `{ precio: number; stock: number }` eliminando `id` y `titulo` automáticamente.

> **Trampa común:** Generar uniones enormes de Template Literals combinando 4 o 5 uniones largas entre sí (`${A}_${B}_${C}_${D}`): si la multiplicación cartesiana supera las 100.000 combinaciones, TypeScript detiene la compilación con `Expression produces a union type that is too complex to represent`. Mantén tus combinaciones acotadas.

> **Si algo falla:**
> - **`Type 'K' is not assignable to type 'string | number | bigint | boolean | null | undefined'` dentro de `` `${Capitalize<K>}` ``:** `K` proviene de `keyof T` que puede incluir `symbol`; escribe `Capitalize<string & K>` o `Extract<K, string>`.

> **Dudas frecuentes:**
> - *¿Puedo validar formatos de strings reales con Template Literals, como rutas `/api/...` o versiones `v1.2`?* ¡Sí! Por ejemplo `type RutaApi = \`/api/v\${number}/\${string}\`` rechaza `"api/users"` sin barra inicial o versión faltante.

#### Ejercicio verificable 2
Dentro de un tipo mapeado `{ [K in keyof T as Condicion ? K : ...]: T[K] }`, ¿qué tipo debes devolver en la rama falsa después de `as` para que esa propiedad quede **excluida** del objeto resultante?

**Respuesta esperada:** never
</details>

### Tema 3: Tipos condicionales distributivos e `infer` para extraer tipos internos · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir lógica condicional a nivel de tipos usando **`T extends U ? X : Y`**;
- explicar cuándo ocurre la **distributividad** sobre uniones y cómo desactivarla con tuplas (`[T] extends [U]`) si es necesario;
- capturar y extraer tipos internos de promesas, arrays o funciones mediante la palabra clave **`infer`**.

> **Antes de seguir:** Así como `ReturnType<F>` y `Awaited<P>` extraen el tipo de retorno de una función o el valor de una promesa sin que lo escribas dos veces, tú mismo puedes extraer cualquier sub-tipo interno usando **`infer`**.

> **Problema real:** Recibes un tipo complejo `ApiResponse<Usuario[]>` o `Array<infer Item>` y necesitas obtener automáticamente el tipo del elemento interno, o escribir un tipo que devuelva `string` cuando el parámetro sea `number` y viceversa.

> **Modelo mental:** Un **tipo condicional** (`T extends U ? RamaSi : RamaNo`) es exactamente un operador ternario `?:` ejecutado en el mundo de los tipos. Si además pones **`infer R`** en el lado derecho del `extends` (`T extends Array<infer Item> ? Item : T`), le estás pidiendo a TypeScript: *"Si `T` encaja con la forma de un `Array`, **captura** lo que haya dentro de los corchetes `<...>` en una variable temporal llamada `Item` y devuélvemelo en la rama verdadera"*.

#### Cómo funciona

```mermaid
flowchart LR
  In["ElementoDe<T> = T extends readonly (infer U)[] ? U : T"] -->|"T = string[]"| Ext["Captura U = string -> devuelve string"]
  In -->|"T = number"| Keep["No es array -> devuelve number"]
  Dist["En T desnudo: MiCond<A | B>"] -->|"Distributivo"| Split["MiCond<A> | MiCond<B>"]
```

1. **Extracción con `infer`:** `type MiReturn<F> = F extends (...args: any[]) => infer R ? R : never;` es literalmente la definición real de `ReturnType` dentro de TypeScript!
2. **Distributividad automática:** Cuando `T` es un parámetro genérico **desnudo** (`T extends ...`), si le pasas una unión `string | number`, TypeScript aplica el condicional a cada miembro por separado y vuelve a unir los resultados (`Cond<string> | Cond<number>`). Así funciona `Exclude<T, U>` y `Extract<T, U>`.
3. **Evitar distribución cuando evalúas la unión entera:** Envuelve ambos lados en corchetes de tupla (`[T] extends [U] ? ...`) cuando quieras evaluar la unión como un todo sin partirla miembro por miembro.

#### Glosario del tema
- **Tipo condicional (`T extends U ? X : Y`):** Tipo que elige entre `X` o `Y` según si `T` es asignable a `U`.
- **Palabra clave `infer`:** Operador usado exclusivamente dentro de la condición `extends` de un tipo condicional para declarar e inferir una variable de tipo local a partir de una estructura coincidente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m5` · Archivo/entorno `meta-tipos.ts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/typescript/m5` · Ejecución: `npx tsx meta-tipos.ts`.

Implementa tipos condicionales con `infer` para extraer el elemento interno de arrays, el parámetro primero de una función y comprobar la diferencia entre condicional distributivo y no distributivo:

```ts
type DesenvolverArray<T> = T extends readonly (infer Item)[] ? Item : T;

type PrimerParametro<F> = F extends (primero: infer P, ...resto: any[]) => any ? P : never;

type AplanarSiEsArray = DesenvolverArray<string[]>; // string
type NoEsArray = DesenvolverArray<boolean>;           // boolean

function registrarUsuario(datos: { email: string; edad: number }, activo: boolean) {
  return { ...datos, activo };
}
type EntradaUsuario = PrimerParametro<typeof registrarUsuario>; // { email: string; edad: number }

// Distributivo vs no distributivo:
type EnArrayDistributivo<T> = T extends any ? T[] : never;
type EnArrayJunto<T> = [T] extends [any] ? T[] : never;

type ResDist = EnArrayDistributivo<string | number>; // string[] | number[]
type ResJunto = EnArrayJunto<string | number>;       // (string | number)[]

const ej1: AplanarSiEsArray = "hola";
const ej2: EntradaUsuario = { email: "a@b.com", edad: 30 };
const ej3: ResDist = ["a", "b"];
const ej4: ResJunto = ["a", 1];
console.log(ej1, ej2, ej3, ej4);
```

> **Salida esperada:** `AplanarSiEsArray` infiere `string`, `EntradaUsuario` infiere `{ email: string; edad: number }`, `ResDist` produce `string[] | number[]` (separados) y `ResJunto` produce `(string | number)[]` (mezclados), verificando todo con `tsc`.

> **Trampa común:** Usar `infer` fuera de la cláusula `extends` de un tipo condicional (por ejemplo intentar escribir `type X = Array<infer T>` directamente sin `? ... : ...`): `infer` solo es válido en la parte izquierda antes del `?` de un tipo condicional.

> **Si algo falla:**
> - **Un tipo condicional sobre una función con sobrecargas (`overloads`) solo infiere la última firma:** Por diseño de TypeScript, `infer` sobre funciones sobrecargadas inspecciona la última firma declarada.
> - **Tu tipo condicional evalúa `string | number` miembro a miembro cuando querías compararlo completo:** Envuelve en tupla `[T] extends [U]`.

> **Dudas frecuentes:**
> - *¿Puedo restringir qué puede capturar `infer` (TypeScript 4.7+)?* ¡Sí! `T extends [infer Head extends string, ...unknown[]] ? Head : never` permite poner `extends` directamente sobre la variable inferida sin anidar otro condicional.

#### Ejercicio verificable 3
Si tienes `type ExtraerValor<T> = T extends { valor: infer V } ? V : never;` y evalúas `ExtraerValor<{ id: number; valor: Date }>`, ¿qué tipo exacto devuelve TypeScript?

**Respuesta esperada:** Date
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Construye `meta-tipos.ts` verificando con `tsc --noEmit`:
1. Implementa `Mutable<T>` quitando `readonly` con `-readonly` y comprueba su funcionamiento sobre una interfaz con campos `readonly`.
2. Crea `EventosDe<T>` usando `Template Literal Types` y remapeo `as` para generar claves `` `on${Capitalize<string & K>}Change` `` a partir de cualquier interfaz de estado.
3. Escribe un tipo condicional `ExtraerPromesa<T>` usando `infer` que devuelva el tipo interno si `T` es una `Promise`, o `T` si no lo es.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Suite de transformadores de tipos con Mapped Types, Template Literals e inferencia condicional* en `~/labs/typescript/m5`. En el [Módulo 6: Zod y pruebas de tipos](/curso/typescript/6) tomarás exactamente esta base para construir **Validación en runtime con Zod, contratos HTTP y pruebas de tipos**.
