# Módulo 0: Qué es TypeScript y tu primer archivo tipado desde cero

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **typescript** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Qué es TypeScript y tu primer archivo tipado desde cero**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Por qué existe TypeScript (explicado simple) y tu carpeta del curso**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Qué es TypeScript y tu primer archivo tipado desde cero**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
TypeScript añade un sistema de **tipos estructurales en tiempo de compilación** encima de JavaScript (se borra por completo al transpilar a JS). Dos tipos son compatibles si comparten la misma forma estructural; usar uniones discriminadas, genéricos y `unknown` traslada errores de producción al editor antes de ejecutar una línea. En este módulo aplicas exactamente ese principio al trabajar con **Qué es TypeScript y tu primer archivo tipado desde cero**.

**Ficha conceptual (las 5 preguntas clave para Qué es TypeScript y tu primer archivo tipado desde cero):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Qué es TypeScript y tu primer archivo tipado desde cero** dentro de `typescript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Qué es TypeScript y tu primer archivo tipado desde cero** en proyectos de typescript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `typescript`. |
| **Por qué se aplica aquí** | Porque dominar **Qué es TypeScript y tu primer archivo tipado desde cero** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Qué es TypeScript y tu primer archivo tipado desde cero**. |


### Tema 1: Por qué existe TypeScript (explicado simple) y tu carpeta del curso · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inicializar tu carpeta única `~/labs/typescript/aurora-ts` con `package.json` y `tsconfig.json`: Todo el curso vivirá aquí sin perder archivos
- instalar typescript localmente (`npm install -d typescript`): Funciona con `npx tsc` sin instalaciones globales frágiles
- ejecutar tu primer archivo `src/01_hola.ts`: Comprobación de tipos y ejecución real

**Problema real:** Un error de escritura como `producto.preico` (en vez de `precio`) devuelve `undefined` silenciosamente en producción.

#### Cómo funciona

```mermaid
flowchart LR
  TS["src/hola.ts (con tipos)"] -->|"tsc --noEmit (revisa errores)"| Check["0 errores"] --> Run["node / ejecución segura"]
```

1. **Inicializar tu carpeta única `~/labs/typescript/aurora-ts` con `package.json` y `tsconfig.json`:** Todo el curso vivirá aquí sin perder archivos.
2. **Instalar TypeScript localmente (`npm install -D typescript`):** Funciona con `npx tsc` sin instalaciones globales frágiles.
3. **Ejecutar tu primer archivo `src/01_hola.ts`:** Comprobación de tipos y ejecución real.

#### Conceptos clave
- **TypeScript:** Lenguaje que extiende JavaScript añadiendo tipos estáticos verificados antes de ejecutar el código.
- **`tsc --noEmit`:** Ejecuta el compilador de TypeScript solo para verificar errores de tipos sin ensuciar con archivos `.js`.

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

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: TypeScript Estricto, Type Narrowing y Exhaustividad (never)](/visuals/temas/typescript/tipos-narrowing-lab.html)

#### Vista previa visual: Contrato tipado de `Producto` con valor seguro `??`

Observa por qué `precio ?? 100` conserva `0` (envío gratuito) mientras `precio || 100` lo sobrescribiría por error:

```preview
<style>
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 10px; font-size: 13px; }
  code { color: var(--accent); font-weight: 700; }
</style>
<div class="grid" id="out"></div>
<script>
  const items = [
    { sku: 'ENV-GRATIS', nombre: 'Envío promocional', precio: 0 },
    { sku: 'SIN-PRECIO', nombre: 'Borrador catálogo', precio: undefined }
  ];
  document.getElementById('out').innerHTML = items.map(p => `
    <div class="card">
      <strong>${p.nombre}</strong> (<code>${p.sku}</code>)<br/>
      Con <code>?? 100</code>: <strong>$${p.precio ?? 100}</strong><br/>
      Con <code>|| 100</code>: <span style="opacity:.7">$${p.precio || 100}</span>
    </div>
  `).join('');
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Bienvenido a Tienda Aurora | Total: $30
```

> **Trampa común:** Ignorar los subrayados rojos del editor pensando «igual corre en JavaScript»: pierdes toda la razón de usar TypeScript.

**Si algo falla:**
- **`node src/01_hola.ts` falla en Node <22.6:** Usa `npx tsc && node dist/01_hola.js` o actualiza a Node 22 LTS.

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

**Problema real:** Dejar parámetros sin tipo en una función activa `any` implícito y desactiva toda verificación.

#### Cómo funciona

```mermaid
flowchart LR
  In["calcularTotal(1490, 2)"] --> Fn["(precio: number, cant: number): number"] --> Out["2980"]
```

1. **Conocer los tipos base: `string`, `number`, `boolean`, `null`, `undefined`:** Base de todo el lenguaje.
2. **Tipar parámetros y valores por defecto en funciones:** Documentación viva verificada por el compilador.
3. **Trabajar con arreglos tipados (`string[]`, `readonly number[]`):** Evita meter textos dentro de listas de precios.

#### Conceptos clave
- **Inferencia de tipos:** Deducción automática del tipo de una variable a partir de su valor inicial.
- **`readonly`:** Modificador que impide mutar un arreglo o propiedad accidentalmente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Total: 2682
```

> **Trampa común:** Usar `any` para salir rápido de un error de tipos: `any` apaga TypeScript en esa variable y en todo lo que toca.

**Si algo falla:**
- **Diferencia entre `any` y `unknown`:** Cuando no conoces un dato externo (como JSON de red), usa `unknown` porque te obliga a comprobar su tipo antes de usarlo.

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

**Problema real:** Pasar un objeto `{ sku: "CAF-001" }` al que le falta `precioCentavos` y descubrirlo solo cuando el total sale `NaN`.

#### Cómo funciona

```mermaid
flowchart LR
  Shape["interface Producto { readonly sku; nombre; precioCentavos; oferta? }"] --> Val["Objeto verificado en compilación"]
```

1. **Definir `interface Producto` con `readonly sku: string` y opcional `etiqueta?: string`:** Contrato claro de dominio.
2. **Manejar propiedades opcionales con `??` (nullish coalescing) y `?.`:** `p.etiqueta ?? "Regular"`.
3. **Exportar `Producto` desde `src/03_modelos.ts` para reutilizarlo en los siguientes módulos:** Continuidad real del proyecto vivo.

#### Conceptos clave
- **Operador `??`:** Devuelve el respaldo derecho únicamente si la izquierda es `null` o `undefined` (respetando `0` y `""`, a diferencia de `||`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
CAF-001 - Cafe Origen ($14.90) [Regular]
```

**Trampa común:** Usar `p.precioCentavos || 100` en vez de `p.precioCentavos ?? 100`: si el precio es `0` (gratis), `||` lo trata como falso y lo cambia por `100`.

**Si algo falla:**
- **¿`interface` o `type`?** Usa `interface` para formas de objetos extensibles y `type` para uniones (`"A" | "B"`), tuplas y tipos compuestos.

#### Ejercicio verificable 3
¿Por qué `precio ?? 100` es más seguro que `precio || 100` cuando un producto puede costar `0`?

**Respuesta esperada:** Porque ?? solo usa el valor por defecto ante null o undefined y respeta el 0, mientras || trata 0 como falsy

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Por qué existe TypeScript (explicado simple) y tu carpeta del curso**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Qué es TypeScript y tu primer archivo tipado desde cero** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Alguien tipa la respuesta de una API como `any` para quitar un error del compilador y en producción `res.user.name.toUpperCase()` lanza `TypeError`. ¿Cómo lo evitas con `unknown` y un *type guard*?

#### Procedimiento recomendado antes de programar (Qué es TypeScript y tu primer archivo tipado desde cero)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Qué es TypeScript y tu primer archivo tipado desde cero** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Qué es TypeScript y tu primer archivo tipado desde cero** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Qué es TypeScript y tu primer archivo tipado desde cero** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Qué es TypeScript y tu primer archivo tipado desde cero** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Qué es TypeScript y tu primer archivo tipado desde cero** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Qué es TypeScript y tu primer archivo tipado desde cero** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/typescript/1).
