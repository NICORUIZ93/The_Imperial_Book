# Módulo 2: Funciones tipadas, genéricos esenciales y tipos utilitarios

> **Tu punto de partida real:** Ya modelas contratos con `interface`, uniones literales y narrowing. Ahora evitas duplicar código y definiciones de tipos aprendiendo funciones con genéricos reutilizables (`<T>`), restricciones seguras con `extends keyof` y los *utility types* que usas cada semana (`Partial`, `Pick`, `Omit`, `Record`, `ReturnType`).

> **De dónde venimos:** En el [Módulo 1: Uniones, narrowing e interfaces](/curso/typescript/1) cerraste *Módulo de contratos de usuario y pedidos tipado con interfaces readonly, literales, satisfies y narrowing seguro*. Ahora abres `~/labs/typescript/m2` dentro del proyecto **Migración a TypeScript** para dar el siguiente paso lógico: **Funciones tipadas, genéricos esenciales y tipos utilitarios**.

## Aprende construyendo

### Tema 1: Firmas de funciones, parámetros opcionales y sobrecargas con criterio · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- tipar parámetros opcionales, valores por defecto, parámetros *rest* (`...args: number[]`) y tipos función (`(a: number) => string`);
- elegir cuándo usar **uniones de parámetros** frente a **sobrecargas de función (*overloads*)**;
- leer y corregir el orden correcto entre firmas de sobrecarga y su firma de implementación.

> **Antes de seguir:** Muchos desarrolladores complican sus funciones escribiendo cuatro sobrecargas innecesarias cuando un simple union type o parámetro opcional resuelve el caso en una sola línea mucho más legible.

> **Problema real:** Tienes una función `formatear(entrada)` que devuelve `string` si recibe un `Date`, o `number` si recibe un `string` numérico. Con una unión `string | number` de retorno, quien llama recibe `string | number` y tiene que hacer narrowing incluso cuando sabía exactamente qué pasó; además, si escribes mal la firma de implementación de una sobrecarga, `tsc` la rechaza o oculta errores.

> **Modelo mental:** Una **sobrecarga** en TypeScript es un menú con varias ofertas visibles en la puerta (**firmas públicas**), seguidas de una sola cocina atrás que atiende todos los pedidos (**firma de implementación**, la cual **no es visible desde afuera**). Por regla de diseño: **usa parámetros opcionales o uniones siempre que el tipo de retorno sea el mismo**; reserva las **sobrecargas** únicamente cuando el tipo de salida dependa directamente del tipo de entrada (y no baste un genérico simple).

#### Cómo funciona

```mermaid
flowchart LR
  F1["Firma 1: function buscar(id: number): Usuario"] --> Impl["Implementación interna (no visible fuera): function buscar(x: number | string[])"]
  F2["Firma 2: function buscar(ids: number[]): Usuario[]"] --> Impl
```

1. **Parámetros opcionales vs defaults:** `limite?: number` acepta omitirse (`number | undefined`); `limite = 20` infiere `number` y garantiza dentro del cuerpo que nunca es `undefined`.
2. **Regla de visibilidad en sobrecargas:** El llamador solo ve las firmas superiores, jamás la firma general de implementación que las agrupa abajo.
3. **Tipos de retorno explícitos:** Aunque TypeScript infiere el retorno de funciones internas, anotar explícitamente el retorno en funciones exportadas evita cambios accidentales de contrato y acelera `tsc`.

#### Glosario del tema
- **Sobrecarga de función (Function overload):** Declaración de múltiples firmas de llamada con distintas combinaciones de argumentos y retornos sobre una única implementación subyacente en JavaScript.
- **Tipo `void` vs `never`:** `void` indica que la función termina sin devolver un valor útil; `never` indica que la función **nunca retorna normalmente** (siempre lanza error o entra en bucle infinito).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m2` · Archivo/entorno `src/index.ts` · Estado previo: arrancas limpio en `~/labs/typescript/m2` tras completar la preparación inicial del capítulo · Ejecución: `npx tsx src/index.ts`.

Compara una función limpia con defaults frente a una sobrecarga justificada donde el tipo de entrada determina el tipo exacto de salida:

```ts
type ManejadorEvento = (nombre: string, fecha?: Date) => void;

const registrar: ManejadorEvento = (nombre, fecha = new Date()) => {
  console.log(`[${fecha.toISOString()}] ${nombre}`);
};

// Sobrecarga justificada: 1 etiqueta -> string; array de etiquetas -> string[]
function normalizarTag(entrada: string): string;
function normalizarTag(entrada: string[]): string[];
function normalizarTag(entrada: string | string[]): string | string[] {
  if (typeof entrada === "string") {
    return entrada.trim().toLowerCase();
  }
  return entrada.map((t) => t.trim().toLowerCase());
}

const uno = normalizarTag("  TypeScript ");   // Tipo exacto: string
const varios = normalizarTag([" TS ", "JS"]); // Tipo exacto: string[]
registrar(uno);
console.log(varios);
```

> **Salida esperada:** `uno` tiene tipo `string` directo (no `string | string[]`), `varios` tiene tipo `string[]` directo, e imprime el log con fecha ISO y `['ts', 'js']`.

> **Trampa común:** Intentar llamar directamente la firma de implementación (`normalizarTag(valorQueEsUnion)`) cuando `valorQueEsUnion` tiene tipo `string | string[]`: como la firma de implementación **está oculta para el llamador**, fallará salvo que agregues también esa firma a las sobrecargas públicas o unifiques con un genérico condicional.

> **Si algo falla:**
> - **`This overload signature is not compatible with its implementation signature`:** La firma de implementación de abajo debe ser lo bastante amplia para cubrir **todas** las firmas de arriba (en parámetros y retorno).
> - **Escribiste parámetros opcionales antes de obligatorios (`a?: string, b: number`):** En TypeScript todos los parámetros opcionales deben ir **después** de los obligatorios.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre `() => void` y devolver `undefined`?* Si un callback espera `() => void`, TypeScript permite pasar cualquier función aunque devuelva algo que el llamador simplemente ignorará (como `arr.forEach(x => lista.push(x))` donde `push` devuelve `number`).

#### Ejercicio verificable 1
En una función con sobrecargas en TypeScript, ¿pueden los llamadores externos invocar directamente la firma general de implementación escrita al final si no coincide con ninguna de las firmas superiores?

**Respuesta esperada:** No
</details>

### Tema 2: Genéricos reutilizables (`<T>`), restricciones con `extends` y `keyof` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir funciones, interfaces y clases genéricas (`<T>`) que preserven el tipo exacto de entrada hasta la salida;
- acotar qué tipos admite un genérico usando **`extends`** (`<T extends { id: string }>`);
- vincular claves dinámicas de un objeto de forma 100 % segura usando **`K extends keyof T`**.

> **Antes de seguir:** Si escribes `function primero(lista: unknown[]): unknown`, pierdes qué había dentro del arreglo! Con genéricos (`function primero<T>(lista: readonly T[]): T | undefined`), el tipo viaja intacto de la entrada a la salida sin usar `any`.

> **Problema real:** Necesitas una función utilitaria `leerCampo(objeto, clave)` que reciba cualquier objeto y el nombre de una propiedad suya. Si tipas `clave: string` y devuelves `any`, nadie te avisa cuando escribes `leerCampo(usuario, "emial")` mal escrito.

> **Modelo mental:** Un parámetro genérico **`<T>`** funciona como una variable **para tipos** que se rellena automáticamente en cada llamada según lo que pases. Cuando añades **`extends`**, pones un requisito mínimo de entrada (`T extends ConId` significa *"acepto cualquier objeto siempre que tenga al menos `id: string`"*). Y **`K extends keyof T`** crea un puente directo: `K` solo puede ser una de las claves reales existentes dentro de `T`, y el tipo de retorno **`T[K]`** toma automáticamente el tipo exacto de esa propiedad!

#### Cómo funciona

```mermaid
flowchart LR
  Call["obtenerProp(usuario, 'edad')"] --> Inf["T = Usuario, K = 'edad' (extends keyof Usuario)"]
  Inf --> Ret["Tipo retorno exacto: Usuario['edad'] = number"]
  Bad["obtenerProp(usuario, 'inexistente')"] -->|"Falla K extends keyof T"| Err["Error en compilación"]
```

1. **Inferencia automática en llamadas:** Casi nunca necesitas escribir `primero<string>(lista)`; TypeScript deduce `T = string` al ver el argumento `lista`.
2. **Restricción estructural (`extends`):** `<T extends { length: number }>` permite leer `.length` dentro de la función aceptando tanto `string`, arrays como objetos personalizados con `.length`.
3. **Acceso indexado `T[K]`:** Combinar `<T, K extends keyof T>(obj: T, clave: K): T[K]` es la piedra angular de librerías de formularios, tablas y estado tipadas en TypeScript.

#### Glosario del tema
- **Genérico (`<T>`):** Parámetro de tipo que permite parametrizar funciones, interfaces o tipos manteniendo la relación exacta entre sus entradas y salidas sin perder información de tipos.
- **`keyof T`:** Operador de tipo que produce la unión literal de todas las claves públicas conocidas de un tipo objeto `T`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m2` · Archivo/entorno `src/index.ts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/typescript/m2` · Ejecución: `npx tsx src/index.ts`.

Implementa funciones genéricas con restricción `extends`, acceso seguro `K extends keyof T` y una interfaz genérica `RespuestaPaginada<T>`:

```ts
interface RespuestaPaginada<T> {
  items: readonly T[];
  total: number;
  pagina: number;
}

function primero<T>(lista: readonly T[]): T | undefined {
  return lista[0];
}

function obtenerPropiedad<T extends object, K extends keyof T>(obj: T, clave: K): T[K] {
  return obj[clave];
}

const usuario = { id: "u1", nombre: "Elena", activo: true };
const pagina: RespuestaPaginada<typeof usuario> = {
  items: [usuario],
  total: 1,
  pagina: 1,
};

const primeroNombre = primero(pagina.items)?.nombre; // string | undefined
const estado = obtenerPropiedad(usuario, "activo");   // tipo exacto: boolean
console.log(primeroNombre, estado);
// obtenerPropiedad(usuario, "salario"); // Error de compilación inmediato
```

> **Salida esperada:** `primeroNombre` infiere `string | undefined`, `estado` infiere `boolean` (no `string | boolean`!), e intentar pedir `"salario"` falla al compilar.

> **Trampa común:** Agregar un parámetro genérico `<T>` que solo aparece una vez en un argumento y en ningún otro sitio (por ejemplo `function log<T>(x: T): void`): si `T` no conecta dos cosas ni restringe el retorno, ese genérico no aporta nada sobre usar `unknown`.

> **Si algo falla:**
> - **Error `Type 'string' cannot be used to index type 'T'`:** Estás intentando indexar `obj[clave]` con un `string` abierto; restringe el parámetro de clave con `K extends keyof T`.

> **Dudas frecuentes:**
> - *¿Pueden los genéricos tener valores por defecto?* Sí: `interface ApiRes<T = unknown>` permite usar `ApiRes` sin pasar `<...>` cuando no se especifique otro tipo.

#### Ejercicio verificable 2
Dada `function tomar<T, K extends keyof T>(obj: T, clave: K): T[K]`, si pasas `const libro = { titulo: "Dune", paginas: 412 }` y `clave = "paginas"`, ¿qué tipo exacto infiere TypeScript como retorno?

**Respuesta esperada:** number
</details>

### Tema 3: Utility types clave: `Partial`, `Pick`, `Omit`, `Record` y `ReturnType` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- derivar variaciones de una entidad sin copiar y pegar propiedades usando **`Partial`**, **`Required`**, **`Readonly`**, **`Pick`** y **`Omit`**;
- construir diccionarios tipados con **`Record<K, V>`**;
- extraer automáticamente el retorno o parámetros de funciones existentes con **`ReturnType<typeof fn>`** y **`Parameters<typeof fn>`**.

> **Antes de seguir:** Copiar manualmente diez campos de `interface Usuario` a `interface ActualizarUsuario` con `?` en cada línea garantiza que ambos archivos queden desincronizados en dos meses. Los **Utility Types** mantienen una **única fuente de verdad**.

> **Problema real:** Agregas el campo `telefono: string` a tu entidad `Cliente`, pero olvidas añadirlo manualmente en `ClienteResumen` y en `ClientePatch`; o cambias el retorno de una función fábrica y tienes que editar cuatro tipos escritos a mano.

> **Modelo mental:** Los **Utility Types** son plantillas de fábrica que transforman un tipo base existente en otro nuevo al instante. **`Pick<T, K>`** recorta únicamente las columnas elegidas; **`Omit<T, K>`** conserva todo excepto las columnas excluidas (ideal para quitar `id` al crear); **`Partial<T>`** vuelve opcionales todos los campos (ideal para un `PATCH`); **`Record<K, V>`** crea un mapa uniforme de claves `K` a valores `V`; y **`ReturnType<typeof fn>`** lee directo lo que devuelve una función sin reescribir su interfaz.

#### Cómo funciona

```mermaid
flowchart LR
  Base["interface Usuario { id: string; nombre: string; email: string; rol: Rol }"] -->|"Omit<Usuario, 'id'>"| Create["CrearUsuario (sin id)"]
  Base -->|"Partial<Omit<Usuario, 'id'>>"| Patch["ActualizarUsuario (todo opcional)"]
  Base -->|"Pick<Usuario, 'id' | 'nombre'>"| Summary["ResumenUsuario"]
```

1. **`Omit` y `Pick` como fuente única:** Deriva formularios de creación (`Omit<Entidad, "id" | "creadoEn">`) y vistas ligeras (`Pick<Entidad, "id" | "nombre">`) directamente desde la entidad principal.
2. **`Partial` vs `Required`:** `Partial<T>` añade `?` a todas las propiedades (solo en primer nivel); `Required<T>` elimina `?` haciendo todo obligatorio.
3. **`ReturnType` y `Awaited`:** Si una función devuelve `Promise<Config>`, combina `Awaited<ReturnType<typeof cargarConfig>>` para obtener `Config` puro automáticamente.

#### Glosario del tema
- **Utility types:** Tipos genéricos incorporados en TypeScript (`Partial`, `Required`, `Readonly`, `Pick`, `Omit`, `Record`, `ReturnType`, `Parameters`, `Awaited`) que derivan nuevos tipos transformando otros existentes.
- **`Awaited<T>`:** Tipo utilitario incorporado que desenvuelve recursivamente tipos `Promise<...>` para obtener el valor resuelto final.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m2` · Archivo/entorno `repositorio-generico.ts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/typescript/m2` · Ejecución: `npx tsx repositorio-generico.ts`.

Deriva automáticamente DTOs de creación, actualización parcial, vista resumida y retorno asíncrono a partir de una única entidad `Tarea`:

```ts
interface Tarea {
  readonly id: string;
  titulo: string;
  completada: boolean;
  prioridad: "baja" | "alta";
}

type CrearTareaDto = Omit<Tarea, "id">;
type ActualizarTareaDto = Partial<CrearTareaDto>;
type ResumenTarea = Pick<Tarea, "id" | "titulo">;
type ConteoPorPrioridad = Record<Tarea["prioridad"], number>;

async function construirResumen(t: Tarea) {
  return { id: t.id, etiqueta: `${t.titulo} (${t.prioridad})` };
}
type SalidaResumen = Awaited<ReturnType<typeof construirResumen>>;

function actualizar(actual: Tarea, cambios: ActualizarTareaDto): Tarea {
  return { ...actual, ...cambios };
}

const t1: Tarea = { id: "T-1", titulo: "Aprender TS", completada: false, prioridad: "alta" };
const t2 = actualizar(t1, { completada: true });
const resumen: ResumenTarea = { id: t2.id, titulo: t2.titulo };
const conteo: ConteoPorPrioridad = { baja: 0, alta: 1 };
const salida: SalidaResumen = { id: "T-1", etiqueta: "Aprender TS (alta)" };
console.log(t2, resumen, conteo, salida);
```

> **Salida esperada:** Muestra el objeto actualizado sin mutar `t1`, el resumen limitado a dos campos y el conteo tipado garantizando cubrir todas las prioridades (`baja` y `alta`).

> **Trampa común:** Usar `Omit<T, "campoInexistente">` sin notar que `Omit` nativo de TypeScript acepta cualquier clave aunque no exista en `T` (a diferencia de `Pick`, que sí exige `K extends keyof T`). Revisa tus claves omitidas o usa utilidades estrictas (`StrictOmit<T, K extends keyof T>`) en librerías grandes.

> **Si algo falla:**
> - **Error `'ReturnType<construirResumen>' refers to a value, but is being used as a type`:** `construirResumen` es una función en tiempo de ejecución; usa siempre **`typeof`** delante para obtener su tipo: `ReturnType<typeof construirResumen>`.

> **Dudas frecuentes:**
> - *¿`Partial<T>` vuelve opcionales los objetos anidados dentro de `T`?* No, `Partial` actúa únicamente en el primer nivel de propiedades; en el Módulo 7 verás cómo crear un `DeepPartial` recursivo si alguna vez lo necesitas.

#### Ejercicio verificable 3
Si tienes `interface Producto { id: string; nombre: string; precio: number }` y quieres crear el tipo para editar parcialmente solo `nombre` o `precio` (nunca `id`), ¿qué combinación de dos utility types estándar lo logra en una línea?

**Respuesta esperada:** Partial<Omit<Producto, "id">>
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Construye `repositorio-generico.ts` compilado con `strict: true`:
1. Define `interface Entidad { readonly id: string }` y una función genérica `indexarPorClave<T, K extends keyof T>(lista: readonly T[], clave: K)` que devuelva un mapa o diccionario seguro.
2. Usa `Omit` y `Partial` para derivar tipos `NuevoRegistro<T>` y `ParcheRegistro<T>` sin duplicar propiedades.
3. Añade una función con retorno `Awaited<ReturnType<typeof ...>>` verificando todo con `tsc --noEmit`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Biblioteca de utilidades genéricas y DTOs derivados con Omit/Pick/Partial/Record sin duplicación* en `~/labs/typescript/m2`. En el [Módulo 3: Modelado de dominio](/curso/typescript/3) tomarás exactamente esta base para construir **Modelado de dominio: uniones discriminadas y branded types**.
