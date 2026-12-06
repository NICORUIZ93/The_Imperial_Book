# Módulo 6: Configuración estricta (tsconfig.json) y validación en runtime en fronteras

> **De dónde venimos:** En el [Módulo 5: Tipos avanzados](/curso/typescript/5) dejaste listo en `~/labs/typescript/aurora-ts`: *Tipos de eventos de dominio y extractores con infer en src/16_tipos_avanzados.ts*. Seguimos trabajando dentro de **la misma carpeta `~/labs/typescript/aurora-ts`** de **Tienda Aurora TypeScript (aurora-ts)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Configuración estricta (tsconfig.json) y validación en runtime en fronteras**.

## Aprende construyendo

### Tema 1: Las banderas de oro de tsconfig.json para proyectos profesionales · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conocer qué incluye `strict: true` (`noimplicitany`, `strictnullchecks`, `useunknownincatchvariables`): Base no negociable
- añadir `nouncheckedindexedaccess` en proyectos nuevos: Elimina accesos a índices indefinidos
- activar `verbatimmodulesyntax` para mantener imports de tipos explícitos (`import type`): Alineado con Node ESM y Vite

> **Antes de empezar:** `strict: true` es solo el comienzo. Añadir `noUncheckedIndexedAccess` y `exactOptionalPropertyTypes` atrapa bugs sutiles que escapan al modo por defecto.

> **Problema real:** Un código lee `productos[0].nombre` sobre una lista vacía sin ningún aviso y lanza `TypeError: Cannot read properties of undefined`.

> **Modelo mental:** `noUncheckedIndexedAccess: true` le enseña a TypeScript la verdad de JavaScript: acceder a `arr[i]` o `mapa[clave]` puede devolver `undefined`.

#### Cómo funciona

```mermaid
flowchart LR
  Cfg["strict + noUncheckedIndexedAccess + verbatimModuleSyntax"] --> Safe["Máxima protección en compilación"]
```

1. **Conocer qué incluye `strict: true` (`noImplicitAny`, `strictNullChecks`, `useUnknownInCatchVariables`):** Base no negociable.
2. **Añadir `noUncheckedIndexedAccess` en proyectos nuevos:** Elimina accesos a índices indefinidos.
3. **Activar `verbatimModuleSyntax` para mantener imports de tipos explícitos (`import type`):** Alineado con Node ESM y Vite.

#### Glosario del tema
- **`noUncheckedIndexedAccess`:** Opción de `tsconfig` que añade `| undefined` al resultado de leer un arreglo o diccionario por índice.
- **`verbatimModuleSyntax`:** Obliga a marcar explícitamente con `import type` todo lo que solo existe en tiempo de compilación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `docs/tsconfig-guia.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json` · Comando para probarlo: `test -f docs/tsconfig-guia.md && npx tsc --noEmit && echo "tsconfig verificado"`.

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

> **Salida esperada:**
> ```text
> tsconfig verificado
> ```

> **Trampa común:** Desactivar `strictNullChecks` «temporalmente» al iniciar un proyecto: luego arreglar cientos de errores `null` cuesta semanas.

> **Si algo falla:**
> - **Migración gradual en proyectos legados:** Puedes activar `strict: true` en archivos nuevos o usar herramientas como `ts-migrate` módulo por módulo.

> **Dudas frecuentes:**
> - *¿Qué hace `noEmit: true`?* Ideal cuando Vite/esbuild/SWC compilan tu código y solo usas `tsc` como verificador de tipos en CI.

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

> **Antes de empezar:** Recuerda siempre esta verdad: **los tipos de TypeScript se borran al ejecutar**. Si un cliente envía `{"cantidad": "cinco"}` a tu servidor, TypeScript no estará ahí para detenerlo a menos que valides en runtime.

> **Problema real:** Una API hace `const body = (await req.json()) as CrearPedido` confiando en `as`, y guarda `NaN` en PostgreSQL.

> **Modelo mental:** Valida en la puerta de entrada (con una función validadora o librerías como **Zod** / **Valibot**): conviertes `unknown` en un DTO verificado, y dentro de tu aplicación ya disfrutas de 100 % confianza en los tipos.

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

#### Glosario del tema
- **Validación en frontera:** Verificación en tiempo de ejecución de datos provenientes de red, archivos o usuario antes de ingresar al dominio tipado.
- **Schema-first (Zod/Valibot):** Definir un esquema runtime y derivar el tipo TypeScript con `z.infer<typeof Esquema>` evitando duplicación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/19_validacion_frontera.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && node src/19_validacion_frontera.ts`.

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

> **Salida esperada:**
> ```text
> { ok: true, dato: { sku: 'CAF-001', cantidad: 2 } }
> { ok: false, errores: [ 'sku invalido', 'cantidad debe ser entero >= 1' ] }
> ```

> **Trampa común:** Usar `(await response.json()) as Producto[]` pensando que TypeScript valida la respuesta del servidor en ejecución.

> **Si algo falla:**
> - **En proyectos con Zod:** `const PedidoSchema = z.object({ sku: z.string(), cantidad: z.number().int().positive() }); type Pedido = z.infer<typeof PedidoSchema>;`.

> **Dudas frecuentes:**
> - *¿Debo validar de nuevo entre dos funciones internas de mi propio código?* No: valida una sola vez en las fronteras externas (HTTP, BD, env, archivos).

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

> **Antes de empezar:** Cuando consumes una librería escrita en JavaScript puro, TypeScript lee sus tipos desde archivos `.d.ts` (propios o del repositorio `@types/...`).

> **Problema real:** Al importar un módulo JS antiguo aparece `Could not find a declaration file for module ...`.

> **Modelo mental:** Un archivo `.d.ts` es solo la portada con las firmas de tipos (sin implementación ejecutable); generas los tuyos automáticamente al publicar librerías con `"declaration": true`.

#### Cómo funciona

```mermaid
flowchart LR
  TS["Tu librería .ts"] -->|"tsc --declaration"| Out["dist/index.js + dist/index.d.ts"]
```

1. **Instalar `@types/<paquete>` en `devDependencies` cuando una librería JS no trae tipos incluidos:** Ejemplo: `@types/node`.
2. **Activar `"declaration": true` al construir librerías internas compartidas:** Genera `.d.ts` exactos automáticamente.
3. **Evitar declarar `declare module "*"` globalmente:** Oculta errores reales de importación convirtiendo todo en `any`.

#### Glosario del tema
- **Archivo `.d.ts`:** Archivo de declaración de tipos sin código ejecutable usado por TypeScript para describir módulos JavaScript.
- **DefinitelyTyped (`@types/*`):** Repositorio comunitario oficial de definiciones de tipos para paquetes JavaScript.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/env.d.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && echo "Declaracion .d.ts verificada"`.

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

> **Salida esperada:**
> ```text
> Declaracion .d.ts verificada
> ```

> **Trampa común:** Editar manualmente archivos `.d.ts` generados dentro de `dist/`: se sobrescriben en la siguiente compilación.

> **Si algo falla:**
> - **Nota:** Si publicas un paquete TS en npm, declara `"types": "./dist/index.d.ts"` (o `"exports": { ".": { "types": ... } }`) en `package.json`.

> **Dudas frecuentes:**
> - *¿`@types/node` va en `dependencies` o `devDependencies`?* En apps normalmente `devDependencies`; en librerías cuyos tipos públicos exponen tipos de Node, en `dependencies`.

#### Ejercicio verificable 3
¿Qué contiene un archivo `.d.ts` y qué opción de `tsconfig.json` lo genera automáticamente al compilar una librería?

**Respuesta esperada:** Contiene únicamente declaraciones de tipos sin implementación JavaScript, y se genera con "declaration": true

</details>

> **Hacia dónde vamos:** Ya tienes listo *Configuración strict hardening y validador de frontera de entrada en src/19_validacion_frontera.ts* dentro de `~/labs/typescript/aurora-ts`. En el [Módulo 7: Asincronía tipada](/curso/typescript/7) continuaremos sobre estos mismos archivos para avanzar a **Asincronía tipada (Promise<T>), concurrencia y patrón Result sin throw**.
