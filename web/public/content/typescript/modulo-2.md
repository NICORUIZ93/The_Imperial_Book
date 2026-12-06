# Módulo 2: Clases, modificadores de acceso y contratos de arquitectura

> **De dónde venimos:** En el [Módulo 1: Uniones y Narrowing](/curso/typescript/1) dejaste listo en `~/labs/typescript/aurora-ts`: *Máquina de estados tipada de pagos y type guards en src/04_uniones.ts*. Seguimos trabajando dentro de **la misma carpeta `~/labs/typescript/aurora-ts`** de **Tienda Aurora TypeScript (aurora-ts)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Clases, modificadores de acceso y contratos de arquitectura**.

## Aprende construyendo

### Tema 1: Interfaces como contratos (implements) y campos privados reales (#) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar campos `#privado` (privacidad real de js) o `private readonly`: Encapsulamiento limpio
- recibir dependencias por constructor (`constructor(private readonly repo: catalogorepo)`): Inyección de dependencias simple sin frameworks
- reutilizar `producto` de `./03_modelos.ts`: Continuidad directa

> **Antes de empezar:** En TypeScript puedes diseñar tus reglas de negocio contra una `interface CatalogoRepo` sin acoplarte a si los datos viven en memoria, PostgreSQL o una API REST.

> **Problema real:** Un servicio instancia directamente el cliente de base de datos dentro de su método, volviendo imposible probarlo sin BD.

> **Modelo mental:** La `interface` es el enchufe y la clase `implements` es el aparato: en producción enchufas PostgreSQL y en tests enchufas `CatalogoEnMemoria`.

#### Cómo funciona

```mermaid
flowchart LR
  Svc["CatalogoService"] -->|"depende de"| Int["interface CatalogoRepo"]
  Mem["CatalogoEnMemoria"] -.->|"implements"| Int
```

1. **Usar campos `#privado` (privacidad real de JS) o `private readonly`:** Encapsulamiento limpio.
2. **Recibir dependencias por constructor (`constructor(private readonly repo: CatalogoRepo)`):** Inyección de dependencias simple sin frameworks.
3. **Reutilizar `Producto` de `./03_modelos.ts`:** Continuidad directa.

#### Glosario del tema
- **`implements`:** Cláusula que verifica en compilación que una clase cumple todos los métodos y firmas de una interfaz.
- **Campo `#privado`:** Propiedad privada nativa de ECMAScript garantizada incluso en tiempo de ejecución.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/07_clases.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `src/03_modelos.ts` · Comando para probarlo: `npx tsc --noEmit && node src/07_clases.ts`.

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

> **Salida esperada:**
> ```text
> Cafe Origen
> ```

> **Trampa común:** Usar `private` de TypeScript pensando que oculta el campo en `JSON.stringify` o en inspección runtime: `private` desaparece al compilar, mientras `#campo` es privado real en JS.

> **Si algo falla:**
> - **Nota:** Si activas `erasableSyntaxOnly` en TypeScript 5.8+, declara el campo en el cuerpo de la clase en vez de parameter properties (`constructor(private x: number)`).

> **Dudas frecuentes:**
> - *¿Siempre debo usar clases en TypeScript?* No: para funciones puras y datos simples prefieres `interface` + funciones; usa clases cuando encapsules estado o dependencias.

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

> **Antes de empezar:** Lanzar `throw "error"` (un string) pierde el stack trace. Extiende `Error` con clases propias (`ProductoNoEncontradoError`) y `cause`.

> **Problema real:** Un `catch (err)` trata `err` como `unknown` (en modo estricto) y el equipo hace `err.message` sin comprobar `instanceof Error`.

> **Modelo mental:** En TypeScript estricto `catch (err)` tiene tipo `unknown`: comprueba `if (err instanceof ProductoNoEncontradoError)` para estrecharlo limpiamente.

#### Cómo funciona

```mermaid
flowchart LR
  Err["ProductoNoEncontradoError extends Error"] --> Catch["if (e instanceof ProductoNoEncontradoError)"]
```

1. **Extender `Error` fijando `this.name` y propiedades `readonly` propias (`sku`):** Stack trace limpio y metadatos tipados.
2. **Comprobar `instanceof` dentro de `catch (err: unknown)`:** Narrowing seguro de errores.
3. **Soportar `{ cause }` estándar de ES2022 al envolver errores internos:** Conserva la causa original.

#### Glosario del tema
- **`useUnknownInCatchVariables`:** Regla activada por `strict: true` que tipa `catch (e)` como `unknown` en lugar de `any`.
- **Error de dominio:** Subclase de `Error` que representa un fallo específico del negocio con datos estructurados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/08_errores.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && node src/08_errores.ts`.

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

> **Salida esperada:**
> ```text
> Capturado [ProductoNoEncontradoError] sku=NO-999
> ```

> **Trampa común:** Hacer `throw { msg: "fallo" }` en vez de una instancia de `Error`: pierdes la pila de llamadas (*stack trace*).

> **Si algo falla:**
> - **Nota:** En targets muy antiguos (`ES5`), `instanceof` sobre subclases de `Error` requería `Object.setPrototypeOf`; con `target: ES2022` funciona nativo sin hacks.

> **Dudas frecuentes:**
> - *¿Puedo devolver un `Result<T, E>` en vez de lanzar excepciones?* Sí: en el Módulo 9 combinaremos `Result` tipado para flujos sin `throw`.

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

> **Antes de empezar:** En TypeScript moderno muchos servicios de negocio son aún más claros como funciones puras agrupadas en módulos ESM con interfaces de entrada y salida.

> **Problema real:** Crear clases `PrecioManagerFactoryImpl` con 1 método que no tiene estado.

> **Modelo mental:** Si un componente no necesita estado interno ni polimorfismo de instancias, una función pura exportada es más corta, testeable y amigable con *tree-shaking*.

#### Cómo funciona

```mermaid
flowchart LR
  Pure["Funciones puras (reglas negocio)"] --> Mod["Módulo ESM con exports tipados"]
```

1. **Exportar solo la API pública del módulo:** Mantén helpers internos sin `export`.
2. **Usar parámetros objeto tipados (`{ precioCentavos, cantidad }`) cuando haya 3+ argumentos:** Evita errores de orden al llamar.
3. **Verificar con `npx tsc --noEmit`:** Compilación limpia sin advertencias.

#### Glosario del tema
- **Tree-shaking:** Eliminación automática de código no utilizado durante el empaquetado de producción (Vite/esbuild).
- **Módulo ESM:** Estándar oficial de módulos de JavaScript/TypeScript basado en `import` y `export`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/09_reglas_puras.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `tsconfig.json`, `src/` · Comando para probarlo: `npx tsc --noEmit && node src/09_reglas_puras.ts`.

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

> **Salida esperada:**
> ```text
> Cotizacion con IVA: 3546
> ```

> **Trampa común:** Usar `export default` en todos los archivos: dificulta los refactorings automáticos de renombrado; prefiere named exports (`export function ...`).

> **Si algo falla:**
> - **Extensiones en ESM con `moduleResolution: NodeNext`:** Usa importaciones explícitas consistentes en tu proyecto.

> **Dudas frecuentes:**
> - *¿Cuándo sí usar `class`?* Cuando encapsulas estado privado (`#datos`) o implementas un contrato de infraestructura (`CatalogoEnMemoria`).

#### Ejercicio verificable 3
¿Por qué los *named exports* (`export function cotizar`) suelen preferirse sobre `export default` en proyectos TypeScript grandes?

**Respuesta esperada:** Porque mantienen nombres consistentes en todo el código, facilitan el autocompletado y permiten renombrados automáticos fiables

</details>

> **Hacia dónde vamos:** Ya tienes listo *Repositorio en memoria implementando interfaz CatalogoRepo en src/07_clases.ts* dentro de `~/labs/typescript/aurora-ts`. En el [Módulo 3: Genéricos TypeScript](/curso/typescript/3) continuaremos sobre estos mismos archivos para avanzar a **Genéricos desde cero: funciones, restricciones extends y keyof**.
