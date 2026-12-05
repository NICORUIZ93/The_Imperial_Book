# Módulo 4: Tooling de producción, monorepos, rendimiento y pruebas de tipos

> Configura compilaciones incrementales rápidas con `tsconfig` project references, verifica invariantes de tipos dentro de tus tests automatizados con `expectTypeOf` y empaqueta librerías TypeScript duales ESM/CJS listas para publicar.

## Aprende construyendo

### Tema 1: Configuración de `tsconfig.json`, `Project References` y diagnóstico de lentitud · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- estructurar `tsconfig.base.json` junto con subproyectos `composite: true`;
- activar flags de seguridad modernas (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`);
- perfilar cuellos de botella de `tsc` usando `--extendedDiagnostics`.

> **Problema real:** a medida que crece el monorepo, el editor tarda 8 segundos en mostrar errores y `tsc --noEmit` en CI supera los 4 minutos porque cada paquete recompila tipos internos de los demás paquetes desde cero y algunas uniones enormes disparan la recursividad.

> **Modelo mental:** `Project References` divide un monolito de tipos en unidades con grafos acíclicos (DAG) y archivos `.tsbuildinfo`. Al cambiar un archivo en `app`, TypeScript lee el `.d.ts` precompilado de `shared` en milisegundos sin volver a type-chequear `shared`.

#### Cómo funciona

```mermaid
flowchart LR
  Base["tsconfig.base.json (strict + noUncheckedIndexedAccess)"] --> Shared["packages/shared (composite: true)"]
  Base --> Api["apps/api (references: ../shared)"]
  Shared -->|".d.ts + .tsbuildinfo"| Api
```

Activar `noUncheckedIndexedAccess: true` hace que `arr[0]` o `dict[clave]` tengan tipo `T | undefined`, eliminando cientos de fallos por `Cannot read properties of undefined`.

#### Glosario del tema
- **`noUncheckedIndexedAccess`:** bandera de compilación que agrega `undefined` al leer índices dinámicos de arrays u objetos `Record<K, V>`.
- **`.tsbuildinfo`:** caché incremental generada por `tsc -b` que registra hashes de entrada y evita re-verificar proyectos sin cambios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Crea una configuración base estricta y referencia un paquete compartido compilado con `tsc -b`:

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "verbatimModuleSyntax": true,
    "composite": true,
    "declaration": true,
    "declarationMap": true
  }
}
```

Mide dónde invierte tiempo el compilador con el comando oficial de diagnóstico:

```bash
npx tsc -b --extendedDiagnostics
```

> **Trampa común:** exponer tipos gigantes inferidos sin anotación de retorno explícita en funciones públicas de un paquete `shared`. Anotar el tipo de retorno de la API pública reduce drásticamente el grafo de instanciaciones y acelera el autocompletado del IDE.

#### Ejercicio verificable 1
¿Qué bandera de `tsconfig.json` añade `| undefined` automáticamente al acceder por índice a elementos de un array `items[i]` o diccionario `Record<string, T>`?

**Respuesta esperada:** noUncheckedIndexedAccess
</details>

### Tema 2: Pruebas de tipos en CI con `expectTypeOf` y contratos evolutivos · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir aserciones sobre tipos que fallan el build si alguien rompe una firma o inferencia genérica;
- distinguir regresiones de runtime de regresiones de contrato de tipos;
- ejecutar validación de tipos dentro de la suite Vitest (`vitest typecheck`).

> **Problema real:** refactorizas un tipo genérico para simplificar código interno; todos los tests de runtime siguen pasando en verde porque JavaScript ignora los tipos, pero al publicar rompes la inferencia de todos los consumidores externos.

> **Modelo mental:** un cambio en un tipo público es tan peligroso como cambiar la firma de una API HTTP. `expectTypeOf` trata a tus tipos utilitarios y firmas genéricas como unidades observables bajo prueba, verificadas automáticamente en cada pull request.

#### Cómo funciona

```mermaid
flowchart LR
  Code["helpers.ts (tipos genéricos)"] --> RuntimeTest["Vitest runtime (vitest run)"]
  Code --> TypeTest["Vitest typecheck (expectTypeOf)"]
  RuntimeTest --> CI["Merge habilitado"]
  TypeTest --> CI
```

1. Un mismo módulo con tipos genéricos (`helpers.ts` o `result.ts`) entra simultáneamente en dos carriles independientes de verificación dentro de CI.
2. `vitest run` comprueba el comportamiento en ejecución sobre JavaScript, mientras `vitest typecheck` evalúa archivos `*.test-d.ts` con `expectTypeOf` y `toEqualTypeOf` para verificar igualdad exacta de firmas e inferencias (como `Result<number, never>`).
3. El merge solo queda habilitado si ambos carriles pasan en verde, evitando publicar refactors que rompan silenciosamente los tipos de consumidores externos.

#### Glosario del tema
- **Test de tipos:** aserción en tiempo de compilación que comprueba igualdad exacta, asignabilidad o parámetros esperados de un tipo o función genérica.
- **Varianza en tipos:** regla que determina si aceptar un subtipo o supertipo sigue siendo seguro según sea parámetro (contravariante) o retorno (covariante).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Agrega un archivo `*.test-d.ts` ejecutado con `vitest typecheck`:

```ts
// result.test-d.ts
import { describe, expectTypeOf, it } from 'vitest';
import { debitar, ok, type Result } from './result';

describe('contratos de tipos de Result', () => {
  it('mantiene el error discriminado en debitar', () => {
    const res = debitar(100, 50);
    expectTypeOf(res).toMatchTypeOf<Result<number, { tipo: string }>>();
    if (!res.ok) {
      expectTypeOf(res.error.tipo).toEqualTypeOf<'MONTO_INVALIDO' | 'SALDO_INSUFICIENTE'>();
    }
  });

  it('infiere literal exacto en ok()', () => {
    expectTypeOf(ok(42)).toEqualTypeOf<Result<number, never>>();
  });
});
```

> **Trampa común:** probar únicamente la presencia de propiedades con `toMatchTypeOf` cuando se requiere igualdad estricta: `{ a: string; b: number }` coincide con `toMatchTypeOf<{ a: string }>`, ocultando campos inesperados; usa `toEqualTypeOf` para contratos exactos.

#### Ejercicio verificable 2
¿Qué método de aserción de Vitest comprueba que dos tipos sean idénticos y no simplemente asignables entre sí?

**Respuesta esperada:** toEqualTypeOf
</details>

### Tema 3: Empaquetado ESM moderno, mapas de exportación y migración gradual · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar `package.json` con `"type": "module"` y mapa `"exports"` seguro (`types` primero);
- incluir `declarationMap` para que *Go to Definition* en el IDE salte directo al `.ts` fuente;
- planificar una migración progresiva de un código JavaScript legado a TypeScript estricto.

> **Problema real:** publicas tu paquete TS compilado a `dist/`, pero los proyectos consumidores muestran `Cannot find module` o no encuentran definiciones `.d.ts` cuando usan `"moduleResolution": "Bundler"` o `"NodeNext"`.

> **Modelo mental:** el campo `"exports"` de `package.json` reemplaza la ruta libre por un contrato explícito de puntos de entrada. Dentro de cada entrada condicional, la llave `"types"` debe ir antes que `"import"` o `"default"` para que Node y los bundlers resuelvan primero los archivos `.d.ts`.

#### Cómo funciona

```mermaid
flowchart LR
  Src["src/*.ts"] -->|"tsup / tsc"| Dist["dist/index.js + dist/index.d.ts"]
  Dist --> Exports["package.json exports: types -> import"]
```

Los archivos fuente `src/*.ts` se compilan con `tsc` o `tsup` emitiendo juntos el código ESM (`dist/index.js`) y sus definiciones (`dist/index.d.ts`, más `declarationMap` para navegar al `.ts` original). Luego, el campo `"exports"` de `package.json` con `"type": "module"` encapsula los puntos de entrada públicos declarando `"types"` antes que `"import"`. Este orden asegura que `NodeNext` y los bundlers resuelvan correctamente los `.d.ts` y previene errores `Cannot find module` o importaciones de rutas internas.

#### Glosario del tema
- **Package `"exports"`:** campo de `package.json` que encapsula los puntos de entrada públicos y bloquea importaciones accidentales de rutas internas.
- **Declaration map (`.d.ts.map`):** mapa fuente entre archivos `.d.ts` emitidos y los `.ts` originales para navegación directa en monorepos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Define un `package.json` listo para consumidores ESM modernos con validación previa mediante `attw` o `publint`:

```json
{
  "name": "@academia/contratos",
  "version": "1.0.0",
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    }
  },
  "files": ["dist"]
}
```

> **Trampa común:** listar `"import"` antes que `"types"` dentro de `"exports"`. Varias herramientas leen las condiciones en orden de aparición y toman `"import"` sin cargar jamás los `.d.ts`.

#### Ejercicio verificable 3
Dentro de una entrada condicional de `"exports"` en `package.json`, ¿qué clave debe declararse primero para garantizar la resolución de definiciones `.d.ts`?

**Respuesta esperada:** types
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Configura un pequeño workspace con dos paquetes (`core` y `cli`) usando `Project References`:
- Compila con `tsc -b` y valida el tiempo en frío vs incremental con `--extendedDiagnostics`;
- Añade al menos un archivo `*.test-d.ts` con `toEqualTypeOf`;
- Configura `"exports"` en `core/package.json` y verifica la resolución de tipos desde `cli`.
