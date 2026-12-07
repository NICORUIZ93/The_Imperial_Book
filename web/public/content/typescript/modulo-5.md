# Módulo 5: Tipos condicionales, infer y Template Literal Types

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Tipos condicionales, infer y Template Literal Types**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Tipos condicionales y extracción de tipos internos con infer**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Tipos condicionales, infer y Template Literal Types**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
TypeScript añade un sistema de **tipos estructurales en tiempo de compilación** encima de JavaScript (se borra por completo al transpilar a JS). Dos tipos son compatibles si comparten la misma forma estructural; usar uniones discriminadas, genéricos y `unknown` traslada errores de producción al editor antes de ejecutar una línea. En este módulo aplicas exactamente ese principio al trabajar con **Tipos condicionales, infer y Template Literal Types**.

**Ficha conceptual (las 5 preguntas clave para Tipos condicionales, infer y Template Literal Types):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Tipos condicionales, infer y Template Literal Types** dentro de `typescript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Tipos condicionales, infer y Template Literal Types** en proyectos de typescript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `typescript`. |
| **Por qué se aplica aquí** | Porque dominar **Tipos condicionales, infer y Template Literal Types** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Tipos condicionales, infer y Template Literal Types**. |


### Tema 1: Tipos condicionales y extracción de tipos internos con infer · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir `elementode<t>` usando `infer`: Entiende cómo funciona `ReturnType` y `Awaited` internamente
- entender distribución sobre uniones (`t extends u ? ...`): Se aplica a cada miembro de la unión automáticamente
- probar en `src/16_tipos_avanzados.ts`: Verificado por `tsc`

**Problema real:** Quieres extraer el tipo de elemento dentro de cualquier arreglo o promesa sin escribir casts manuales.

**Modelo mental:** `type ElementoDe<T> = T extends readonly (infer E)[] ? E : T` pregunta: «¿`T` es un arreglo de algo `E`? Entonces devuelvo `E`; si no, devuelvo `T` tal cual».

#### Cómo funciona

```mermaid
flowchart LR
  In["ElementoDe<Producto[]>"] -->|"extends (infer E)[]"| Out["Producto"]
```

1. **Escribir `ElementoDe<T>` usando `infer`:** Entiende cómo funciona `ReturnType` y `Awaited` internamente.
2. **Entender distribución sobre uniones (`T extends U ? ...`):** Se aplica a cada miembro de la unión automáticamente.
3. **Probar en `src/16_tipos_avanzados.ts`:** Verificado por `tsc`.

#### Conceptos clave
- **Tipo condicional:** Expresión de tipo `T extends U ? X : Y` que elige entre dos tipos según una relación de asignabilidad.
- **`infer`:** Palabra clave dentro de la cláusula `extends` de un tipo condicional para declarar y capturar una variable de tipo inferida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Tipo inferido correctamente: CAF-001
```

> **Trampa común:** Construir tipos condicionales de 40 líneas para un caso que se resolvía con una interfaz simple: prioriza siempre la claridad y velocidad del editor.

**Si algo falla:**
- **Evitar distribución sobre uniones cuando no la quieres:** Envuelve ambos lados en tuplas: `[T] extends [U] ? X : Y`.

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

**Problema real:** Un desarrollador escribe `emitir("pedido:pagdo")` con una errata y el listener nunca se entera.

**Modelo mental:** Los **Template Literal Types** generan todas las combinaciones válidas automáticamente: si escribes `"pedido:pagdo"`, el compilador lo bloquea al instante.

#### Cómo funciona

```mermaid
flowchart LR
  E["Entidad: 'pedido' | 'pago'"] --> Comb["`${Entidad}:${Accion}`"]
  A["Accion: 'creado' | 'actualizado'"] --> Comb
```

1. **Definir eventos de Tienda Aurora con Template Literal Types:** Autocompletado instantáneo de todos los eventos válidos.
2. **Combinar con utilidades intrínsecas (`Uppercase`, `Lowercase`, `Capitalize`):** Transformación de texto a nivel de tipos.
3. **Validar rutas prefijadas (`` `/api/v1/${string}` ``):** Impide olvidar el prefijo de versión.

#### Conceptos clave
- **Template Literal Type:** Tipo de cadena construido interpolando uniones de tipos literales con sintaxis `` `${A}:${B}` ``.
- **Explosión combinatoria:** Riesgo de cruzar 5 uniones grandes generando miles de combinaciones que ralentizan al compilador.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
[pedido:creado] -> /api/v1/pedidos
```

> **Trampa común:** Cruzar 4 uniones de 20 elementos (`20^4 = 160 000` tipos): puede congelar el servidor de tipos del editor.

**Si algo falla:**
- **Nota:** Mantén las uniones en Template Literal Types pequeñas y concretas.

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

**Problema real:** Llamas `crearPedido(sku, clienteId)` con los dos `string` al revés y todo compila perfecto aunque los datos queden cruzados.

**Modelo mental:** Añadir una marca fantasma `readonly __brand: "Sku"` que solo existe en compilación impide mezclar un `Sku` con un `ClienteId` con cero costo en runtime.

#### Cómo funciona

```mermaid
flowchart LR
  S["crearSku('CAF-001') -> Sku"] --> Fn["crearPedido(clienteId: ClienteId, sku: Sku)"]
  C["crearClienteId('CLI-9') -> ClienteId"] --> Fn
```

1. **Definir `Brand<T, B>` reutilizable:** Funciona para IDs, monedas (`Centavos`) o emails validados.
2. **Crear funciones constructoras (`crearSku`) que validan y etiquetan en un solo punto:** Frontera de confianza limpia.
3. **Probar que los tipos ya no se pueden invertir:** Protección de grado financiero.

#### Conceptos clave
- **Branded Type (Opaque Type):** Patrón de intersección `T & { readonly __brand: B }` que simula tipado nominal en TypeScript.
- **Tipado nominal vs estructural:** Nominal compara nombres/marcas de tipo; estructural compara solo la forma de los datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
SKU validado y marcado: CAF-001
```

**Trampa común:** Hacer `"cualquier-cosa" as Sku` por todo el código saltándose `crearSku(...)`: rompe toda la garantía de validación.

**Si algo falla:**
- **Nota:** Centraliza el único cast `as Sku` dentro de la función constructora `crearSku` validada.

#### Ejercicio verificable 3
¿Qué bug clásico previenen los *Branded Types* (como `Sku` vs `ClienteId`) en TypeScript?

**Respuesta esperada:** Evitan intercambiar accidentalmente dos argumentos distintos que comparten el mismo tipo base (como dos string o dos number)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Tipos condicionales y extracción de tipos internos con infer**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Tipos condicionales, infer y Template Literal Types** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un genérico `<T>(x: T[]) => x[0]` devuelve `T` sin `undefined`, aunque el arreglo pueda estar vacío. ¿Qué tipo de retorno refleja la realidad con `noUncheckedIndexedAccess`?

#### Procedimiento recomendado antes de programar (Tipos condicionales, infer y Template Literal Types)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Tipos condicionales, infer y Template Literal Types** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Tipos condicionales, infer y Template Literal Types** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Tipos condicionales, infer y Template Literal Types** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Tipos condicionales, infer y Template Literal Types** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Tipos condicionales, infer y Template Literal Types** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Tipos condicionales, infer y Template Literal Types** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/typescript/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/typescript/6).
