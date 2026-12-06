# Módulo 5: Tipos condicionales, infer y Template Literal Types

> **De dónde venimos:** En el [Módulo 4: Utility y Mapped Types](/curso/typescript/4) dejaste listo en `~/labs/typescript/aurora-ts`: *DTOs derivados automáticamente de Producto sin duplicación en src/13_utility_types.ts*. Seguimos trabajando dentro de **la misma carpeta `~/labs/typescript/aurora-ts`** de **Tienda Aurora TypeScript (aurora-ts)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Tipos condicionales, infer y Template Literal Types**.

## Aprende construyendo

### Tema 1: Tipos condicionales y extracción de tipos internos con infer · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir `elementode<t>` usando `infer`: Entiende cómo funciona `ReturnType` y `Awaited` internamente
- entender distribución sobre uniones (`t extends u ? ...`): Se aplica a cada miembro de la unión automáticamente
- probar en `src/16_tipos_avanzados.ts`: Verificado por `tsc`

> **Antes de empezar:** Los tipos condicionales son el `if / else` del sistema de tipos (`T extends U ? A : B`), y `infer R` te permite «atrapar» un tipo interno sin repetirlo.

> **Problema real:** Quieres extraer el tipo de elemento dentro de cualquier arreglo o promesa sin escribir casts manuales.

> **Modelo mental:** `type ElementoDe<T> = T extends readonly (infer E)[] ? E : T` pregunta: «¿`T` es un arreglo de algo `E`? Entonces devuelvo `E`; si no, devuelvo `T` tal cual».

#### Cómo funciona

```mermaid
flowchart LR
  In["ElementoDe<Producto[]>"] -->|"extends (infer E)[]"| Out["Producto"]
```

1. **Escribir `ElementoDe<T>` usando `infer`:** Entiende cómo funciona `ReturnType` y `Awaited` internamente.
2. **Entender distribución sobre uniones (`T extends U ? ...`):** Se aplica a cada miembro de la unión automáticamente.
3. **Probar en `src/16_tipos_avanzados.ts`:** Verificado por `tsc`.

#### Glosario del tema
- **Tipo condicional:** Expresión de tipo `T extends U ? X : Y` que elige entre dos tipos según una relación de asignabilidad.
- **`infer`:** Palabra clave dentro de la cláusula `extends` de un tipo condicional para declarar y capturar una variable de tipo inferida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/16_tipos_avanzados.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && node src/16_tipos_avanzados.ts`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/16_tipos_avanzados.ts`:

```ts
export type ElementoDe<T> = T extends readonly (infer E)[] ? E : T;

type Uno = ElementoDe<string[]>; // string
const ejemplo: Uno = 'CAF-001';
console.log('Tipo inferido correctamente:', ejemplo);
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/16_tipos_avanzados.ts
```

Con solo 1 línea entiendes la base de toda librería moderna tipada (Zod, tRPC, Prisma, TanStack Query).

> **Salida esperada:**
> ```text
> Tipo inferido correctamente: CAF-001
> ```

> **Trampa común:** Construir tipos condicionales de 40 líneas para un caso que se resolvía con una interfaz simple: prioriza siempre la claridad y velocidad del editor.

> **Si algo falla:**
> - **Evitar distribución sobre uniones cuando no la quieres:** Envuelve ambos lados en tuplas: `[T] extends [U] ? X : Y`.

> **Dudas frecuentes:**
> - *¿Cómo funciona `ReturnType<T>` internamente?* `type ReturnType<T> = T extends (...args: any) => infer R ? R : any`.

#### Ejercicio verificable 1
¿Qué papel cumple la palabra clave `infer E` dentro de `T extends (infer E)[] ? E : T`?

**Respuesta esperada:** Declara y captura el tipo de los elementos internos del arreglo para poder devolverlo en la rama verdadera

</details>

### Tema 2: Template Literal Types: nombres de eventos, rutas y colores tipados · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir eventos de tienda aurora con template literal types: Autocompletado instantáneo de todos los eventos válidos
- combinar con utilidades intrínsecas (`uppercase`, `lowercase`, `capitalize`): Transformación de texto a nivel de tipos
- validar rutas prefijadas (`` `/api/v1/${string}` ``): Impide olvidar el prefijo de versión

> **Antes de empezar:** TypeScript permite construir tipos de cadenas combinando uniones dentro de comillas invertidas: `` `pedido:${"creado" | "pagado" | "enviado"}` ``.

> **Problema real:** Un desarrollador escribe `emitir("pedido:pagdo")` con una errata y el listener nunca se entera.

> **Modelo mental:** Los **Template Literal Types** generan todas las combinaciones válidas automáticamente: si escribes `"pedido:pagdo"`, el compilador lo bloquea al instante.

#### Cómo funciona

```mermaid
flowchart LR
  E["Entidad: 'pedido' | 'pago'"] --> Comb["`${Entidad}:${Accion}`"]
  A["Accion: 'creado' | 'actualizado'"] --> Comb
```

1. **Definir eventos de Tienda Aurora con Template Literal Types:** Autocompletado instantáneo de todos los eventos válidos.
2. **Combinar con utilidades intrínsecas (`Uppercase`, `Lowercase`, `Capitalize`):** Transformación de texto a nivel de tipos.
3. **Validar rutas prefijadas (`` `/api/v1/${string}` ``):** Impide olvidar el prefijo de versión.

#### Glosario del tema
- **Template Literal Type:** Tipo de cadena construido interpolando uniones de tipos literales con sintaxis `` `${A}:${B}` ``.
- **Explosión combinatoria:** Riesgo de cruzar 5 uniones grandes generando miles de combinaciones que ralentizan al compilador.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/17_template_literals.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && node src/17_template_literals.ts`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/17_template_literals.ts`:

```ts
type Entidad = 'pedido' | 'producto';
type Accion = 'creado' | 'actualizado';
export type EventoDominio = `${Entidad}:${Accion}`;
export type RutaApiV1 = `/api/v1/${string}`;

export function publicarEvento(evento: EventoDominio, ruta: RutaApiV1): string {
  return `[${evento}] -> ${ruta}`;
}

console.log(publicarEvento('pedido:creado', '/api/v1/pedidos'));
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/17_template_literals.ts
```

Si intentas pasar `"pedido:borrado"` o `"/pedidos"` sin `/api/v1/`, TypeScript marca error inmediatamente.

> **Salida esperada:**
> ```text
> [pedido:creado] -> /api/v1/pedidos
> ```

> **Trampa común:** Cruzar 4 uniones de 20 elementos (`20^4 = 160 000` tipos): puede congelar el servidor de tipos del editor.

> **Si algo falla:**
> - **Nota:** Mantén las uniones en Template Literal Types pequeñas y concretas.

> **Dudas frecuentes:**
> - *¿Dónde brillan en frameworks reales?* En rutas tipadas de APIs, eventos de EventEmitter y tokens de diseño CSS.

#### Ejercicio verificable 2
Dado `type E = "a" | "b"` y `type N = 1 | 2`, ¿qué 4 literales produce `` `${E}-${N}` ``?

**Respuesta esperada:** "a-1" | "a-2" | "b-1" | "b-2"

</details>

### Tema 3: Branded Types (Nominal Typing): distinguir Sku de ClienteId en compilación · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir `brand<t, b>` reutilizable: Funciona para IDs, monedas (`Centavos`) o emails validados
- crear funciones constructoras (`crearsku`) que validan y etiquetan en un solo punto: Frontera de confianza limpia
- probar que los tipos ya no se pueden invertir: Protección de grado financiero

> **Antes de empezar:** Como TypeScript usa tipado estructural, `type Sku = string` y `type ClienteId = string` son intercambiables. Con un **Branded Type** los haces incompatibles por accidente.

> **Problema real:** Llamas `crearPedido(sku, clienteId)` con los dos `string` al revés y todo compila perfecto aunque los datos queden cruzados.

> **Modelo mental:** Añadir una marca fantasma `readonly __brand: "Sku"` que solo existe en compilación impide mezclar un `Sku` con un `ClienteId` con cero costo en runtime.

#### Cómo funciona

```mermaid
flowchart LR
  S["crearSku('CAF-001') -> Sku"] --> Fn["crearPedido(clienteId: ClienteId, sku: Sku)"]
  C["crearClienteId('CLI-9') -> ClienteId"] --> Fn
```

1. **Definir `Brand<T, B>` reutilizable:** Funciona para IDs, monedas (`Centavos`) o emails validados.
2. **Crear funciones constructoras (`crearSku`) que validan y etiquetan en un solo punto:** Frontera de confianza limpia.
3. **Probar que los tipos ya no se pueden invertir:** Protección de grado financiero.

#### Glosario del tema
- **Branded Type (Opaque Type):** Patrón de intersección `T & { readonly __brand: B }` que simula tipado nominal en TypeScript.
- **Tipado nominal vs estructural:** Nominal compara nombres/marcas de tipo; estructural compara solo la forma de los datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/18_branded_types.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && node src/18_branded_types.ts`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/18_branded_types.ts`:

```ts
declare const __brand: unique symbol;
export type Brand<T, B extends string> = T & { readonly [__brand]: B };
export type Sku = Brand<string, 'Sku'>;
export type ClienteId = Brand<string, 'ClienteId'>;

export function crearSku(raw: string): Sku {
  const limpio = raw.trim().toUpperCase();
  if (!/^[A-Z]{3}-\d{3}$/.test(limpio)) throw new Error('SKU invalido: ' + raw);
  return limpio as Sku;
}

const sku = crearSku('caf-001');
console.log('SKU validado y marcado:', sku);
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/18_branded_types.ts
```

Usar `unique symbol` garantiza que la marca nunca choque con ninguna propiedad real del objeto en JavaScript.

> **Salida esperada:**
> ```text
> SKU validado y marcado: CAF-001
> ```

> **Trampa común:** Hacer `"cualquier-cosa" as Sku` por todo el código saltándose `crearSku(...)`: rompe toda la garantía de validación.

> **Si algo falla:**
> - **Nota:** Centraliza el único cast `as Sku` dentro de la función constructora `crearSku` validada.

> **Dudas frecuentes:**
> - *¿Tiene algún peso en memoria en JS?* Cero absoluto: `sku` sigue siendo un simple `string` en ejecución.

#### Ejercicio verificable 3
¿Qué bug clásico previenen los *Branded Types* (como `Sku` vs `ClienteId`) en TypeScript?

**Respuesta esperada:** Evitan intercambiar accidentalmente dos argumentos distintos que comparten el mismo tipo base (como dos string o dos number)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Tipos de eventos de dominio y extractores con infer en src/16_tipos_avanzados.ts* dentro de `~/labs/typescript/aurora-ts`. En el [Módulo 6: tsconfig y validación runtime](/curso/typescript/6) continuaremos sobre estos mismos archivos para avanzar a **Configuración estricta (tsconfig.json) y validación en runtime en fronteras**.
