# Módulo 3: Genéricos desde cero: funciones, restricciones extends y keyof

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Genéricos desde cero: funciones, restricciones extends y keyof**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Funciones y estructuras genéricas (<T>) con inferencia automática**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Genéricos desde cero: funciones, restricciones extends y keyof**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
TypeScript añade un sistema de **tipos estructurales en tiempo de compilación** encima de JavaScript (se borra por completo al transpilar a JS). Dos tipos son compatibles si comparten la misma forma estructural; usar uniones discriminadas, genéricos y `unknown` traslada errores de producción al editor antes de ejecutar una línea. En este módulo aplicas exactamente ese principio al trabajar con **Genéricos desde cero: funciones, restricciones extends y keyof**.

**Ficha conceptual (las 5 preguntas clave para Genéricos desde cero: funciones, restricciones extends y keyof):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Genéricos desde cero: funciones, restricciones extends y keyof** dentro de `typescript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Genéricos desde cero: funciones, restricciones extends y keyof** en proyectos de typescript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `typescript`. |
| **Por qué se aplica aquí** | Porque dominar **Genéricos desde cero: funciones, restricciones extends y keyof** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Genéricos desde cero: funciones, restricciones extends y keyof**. |


### Tema 1: Funciones y estructuras genéricas (<T>) con inferencia automática · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `respuestapaginada<t>` reutilizable para cualquier entidad: Un solo contrato para toda la API
- dejar que typescript infiera `t` al invocar la función: Código igual de corto que JS, pero 100 % tipado
- probar con tus `producto` reales: Verificado con `tsc --noEmit`

**Problema real:** Usar `any[]` para una función utilitaria destruye el autocompletado del resultado devuelto.

**Modelo mental:** Cuando llamas `primero(["CAF-001", "TAZ-002"])`, TypeScript rellena `T = string` automáticamente y sabe que el retorno es `string | undefined`.

#### Cómo funciona

```mermaid
flowchart LR
  Fn["primero<T>(readonly T[]): T | undefined"] -->|"pasas Producto[]"| Out["Producto | undefined"]
```

1. **Crear `RespuestaPaginada<T>` reutilizable para cualquier entidad:** Un solo contrato para toda la API.
2. **Dejar que TypeScript infiera `T` al invocar la función:** Código igual de corto que JS, pero 100 % tipado.
3. **Probar con tus `Producto` reales:** Verificado con `tsc --noEmit`.

#### Conceptos clave
- **Parámetro de tipo (`<T>`):** Marcador de tipo que se concreta al invocar la función o instanciar la interfaz.
- **Inferencia genérica:** Capacidad de TypeScript de deducir `T` a partir de los argumentos pasados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
[ 'Bebidas', 'Tech' ]
```

> **Trampa común:** Añadir un genérico `<T>` que solo se usa una vez en un parámetro y no aparece en el retorno ni relaciona dos parámetros: es complejidad innecesaria.

**Si algo falla:**
- **Nota:** `K extends string | number` restringe las claves a tipos válidos de objeto en JavaScript.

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

**Problema real:** Escribir `objeto[clave]` con `clave: string` devuelve `any` o falla en modo estricto.

**Modelo mental:** `K extends keyof T` significa «`K` solo puede ser una clave real de `T`», y el tipo de retorno `T[K]` (Indexed Access Type) devuelve el tipo exacto de esa propiedad.

#### Cómo funciona

```mermaid
flowchart LR
  In["obtenerCampo(producto, 'precioCentavos')"] -->|"K extends keyof Producto"| Out["Tipo exacto: number"]
```

1. **Escribir `obtenerCampo<T, K extends keyof T>(obj: T, key: K): T[K]`:** Si pasas `"preico"`, TypeScript marca error en compilación.
2. **Extraer columnas de una lista de objetos con `pluck` tipado:** 100 % seguro en compilación.
3. **Probar sobre `Producto`:** Autocompletado perfecto.

#### Conceptos clave
- **`keyof T`:** Operador de tipos que produce la unión de todas las claves públicas de `T` (ej. `"sku" | "nombre" | "precioCentavos"`).
- **Indexed Access Type (`T[K]`):** Obtiene el tipo exacto de la propiedad `K` dentro del tipo `T`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Precios tipados como number[]: [ 1490, 2990 ]
```

> **Trampa común:** Escribir `clave: string` en vez de `K extends keyof T`: pierdes validación de nombres de campo y el tipo de retorno.

**Si algo falla:**
- **Nota:** Si intentas pasar `"precioMalEscrito"`, `npx tsc --noEmit` lo rechaza al instante.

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

**Problema real:** Una caché hecha con `Map<string, any>` mezcla tipos distintos y provoca bugs difíciles de rastrear.

**Modelo mental:** `CacheTipada<string, Producto>` garantiza que solo entran y salen `Producto`, nunca un `Pedido` por equivocación.

#### Cómo funciona

```mermaid
flowchart LR
  Cache["CacheTipada<string, Producto>"] -->|"get('CAF-001')"| Out["Producto | undefined"]
```

1. **Parametrizar clave `K` y valor `V`:** Reutilizable para catálogo, sesiones o configuraciones.
2. **Devolver `V | undefined` en `get(k)`:** Obliga a manejar fallos de caché (*cache miss*).
3. **Verificar compilación y ejecución real:** Componente listo para tu librería.

#### Conceptos clave
- **Genéricos múltiples (`<K, V>`):** Clase parametrizada por dos tipos independientes (clave y valor).
- **Cache miss:** Situación donde una clave no existe o expiró, representada explícitamente como `undefined`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Desde cache: Cafe Origen
```

**Trampa común:** Olvidar eliminar la entrada expirada del `Map` cuando caduca: la memoria crece innecesariamente.

**Si algo falla:**
- **Nota:** En producción añade además un tamaño máximo (`maxSize`) para acotar RAM.

#### Ejercicio verificable 3
¿Por qué inyectar `ahora = Date.now()` como parámetro opcional en `set` y `get` mejora las pruebas de `CacheTipada`?

**Respuesta esperada:** Porque permite simular el paso del tiempo de forma determinista y en milisegundos sin usar setTimeout reales

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Funciones y estructuras genéricas (<T>) con inferencia automática**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Genéricos desde cero: funciones, restricciones extends y keyof** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Alguien tipa la respuesta de una API como `any` para quitar un error del compilador y en producción `res.user.name.toUpperCase()` lanza `TypeError`. ¿Cómo lo evitas con `unknown` y un *type guard*?

#### Procedimiento recomendado antes de programar (Genéricos desde cero: funciones, restricciones extends y keyof)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Genéricos desde cero: funciones, restricciones extends y keyof** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Genéricos desde cero: funciones, restricciones extends y keyof** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Genéricos desde cero: funciones, restricciones extends y keyof** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Genéricos desde cero: funciones, restricciones extends y keyof** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Genéricos desde cero: funciones, restricciones extends y keyof** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Genéricos desde cero: funciones, restricciones extends y keyof** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/typescript/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/typescript/4).
