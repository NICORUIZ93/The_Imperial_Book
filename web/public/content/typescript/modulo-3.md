# Módulo 3: Genéricos desde cero: funciones, restricciones extends y keyof

> **De dónde venimos:** En el [Módulo 2: Clases e interfaces](/curso/typescript/2) dejaste listo en `~/labs/typescript/aurora-ts`: *Repositorio en memoria implementando interfaz CatalogoRepo en src/07_clases.ts*. Seguimos trabajando dentro de **la misma carpeta `~/labs/typescript/aurora-ts`** de **Tienda Aurora TypeScript (aurora-ts)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Genéricos desde cero: funciones, restricciones extends y keyof**.

## Aprende construyendo

### Tema 1: Funciones y estructuras genéricas (<T>) con inferencia automática · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `respuestapaginada<t>` reutilizable para cualquier entidad: Un solo contrato para toda la API
- dejar que typescript infiera `t` al invocar la función: Código igual de corto que JS, pero 100 % tipado
- probar con tus `producto` reales: Verificado con `tsc --noEmit`

> **Antes de empezar:** Un genérico `<T>` es una variable pero para **tipos**: en vez de escribir `primeroNumero` y `primeroTexto`, escribes `primero<T>(lista: readonly T[]): T | undefined`.

> **Problema real:** Usar `any[]` para una función utilitaria destruye el autocompletado del resultado devuelto.

> **Modelo mental:** Cuando llamas `primero(["CAF-001", "TAZ-002"])`, TypeScript rellena `T = string` automáticamente y sabe que el retorno es `string | undefined`.

#### Cómo funciona

```mermaid
flowchart LR
  Fn["primero<T>(readonly T[]): T | undefined"] -->|"pasas Producto[]"| Out["Producto | undefined"]
```

1. **Crear `RespuestaPaginada<T>` reutilizable para cualquier entidad:** Un solo contrato para toda la API.
2. **Dejar que TypeScript infiera `T` al invocar la función:** Código igual de corto que JS, pero 100 % tipado.
3. **Probar con tus `Producto` reales:** Verificado con `tsc --noEmit`.

#### Glosario del tema
- **Parámetro de tipo (`<T>`):** Marcador de tipo que se concreta al invocar la función o instanciar la interfaz.
- **Inferencia genérica:** Capacidad de TypeScript de deducir `T` a partir de los argumentos pasados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/10_genericos.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && node src/10_genericos.ts`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/10_genericos.ts`:

```ts
export interface Pagina<T> {
  readonly items: readonly T[];
  readonly total: number;
}

export function agruparPor<T, K extends string | number>(
  items: readonly T[],
  clave: (item: T) => K
): Record<K, T[]> {
  const acc = {} as Record<K, T[]>;
  for (const item of items) {
    const k = clave(item);
    (acc[k] ??= []).push(item);
  }
  return acc;
}

const agrupados = agruparPor(
  [{ sku: 'CAF-001', cat: 'Bebidas' }, { sku: 'TEC-003', cat: 'Tech' }],
  (p) => p.cat
);
console.log(Object.keys(agrupados));
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/10_genericos.ts
```

`agruparPor` infiere tanto `T` (el tipo del objeto) como `K` (`string`) automáticamente al pasar el arreglo y la función selector.

> **Salida esperada:**
> ```text
> [ 'Bebidas', 'Tech' ]
> ```

> **Trampa común:** Añadir un genérico `<T>` que solo se usa una vez en un parámetro y no aparece en el retorno ni relaciona dos parámetros: es complejidad innecesaria.

> **Si algo falla:**
> - **Nota:** `K extends string | number` restringe las claves a tipos válidos de objeto en JavaScript.

> **Dudas frecuentes:**
> - *¿Puedo dar un tipo genérico por defecto?* Sí: `interface Respuesta<T = unknown> { ... }`.

#### Ejercicio verificable 1
En `agruparPor<T, K extends string | number>`, ¿qué papel cumple `extends string | number`?

**Respuesta esperada:** Restringe el tipo genérico K para aceptar únicamente claves válidas de propiedades de objeto (cadenas o números)

</details>

### Tema 2: Acceso seguro a propiedades con <T, K extends keyof T> · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir `obtenercampo<t, k extends keyof t>(obj: t, key: k): t[k]`: Si pasas `"preico"`, TypeScript marca error en compilación
- extraer columnas de una lista de objetos con `pluck` tipado: 100 % seguro en compilación
- probar sobre `producto`: Autocompletado perfecto

> **Antes de empezar:** ¿Cómo escribes una función `obtenerCampo(objeto, nombreCampo)` donde TypeScript te autocompleta SOLO los nombres de campo reales de `objeto` y conoce el tipo exacto del valor devuelto?

> **Problema real:** Escribir `objeto[clave]` con `clave: string` devuelve `any` o falla en modo estricto.

> **Modelo mental:** `K extends keyof T` significa «`K` solo puede ser una clave real de `T`», y el tipo de retorno `T[K]` (Indexed Access Type) devuelve el tipo exacto de esa propiedad.

#### Cómo funciona

```mermaid
flowchart LR
  In["obtenerCampo(producto, 'precioCentavos')"] -->|"K extends keyof Producto"| Out["Tipo exacto: number"]
```

1. **Escribir `obtenerCampo<T, K extends keyof T>(obj: T, key: K): T[K]`:** Si pasas `"preico"`, TypeScript marca error en compilación.
2. **Extraer columnas de una lista de objetos con `pluck` tipado:** 100 % seguro en compilación.
3. **Probar sobre `Producto`:** Autocompletado perfecto.

#### Glosario del tema
- **`keyof T`:** Operador de tipos que produce la unión de todas las claves públicas de `T` (ej. `"sku" | "nombre" | "precioCentavos"`).
- **Indexed Access Type (`T[K]`):** Obtiene el tipo exacto de la propiedad `K` dentro del tipo `T`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/11_keyof.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `src/03_modelos.ts` · Comando para probarlo: `npx tsc --noEmit && node src/11_keyof.ts`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/11_keyof.ts`:

```ts
import type { Producto } from './03_modelos.ts';

export function extraerColumna<T, K extends keyof T>(items: readonly T[], clave: K): T[K][] {
  return items.map((item) => item[clave]);
}

const lista: Producto[] = [
  { sku: 'CAF-001', nombre: 'Cafe', precioCentavos: 1490 },
  { sku: 'TAZ-002', nombre: 'Taza', precioCentavos: 2990 },
];
const precios: number[] = extraerColumna(lista, 'precioCentavos');
console.log('Precios tipados como number[]:', precios);
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/11_keyof.ts
```

Observa que `extraerColumna(lista, "precioCentavos")` devuelve `number[]`, mientras `extraerColumna(lista, "sku")` devuelve `string[]` automáticamente.

> **Salida esperada:**
> ```text
> Precios tipados como number[]: [ 1490, 2990 ]
> ```

> **Trampa común:** Escribir `clave: string` en vez de `K extends keyof T`: pierdes validación de nombres de campo y el tipo de retorno.

> **Si algo falla:**
> - **Nota:** Si intentas pasar `"precioMalEscrito"`, `npx tsc --noEmit` lo rechaza al instante.

> **Dudas frecuentes:**
> - *¿Cómo obtengo la unión de todos los valores de un objeto?* `type Valores = T[keyof T]`.

#### Ejercicio verificable 2
Dado `interface Producto { sku: string; precioCentavos: number }`, ¿qué tipo produce `Producto["precioCentavos"]`?

**Respuesta esperada:** number

</details>

### Tema 3: Caché genérica tipada con límites y expiración · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- parametrizar clave `k` y valor `v`: Reutilizable para catálogo, sesiones o configuraciones
- devolver `v | undefined` en `get(k)`: Obliga a manejar fallos de caché (*cache miss*)
- verificar compilación y ejecución real: Componente listo para tu librería

> **Antes de empezar:** Apliquemos genéricos a un componente real de Tienda Aurora: una `CacheTipada<K, V>` con TTL.

> **Problema real:** Una caché hecha con `Map<string, any>` mezcla tipos distintos y provoca bugs difíciles de rastrear.

> **Modelo mental:** `CacheTipada<string, Producto>` garantiza que solo entran y salen `Producto`, nunca un `Pedido` por equivocación.

#### Cómo funciona

```mermaid
flowchart LR
  Cache["CacheTipada<string, Producto>"] -->|"get('CAF-001')"| Out["Producto | undefined"]
```

1. **Parametrizar clave `K` y valor `V`:** Reutilizable para catálogo, sesiones o configuraciones.
2. **Devolver `V | undefined` en `get(k)`:** Obliga a manejar fallos de caché (*cache miss*).
3. **Verificar compilación y ejecución real:** Componente listo para tu librería.

#### Glosario del tema
- **Genéricos múltiples (`<K, V>`):** Clase parametrizada por dos tipos independientes (clave y valor).
- **Cache miss:** Situación donde una clave no existe o expiró, representada explícitamente como `undefined`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/12_cache_generica.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `src/03_modelos.ts` · Comando para probarlo: `npx tsc --noEmit && node src/12_cache_generica.ts`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/12_cache_generica.ts`:

```ts
import type { Producto } from './03_modelos.ts';

export class CacheTipada<K, V> {
  readonly #mapa = new Map<K, { valor: V; expiraEn: number }>();
  set(clave: K, valor: V, ttlMs: number, ahora = Date.now()): void {
    this.#mapa.set(clave, { valor, expiraEn: ahora + ttlMs });
  }
  get(clave: K, ahora = Date.now()): V | undefined {
    const entrada = this.#mapa.get(clave);
    if (!entrada || ahora > entrada.expiraEn) { this.#mapa.delete(clave); return undefined; }
    return entrada.valor;
  }
}

const cache = new CacheTipada<string, Producto>();
cache.set('CAF-001', { sku: 'CAF-001', nombre: 'Cafe Origen', precioCentavos: 1490 }, 5000);
console.log('Desde cache:', cache.get('CAF-001')?.nombre);
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/12_cache_generica.ts
```

Inyectar `ahora = Date.now()` hace la expiración 100 % determinista para pruebas unitarias sin `setTimeout`.

> **Salida esperada:**
> ```text
> Desde cache: Cafe Origen
> ```

> **Trampa común:** Olvidar eliminar la entrada expirada del `Map` cuando caduca: la memoria crece innecesariamente.

> **Si algo falla:**
> - **Nota:** En producción añade además un tamaño máximo (`maxSize`) para acotar RAM.

> **Dudas frecuentes:**
> - *¿Puedo restringir `V` para que nunca sea `undefined`?* Sí: `<K, V extends {}>` o `NonNullable<V>`.

#### Ejercicio verificable 3
¿Por qué inyectar `ahora = Date.now()` como parámetro opcional en `set` y `get` mejora las pruebas de `CacheTipada`?

**Respuesta esperada:** Porque permite simular el paso del tiempo de forma determinista y en milisegundos sin usar setTimeout reales

</details>

> **Hacia dónde vamos:** Ya tienes listo *Utilidades genéricas de indexación y extracción segura por clave en src/10_genericos.ts* dentro de `~/labs/typescript/aurora-ts`. En el [Módulo 4: Utility y Mapped Types](/curso/typescript/4) continuaremos sobre estos mismos archivos para avanzar a **Utility Types y Mapped Types: transformar tipos sin repetir código**.
