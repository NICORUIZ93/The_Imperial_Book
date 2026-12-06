# Módulo 0: Qué es TypeScript y tu primer archivo tipado desde cero

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/typescript/aurora-ts` construyendo paso a paso **Tienda Aurora TypeScript (aurora-ts)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Por qué existe TypeScript (explicado simple) y tu carpeta del curso · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inicializar tu carpeta única `~/labs/typescript/aurora-ts` con `package.json` y `tsconfig.json`: Todo el curso vivirá aquí sin perder archivos
- instalar typescript localmente (`npm install -d typescript`): Funciona con `npx tsc` sin instalaciones globales frágiles
- ejecutar tu primer archivo `src/01_hola.ts`: Comprobación de tipos y ejecución real

> **Antes de empezar:** En JavaScript normal puedes sumar un precio (`15`) con una palabra (`"2"`) y obtener `"152"` en vez de `17`, y solo te das cuenta cuando un cliente se queja.

> **Problema real:** Un error de escritura como `producto.preico` (en vez de `precio`) devuelve `undefined` silenciosamente en producción.

> **En palabras sencillas:** TypeScript es **JavaScript con un corrector ortográfico inteligente de tipos**: revisa tu código antes de ejecutarlo y te subraya en rojo si mezclas un texto con un número o escribes mal una propiedad.

#### Cómo funciona

```mermaid
flowchart LR
  TS["src/hola.ts (con tipos)"] -->|"tsc --noEmit (revisa errores)"| Check["0 errores"] --> Run["node / ejecución segura"]
```

1. **Inicializar tu carpeta única `~/labs/typescript/aurora-ts` con `package.json` y `tsconfig.json`:** Todo el curso vivirá aquí sin perder archivos.
2. **Instalar TypeScript localmente (`npm install -D typescript`):** Funciona con `npx tsc` sin instalaciones globales frágiles.
3. **Ejecutar tu primer archivo `src/01_hola.ts`:** Comprobación de tipos y ejecución real.

#### Glosario del tema
- **TypeScript:** Lenguaje que extiende JavaScript añadiendo tipos estáticos verificados antes de ejecutar el código.
- **`tsc --noEmit`:** Ejecuta el compilador de TypeScript solo para verificar errores de tipos sin ensuciar con archivos `.js`.


> **En 60 segundos:** **Qué resuelve:** atrapar errores de tipos, propiedades inexistentes y contratos rotos **antes** de ejecutar tu JavaScript en el navegador o servidor. **Úsalo** siempre en modo `strict: true`. **Evita** silenciar al compilador llenando el proyecto de `any`.

> **Sí vs No:**
> - Sí — Activa `"strict": true`, usa `unknown` + *type guards*/Zod en fronteras externas (APIs/JSON) y uniones discriminadas.
> - No — Poner `: any` o `as MiTipo` sobre respuestas JSON de red asumiendo que TypeScript valida en tiempo de ejecución (los tipos se borran al compilar!).

> **Predice antes de ejecutar:** Si declaras `const user = (await res.json()) as Usuario;` y el servidor devuelve `{}` vacío, ¿TypeScript detiene la ejecución o deja pasar el objeto vacío?
>
> Respuesta: **Lo deja pasar.** Los tipos de TypeScript solo existen en compilación; en runtime necesitas un validador real (como Zod o comprobaciones explícitas) sobre `unknown`.

> **Consejo de comunidad y producción:** **Midudev** y **Matt Pocock** repiten esta regla de oro: deja que TypeScript **infiera** los tipos locales simples y escribe tipos explícitos en las fronteras (parámetros de función, retornos públicos y contratos API). Referente en YouTube: [Midudev](https://www.youtube.com/@midudev).

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Node.js 22 LTS, npm y TypeScript (via npx tsc)** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id OpenJS.NodeJS.LTS Git.Git` |
| **macOS** (Terminal + Homebrew) | `brew install node git` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y nodejs npm git` |

**Verificación rápida en tu terminal:**
```bash
node -v && npx --yes typescript --version
```

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.


[Laboratorio visual interactivo: TypeScript Estricto, Type Narrowing y Exhaustividad (never)](/visuals/temas/typescript/tipos-narrowing-lab.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/01_hola.ts` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/typescript/aurora-ts` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `npx tsc --noEmit && node src/01_hola.ts`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p ~/labs/typescript/aurora-ts/src && cd ~/labs/typescript/aurora-ts && npm init -y >/dev/null && npm pkg set type=module && npm install -D typescript >/dev/null && npx tsc --init --strict --target ES2022 --module NodeNext --moduleResolution NodeNext --outDir dist --rootDir src >/dev/null
```

**Paso 2 — Escribe `src/01_hola.ts`** dentro de `~/labs/typescript/aurora-ts`:

```ts
const tienda: string = 'Tienda Aurora';
const precioDolares: number = 15;
const cantidad: number = 2;
const total: number = precioDolares * cantidad;

console.log(`Bienvenido a ${tienda} | Total: $${total}`);
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/01_hola.ts
```

Node 22+ incluso ejecuta archivos `.ts` simples directamente, mientras `npx tsc --noEmit` garantiza 0 errores de tipo.

> **Salida esperada:**
> ```text
> Bienvenido a Tienda Aurora | Total: $30
> ```

> **Trampa común:** Ignorar los subrayados rojos del editor pensando «igual corre en JavaScript»: pierdes toda la razón de usar TypeScript.

> **Si algo falla:**
> - **`node src/01_hola.ts` falla en Node <22.6:** Usa `npx tsc && node dist/01_hola.js` o actualiza a Node 22 LTS.

> **Dudas frecuentes:**
> - *¿TypeScript hace mi app más lenta?* Cero: los tipos desaparecen completamente al compilar a JavaScript.

#### Ejercicio verificable 1
¿En qué momento detecta TypeScript un error como multiplicar un número por un texto?

**Respuesta esperada:** En tiempo de compilación/edición, antes de ejecutar el programa

</details>

### Tema 2: Tipos básicos, inferencia inteligente y funciones con contratos claros · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conocer los tipos base: `string`, `number`, `boolean`, `null`, `undefined`: Base de todo el lenguaje
- tipar parámetros y valores por defecto en funciones: Documentación viva verificada por el compilador
- trabajar con arreglos tipados (`string[]`, `readonly number[]`): Evita meter textos dentro de listas de precios

> **Antes de empezar:** No tienes que escribir `: number` en cada línea: TypeScript deduce el tipo de las variables automáticamente, pero SÍ debes tipar los **parámetros** de tus funciones.

> **Problema real:** Dejar parámetros sin tipo en una función activa `any` implícito y desactiva toda verificación.

> **En palabras sencillas:** Deja que TypeScript **infiera** las variables locales (`const total = 30`), y escribe tú los tipos en la puerta de entrada de las funciones (`precioCentavos: number, cantidad: number`).

#### Cómo funciona

```mermaid
flowchart LR
  In["calcularTotal(1490, 2)"] --> Fn["(precio: number, cant: number): number"] --> Out["2980"]
```

1. **Conocer los tipos base: `string`, `number`, `boolean`, `null`, `undefined`:** Base de todo el lenguaje.
2. **Tipar parámetros y valores por defecto en funciones:** Documentación viva verificada por el compilador.
3. **Trabajar con arreglos tipados (`string[]`, `readonly number[]`):** Evita meter textos dentro de listas de precios.

#### Glosario del tema
- **Inferencia de tipos:** Deducción automática del tipo de una variable a partir de su valor inicial.
- **`readonly`:** Modificador que impide mutar un arreglo o propiedad accidentalmente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/02_funciones.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && node src/02_funciones.ts`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/02_funciones.ts`:

```ts
export function calcularTotalCentavos(
  precioCentavos: number,
  cantidad: number,
  descuentoPct: number = 0
): number {
  const bruto = precioCentavos * cantidad;
  return Math.round(bruto - (bruto * descuentoPct) / 100);
}

const precios: readonly number[] = [1490, 2990];
console.log('Total:', calcularTotalCentavos(precios[0], 2, 10));
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/02_funciones.ts
```

Nota `readonly number[]`: si intentas hacer `precios.push(999)`, TypeScript lo bloquea antes de ejecutar.

> **Salida esperada:**
> ```text
> Total: 2682
> ```

> **Trampa común:** Usar `any` para salir rápido de un error de tipos: `any` apaga TypeScript en esa variable y en todo lo que toca.

> **Si algo falla:**
> - **Diferencia entre `any` y `unknown`:** Cuando no conoces un dato externo (como JSON de red), usa `unknown` porque te obliga a comprobar su tipo antes de usarlo.

> **Dudas frecuentes:**
> - *¿Debo escribir siempre el tipo de retorno de una función?* Es muy recomendable en funciones `export` públicas para no cambiar accidentalmente el contrato.

#### Ejercicio verificable 2
¿Por qué debes preferir `unknown` en lugar de `any` cuando recibes un dato de tipo desconocido?

**Respuesta esperada:** Porque unknown te obliga a verificar y estrechar el tipo antes de operar sobre el valor, mientras any desactiva la comprobación de tipos

</details>

### Tema 3: Objetos, interfaces, type aliases y propiedades opcionales (?) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir `interface producto` con `readonly sku: string` y opcional `etiqueta?: string`: Contrato claro de dominio
- manejar propiedades opcionales con `??` (nullish coalescing) y `?.`: `p.etiqueta ?? "Regular"`
- exportar `producto` desde `src/03_modelos.ts` para reutilizarlo en los siguientes módulos: Continuidad real del proyecto vivo

> **Antes de empezar:** En Tienda Aurora casi todo son objetos con forma definida: un `Producto` tiene `sku`, `nombre`, `precioCentavos` y opcionalmente `etiquetaOferta`.

> **Problema real:** Pasar un objeto `{ sku: "CAF-001" }` al que le falta `precioCentavos` y descubrirlo solo cuando el total sale `NaN`.

> **En palabras sencillas:** Una `interface` o `type` es el molde exacto de un objeto: si falta una propiedad obligatoria o sobra una mal escrita, TypeScript te avisa al instante.

#### Cómo funciona

```mermaid
flowchart LR
  Shape["interface Producto { readonly sku; nombre; precioCentavos; oferta? }"] --> Val["Objeto verificado en compilación"]
```

1. **Definir `interface Producto` con `readonly sku: string` y opcional `etiqueta?: string`:** Contrato claro de dominio.
2. **Manejar propiedades opcionales con `??` (nullish coalescing) y `?.`:** `p.etiqueta ?? "Regular"`.
3. **Exportar `Producto` desde `src/03_modelos.ts` para reutilizarlo en los siguientes módulos:** Continuidad real del proyecto vivo.

#### Glosario del tema
- **Tipado estructural (*duck typing*):** En TypeScript dos tipos son compatibles si tienen las mismas propiedades y tipos, aunque tengan nombres distintos.
- **Operador `??`:** Devuelve el respaldo derecho únicamente si la izquierda es `null` o `undefined` (respetando `0` y `""`, a diferencia de `||`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/03_modelos.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && node src/03_modelos.ts`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/03_modelos.ts`:

```ts
export interface Producto {
  readonly sku: string;
  readonly nombre: string;
  readonly precioCentavos: number;
  readonly etiqueta?: string;
}

export function formatearProducto(p: Producto): string {
  const tag = p.etiqueta ?? 'Regular';
  return `${p.sku} - ${p.nombre} ($${(p.precioCentavos / 100).toFixed(2)}) [${tag}]`;
}

console.log(formatearProducto({ sku: 'CAF-001', nombre: 'Cafe Origen', precioCentavos: 1490 }));
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/03_modelos.ts
```

Este archivo `src/03_modelos.ts` ya queda creado en tu proyecto para importarlo en los módulos que vienen.

> **Salida esperada:**
> ```text
> CAF-001 - Cafe Origen ($14.90) [Regular]
> ```

> **Trampa común:** Usar `p.precioCentavos || 100` en vez de `p.precioCentavos ?? 100`: si el precio es `0` (gratis), `||` lo trata como falso y lo cambia por `100`.

> **Si algo falla:**
> - **¿`interface` o `type`?** Usa `interface` para formas de objetos extensibles y `type` para uniones (`"A" | "B"`), tuplas y tipos compuestos.

> **Dudas frecuentes:**
> - *¿Qué hace `noUncheckedIndexedAccess` en `tsconfig.json`?* Marca `arr[0]` como `T | undefined`, evitando bugs de índices fuera de rango.

#### Ejercicio verificable 3
¿Por qué `precio ?? 100` es más seguro que `precio || 100` cuando un producto puede costar `0`?

**Respuesta esperada:** Porque ?? solo usa el valor por defecto ante null o undefined y respeta el 0, mientras || trata 0 como falsy

</details>

> **Hacia dónde vamos:** Ya tienes listo *Proyecto vivo ~/labs/typescript/aurora-ts inicializado con tsconfig estricto y primer script tipado* dentro de `~/labs/typescript/aurora-ts`. En el [Módulo 1: Uniones y Narrowing](/curso/typescript/1) continuaremos sobre estos mismos archivos para avanzar a **Uniones discriminadas, tipos literales y Narrowing seguro**.
