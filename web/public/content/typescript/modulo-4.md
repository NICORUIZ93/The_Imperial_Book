# Módulo 4: Utility Types y Mapped Types: transformar tipos sin repetir código

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Utility Types y Mapped Types: transformar tipos sin repetir código**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Partial, Required, Pick, Omit y Readonly aplicados a DTOs reales**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Utility Types y Mapped Types: transformar tipos sin repetir código**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
TypeScript añade un sistema de **tipos estructurales en tiempo de compilación** encima de JavaScript (se borra por completo al transpilar a JS). Dos tipos son compatibles si comparten la misma forma estructural; usar uniones discriminadas, genéricos y `unknown` traslada errores de producción al editor antes de ejecutar una línea. En este módulo aplicas exactamente ese principio al trabajar con **Utility Types y Mapped Types: transformar tipos sin repetir código**.

**Ficha conceptual (las 5 preguntas clave para Utility Types y Mapped Types: transformar tipos sin repetir código):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Utility Types y Mapped Types: transformar tipos sin repetir código** dentro de `typescript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Utility Types y Mapped Types: transformar tipos sin repetir código** en proyectos de typescript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `typescript`. |
| **Por qué se aplica aquí** | Porque dominar **Utility Types y Mapped Types: transformar tipos sin repetir código** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Utility Types y Mapped Types: transformar tipos sin repetir código**. |


### Tema 1: Partial, Required, Pick, Omit y Readonly aplicados a DTOs reales · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- derivar `resumenproducto = pick<producto, "sku" | "nombre">`: Solo campos públicos mínimos
- derivar `actualizarproductodto = partial<omit<producto, "sku">>`: Impide cambiar la clave primaria en un PATCH
- usar `readonly<t>` para parámetros que no deben mutarse: Seguridad sin duplicar código

**Problema real:** Duplicar interfaces `Producto`, `CrearProducto`, `EditarProducto` hace que al añadir una columna nueva olvides actualizar 2 de las 3.

**Modelo mental:** `Partial<Omit<Producto, "sku">>` significa literalmente: «toma `Producto`, quítale `sku` y haz todos los demás campos opcionales». Si mañana `Producto` gana un campo nuevo, el DTO se actualiza solo.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["Producto (fuente única)"] -->|"Omit<..., 'sku'>"| Create["CrearProductoDto"]
  Create -->|"Partial<...>"| Patch["ActualizarProductoDto"]
```

1. **Derivar `ResumenProducto = Pick<Producto, "sku" | "nombre">`:** Solo campos públicos mínimos.
2. **Derivar `ActualizarProductoDto = Partial<Omit<Producto, "sku">>`:** Impide cambiar la clave primaria en un PATCH.
3. **Usar `Readonly<T>` para parámetros que no deben mutarse:** Seguridad sin duplicar código.

#### Conceptos clave
- **`Pick<T, K>` / `Omit<T, K>`:** Utility types que seleccionan o excluyen un subconjunto de propiedades de un tipo `T`.
- **`Partial<T>` / `Required<T>`:** Vuelven opcionales u obligatorias todas las propiedades del nivel superior de `T`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/13_utility_types.ts`:

```ts
import type { Producto } from './03_modelos.ts';

export type ResumenProducto = Pick<Producto, 'sku' | 'nombre'>;
export type ActualizarProductoDto = Partial<Omit<Producto, 'sku'>>;

export function aplicarParche(prod: Producto, parche: ActualizarProductoDto): Producto {
  return { ...prod, ...parche };
}

const original: Producto = { sku: 'CAF-001', nombre: 'Cafe Origen', precioCentavos: 1490 };
console.log(aplicarParche(original, { precioCentavos: 1590 }));
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/13_utility_types.ts
```

Si intentas pasar `{ sku: "OTRO" }` a `aplicarParche`, TypeScript lo rechaza porque `Omit` lo excluyó del contrato.

**Salida esperada:**
```text
{ sku: 'CAF-001', nombre: 'Cafe Origen', precioCentavos: 1590 }
```

> **Trampa común:** Creer que `Readonly<T>` congela objetos anidados en profundidad: `Readonly` y `Partial` son superficiales (1 nivel).

**Si algo falla:**
- **Nota:** `ReturnType<typeof miFuncion>` y `Parameters<typeof miFuncion>` también extraen tipos directamente de funciones existentes.

#### Ejercicio verificable 1
¿Qué tipo produce `Partial<Omit<Producto, "sku">>`?

**Respuesta esperada:** Un tipo con todas las propiedades de Producto excepto sku, todas marcadas como opcionales

</details>

### Tema 2: Mapped Types: transformar cada propiedad de un tipo con un bucle de tipos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir `erroresde<t>` reutilizable para cualquier formulario: Cero duplicación
- conocer `deepreadonly<t>` recursivo para inmutabilidad profunda: Protege objetos anidados
- renombrar claves con `as` (`[k in keyof t as `get${capitalize<string & k>}`]`): Metaprogramación tipada clara

**Problema real:** Necesitas crear un tipo de errores de formulario `{ [K in keyof T]?: string }` para cualquier entidad y lo escribes a mano en cada formulario.

**Modelo mental:** Un Mapped Type recorre todas las claves `K` de `T` y decide qué nuevo tipo y modificadores (`readonly`, `?`, `-?`) tendrá cada propiedad.

#### Cómo funciona

```mermaid
flowchart LR
  T["Producto"] -->|"[K in keyof T]?: string"| Err["{ sku?: string; nombre?: string; precioCentavos?: string }"]
```

1. **Escribir `ErroresDe<T>` reutilizable para cualquier formulario:** Cero duplicación.
2. **Conocer `DeepReadonly<T>` recursivo para inmutabilidad profunda:** Protege objetos anidados.
3. **Renombrar claves con `as` (`[K in keyof T as `get${Capitalize<string & K>}`]`):** Metaprogramación tipada clara.

#### Conceptos clave
- **Mapped Type:** Construcción `{ [K in keyof T]: ... }` que genera un nuevo tipo transformando cada propiedad de `T`.
- **Modificador `-readonly` / `-?`:** Elimina `readonly` o la opcionalidad `?` al mapear un tipo existente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/14_mapped_types.ts`:

```ts
import type { Producto } from './03_modelos.ts';

export type ErroresFormulario<T> = {
  [K in keyof T]?: string;
};

const errores: ErroresFormulario<Producto> = {
  precioCentavos: 'Debe ser mayor o igual a 0',
};
console.log('Errores tipados:', errores);
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/14_mapped_types.ts
```

Si intentas poner una clave que no existe en `Producto` dentro de `errores`, TypeScript falla en compilación.

**Salida esperada:**
```text
Errores tipados: { precioCentavos: 'Debe ser mayor o igual a 0' }
```

> **Trampa común:** Crear Mapped Types demasiado crípticos de 15 líneas anidados que nadie del equipo entiende: úsalos donde eliminen duplicación real.

**Si algo falla:**
- **Nota:** `Partial<T>` en la librería estándar de TypeScript está definido literalmente como `type Partial<T> = { [P in keyof T]?: T[P] }`.

#### Ejercicio verificable 2
¿Cómo está implementado el Utility Type estándar `Readonly<T>` usando un Mapped Type?

**Respuesta esperada:** type Readonly<T> = { readonly [K in keyof T]: T[K] }

</details>

### Tema 3: Record, NonNullable, Awaited y ReturnType en el día a día · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `record<estado, string>` para exigir cubrir todos los estados en un diccionario de etiquetas: Si añades un estado nuevo, TypeScript exige su etiqueta
- usar `nonnullable<t>` para eliminar `null | undefined` de un tipo: Limpio y expresivo
- usar `awaited<t>` para desempaquetar promesas: Sincronizado automáticamente

**Problema real:** Escribir `Promise<...> ` a mano al tipar el resultado de una función `async` ajena que mañana cambia.

**Modelo mental:** `Awaited<ReturnType<typeof fn>>` extrae automáticamente el tipo resuelto real de cualquier función `async`, manteniéndolo siempre sincronizado.

#### Cómo funciona

```mermaid
flowchart LR
  Fn["async function cargar()"] -->|"Awaited<ReturnType<typeof cargar>>"| Type["Tipo exacto resuelto"]
```

1. **Usar `Record<Estado, string>` para exigir cubrir todos los estados en un diccionario de etiquetas:** Si añades un estado nuevo, TypeScript exige su etiqueta.
2. **Usar `NonNullable<T>` para eliminar `null | undefined` de un tipo:** Limpio y expresivo.
3. **Usar `Awaited<T>` para desempaquetar promesas:** Sincronizado automáticamente.

#### Conceptos clave
- **`Record<K, V>`:** Construye un tipo objeto cuyas claves pertenecen a `K` y todos sus valores tienen tipo `V`.
- **`Awaited<T>`:** Extrae recursivamente el tipo resuelto dentro de una `Promise<T>`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/15_utilidades_extra.ts`:

```ts
type EstadoEnvio = 'PREPARANDO' | 'EN_CAMINO' | 'ENTREGADO';

const ETIQUETAS: Record<EstadoEnvio, string> = {
  PREPARANDO: 'En bodega',
  EN_CAMINO: 'Con repartidor',
  ENTREGADO: 'Entregado al cliente',
};

async function obtenerEstado(): Promise<EstadoEnvio> { return 'EN_CAMINO'; }
type EstadoResuelto = Awaited<ReturnType<typeof obtenerEstado>>;
const actual: EstadoResuelto = await obtenerEstado();
console.log(ETIQUETAS[actual]);
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/15_utilidades_extra.ts
```

Si mañana agregas `DEVUELTO` a `EstadoEnvio`, `ETIQUETAS` mostrará error inmediato hasta que añadas su texto en español.

**Salida esperada:**
```text
Con repartidor
```

**Trampa común:** Usar `Record<string, unknown>` cuando las claves en realidad son un conjunto finito conocido (`EstadoEnvio`).

**Si algo falla:**
- **Nota:** `Record<EstadoEnvio, string>` es uno de los trucos más rentables para evitar mapas incompletos en UI.

#### Ejercicio verificable 3
Si tienes `async function listar(): Promise<Producto[]>`, ¿qué tipo devuelve `Awaited<ReturnType<typeof listar>>`?

**Respuesta esperada:** Producto[]

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Partial, Required, Pick, Omit y Readonly aplicados a DTOs reales**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Utility Types y Mapped Types: transformar tipos sin repetir código** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una interfaz define `id?: string` y el código hace `id!.trim()` asumiendo que siempre viene. ¿Qué riesgo oculta el operador `!` y cómo lo resuelves de forma segura?

#### Procedimiento recomendado antes de programar (Utility Types y Mapped Types: transformar tipos sin repetir código)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Utility Types y Mapped Types: transformar tipos sin repetir código** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Utility Types y Mapped Types: transformar tipos sin repetir código** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Utility Types y Mapped Types: transformar tipos sin repetir código** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Utility Types y Mapped Types: transformar tipos sin repetir código** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Utility Types y Mapped Types: transformar tipos sin repetir código** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Utility Types y Mapped Types: transformar tipos sin repetir código** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/typescript/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/typescript/5).
