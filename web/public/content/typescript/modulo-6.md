# Módulo 6: Configuración estricta (tsconfig.json) y validación en runtime en fronteras

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Configuración estricta (tsconfig.json) y validación en runtime en fronteras**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Las banderas de oro de tsconfig.json para proyectos profesionales**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Configuración estricta (tsconfig.json) y validación en runtime en fronteras**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
TypeScript añade un sistema de **tipos estructurales en tiempo de compilación** encima de JavaScript (se borra por completo al transpilar a JS). Dos tipos son compatibles si comparten la misma forma estructural; usar uniones discriminadas, genéricos y `unknown` traslada errores de producción al editor antes de ejecutar una línea. En este módulo aplicas exactamente ese principio al trabajar con **Configuración estricta (tsconfig.json) y validación en runtime en fronteras**.

**Ficha conceptual (las 5 preguntas clave para Configuración estricta (tsconfig.json) y validación en runtime en fronteras):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Configuración estricta (tsconfig.json) y validación en runtime en fronteras** dentro de `typescript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Configuración estricta (tsconfig.json) y validación en runtime en fronteras** en proyectos de typescript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `typescript`. |
| **Por qué se aplica aquí** | Porque dominar **Configuración estricta (tsconfig.json) y validación en runtime en fronteras** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Configuración estricta (tsconfig.json) y validación en runtime en fronteras**. |


### Tema 1: Las banderas de oro de tsconfig.json para proyectos profesionales · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conocer qué incluye `strict: true` (`noimplicitany`, `strictnullchecks`, `useunknownincatchvariables`): Base no negociable
- añadir `nouncheckedindexedaccess` en proyectos nuevos: Elimina accesos a índices indefinidos
- activar `verbatimmodulesyntax` para mantener imports de tipos explícitos (`import type`): Alineado con Node ESM y Vite

**Problema real:** Un código lee `productos[0].nombre` sobre una lista vacía sin ningún aviso y lanza `TypeError: Cannot read properties of undefined`.

**Modelo mental:** `noUncheckedIndexedAccess: true` le enseña a TypeScript la verdad de JavaScript: acceder a `arr[i]` o `mapa[clave]` puede devolver `undefined`.

#### Cómo funciona

```mermaid
flowchart LR
  Cfg["strict + noUncheckedIndexedAccess + verbatimModuleSyntax"] --> Safe["Máxima protección en compilación"]
```

1. **Conocer qué incluye `strict: true` (`noImplicitAny`, `strictNullChecks`, `useUnknownInCatchVariables`):** Base no negociable.
2. **Añadir `noUncheckedIndexedAccess` en proyectos nuevos:** Elimina accesos a índices indefinidos.
3. **Activar `verbatimModuleSyntax` para mantener imports de tipos explícitos (`import type`):** Alineado con Node ESM y Vite.

#### Conceptos clave
- **`noUncheckedIndexedAccess`:** Opción de `tsconfig` que añade `| undefined` al resultado de leer un arreglo o diccionario por índice.
- **`verbatimModuleSyntax`:** Obliga a marcar explícitamente con `import type` todo lo que solo existe en tiempo de compilación.

#### Vista previa visual: Validación real en frontera de runtime (JSON externo)

TypeScript protege en compilación, pero el JSON que llega de internet debe validarse en ejecución antes de aceptarlo:

```preview
<style>
  textarea { width: 100%; height: 64px; font-family: monospace; font-size: 12px; padding: 6px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: var(--fg); }
  .bar { display: flex; gap: 6px; margin: 6px 0; }
  button { padding: 5px 10px; border-radius: 6px; border: 1px solid var(--border); background: var(--card); color: var(--fg); cursor: pointer; font-size: 12px; }
  .res { font-size: 12px; padding: 8px; border-radius: 6px; background: var(--card); border: 1px solid var(--border); }
</style>
<textarea id="json">{"sku":"AUR-10","cantidad":2}</textarea>
<div class="bar">
  <button id="ok">Probar payload válido</button>
  <button id="bad">Probar payload corrupto</button>
  <button id="check">Validar frontera</button>
</div>
<div class="res" id="res"></div>
<script>
  const ta = document.getElementById('json'), res = document.getElementById('res');
  function validar() {
    try {
      const data = JSON.parse(ta.value);
      if (typeof data.sku !== 'string' || !data.sku.trim()) throw new Error('sku debe ser string no vacío');
      if (typeof data.cantidad !== 'number' || data.cantidad <= 0) throw new Error('cantidad debe ser número > 0');
      res.textContent = `✓ Válido en runtime: Pedido(${data.sku}, x${data.cantidad})`;
    } catch (e) {
      res.textContent = '✕ Rechazado en frontera: ' + e.message;
    }
  }
  document.getElementById('ok').onclick = () => { ta.value = '{"sku":"AUR-10","cantidad":2}'; validar(); };
  document.getElementById('bad').onclick = () => { ta.value = '{"sku":"AUR-10","cantidad":"dos"}'; validar(); };
  document.getElementById('check').onclick = validar;
  validar();
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p docs
```

**Paso 2 — Escribe `docs/tsconfig-guia.md`** dentro de `~/labs/typescript/aurora-ts`:

```markdown
# Banderas estrictas recomendadas en tsconfig.json
- `"strict": true` (obligatorio en todo proyecto)
- `"noUncheckedIndexedAccess": true` (protege `arr[i]` y `dict[k]`)
- `"verbatimModuleSyntax": true` (impone `import type` limpio)
- `"skipLibCheck": true` (acelera compilación evitando revisar `.d.ts` externos)
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
test -f docs/tsconfig-guia.md && npx tsc --noEmit && echo "tsconfig verificado"
```

Estas 4 opciones te dan la combinación exacta de rigor y velocidad usada por equipos TypeScript modernos.

**Salida esperada:**
```text
tsconfig verificado
```

> **Trampa común:** Desactivar `strictNullChecks` «temporalmente» al iniciar un proyecto: luego arreglar cientos de errores `null` cuesta semanas.

**Si algo falla:**
- **Migración gradual en proyectos legados:** Puedes activar `strict: true` en archivos nuevos o usar herramientas como `ts-migrate` módulo por módulo.

#### Ejercicio verificable 1
¿Qué bug muy frecuente atrapa activar `"noUncheckedIndexedAccess": true` en `tsconfig.json`?

**Respuesta esperada:** Acceder a propiedades sobre elementos de un arreglo o diccionario (`arr[0].nombre`) que en realidad pueden ser undefined

</details>

### Tema 2: Frontera de confianza: tipos en compilación NO validan JSON en runtime · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- tratar toda respuesta de `fetch()`, `json.parse()` y `process.env` como `unknown`: Cero `as` ciegos en fronteras
- devolver un tipo `resultadovalidacion<t>` discriminado (`ok: true` | `ok: false`): Fácil de consumir en APIs y formularios
- probar con entrada válida e inválida en `src/19_validacion_frontera.ts`: Comprobación real

**Problema real:** Una API hace `const body = (await req.json()) as CrearPedido` confiando en `as`, y guarda `NaN` en PostgreSQL.

**Modelo mental:** Valida en la puerta de entrada (con una función validadora o librerías como **Zod** / **Valibot**): conviertes `unknown` en un DTO verificado, y dentro de tu aplicación ya disfrutas de 100 % confianza en los tipos.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["JSON externo (unknown)"] --> Val["Validador runtime (esquema / Zod)"]
  Val -->|"Inválido"| Err["Error estructurado 400"]
  Val -->|"Válido"| Dom["Dominio TypeScript 100% seguro"]
```

1. **Tratar toda respuesta de `fetch()`, `JSON.parse()` y `process.env` como `unknown`:** Cero `as` ciegos en fronteras.
2. **Devolver un tipo `ResultadoValidacion<T>` discriminado (`ok: true` | `ok: false`):** Fácil de consumir en APIs y formularios.
3. **Probar con entrada válida e inválida en `src/19_validacion_frontera.ts`:** Comprobación real.

#### Conceptos clave
- **Validación en frontera:** Verificación en tiempo de ejecución de datos provenientes de red, archivos o usuario antes de ingresar al dominio tipado.
- **Schema-first (Zod/Valibot):** Definir un esquema runtime y derivar el tipo TypeScript con `z.infer<typeof Esquema>` evitando duplicación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/19_validacion_frontera.ts`:

```ts
export interface CrearPedidoInput {
  readonly sku: string;
  readonly cantidad: number;
}

export type Resultado<T> =
  | { readonly ok: true; readonly dato: T }
  | { readonly ok: false; readonly errores: readonly string[] };

export function validarPedido(raw: unknown): Resultado<CrearPedidoInput> {
  if (typeof raw !== 'object' || raw === null) return { ok: false, errores: ['Debe ser objeto JSON'] };
  const obj = raw as Record<string, unknown>;
  const errores: string[] = [];
  if (typeof obj.sku !== 'string' || !/^[A-Z]{3}-\d{3}$/.test(obj.sku)) errores.push('sku invalido');
  if (typeof obj.cantidad !== 'number' || !Number.isInteger(obj.cantidad) || obj.cantidad < 1) {
    errores.push('cantidad debe ser entero >= 1');
  }
  return errores.length ? { ok: false, errores } : { ok: true, dato: { sku: obj.sku as string, cantidad: obj.cantidad as number } };
}

console.log(validarPedido({ sku: 'CAF-001', cantidad: 2 }));
console.log(validarPedido({ sku: 'mal', cantidad: -1 }));
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/19_validacion_frontera.ts
```

La puerta de entrada rechaza cualquier payload corrupto antes de tocar tu dominio y entrega `CrearPedidoInput` garantizado.

**Salida esperada:**
```text
{ ok: true, dato: { sku: 'CAF-001', cantidad: 2 } }
{ ok: false, errores: [ 'sku invalido', 'cantidad debe ser entero >= 1' ] }
```

> **Trampa común:** Usar `(await response.json()) as Producto[]` pensando que TypeScript valida la respuesta del servidor en ejecución.

**Si algo falla:**
- **En proyectos con Zod:** `const PedidoSchema = z.object({ sku: z.string(), cantidad: z.number().int().positive() }); type Pedido = z.infer<typeof PedidoSchema>;`.

#### Ejercicio verificable 2
¿Por qué `(await req.json()) as CrearPedidoInput` NO protege tu API contra datos malformados en tiempo de ejecución?

**Respuesta esperada:** Porque las aserciones de tipo (as) se eliminan al compilar a JavaScript y no ejecutan ninguna comprobación real en runtime

</details>

### Tema 3: Archivos de declaración (.d.ts) y tipado de librerías externas · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- instalar `@types/<paquete>` en `devdependencies` cuando una librería js no trae tipos incluidos: Ejemplo: `@types/node`
- activar `"declaration": true` al construir librerías internas compartidas: Genera `.d.ts` exactos automáticamente
- evitar declarar `declare module "*"` globalmente: Oculta errores reales de importación convirtiendo todo en `any`

**Problema real:** Al importar un módulo JS antiguo aparece `Could not find a declaration file for module ...`.

**Modelo mental:** Un archivo `.d.ts` es solo la portada con las firmas de tipos (sin implementación ejecutable); generas los tuyos automáticamente al publicar librerías con `"declaration": true`.

#### Cómo funciona

```mermaid
flowchart LR
  TS["Tu librería .ts"] -->|"tsc --declaration"| Out["dist/index.js + dist/index.d.ts"]
```

1. **Instalar `@types/<paquete>` en `devDependencies` cuando una librería JS no trae tipos incluidos:** Ejemplo: `@types/node`.
2. **Activar `"declaration": true` al construir librerías internas compartidas:** Genera `.d.ts` exactos automáticamente.
3. **Evitar declarar `declare module "*"` globalmente:** Oculta errores reales de importación convirtiendo todo en `any`.

#### Conceptos clave
- **Archivo `.d.ts`:** Archivo de declaración de tipos sin código ejecutable usado por TypeScript para describir módulos JavaScript.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/env.d.ts`:

```ts
// Ejemplo de declaracion de tipos de entorno para tu proyecto:
export interface ConfigEntornoAurora {
  readonly PORT: string;
  readonly API_URL: string;
}
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && echo "Declaracion .d.ts verificada"
```

Entiendes exactamente cómo viajan los tipos entre librerías npm y cómo emitir `.d.ts` propios.

**Salida esperada:**
```text
Declaracion .d.ts verificada
```

**Trampa común:** Editar manualmente archivos `.d.ts` generados dentro de `dist/`: se sobrescriben en la siguiente compilación.

**Si algo falla:**
- **Nota:** Si publicas un paquete TS en npm, declara `"types": "./dist/index.d.ts"` (o `"exports": { ".": { "types": ... } }`) en `package.json`.

#### Ejercicio verificable 3
¿Qué contiene un archivo `.d.ts` y qué opción de `tsconfig.json` lo genera automáticamente al compilar una librería?

**Respuesta esperada:** Contiene únicamente declaraciones de tipos sin implementación JavaScript, y se genera con "declaration": true

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Las banderas de oro de tsconfig.json para proyectos profesionales**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Configuración estricta (tsconfig.json) y validación en runtime en fronteras** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Alguien tipa la respuesta de una API como `any` para quitar un error del compilador y en producción `res.user.name.toUpperCase()` lanza `TypeError`. ¿Cómo lo evitas con `unknown` y un *type guard*?

#### Procedimiento recomendado antes de programar (Configuración estricta (tsconfig.json) y validación en runtime en fronteras)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Configuración estricta (tsconfig.json) y validación en runtime en fronteras** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Configuración estricta (tsconfig.json) y validación en runtime en fronteras** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Configuración estricta (tsconfig.json) y validación en runtime en fronteras** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Configuración estricta (tsconfig.json) y validación en runtime en fronteras** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Configuración estricta (tsconfig.json) y validación en runtime en fronteras** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Configuración estricta (tsconfig.json) y validación en runtime en fronteras** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/typescript/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/typescript/7).
