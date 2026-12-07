# Módulo 2: Clases, modificadores de acceso y contratos de arquitectura

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Clases, modificadores de acceso y contratos de arquitectura**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Interfaces como contratos (implements) y campos privados reales (#)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Clases, modificadores de acceso y contratos de arquitectura**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
TypeScript añade un sistema de **tipos estructurales en tiempo de compilación** encima de JavaScript (se borra por completo al transpilar a JS). Dos tipos son compatibles si comparten la misma forma estructural; usar uniones discriminadas, genéricos y `unknown` traslada errores de producción al editor antes de ejecutar una línea. En este módulo aplicas exactamente ese principio al trabajar con **Clases, modificadores de acceso y contratos de arquitectura**.

**Ficha conceptual (las 5 preguntas clave para Clases, modificadores de acceso y contratos de arquitectura):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Clases, modificadores de acceso y contratos de arquitectura** dentro de `typescript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Clases, modificadores de acceso y contratos de arquitectura** en proyectos de typescript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `typescript`. |
| **Por qué se aplica aquí** | Porque dominar **Clases, modificadores de acceso y contratos de arquitectura** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Clases, modificadores de acceso y contratos de arquitectura**. |


### Tema 1: Interfaces como contratos (implements) y campos privados reales (#) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar campos `#privado` (privacidad real de js) o `private readonly`: Encapsulamiento limpio
- recibir dependencias por constructor (`constructor(private readonly repo: catalogorepo)`): Inyección de dependencias simple sin frameworks
- reutilizar `producto` de `./03_modelos.ts`: Continuidad directa

**Problema real:** Un servicio instancia directamente el cliente de base de datos dentro de su método, volviendo imposible probarlo sin BD.

**Modelo mental:** La `interface` es el enchufe y la clase `implements` es el aparato: en producción enchufas PostgreSQL y en tests enchufas `CatalogoEnMemoria`.

#### Cómo funciona

```mermaid
flowchart LR
  Svc["CatalogoService"] -->|"depende de"| Int["interface CatalogoRepo"]
  Mem["CatalogoEnMemoria"] -.->|"implements"| Int
```

1. **Usar campos `#privado` (privacidad real de JS) o `private readonly`:** Encapsulamiento limpio.
2. **Recibir dependencias por constructor (`constructor(private readonly repo: CatalogoRepo)`):** Inyección de dependencias simple sin frameworks.
3. **Reutilizar `Producto` de `./03_modelos.ts`:** Continuidad directa.

#### Conceptos clave
- **`implements`:** Cláusula que verifica en compilación que una clase cumple todos los métodos y firmas de una interfaz.
- **Campo `#privado`:** Propiedad privada nativa de ECMAScript garantizada incluso en tiempo de ejecución.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/07_clases.ts`:

```ts
import type { Producto } from './03_modelos.ts';

export interface CatalogoRepo {
  buscarPorSku(sku: string): Producto | undefined;
}

export class CatalogoEnMemoria implements CatalogoRepo {
  readonly #datos = new Map<string, Producto>();
  constructor(iniciales: readonly Producto[]) {
    for (const p of iniciales) this.#datos.set(p.sku, p);
  }
  buscarPorSku(sku: string): Producto | undefined {
    return this.#datos.get(sku.trim().toUpperCase());
  }
}

const repo = new CatalogoEnMemoria([{ sku: 'CAF-001', nombre: 'Cafe Origen', precioCentavos: 1490 }]);
console.log(repo.buscarPorSku('caf-001')?.nombre);
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/07_clases.ts
```

Nota el uso de `#datos` y `readonly`: funciona nativamente tanto con `tsc` como con ejecución directa en Node 22.

**Salida esperada:**
```text
Cafe Origen
```

> **Trampa común:** Usar `private` de TypeScript pensando que oculta el campo en `JSON.stringify` o en inspección runtime: `private` desaparece al compilar, mientras `#campo` es privado real en JS.

**Si algo falla:**
- **Nota:** Si activas `erasableSyntaxOnly` en TypeScript 5.8+, declara el campo en el cuerpo de la clase en vez de parameter properties (`constructor(private x: number)`).

#### Ejercicio verificable 1
¿Qué diferencia práctica existe entre `private datos` y `#datos` en TypeScript?

**Respuesta esperada:** private solo se comprueba en compilación y desaparece en JS, mientras #datos es privacidad real garantizada en tiempo de ejecución

</details>

### Tema 2: Errores de dominio tipados extendiendo Error · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- extender `error` fijando `this.name` y propiedades `readonly` propias (`sku`): Stack trace limpio y metadatos tipados
- comprobar `instanceof` dentro de `catch (err: unknown)`: Narrowing seguro de errores
- soportar `{ cause }` estándar de es2022 al envolver errores internos: Conserva la causa original

**Problema real:** Un `catch (err)` trata `err` como `unknown` (en modo estricto) y el equipo hace `err.message` sin comprobar `instanceof Error`.

**Modelo mental:** En TypeScript estricto `catch (err)` tiene tipo `unknown`: comprueba `if (err instanceof ProductoNoEncontradoError)` para estrecharlo limpiamente.

#### Cómo funciona

```mermaid
flowchart LR
  Err["ProductoNoEncontradoError extends Error"] --> Catch["if (e instanceof ProductoNoEncontradoError)"]
```

1. **Extender `Error` fijando `this.name` y propiedades `readonly` propias (`sku`):** Stack trace limpio y metadatos tipados.
2. **Comprobar `instanceof` dentro de `catch (err: unknown)`:** Narrowing seguro de errores.
3. **Soportar `{ cause }` estándar de ES2022 al envolver errores internos:** Conserva la causa original.

#### Conceptos clave
- **`useUnknownInCatchVariables`:** Regla activada por `strict: true` que tipa `catch (e)` como `unknown` en lugar de `any`.
- **Error de dominio:** Subclase de `Error` que representa un fallo específico del negocio con datos estructurados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/08_errores.ts`:

```ts
export class ProductoNoEncontradoError extends Error {
  readonly sku: string;
  constructor(sku: string) {
    super(`Producto no encontrado: ${sku}`);
    this.name = 'ProductoNoEncontradoError';
    this.sku = sku;
  }
}

try {
  throw new ProductoNoEncontradoError('NO-999');
} catch (err: unknown) {
  if (err instanceof ProductoNoEncontradoError) {
    console.log(`Capturado [${err.name}] sku=${err.sku}`);
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/08_errores.ts
```

Gracias a `instanceof`, `err.sku` se autocompleta y verifica con total seguridad.

**Salida esperada:**
```text
Capturado [ProductoNoEncontradoError] sku=NO-999
```

> **Trampa común:** Hacer `throw { msg: "fallo" }` en vez de una instancia de `Error`: pierdes la pila de llamadas (*stack trace*).

**Si algo falla:**
- **Nota:** En targets muy antiguos (`ES5`), `instanceof` sobre subclases de `Error` requería `Object.setPrototypeOf`; con `target: ES2022` funciona nativo sin hacks.

#### Ejercicio verificable 2
En TypeScript con `strict: true`, ¿qué tipo tiene la variable `err` dentro de `catch (err)` y por qué?

**Respuesta esperada:** unknown, porque en JavaScript se puede lanzar cualquier valor y debes comprobar instanceof antes de leer propiedades

</details>

### Tema 3: Composición de funciones puras y módulos ESM limpios · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- exportar solo la api pública del módulo: Mantén helpers internos sin `export`
- usar parámetros objeto tipados (`{ preciocentavos, cantidad }`) cuando haya 3+ argumentos: Evita errores de orden al llamar
- verificar con `npx tsc --noemit`: Compilación limpia sin advertencias

**Problema real:** Crear clases `PrecioManagerFactoryImpl` con 1 método que no tiene estado.

**Modelo mental:** Si un componente no necesita estado interno ni polimorfismo de instancias, una función pura exportada es más corta, testeable y amigable con *tree-shaking*.

#### Cómo funciona

```mermaid
flowchart LR
  Pure["Funciones puras (reglas negocio)"] --> Mod["Módulo ESM con exports tipados"]
```

1. **Exportar solo la API pública del módulo:** Mantén helpers internos sin `export`.
2. **Usar parámetros objeto tipados (`{ precioCentavos, cantidad }`) cuando haya 3+ argumentos:** Evita errores de orden al llamar.
3. **Verificar con `npx tsc --noEmit`:** Compilación limpia sin advertencias.

#### Conceptos clave
- **Tree-shaking:** Eliminación automática de código no utilizado durante el empaquetado de producción (Vite/esbuild).
- **Módulo ESM:** Estándar oficial de módulos de JavaScript/TypeScript basado en `import` y `export`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/09_reglas_puras.ts`:

```ts
export interface EntradaCotizacion {
  readonly precioCentavos: number;
  readonly cantidad: number;
  readonly ivaPct?: number;
}

export function cotizar({ precioCentavos, cantidad, ivaPct = 19 }: EntradaCotizacion): number {
  const subtotal = precioCentavos * cantidad;
  return subtotal + Math.round((subtotal * ivaPct) / 100);
}

console.log('Cotizacion con IVA:', cotizar({ precioCentavos: 1490, cantidad: 2 }));
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/09_reglas_puras.ts
```

Pasar un objeto desestructurado tipado con defaults hace la llamada imposible de confundir y muy fácil de extender con nuevos campos opcionales.

**Salida esperada:**
```text
Cotizacion con IVA: 3546
```

**Trampa común:** Usar `export default` en todos los archivos: dificulta los refactorings automáticos de renombrado; prefiere named exports (`export function ...`).

**Si algo falla:**
- **Extensiones en ESM con `moduleResolution: NodeNext`:** Usa importaciones explícitas consistentes en tu proyecto.

#### Ejercicio verificable 3
¿Por qué los *named exports* (`export function cotizar`) suelen preferirse sobre `export default` en proyectos TypeScript grandes?

**Respuesta esperada:** Porque mantienen nombres consistentes en todo el código, facilitan el autocompletado y permiten renombrados automáticos fiables

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Interfaces como contratos (implements) y campos privados reales (#)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Clases, modificadores de acceso y contratos de arquitectura** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un genérico `<T>(x: T[]) => x[0]` devuelve `T` sin `undefined`, aunque el arreglo pueda estar vacío. ¿Qué tipo de retorno refleja la realidad con `noUncheckedIndexedAccess`?

#### Procedimiento recomendado antes de programar (Clases, modificadores de acceso y contratos de arquitectura)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Clases, modificadores de acceso y contratos de arquitectura** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Clases, modificadores de acceso y contratos de arquitectura** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Clases, modificadores de acceso y contratos de arquitectura** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Clases, modificadores de acceso y contratos de arquitectura** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Clases, modificadores de acceso y contratos de arquitectura** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Clases, modificadores de acceso y contratos de arquitectura** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/typescript/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/typescript/3).
