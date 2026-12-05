# Módulo 7: Monorepos, tipos recursivos/condicionales, Zod en runtime y librería publicada

> **Tu punto de partida real:** Llegaste al último peldaño del recorrido TypeScript de cero a experto. Aquí combinas tipos recursivos y condicionales profundos con límites seguros, escalas múltiples paquetes mediante **Project References** y validación **Zod** entre fronteras de monorepo, y empaquetas una librería moderna lista para publicar con ESM y `.d.ts` limpios.

> **De dónde venimos:** En el [Módulo 6: Zod y pruebas de tipos](/curso/typescript/6) cerraste *Frontera HTTP validada con Zod + z.infer acompañada de suite automatizada de pruebas de tipos*. Ahora abres `~/labs/typescript/m7` dentro del proyecto **Migración a TypeScript** para dar el siguiente paso lógico: **Monorepos, tipos recursivos/condicionales, Zod en runtime y librería publicada**.

## Aprende construyendo

### Tema 1: Tipos recursivos y condicionales profundos (`DeepReadonly` y rutas) con límites · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir tipos recursivos que recorran objetos anidados arbitrarios como **`DeepReadonly<T>`** y **`DeepPartial<T>`**;
- generar rutas de acceso con punto tipadas (`"usuario.direccion.ciudad"`) usando recursión + Template Literals;
- prevenir explosiones del compilador (`TS2589: Type instantiation is excessively deep`) mediante casos base claros y contadores de profundidad.

> **Antes de seguir:** `Readonly<T>` de TypeScript es superficial (*shallow*): protege `obj.config = ...`, pero deja totalmente mutable `obj.config.puerto = 9999`! Para congelamiento estático completo en estados globales o configuraciones anidadas necesitas recursión.

> **Problema real:** Construyes un tipo recursivo `Rutas<T>` o `DeepReadonly<T>` y, al pasarlo sobre una clase del DOM, una instancia `Date` o una estructura con referencias circulares, TypeScript colapsa con el temido error `Type instantiation is excessively deep and possibly infinite` y el editor se vuelve lentísimo.

> **Modelo mental:** Un **tipo recursivo** funciona exactamente igual que una función recursiva: necesita un **caso base claro** que detenga la bajada antes de entrar a tipos primitivos, funciones o integrados (`Date`, `RegExp`, `Function`), y cuando trabaja sobre objetos arbitrarios o árboles infinitos (como nodos JSON o grafos), añade una **tupla acumuladora de profundidad (`Depth extends unknown[] = []`)** para cortar limpiamente si supera cierto nivel (por ejemplo 5 niveles).

#### Cómo funciona

```mermaid
flowchart LR
  In["DeepReadonly<T>"] --> Base{"¿T es Función o Primitivo?"}
  Base -->|"Sí (caso base)"| Stop["Devuelve T intacto"]
  Base -->|"No (es objeto o array)"| Rec["{ readonly [K in keyof T]: DeepReadonly<T[K]> }"]
```

1. **Caso base explícito obligatorio:** Antes de mapear `[K in keyof T]`, comprueba `T extends (...args: any[]) => any ? T : T extends object ? { readonly [K in keyof T]: DeepReadonly<T[K]> } : T` (o excluye también `Date`, `Map`, `Set` si tus modelos los usan).
2. **Rutas tipadas (`Paths<T>`):** Para generar `"servidor.host" | "servidor.puerto"`, solo baja recursivamente cuando `T[K]` es un objeto plano no arreglo, concatenando `` `${K & string}.${Paths<T[K]>}` ``.
3. **Límite de recursión seguro:** Pasar una tupla auxiliar `Profundidad extends 1[] = []` y comprobar `Profundidad["length"] extends 5 ? never : ...` garantiza que el compilador jamás entre en bucles infinitos.

#### Glosario del tema
- **Tipo recursivo:** Tipo condicional o mapeado que se invoca a sí mismo sobre propiedades anidadas hasta alcanzar un caso base primitivo o límite de profundidad.
- **Error `TS2589`:** Protección del compilador TypeScript que aborta cuando la expansión de tipos genéricos anidados supera el límite interno de profundidad (habitualmente ~50 niveles o recursión infinita).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m7` · Archivo/entorno `src/index.ts` · Estado previo: arrancas limpio en `~/labs/typescript/m7` tras completar la preparación inicial del capítulo · Ejecución: `npx tsx src/index.ts`.

Implementa `DeepReadonly<T>` (respetando funciones y `Date`) junto con `RutasObjeto<T>` limitado por profundidad segura, y verifícalo con `tsc`:

```ts
type Primitivo = string | number | boolean | bigint | symbol | null | undefined;
type HojaNoMapeable = Primitivo | ((...args: never[]) => unknown) | Date | RegExp;

type DeepReadonly<T> = T extends HojaNoMapeable
  ? T
  : T extends ReadonlyArray<infer U>
  ? ReadonlyArray<DeepReadonly<U>>
  : { readonly [K in keyof T]: DeepReadonly<T[K]> };

type RutasObjeto<T, Prof extends 1[] = []> = Prof["length"] extends 4
  ? never
  : T extends object
  ? {
      [K in keyof T & string]: T[K] extends HojaNoMapeable | readonly unknown[]
        ? K
        : K | `${K}.${RutasObjeto<T[K], [...Prof, 1]>}`;
    }[keyof T & string]
  : never;

interface ConfigApp {
  servidor: { host: string; tls: { activo: boolean } };
  creada: Date;
}

const cfg: DeepReadonly<ConfigApp> = {
  servidor: { host: "localhost", tls: { activo: true } },
  creada: new Date(),
};

type RutaValida = RutasObjeto<ConfigApp>; // "servidor" | "servidor.host" | "servidor.tls" | "servidor.tls.activo" | "creada"
const ruta: RutaValida = "servidor.tls.activo";
console.log(cfg.servidor.tls.activo, ruta);
// cfg.servidor.tls.activo = false; // Bloqueado por DeepReadonly en nivel 3!
```

> **Salida esperada:** `DeepReadonly<ConfigApp>` bloquea mutaciones incluso en el tercer nivel (`cfg.servidor.tls.activo = false`), mantiene `Date` intacto sin destruir sus métodos, y `RutasObjeto<ConfigApp>` infiere exactamente todas las rutas válidas incluyendo `"servidor.tls.activo"`.

> **Trampa común:** Aplicar un `DeepReadonly` ingenuo (`T extends object ? { readonly [K in keyof T]: ... }`) sobre un modelo que contiene `Date` o funciones (`() => void`): en JavaScript las funciones y `Date` también cumplen `extends object`, por lo que mapear sus claves borra su firma de llamada o métodos! Incluye siempre `HojaNoMapeable` en el caso base.

> **Si algo falla:**
> - **`Type instantiation is excessively deep and possibly infinite (TS2589)`:** Estás pasando un tipo circular o muy profundo (como elementos del DOM); reduce el límite de tu tupla `Prof["length"]` o excluye tipos de librería externa en tu caso base.

> **Dudas frecuentes:**
> - *¿`DeepReadonly<T>` funciona sobre tipos JSON recursivos (`type Json = string | number | boolean | null | Json[] | { [k: string]: Json }`)?* Sí, gracias a la recursión diferida de TypeScript sobre alias y propiedades de objeto.

#### Ejercicio verificable 1
Cuando escribes un tipo recursivo `DeepReadonly<T>`, ¿por qué debes comprobar `T extends Function` (o tipos integrados como `Date`) **antes** de entrar a `{ readonly [K in keyof T]: ... }`?

**Respuesta esperada:** Porque las funciones y Date también cumplen extends object y mapearlos destruiría sus firmas de llamada o métodos
</details>

### Tema 2: Monorepos con Project References, `composite` y validación Zod entre paquetes · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- organizar múltiples paquetes TypeScript compartidos (por ejemplo `packages/contratos` y `apps/api`) usando **Project References**;
- acelerar compilaciones en monorepos habilitando **`"composite": true`**, `"incremental": true` y **`tsc -b`**;
- validar fronteras entre paquetes o servicios en runtime combinando esquemas **Zod** compartidos desde un paquete núcleo.

> **Antes de seguir:** En un monorepo con 15 paquetes, compilar todo desde cero en cada cambio tarda minutos y si cada app importa código crudo de otro paquete sin referencias claras, pierdes el caché incremental y el aislamiento de dependencias.

> **Problema real:** Tu frontend, tu API y tus workers viven en el mismo repositorio y duplican sus interfaces; cuando alguien intenta compartirlos metiendo todo en un solo `tsconfig.json` gigante, el editor se vuelve lento, aparecen dependencias circulares ocultas y la CI tarda 4 minutos en compilar todo de nuevo tras cambiar una línea.

> **Modelo mental:** Los **Project References** dividen un monorepo en módulos independientes con fronteras oficiales. Cada paquete hijo lleva `"composite": true` en su `tsconfig.json` (lo que genera archivos `.tsbuildinfo` y declaraciones `.d.ts` cacheadas), y el paquete consumidor declara `"references": [{ "path": "../contratos" }]`. Al ejecutar **`tsc -b`** (*build mode*), TypeScript construye un grafo de dependencias y **recompila únicamente los paquetes que cambiaron**, mientras tus paquetes comparten esquemas **Zod** reales para validar tanto tipos estáticos como payloads en ejecución!

#### Cómo funciona

```mermaid
flowchart LR
  Root["tsconfig.json raíz (files: [], references: [...])"] -->|"tsc -b"| Core["packages/contratos (composite: true + Zod schemas)"]
  Core -->|"references: [{ path: '../contratos' }]"| App["apps/api (consume tipos + schemas Zod en runtime)"]
```

1. **`tsconfig.base.json` común:** Centraliza `"strict": true`, `"noUncheckedIndexedAccess": true`, `"verbatimModuleSyntax": true`, `"target": "ES2022"` y `"module": "NodeNext"` heredados por todos los paquetes mediante `"extends"`.
2. **`"composite": true` + `tsc -b`:** Todo paquete referenciado debe activar `"composite": true` (y `"declaration": true`, `"declarationMap": true` para que *Go to Definition* en tu editor salte al `.ts` original y no al `.d.ts`!).
3. **Diagnóstico real de compilación:** Ejecuta `npx tsc -b --extendedDiagnostics` para medir tiempos por paquete y detectar si algún tipo complejo está frenando tu monorepo.

#### Glosario del tema
- **Project References (`references`):** Característica de `tsconfig.json` que permite a proyectos TypeScript depender explícitamente de otros subproyectos compilados incrementalmente mediante `tsc -b`.
- **`"composite": true`:** Opción obligatoria en subproyectos referenciados que habilita compilación incremental (`.tsbuildinfo`) y emisión garantizada de archivos `.d.ts`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m7` · Archivo/entorno `tsconfig.json` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/typescript/m7` · Ejecución: `mkdir -p /tmp/lab-mono/packages/contratos/src /tmp/lab-mono/apps/api/src && cd /tmp/lab-mono`.

Crea la estructura mínima real de un monorepo en `/tmp/lab-mono` con `tsconfig.base.json`, un paquete `packages/contratos` con `composite: true` y un paquete consumidor `apps/api`, compilando todo en modo grafo con `tsc -b`:

```bash
mkdir -p /tmp/lab-mono/packages/contratos/src /tmp/lab-mono/apps/api/src && cd /tmp/lab-mono
cat << 'EOF' > tsconfig.base.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "verbatimModuleSyntax": true,
    "declaration": true,
    "declarationMap": true,
    "skipLibCheck": true
  }
}
EOF
cat << 'EOF' > packages/contratos/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "composite": true,
    "rootDir": "src",
    "outDir": "dist"
  },
  "include": ["src"]
}
EOF
cat << 'EOF' > packages/contratos/src/index.ts
export interface OrdenCreada {
  readonly id: string;
  readonly total: number;
}
export function validarOrdenCruda(raw: unknown): OrdenCreada | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== "string" || typeof r.total !== "number") return null;
  return { id: r.id, total: r.total };
}
EOF
cat << 'EOF' > apps/api/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "composite": true,
    "rootDir": "src",
    "outDir": "dist"
  },
  "include": ["src"],
  "references": [{ "path": "../../packages/contratos" }]
}
EOF
cat << 'EOF' > apps/api/src/server.ts
import { validarOrdenCruda, type OrdenCreada } from "../../../packages/contratos/dist/index.js";
const parsed: OrdenCreada | null = validarOrdenCruda({ id: "O-1", total: 99 });
console.log("Orden desde monorepo:", parsed);
EOF
cat << 'EOF' > tsconfig.json
{
  "files": [],
  "references": [
    { "path": "./packages/contratos" },
    { "path": "./apps/api" }
  ]
}
EOF
npx tsc -b --verbose
rm -rf /tmp/lab-mono
```

> **Salida esperada:** `npx tsc -b --verbose` compila primero `packages/contratos` generando `.js`, `.d.ts`, `.d.ts.map` y `tsconfig.tsbuildinfo`, y luego compila `apps/api` sin errores; una segunda corrida inmediata es casi instantánea porque detecta `Project '...' is up to date`.

> **Trampa común:** Olvidar `"declarationMap": true` en paquetes internos de un monorepo: aunque todo compila bien, al hacer clic con `Cmd/Ctrl+Click` sobre una función importada de otro paquete en VS Code, saltarás al `.d.ts` generado en `dist/` en lugar del archivo `.ts` fuente original!

> **Si algo falla:**
> - **`Referenced project '...' must have setting "composite": true`:** Añade `"composite": true` en el `tsconfig.json` del paquete referenciado y asegúrate de no desactivar `"declaration": false`.
> - **Necesitas limpiar todos los artefactos y cachés `.tsbuildinfo`:** Ejecuta `npx tsc -b --clean`.

> **Dudas frecuentes:**
> - *¿En un workspace npm/pnpm real importo por ruta relativa `../../../packages/...` o por nombre de paquete `@mi-org/contratos`?* En un workspace real con `"workspaces": ["packages/*", "apps/*"]` en `package.json`, importas limpio como `import { ... } from "@mi-org/contratos"` manteniendo intactas las `references` en `tsconfig.json`.

#### Ejercicio verificable 2
En un monorepo TypeScript con Project References, ¿qué bandera de `tsc` debes ejecutar en la raíz para compilar todo el grafo de subproyectos respetando el orden de dependencias y el caché incremental?

**Respuesta esperada:** tsc -b|-b
</details>

### Tema 3: Empaquetar y publicar una librería ESM/`.d.ts` moderna con `exports` en `package.json` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar correctamente **`"type": "module"`** y el campo moderno **`"exports"`** en `package.json` para librerías TypeScript;
- explicar por qué **`"types"` debe ir siempre ANTES que `"import"`** (o `"default"`) dentro de `exports`;
- verificar tu paquete publicado localmente antes de `npm publish` evitando romper consumidores ESM, CJS o `moduleResolution: "NodeNext"`.

> **Antes de seguir:** Publicar una librería TypeScript hoy en día es mucho más estricto que poner `"main": "index.js"`: los consumidores modernos usan `"moduleResolution": "NodeNext"` o `"Bundler"`, y cualquier orden erróneo en `package.json` `"exports"` oculta tus archivos `.d.ts` haciendo que el paquete falle al importarse!

> **Problema real:** Publicas tu librería en npm, la pruebas en tu propia máquina y funciona, pero quien la instala con TypeScript recibe `Could not find a declaration file for module 'mi-lib'` o `ERR_PACKAGE_PATH_NOT_EXPORTED`, simplemente porque `"types"` estaba puesto debajo de `"import"` o faltaba un subpath exportado en `package.json`.

> **Modelo mental:** El campo **`"exports"`** de `package.json` es la tabla de aduana oficial de tu paquete para Node.js y TypeScript. Node y los bundlers leen las condiciones **de arriba hacia abajo y toman la primera que entienden**. Como TypeScript busca la condición `"types"`, **si pones `"import"` arriba de `"types"`, algunos resolvedores coinciden primero con `"import"` e ignoran `"types"`!** Colocar `"types"` **siempre en primer lugar** garantiza que TypeScript encuentre tus `.d.ts` y Node encuentre tu `.js` ESM limpio.

#### Cómo funciona

```mermaid
flowchart LR
  Pkg["package.json (type: module)"] --> Exp["exports['.']"]
  Exp --> T["1º 'types': './dist/index.d.ts' (para tsc)"]
  Exp --> I["2º 'import': './dist/index.js' (para Node / Bundlers)"]
  Build["files: ['dist'] + prepublishOnly"] --> Pub["npm pack --dry-run (auditoría antes de publicar)"]
```

1. **Orden estricto en `"exports"`:**
   ```json
   "exports": {
     ".": {
       "types": "./dist/index.d.ts",
       "import": "./dist/index.js"
     }
   }
   ```
   Si también soportas CommonJS legacy (`tsup` / `unbuild`), anida `"import": { "types": "./dist/index.d.mts", "default": "./dist/index.mjs" }` y `"require": { "types": "./dist/index.d.cts", "default": "./dist/index.cjs" }`, siempre con `"types"` primero en cada rama!
2. **Solo publica lo necesario (`"files"`):** Declara `"files": ["dist"]` para nunca subir por error archivos `.env`, tests locales ni fuentes privadas al tarball de npm.
3. **Auditoría previa (`npm pack --dry-run` y publint):** Ejecuta `npm pack --dry-run` para listar exactamente qué archivos viajan dentro del paquete, y revisa la validez de tus `exports` y `.d.ts` con herramientas estándar como `arethetypeswrong` (`attw`) o `publint` antes de lanzar `npm publish`.

#### Glosario del tema
- **`exports` en `package.json`:** Mapa moderno de puntos de entrada y condiciones (`types`, `import`, `require`, `default`) que encapsula las rutas públicas de un paquete Node/ESM.
- **`.d.ts` (Declaration file):** Archivo de declaraciones de tipos generado por `tsc` que describe únicamente las firmas públicas del código JavaScript compilado para sus consumidores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m7` · Archivo/entorno `.d.ts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/typescript/m7` · Ejecución: `mkdir -p /tmp/lab-lib/src && cd /tmp/lab-lib`.

Arma un paquete librería completo listo para publicar en `/tmp/lab-lib`, compila ESM + `.d.ts`, configura `exports` con `"types"` antes de `"import"` y audita el paquete generado con `npm pack --dry-run`:

```bash
mkdir -p /tmp/lab-lib/src && cd /tmp/lab-lib
cat << 'EOF' > package.json
{
  "name": "@academia/mi-validador",
  "version": "1.0.0",
  "type": "module",
  "files": ["dist"],
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    }
  },
  "scripts": {
    "build": "tsc",
    "prepublishOnly": "npm run build"
  }
}
EOF
cat << 'EOF' > tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src"]
}
EOF
cat << 'EOF' > src/index.ts
export interface ResultadoValidacion {
  readonly valido: boolean;
  readonly errores: readonly string[];
}

export function validarNoVacio(texto: string): ResultadoValidacion {
  const limpio = texto.trim();
  return limpio.length > 0
    ? { valido: true, errores: [] }
    : { valido: false, errores: ["El texto no puede estar vacío"] };
}
EOF
npx tsc
npm pack --dry-run
rm -rf /tmp/lab-lib
```

> **Salida esperada:** `npx tsc` genera `dist/index.js`, `dist/index.d.ts`, `dist/index.d.ts.map` y `dist/index.js.map`. `npm pack --dry-run` muestra un tarball mínimo y limpio que contiene únicamente `package.json`, `README` (si hubiera) y `dist/*`.

> **Trampa común:** Olvidar configurar `"files": ["dist"]` (y no tener `.npmignore`): npm publicará tus archivos de pruebas, configuraciones locales o fixtures gigantes junto a tu librería, o peor, olvidar correr `build` antes de publicar si no pusiste `"prepublishOnly": "npm run build"`.

> **Si algo falla:**
> - **Un consumidor con `"moduleResolution": "Node10"` (legacy) dice no encontrar el módulo:** Añade los campos de respaldo raíz `"main": "./dist/index.js"` y `"types": "./dist/index.d.ts"` junto a `"exports"` para compatibilidad con herramientas antiguas.
> - **Tu librería expone un tipo interno sin exportarlo en `index.ts` (`Return type of exported function has or is using name '...' from external module ... but cannot be named`):** Activa `"isolatedDeclarations": true` o exporta explícitamente todas las interfaces usadas en las firmas públicas de `src/index.ts`.

> **Dudas frecuentes:**
> - *¿Debo publicar archivos `.d.ts.map` junto a `.d.ts` si quiero que los usuarios vean la documentación y fuentes o solo `.d.ts`?* Si incluyes `src/` en `"files"` junto a `declarationMap`, *Go to Definition* abre tu fuente; si solo publicas `dist/`, omite `declarationMap` para evitar rutas muertas hacia `src/` ausente.

#### Ejercicio verificable 3
Dentro del bloque condicional de `"exports"` en el `package.json` de una librería TypeScript ESM, ¿qué clave debe aparecer **primero** antes que `"import"` o `"default"` para que TypeScript localice correctamente los archivos `.d.ts`?

**Respuesta esperada:** types|"types"
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra la ruta completa de TypeScript integrando monorepo, tipos avanzados, Zod y publicación:
1. Estructura un monorepo con `tsconfig.base.json` (`strict: true`, `verbatimModuleSyntax: true`) y dos subproyectos (`packages/core` y `apps/cli`) enlazados mediante `references` + `"composite": true` compilando con `npx tsc -b`.
2. Exporta desde `packages/core` un tipo `DeepReadonly<T>`, un tipo condicional con `infer` y un schema **Zod** validando la entrada desconocida en `apps/cli`.
3. Configura `package.json` en `packages/core` con `"type": "module"`, `"files": ["dist"]` y `"exports"` poniendo `"types"` antes de `"import"`, y comprueba el empaquetado limpio con `npm pack --dry-run`.

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *Monorepo incremental con Project References, utilidades recursivas/Zod y librería ESM lista para publicar* cierras el proyecto integral **Migración a TypeScript** en `~/labs/typescript`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
