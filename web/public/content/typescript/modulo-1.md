# Módulo 1: Uniones discriminadas, tipos literales y Narrowing seguro

> **De dónde venimos:** En el [Módulo 0: Primeros pasos TypeScript](/curso/typescript/0) dejaste listo en `~/labs/typescript/aurora-ts`: *Proyecto vivo ~/labs/typescript/aurora-ts inicializado con tsconfig estricto y primer script tipado*. Seguimos trabajando dentro de **la misma carpeta `~/labs/typescript/aurora-ts`** de **Tienda Aurora TypeScript (aurora-ts)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Uniones discriminadas, tipos literales y Narrowing seguro**.

## Aprende construyendo

### Tema 1: Tipos literales y Uniones discriminadas (Discriminated Unions) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- modelar `estadopago` con propiedad discriminante `tipo`: Solo `aprobado` tiene `referencia` y solo `rechazado` tiene `motivo`
- asegurar exhaustividad usando `const _: never = estado` en `default`: Si mañana agregas `"reembolsado"`, TypeScript te avisa dónde olvidaste manejarlo
- comprobar con `npx tsc --noemit`: Seguridad matemática en compilación

> **Antes de empezar:** En lugar de usar `estado: string` (donde cualquiera puede escribir `"pagdoo"` por error), restringes los valores exactos y asocias datos propios a cada estado.

> **Problema real:** Un objeto `Pago` tiene `referencia?: string` y `motivoError?: string` y el código termina lleno de `if (pago.referencia)` inseguros.

> **En palabras sencillas:** Una **unión discriminada** usa una propiedad etiqueta común (`tipo: "pendiente" | "aprobado" | "rechazado"`): en cada `case` de `switch`, TypeScript sabe exactamente qué campos existen.

#### Cómo funciona

```mermaid
flowchart TD
  U["type EstadoPago"] --> A["{ tipo: 'pendiente' }"]
  U --> B["{ tipo: 'aprobado'; referencia: string }"]
  U --> C["{ tipo: 'rechazado'; motivo: string }"]
```

1. **Modelar `EstadoPago` con propiedad discriminante `tipo`:** Solo `aprobado` tiene `referencia` y solo `rechazado` tiene `motivo`.
2. **Asegurar exhaustividad usando `const _: never = estado` en `default`:** Si mañana agregas `"reembolsado"`, TypeScript te avisa dónde olvidaste manejarlo.
3. **Comprobar con `npx tsc --noEmit`:** Seguridad matemática en compilación.

#### Glosario del tema
- **Unión discriminada:** Unión de objetos que comparten una propiedad literal común para permitir narrowing automático en `switch`/`if`.
- **Tipo `never`:** Representa un valor que nunca puede ocurrir; usado en `default:` garantiza cobertura exhaustiva de todos los casos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/04_uniones.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && node src/04_uniones.ts`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/04_uniones.ts`:

```ts
export type EstadoPago =
  | { tipo: 'pendiente' }
  | { tipo: 'aprobado'; referencia: string }
  | { tipo: 'rechazado'; motivo: string };

export function describirPago(estado: EstadoPago): string {
  switch (estado.tipo) {
    case 'pendiente': return 'Pago en proceso...';
    case 'aprobado': return `Aprobado ref=${estado.referencia}`;
    case 'rechazado': return `Rechazado: ${estado.motivo}`;
    default: {
      const exhaustivo: never = estado;
      return exhaustivo;
    }
  }
}

console.log(describirPago({ tipo: 'aprobado', referencia: 'AUR-55' }));
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/04_uniones.ts
```

Dentro de `case "aprobado":`, `estado.referencia` es `string` garantizado y `estado.motivo` ni siquiera existe.

> **Salida esperada:**
> ```text
> Aprobado ref=AUR-55
> ```

> **Trampa común:** Usar `as EstadoPago` para forzar un objeto incompleto: los casts `as` mienten al compilador.

> **Si algo falla:**
> - **Nota:** Evita `enum` numéricos clásicos de TypeScript salvo interoperabilidad; las uniones de literales (`"pendiente" | "aprobado"`) producen cero código JS extra y son más seguras.

> **Dudas frecuentes:**
> - *¿Dónde se usa muchísimo este patrón?* En reducers de React, respuestas de API (`Ok | Err`) y eventos de dominio.

#### Ejercicio verificable 1
¿Para qué sirve asignar `const _: never = estado` en la rama `default:` de un `switch` sobre una unión discriminada?

**Respuesta esperada:** Para que el compilador marque un error si alguien añade un nuevo caso a la unión y olvida manejarlo en el switch

</details>

### Tema 2: Narrowing con typeof, in, Array.isArray y Type Predicates (x is T) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir un type guard `esproducto(x: unknown): x is producto`: Comprueba `typeof`, `!== null` y cada campo real
- usar `typeof`, `instanceof`, `in` y `array.isarray` para estrechar tipos: Narrowing nativo sin casts
- importar `producto` desde `./03_modelos.ts`: Continuidad directa sobre tus archivos previos

> **Antes de empezar:** Cuando recibes un `unknown` (por ejemplo al parsear un JSON), debes demostrarle a TypeScript qué tipo real trae mediante comprobaciones en tiempo de ejecución (*Narrowing*).

> **Problema real:** Hacer `JSON.parse(texto) as Producto` sin validar nada: si llega un campo faltante, el bug explota 5 archivos más abajo.

> **En palabras sencillas:** Un **Type Predicate** (`function esProducto(x: unknown): x is Producto`) encapsula la comprobación real de campos y enseña a TypeScript que dentro del `if (esProducto(dato))` ya es un `Producto` legítimo.

#### Cómo funciona

```mermaid
flowchart LR
  Unk["unknown (JSON crudo)"] -->|"if (esProducto(x))"| Prod["Producto verificado en runtime y compile-time"]
```

1. **Escribir un Type Guard `esProducto(x: unknown): x is Producto`:** Comprueba `typeof`, `!== null` y cada campo real.
2. **Usar `typeof`, `instanceof`, `in` y `Array.isArray` para estrechar tipos:** Narrowing nativo sin casts.
3. **Importar `Producto` desde `./03_modelos.ts`:** Continuidad directa sobre tus archivos previos.

#### Glosario del tema
- **Narrowing:** Proceso por el cual TypeScript reduce un tipo amplio (`unknown` o `string | number`) a un tipo más específico dentro de un bloque `if`.
- **Type Predicate (`x is T`):** Firma de retorno booleana que informa al compilador que si la función retorna `true`, `x` tiene tipo `T`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/05_type_guards.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `src/03_modelos.ts` · Comando para probarlo: `npx tsc --noEmit && node src/05_type_guards.ts`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/05_type_guards.ts`:

```ts
import type { Producto } from './03_modelos.ts';

export function esProducto(dato: unknown): dato is Producto {
  if (typeof dato !== 'object' || dato === null) return false;
  const obj = dato as Record<string, unknown>;
  return typeof obj.sku === 'string' && typeof obj.nombre === 'string' && typeof obj.precioCentavos === 'number';
}

const crudo: unknown = JSON.parse('{"sku":"TAZ-002","nombre":"Taza","precioCentavos":2990}');
if (esProducto(crudo)) {
  console.log('Producto valido:', crudo.sku, crudo.precioCentavos);
}
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/05_type_guards.ts
```

Observa `import type { Producto }`: se borra por completo en JavaScript y deja explícito que solo importas el tipo.

> **Salida esperada:**
> ```text
> Producto valido: TAZ-002 2990
> ```

> **Trampa común:** Escribir un Type Guard que devuelve `true` sin comprobar todos los campos obligatorios: engaña a TypeScript.

> **Si algo falla:**
> - **En proyectos reales con muchos esquemas:** Usa `Zod` (Módulo 8) para generar validación runtime + tipo TypeScript desde una sola definición.

> **Dudas frecuentes:**
> - *¿Qué hace `as const`?* Congela un objeto o arreglo convirtiendo todos sus valores en tipos literales `readonly` exactos.

#### Ejercicio verificable 2
¿Qué ventaja tiene usar `import type { Producto }` al importar interfaces o tipos?

**Respuesta esperada:** Garantiza que la importación desaparece por completo en runtime evitando dependencias circulares o cargas innecesarias

</details>

### Tema 3: Tuplas, as const y el operador moderno satisfies · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `satisfies` para configuraciones y tablas de búsqueda: Mejor validación sin perder precisión
- usar tuplas etiquetadas `type rangoprecio = readonly [min: number, max: number]`: Posiciones claras y legibles
- derivar tipos desde constantes con `keyof typeof`: Una sola fuente de verdad

> **Antes de empezar:** Antes de TypeScript 4.9 tenías un dilema: si anotabas `: Record<string, string>` perdías el autocompletado de claves exactas; si no anotabas, no validabas la forma. **`satisfies`** te da ambos.

> **Problema real:** Anotar `const rutas: Record<string, string> = { home: "/" }` te hace perder el autocompletado `rutas.home` y no avisa si escribes `rutas.hmoe`.

> **En palabras sencillas:** `const monedas = { USD: "$", EUR: "€" } as const satisfies Record<string, string>` valida que todos los valores sean `string` Y conserva las claves literales exactas `"USD" | "EUR"`.

#### Cómo funciona

```mermaid
flowchart LR
  Obj["{ USD: '$', EUR: '€' }"] -->|"satisfies Record<string, string>"| Best["Valida forma + conserva claves exactas"]
```

1. **Usar `satisfies` para configuraciones y tablas de búsqueda:** Mejor validación sin perder precisión.
2. **Usar tuplas etiquetadas `type RangoPrecio = readonly [min: number, max: number]`:** Posiciones claras y legibles.
3. **Derivar tipos desde constantes con `keyof typeof`:** Una sola fuente de verdad.

#### Glosario del tema
- **`satisfies`:** Operador de TypeScript 4.9+ que comprueba que una expresión cumple un tipo sin ensanchar ni perder su tipo inferido más específico.
- **`as const`:** Aserción que convierte valores en literales inmutables (`readonly`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/06_satisfies.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && node src/06_satisfies.ts`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/06_satisfies.ts`:

```ts
const SIMBOLOS_MONEDA = {
  USD: '$',
  EUR: 'EUR ',
} as const satisfies Record<string, string>;

export type Moneda = keyof typeof SIMBOLOS_MONEDA;

export function etiquetar(centavos: number, moneda: Moneda): string {
  return `${SIMBOLOS_MONEDA[moneda]}${(centavos / 100).toFixed(2)}`;
}

console.log(etiquetar(1490, 'USD'));
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/06_satisfies.ts
```

Si añades `MXN: "$"` al objeto `SIMBOLOS_MONEDA`, el tipo `Moneda` se actualiza automáticamente a `"USD" | "EUR" | "MXN"`.

> **Salida esperada:**
> ```text
> $14.90
> ```

> **Trampa común:** Duplicar a mano la lista de monedas en un `type Moneda = "USD" | "EUR"` aparte del objeto de símbolos.

> **Si algo falla:**
> - **Nota:** `keyof typeof OBJ` es el patrón oro para derivar uniones seguras desde cualquier tabla constante.

> **Dudas frecuentes:**
> - *¿`satisfies` existe en runtime?* No: igual que todos los tipos, desaparece en JavaScript.

#### Ejercicio verificable 3
¿Qué problema resuelve el operador `satisfies` frente a una anotación explícita `const mapa: Record<string, string> = ...`?

**Respuesta esperada:** Valida que los valores cumplan el contrato sin perder las claves literales exactas inferidas del objeto

</details>

> **Hacia dónde vamos:** Ya tienes listo *Máquina de estados tipada de pagos y type guards en src/04_uniones.ts* dentro de `~/labs/typescript/aurora-ts`. En el [Módulo 2: Clases e interfaces](/curso/typescript/2) continuaremos sobre estos mismos archivos para avanzar a **Clases, modificadores de acceso y contratos de arquitectura**.
