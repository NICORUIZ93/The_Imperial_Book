# Módulo 1: Módulos, npm/pnpm y gestión de dependencias

> **De dónde venimos:** En el [Módulo 0: Runtime de Node](/curso/node/0) cerraste *Práctica verificable de Runtime de Node*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/node/aurora-node` (proyecto **API operativa de entregas Tienda Aurora (aurora-node)**) para dar el siguiente paso lógico: **Módulos, npm/pnpm y gestión de dependencias**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/node/aurora-node`.

## Aprende construyendo

### Tema 1: package.json y semver · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Clasificar correctamente dependencias de ejecución (`dependencies`) frente a herramientas de desarrollo y pruebas (`devDependencies`).
- Interpretar rangos de versionado semántico (`^`, `~`, versión exacta) y declarar requisitos de runtime con `engines.node` y `type: "module"`.
- Comprobar el impacto real de mover un paquete entre `dependencies` y `devDependencies` usando `npm ci --omit=dev`.

> **Problema real:** Un servicio pasa todas las pruebas en la máquina del desarrollador, pero falla al arrancar en el contenedor de producción con `ERR_MODULE_NOT_FOUND` porque el framework HTTP se instaló por error en `devDependencies` y el despliegue ejecutó `npm ci --omit=dev`.

> **Modelo mental:** `package.json` es el contrato operativo de tu proyecto: declara qué necesita el servidor para vivir en producción (`dependencies`), qué solo se usa para construir o probar (`devDependencies`) y qué rango de cambios compatibles acepta cada librería (SemVer).

#### CÓMO FUNCIONA

El versionado semántico (`MAJOR.MINOR.PATCH`) comunica el riesgo de actualizar: `PATCH` corrige errores sin romper contratos, `MINOR` agrega funcionalidades compatibles hacia atrás y `MAJOR` introduce cambios incompatibles. El prefijo `^5.0.0` autoriza actualizaciones dentro de la misma versión mayor (`>=5.0.0 <6.0.0`), mientras que `~5.0.0` restringe a correcciones de parche (`>=5.0.0 <5.1.0`).

#### Glosario del tema

- **SemVer (Semantic Versioning)**
  - **Definición técnica:** Convención de versionado `MAJOR.MINOR.PATCH` usada por npm para resolver rangos compatibles de dependencias.
  - **En palabras sencillas:** Un código de tres números que avisa si actualizar una librería solo arregla bugs, añade funciones o puede romper tu código.
  - **Ejemplo:** `"express": "^5.0.0"` permite instalar `5.1.2`, pero nunca saltará automáticamente a `6.0.0`.
  - **Error típico:** Asumir que `^0.4.2` permite saltar a `0.5.0`; en versiones `0.x`, npm trata el segundo número como cambio potencialmente incompatible y solo avanza en el parche.
- **dependencies vs devDependencies**
  - **Definición técnica:** Secciones de `package.json` que separan paquetes requeridos en tiempo de ejecución en producción de aquellos usados únicamente durante desarrollo, linting, compilación o testing.
  - **En palabras sencillas:** Lo que tu servidor necesita para responder peticiones va en `dependencies`; lo que solo usas tú o CI (como `vitest`) va en `devDependencies`.
  - **Ejemplo:** `express` en `dependencies` y `vitest` en `devDependencies`.
  - **Error típico:** Instalar librerías usadas en `src/` con `--save-dev` o instalar herramientas de test en `dependencies`, inflando la imagen de producción o rompiendo el arranque con `--omit=dev`.
- **Campo `engines`**
  - **Definición técnica:** Metadato de `package.json` que especifica el rango de versiones de Node.js (y opcionalmente npm) soportado por el proyecto.
  - **En palabras sencillas:** Un letrero oficial que documenta qué versión mínima de Node necesita tu backend para funcionar sin errores de sintaxis o APIs faltantes.
  - **Ejemplo:** `"engines": { "node": ">=22" }`.
  - **Error típico:** Creer que `engines` bloquea automáticamente la instalación en npm por defecto; sin `engine-strict=true` o un script de verificación, npm solo emite una advertencia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-package-json
cd ejemplo-package-json
npm init -y
npm install express
npm install --save-dev vitest
npm pkg set type=module engines.node=">=20" scripts.start="node src/main.js" scripts.test="vitest run"
mkdir src
```

```js
import express from "express";

console.log(`Express disponible: ${typeof express === "function"}`);
```

```json
{
  "type": "module",
  "engines": { "node": ">=22" },
  "scripts": {
    "start": "node src/main.js",
    "test": "vitest run"
  },
  "dependencies": { "express": "^5.0.0" },
  "devDependencies": { "vitest": "^3.0.0" }
}
```

```bash
npm pkg get engines scripts dependencies devDependencies
npm outdated
npm start
```

```bash
npm uninstall express
npm install --save-dev express
npm ci --omit=dev
npm start
```

```bash
npm uninstall express
npm install express
npm ci
npm start
```

> **Trampa común:** Editar manualmente los rangos en `package.json` sin regenerar `package-lock.json`; al llegar a CI, `npm ci` abortará inmediatamente por desincronización entre ambos archivos.

#### Ejercicio verificable 1

En el paso donde instalas `express` con `--save-dev` y luego corres `npm ci --omit=dev` seguido de `npm start`, ¿por qué falla `node src/main.js` aunque `express` aparezca listado en `package.json`?

<details>
<summary>Ver solución comentada</summary>

La bandera `--omit=dev` instruye a `npm ci` para omitir completamente los paquetes declarados en `devDependencies` al poblar `node_modules` (el mismo comportamiento que los despliegues en producción). Como `express` fue movido a `devDependencies`, no existe en `node_modules` y el `import express from "express"` en `src/main.js` falla con `ERR_MODULE_NOT_FOUND`.

</details>

**Respuesta esperada:** Porque `npm ci --omit=dev` no instala `devDependencies`, dejando `express` fuera de `node_modules` y provocando `ERR_MODULE_NOT_FOUND` al ejecutar `src/main.js`.

</details>

### Tema 2: Lockfiles e instalación reproducible · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Explicar qué información exacta registra `package-lock.json` (versiones resueltas, árbol transitivo y hashes de integridad SHA-512).
- Elegir entre `npm install` (actualizar o agregar dependencias en desarrollo) y `npm ci` (instalación limpia y determinista en CI y producción).
- Verificar con `diff` y `npm ls --all` que el árbol de dependencias reconstruido en otro entorno es bit a bit equivalente.

> **Problema real:** Un cambio menor en una subdependencia publicada hoy en npm rompe el build de producción del viernes, aunque nadie haya modificado `package.json`, porque el pipeline ejecutaba `npm install` en lugar de `npm ci` con un lockfile versionado en Git.

> **Modelo mental:** `package.json` expresa tu *intención* (rangos aceptables); `package-lock.json` es la *fotografía exacta* y verificada criptográficamente de todo el árbol que probaste y que debe replicarse sin sorpresas en cualquier servidor.

#### CÓMO FUNCIONA

Cuando ejecutas `npm ci`, npm elimina `node_modules` por completo, lee exclusivamente `package-lock.json`, valida que coincida con `package.json` y verifica el hash `integrity` de cada tarball descargado. Nunca modifica `package-lock.json`: si hay discrepancia, falla rápido para evitar despliegues no reproducibles.

#### Glosario del tema

- **Lockfile (`package-lock.json` / `pnpm-lock.yaml`)**
  - **Definición técnica:** Archivo determinista que fija la versión exacta, URL de resolución y suma criptográfica (`integrity`) de cada dependencia directa y transitiva.
  - **En palabras sencillas:** La receta exacta con marcas y pesos precisos para que el mismo código reciba exactamente los mismos paquetes en tu laptop, en CI y en producción.
  - **Ejemplo:** Comparar `package-lock.referencia.json` contra `package-lock.json` tras `npm ci` produce cero diferencias.
  - **Error típico:** Agregar `package-lock.json` al `.gitignore` en aplicaciones backend; esto destruye la reproducibilidad entre desarrolladores y despliegues.
- **`npm ci` (Clean Install)**
  - **Definición técnica:** Comando de instalación determinista que borra `node_modules`, instala estrictamente desde el lockfile y aborta si `package.json` y `package-lock.json` discrepan.
  - **En palabras sencillas:** El botón de "instalar exactamente lo aprobado, sin improvisar ni tocar el lockfile".
  - **Ejemplo:** `npm ci --omit=dev` dentro de un `Dockerfile` de producción.
  - **Error típico:** Usar `npm install` en pipelines de CI/CD, permitiendo que npm resuelva versiones nuevas o mute el lockfile durante el build.
- **Dependencia transitiva**
  - **Definición técnica:** Paquete del que no dependes directamente en tu `package.json`, pero que es requerido por alguna de tus dependencias directas (o por las de estas).
  - **En palabras sencillas:** Las librerías que tus librerías traen consigo detrás de escena.
  - **Ejemplo:** Al instalar `express`, `npm ls --all` muestra decenas de paquetes transitivos como `body-parser` o `router`.
  - **Error típico:** Importar directamente en tu código una dependencia transitiva sin declararla en tu `package.json`; si la librería padre deja de usarla, tu código se rompe sin aviso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-lockfile
cd ejemplo-lockfile
npm init -y
npm install express
npm install --save-dev vitest
npm install
npm ls --depth=0
```

```bash
cp package-lock.json package-lock.referencia.json
npm ci
npm ls --depth=0
diff -u package-lock.referencia.json package-lock.json
```

```bash
npm ci
```

```bash
npm install nanoid
npm ci
```

```bash
npm ls --all > arbol-antes.txt
npm ci
npm ls --all > arbol-despues.txt
diff -u arbol-antes.txt arbol-despues.txt
```

```bash
mkdir ../ejemplo-lockfile-produccion
cp package.json package-lock.json ../ejemplo-lockfile-produccion/
cd ../ejemplo-lockfile-produccion
npm ci --omit=dev
npm ls express --depth=0
npm ls vitest --depth=0
```

> **Trampa común:** Borrar `package-lock.json` para "arreglar" un conflicto de merge en Git; al regenerarlo desde cero se actualizan silenciosamente todas las dependencias transitivas dentro de los rangos `^`, introduciendo cambios no probados. Usa `git checkout --theirs package-lock.json && npm install` o resuelve con las herramientas del gestor.

#### Ejercicio verificable 2

En el paso final dentro de `../ejemplo-lockfile-produccion`, después de ejecutar `npm ci --omit=dev`, ¿qué resultado devuelve `npm ls express --depth=0` frente a `npm ls vitest --depth=0` y por qué?

<details>
<summary>Ver solución comentada</summary>

`npm ls express --depth=0` muestra la versión instalada de `express` porque está en `dependencies`. En cambio, `npm ls vitest --depth=0` aparece vacío (`(empty)`) porque `vitest` pertenece a `devDependencies` y `--omit=dev` excluyó ese grupo al construir `node_modules` desde el lockfile.

</details>

**Respuesta esperada:** `express` figura instalado (es dependencia de producción) mientras que `vitest` no aparece porque `--omit=dev` omite todas las `devDependencies`.

</details>

### Tema 3: ESM y CommonJS en el mismo proyecto · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Predecir si Node.js interpretará un archivo como ESM o CommonJS según su extensión (`.mjs`, `.cjs`, `.js`) y el campo `"type"` del `package.json` más cercano.
- Interoperar de forma segura entre módulos ESM modernos (`import`/`export`) y módulos CommonJS heredados (`require`/`module.exports`) en un mismo proyecto.
- Evitar errores clásicos de migración como usar `__dirname` en ESM o `require()` sin las reglas de interoperabilidad vigentes.

> **Problema real:** Al migrar un backend antiguo de CommonJS a ESM activando `"type": "module"`, varios archivos de utilidades que usan `require()` y `__dirname` dejan de arrancar con `ReferenceError: require is not defined in ES module scope`.

> **Modelo mental:** Node.js decide el sistema de módulos de cada archivo mediante una regla determinista de dos niveles: las extensiones explícitas (`.mjs` / `.cjs`) siempre ganan; solo para `.js` consulta `"type"` en el `package.json` más cercano hacia arriba.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    A{extensión} -- .mjs --> E[ESM]
    A -- .cjs --> C[CommonJS]
    A -- .js --> T{type en package.json}
    T -- module --> E
    T -- commonjs o ausente --> C
```

1. **Resolución por extensión explícita:** Cuando Node carga un archivo, primero mira su extensión: `.mjs` fuerza siempre el cargador de módulos ES (`import`/`export`), mientras `.cjs` fuerza CommonJS (`require`/`module.exports`) sin consultar `package.json`.
2. **Desempate mediante `package.json`:** Si el archivo termina en `.js`, Node sube por el árbol de directorios hasta el `package.json` más cercano y revisa el campo `type`: `"module"` lo interpreta como ESM, y `"commonjs"` (o su ausencia) lo carga como CommonJS.
3. **Causa y efecto al convivir:** Esta regla explica por qué puedes mezclar ambos formatos en el mismo repositorio sin conflictos: basta nombrar el puente con `.cjs` o `.mjs` cuando necesitas una sintaxis distinta al valor por defecto del paquete.

#### Glosario del tema

- **ESM (ECMAScript Modules)**
  - **Definición técnica:** Sistema estándar oficial de módulos de JavaScript basado en `import`/`export`, resolución estática asíncrona y soporte de `top-level await`.
  - **En palabras sencillas:** El formato moderno de módulos de JavaScript que funciona igual en Node.js y en el navegador.
  - **Ejemplo:** `export const zonas = ['Norte', 'Sur', 'Centro'];` importado con `import saludo, { zonas } from './saludo.js';`.
  - **Error típico:** Omitir la extensión `.js` en imports relativos (`import './saludo'`), lo que en ESM nativo de Node lanza `ERR_MODULE_NOT_FOUND`.
- **CommonJS (CJS)**
  - **Definición técnica:** Sistema de módulos histórico de Node.js basado en carga síncrona con `require()` y exportación mediante `module.exports`, que inyecta variables locales como `__dirname` y `__filename`.
  - **En palabras sencillas:** El formato clásico de Node con `require` y `module.exports` que todavía usan muchas librerías existentes.
  - **Ejemplo:** Un archivo `.cjs` que usa `const path = require('node:path');` y `module.exports = { nombreReporte };`.
  - **Error típico:** Intentar usar `__dirname` directamente en un archivo ESM (`.mjs` o `.js` con `"type": "module"`); en ESM moderno se usa `import.meta.dirname` o `new URL(..., import.meta.url)`.
- **Interoperabilidad ESM / CJS**
  - **Definición técnica:** Conjunto de reglas de Node.js que permite a ESM importar módulos CJS (exponiendo `module.exports` como exportación por defecto) y a CJS cargar ESM mediante `import()` dinámico (o `require(esm)` síncrono en versiones recientes cuando no hay `top-level await`).
  - **En palabras sencillas:** El puente que te permite migrar un proyecto poco a poco sin reescribir todos los archivos el mismo día.
  - **Ejemplo:** Un archivo `.js` en un paquete `"type": "module"` importa un reporte heredado renombrado a `reporte.cjs`.
  - **Error típico:** Mezclar `export default` y `module.exports` en el mismo archivo; un archivo solo puede pertenecer a un único sistema de módulos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir esm-y-cjs
cd esm-y-cjs
```

```json
{ "name": "mezcla-modulos", "version": "1.0.0", "type": "module" }
```

```javascript
// Módulo CommonJS antiguo: usa require y module.exports
const path = require('node:path');

function nombreReporte(fecha) {
  return path.join(__dirname, `reporte-${fecha}.csv`);
}

module.exports = { nombreReporte, version: '1.4.0' };
```

```javascript
// Módulo ESM moderno: usa export
export const zonas = ['Norte', 'Sur', 'Centro'];
export default function saludo(nombre) {
  return `Hola ${nombre}, tienes ${zonas.length} zonas`;
}
```

```json
{ "ciudad": "Bogotá" }
```

> **Trampa común:** Importar archivos JSON en ESM sin el atributo de importación (`import config from './config.json' with { type: 'json' }`), lo que hace que Node rechace la carga con `ERR_IMPORT_ATTRIBUTE_MISSING`.

#### Ejercicio verificable 3

En el proyecto `esm-y-cjs` con `"type": "module"` en `package.json`, ¿qué extensión obligatoria debe tener el archivo CommonJS que usa `require('node:path')` y `__dirname` para ejecutarse sin error, y qué ocurriría si lo guardaras como `reporte.js`?

<details>
<summary>Ver solución comentada</summary>

Debe guardarse con extensión **`.cjs`** (por ejemplo `reporte.cjs`), porque `.cjs` fuerza a Node.js a tratar el archivo como CommonJS independientemente de `"type": "module"`. Si lo guardaras como `reporte.js`, Node lo interpretaría como ESM por el campo `"type": "module"` y fallaría con `ReferenceError: require is not defined in ES module scope`.

</details>

**Respuesta esperada:** Debe tener extensión `.cjs`; si se guarda como `.js` bajo `"type": "module"`, Node lo carga como ESM y lanza `ReferenceError: require is not defined`.

</details>

### Tema 4: Scripts de ciclo de vida · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Distinguir cuándo se disparan automáticamente los hooks de ciclo de vida de npm (`preinstall`, `postinstall`, `prepare`) durante una instalación.
- Evaluar los riesgos de seguridad de la cadena de suministro asociados a la ejecución automática de scripts de paquetes de terceros.
- Aplicar `npm ci --ignore-scripts` en entornos de CI/producción y ejecutar explícitamente solo los pasos de generación controlados por tu proyecto.

> **Problema real:** Un paquete comprometido en npm incluye un script `postinstall` malicioso que exfiltra variables de entorno y tokens de CI en cuanto alguien corre `npm install` o `npm ci` sin restricciones.

> **Modelo mental:** Los scripts de ciclo de vida son automatizaciones que npm ejecuta implícitamente al instalar o empaquetar; en entornos confiables agilizan tareas como validar la versión de Node o generar clientes, pero en CI y producción la regla segura es desactivarlos por defecto (`--ignore-scripts`) y correr explícitamente únicamente los scripts propios auditados.

#### CÓMO FUNCIONA

Al ejecutar `npm install` o `npm ci`, npm recorre fases predefinidas (`preinstall` → instalación → `install` → `postinstall` → `prepare`). La bandera `--foreground-scripts` hace visible la salida de cada hook en tu terminal, mientras que `--ignore-scripts` bloquea por completo la ejecución automática tanto de hooks propios como de dependencias transitivas.

#### Glosario del tema

- **Lifecycle scripts (hooks de npm)**
  - **Definición técnica:** Scripts con nombres reservados en `package.json` (`preinstall`, `postinstall`, `prepare`, `prepack`) que npm invoca automáticamente en momentos específicos del ciclo de vida del paquete.
  - **En palabras sencillas:** Comandos automáticos que se disparan solos al instalar o preparar un proyecto, sin que tengas que escribir `npm run`.
  - **Ejemplo:** `"preinstall": "node scripts/verificar-node.js"` comprueba que la versión mayor de Node sea compatible antes de instalar.
  - **Error típico:** Poner lógica crítica de compilación oculta en `postinstall` sin ofrecer un script explícito (`npm run generate`), rompiendo pipelines endurecidos que usan `--ignore-scripts`.
- **`--ignore-scripts`**
  - **Definición técnica:** Bandera de seguridad de npm que suprime la ejecución de todos los scripts de ciclo de vida durante `install` o `ci`.
  - **En palabras sencillas:** Un interruptor de seguridad que impide que cualquier librería descargada ejecute código arbitrario en tu máquina al instalarse.
  - **Ejemplo:** `npm ci --ignore-scripts && npm run generate`.
  - **Error típico:** Activar `--ignore-scripts` y olvidar invocar después los pasos legítimos necesarios (como compilar un binario nativo aprobado o generar el cliente de ORM).
- **`prepare`**
  - **Definición técnica:** Hook de ciclo de vida que se ejecuta tras `npm install` local (sin argumentos) y antes de `npm pack` o `npm publish`.
  - **En palabras sencillas:** El paso automático que deja listos los artefactos compilados o generados del propio proyecto.
  - **Ejemplo:** `"prepare": "npm run generate"`.
  - **Error típico:** Confundir `prepare` con `postinstall`: `prepare` no corre al instalar el paquete como dependencia desde el registro npm, solo en el repositorio local o al instalar desde Git.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-hooks-npm
cd ejemplo-hooks-npm
npm init -y
mkdir scripts
```

```js
const major = Number(process.versions.node.split(".")[0]);

if (major < 20) {
  console.error(`Node ${process.version} no es compatible; usa Node 22 o superior`);
  process.exitCode = 1;
} else {
  console.log(`Node compatible: ${process.version}`);
}
```

```json
{
  "scripts": {
    "preinstall": "node scripts/verificar-node.js",
    "generate": "node -e \"console.log('Artefactos reproducibles generados')\"",
    "prepare": "npm run generate"
  }
}
```

```bash
npm install --foreground-scripts
```

```bash
mkdir ../ejemplo-hooks-sin-scripts
cp package.json package-lock.json ../ejemplo-hooks-sin-scripts/
cp -R scripts ../ejemplo-hooks-sin-scripts/
cd ../ejemplo-hooks-sin-scripts
npm ci --ignore-scripts
npm run generate
cd ../ejemplo-hooks-npm
```

> **Trampa común:** Usar `process.exit(1)` bruscamente en un script de verificación en lugar de `process.exitCode = 1`; `process.exit()` puede truncar mensajes aún en el búfer de `stderr` en ciertos entornos de CI, mientras que `process.exitCode = 1` deja terminar limpiamente la salida antes de devolver código de error.

#### Ejercicio verificable 4

Al ejecutar `npm ci --ignore-scripts` en `ejemplo-hooks-sin-scripts`, ¿por qué no aparece el mensaje `Artefactos reproducibles generados` hasta que invocas manualmente `npm run generate`, y qué ventaja de seguridad aporta ese patrón?

<details>
<summary>Ver solución comentada</summary>

`--ignore-scripts` impide que npm ejecute tanto `preinstall` como `prepare` (que llamaba a `npm run generate`), bloqueando además cualquier script `postinstall` oculto en dependencias de terceros. Al correr luego `npm run generate` explícitamente, solo se ejecuta el script auditado de tu propio `package.json`.

</details>

**Respuesta esperada:** Porque `--ignore-scripts` bloquea `prepare` y cualquier hook de dependencias externas; luego `npm run generate` ejecuta únicamente tu comando explícito y auditado, reduciendo la superficie de ataque en la cadena de suministro.

</details>

### Tema 5: Workspaces — monorepos con npm/pnpm · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Estructurar un monorepo con `workspaces` en el `package.json` raíz para compartir lógica de dominio (`@academia/core`) con una API (`@academia/api`) sin publicar todavía en un registro externo.
- Declarar fronteras públicas limpias entre paquetes internos usando el campo `exports` en cada workspace.
- Gestionar dependencias y ejecutar scripts por paquete individual o en todo el monorepo usando `--workspace` y `--workspaces`.

> **Problema real:** Un equipo mantiene tres servicios Node.js en repositorios separados y copia y pega las reglas de validación de guías de envío en cada uno; cuando cambia el formato de la guía, dos servicios se actualizan y el tercero queda rechazando tráfico válido en producción.

> **Modelo mental:** Los workspaces enlazan simbólicamente tus paquetes locales dentro de un único `node_modules` y un solo lockfile en la raíz, permitiendo importar `@academia/core` exactamente como si viniera de npm pero reflejando tus cambios en tiempo real.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    ROOT["workspace raíz"] --> CORE["packages/core: dominio"]
    ROOT --> API["packages/api: HTTP"]
    API -->|"dependencia local"| CORE
```

1. **Raíz coordinadora del monorepo:** El `package.json` raíz declara los directorios bajo `workspaces` (`packages/core` y `packages/api`), de modo que `npm` o `pnpm` resuelve todas las dependencias en un único grafo compartido.
2. **Enlace local simbólico:** Cuando `packages/api` declara dependencia sobre el paquete de dominio `packages/core`, el gestor crea un enlace directo dentro de `node_modules` apuntando a la carpeta local en lugar de descargarlo del registro remoto.
3. **Causa y efecto en el desarrollo:** Cualquier cambio en las reglas de negocio de `core` queda disponible al instante para la capa HTTP de `api` sin empaquetar ni publicar versiones intermedias, manteniendo los límites de módulo claros.

#### Glosario del tema

- **Workspace (Monorepo)**
  - **Definición técnica:** Funcionalidad nativa de npm/pnpm que agrupa múltiples paquetes dentro de un mismo repositorio bajo un único `package-lock.json` y crea enlaces simbólicos automáticos entre paquetes locales.
  - **En palabras sencillas:** Varios mini-proyectos viviendo bajo un mismo techo que se importan entre sí por nombre sin tener que subir nada a internet.
  - **Ejemplo:** `"workspaces": ["packages/*"]` enlaza `@academia/core` para que `@academia/api` lo importe con `import { crearGuia } from "@academia/core"`.
  - **Error típico:** Importar archivos de otro paquete con rutas relativas como `../../core/src/index.js`, rompiendo el encapsulamiento y el contrato de `exports`.
- **Hoisting (elevación de dependencias)**
  - **Definición técnica:** Mecanismo por el cual npm instala las dependencias compartidas de todos los workspaces en el `node_modules` de la raíz para evitar duplicación en disco.
  - **En palabras sencillas:** En lugar de guardar diez copias de la misma librería en cada carpeta, npm la coloca una sola vez arriba para todos.
  - **Ejemplo:** `express` instalado en `@academia/api` aparece en el `node_modules` raíz y queda registrado en el lockfile único.
  - **Error típico:** Aprovechar una dependencia elevada en la raíz desde otro workspace que no la declaró en su propio `package.json` (*phantom dependency*), lo que falla al desplegar ese paquete por separado o al migrar a pnpm.
- **Campo `exports`**
  - **Definición técnica:** Mapa de puntos de entrada públicos de un paquete en `package.json` que encapsula su estructura interna y bloquea importaciones profundas no autorizadas.
  - **En palabras sencillas:** La puerta oficial del paquete: solo se puede importar lo que declares ahí.
  - **Ejemplo:** `"exports": "./src/index.js"` en `packages/core/package.json`.
  - **Error típico:** Olvidar actualizar `exports` al mover o renombrar `src/index.js`, provocando `ERR_PACKAGE_PATH_NOT_EXPORTED` en los paquetes consumidores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-workspaces
cd ejemplo-workspaces
npm init -y
mkdir -p packages/core/src packages/api/src
```

```json
{
  "private": true,
  "workspaces": ["packages/*"]
}
```

```json
{
  "name": "@academia/core",
  "version": "1.0.0",
  "type": "module",
  "exports": "./src/index.js"
}
```

```js
export function crearGuia(numero) {
  const guia = String(numero).trim().toUpperCase();
  if (!/^RF-\d{3,}$/.test(guia)) {
    throw new Error("La guía debe tener formato RF- seguido de al menos 3 dígitos");
  }
  return Object.freeze({ numero: guia, estado: "creada" });
}
```

```json
{
  "name": "@academia/api",
  "version": "1.0.0",
  "type": "module",
  "scripts": { "start": "node src/main.js" },
  "dependencies": { "@academia/core": "1.0.0" }
}
```

> **Trampa común:** Olvidar marcar `"private": true` en el `package.json` raíz del monorepo o ejecutar `npm install` dentro de una subcarpeta en lugar de la raíz, generando múltiples `package-lock.json` desincronizados.

#### Ejercicio verificable 5

Si en `packages/api/src/main.js` llamas `crearGuia("rf-12")` usando `@academia/core`, ¿qué ocurre y qué parte del contrato de `packages/core/src/index.js` lo determina?

<details>
<summary>Ver solución comentada</summary>

`crearGuia("rf-12")` normaliza la cadena a `"RF-12"`, pero la expresión regular `/^RF-\d{3,}$/` exige al menos **3 dígitos** después de `RF-`. Por lo tanto lanza `Error("La guía debe tener formato RF- seguido de al menos 3 dígitos")`, demostrando que las reglas del dominio viven centralizadas en `@academia/core`.

</details>

**Respuesta esperada:** Lanza un `Error` porque `"RF-12"` solo tiene 2 dígitos y la validación `/^RF-\d{3,}$/` de `@academia/core` exige al menos 3 dígitos.

</details>

### Tema 6: Publicar y versionar un paquete npm (público o privado) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Configurar `files`, `exports`, `engines` y `license` en `package.json` para controlar exactamente qué se incluye en el artefacto publicado.
- Empaquetar y auditar un tarball real con `npm pack` antes de publicarlo, probándolo en una aplicación consumidora local.
- Aplicar las reglas de publicación de paquetes con *scope* (`@rutaflow/tarifas`) y versionado semántico sin filtrar archivos sensibles ni código de pruebas.

> **Problema real:** Un equipo publica su primera librería interna en npm sin definir la lista blanca `files` y sube por accidente archivos `.env`, fixtures de pruebas y certificados locales dentro del tarball del paquete.

> **Modelo mental:** Publicar un paquete no es "subir tu carpeta Git": es construir un artefacto mínimo y sellado (`.tgz`) que contiene únicamente la interfaz pública declarada en `files` y `exports`, probado primero en local con `npm pack` antes de tocar cualquier registro.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    S[tarifas/src] --> P[npm pack]
    J[package.json files y exports] --> P
    P --> T[rutaflow-tarifas-1.0.0.tgz]
    T --> R[(registro npm o privado)]
    T --> A[app: npm install]
```

1. **Selección estricta de artefactos:** Al ejecutar `npm pack`, npm lee el código fuente de `tarifas/src` pero filtra qué entra al paquete guiándose por el campo `files` y los puntos de entrada públicos definidos en `exports` dentro de `package.json`.
2. **Empaquetado reproducible:** El resultado es un tarball versionado (`rutaflow-tarifas-1.0.0.tgz`) que contiene exactamente lo que recibirán los consumidores, dejando fuera pruebas, borradores y secretos locales.
3. **Distribución y consumo:** Ese mismo `.tgz` se puede probar instalándolo localmente en otra app (`npm install`) antes de publicarlo en el registro público o privado, asegurando que la API exportada funciona exactamente como se declaró.

#### Glosario del tema

- **`npm pack`**
  - **Definición técnica:** Comando que genera exactamente el mismo archivo comprimido `.tgz` que `npm publish` subiría al registro, listando su contenido y tamaño en terminal.
  - **En palabras sencillas:** El ensayo general real de publicación: crea el paquete final en tu disco para que puedas inspeccionarlo e instalarlo localmente antes de publicarlo.
  - **Ejemplo:** Generar `rutaflow-tarifas-1.0.0.tgz` y referenciarlo como `"file:../tarifas/rutaflow-tarifas-1.0.0.tgz"` desde `app`.
  - **Error típico:** Ejecutar `npm publish` a ciegas sin haber inspeccionado el contenido con `npm pack --dry-run` o `tar -tzf`.
- **Campo `files`**
  - **Definición técnica:** Lista blanca (allowlist) en `package.json` que declara qué archivos o directorios se empaquetan en el tarball final (además de `package.json`, `README` y `LICENSE`, que siempre se incluyen).
  - **En palabras sencillas:** La lista exacta de lo que sí entra en la caja del paquete; todo lo demás se queda fuera.
  - **Ejemplo:** `"files": ["src"]` excluye tests, borradores y `.env`.
  - **Error típico:** Confiar solo en `.gitignore` o `.npmignore` en vez de usar la lista blanca `files`, lo que facilita filtrar archivos nuevos por olvido.
- **Paquete con *scope* (`@org/nombre`)**
  - **Definición técnica:** Paquete npm agrupado bajo un espacio de nombres de organización o usuario (`@rutaflow/tarifas`), que por defecto requiere `--access public` para publicarse públicamente o se dirige a un registro privado mediante `.npmrc`.
  - **En palabras sencillas:** Un paquete con apellido de empresa para evitar choques de nombres y controlar si es público o interno.
  - **Ejemplo:** `@rutaflow/tarifas` publicado en el registro privado de la empresa o con `npm publish --access public`.
  - **Error típico:** Intentar publicar un paquete con *scope* con `npm publish` sin `--access public` en una cuenta gratuita de npm y recibir `402 Payment Required` (porque npm asume acceso privado por defecto para scopes).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir paquete-npm
cd paquete-npm
mkdir -p tarifas/src app
```

```json
{
  "name": "@rutaflow/tarifas",
  "version": "1.0.0",
  "description": "Cálculo de tarifas de envío de RutaFlow",
  "type": "module",
  "exports": {
    ".": "./src/index.js"
  },
  "files": ["src"],
  "engines": { "node": ">=22" },
  "license": "MIT"
}
```

```javascript
const BASE = { Bogotá: 5000, Medellín: 7000 };

export function cotizar(ciudad, kilos) {
  if (!(ciudad in BASE)) throw new Error(`Sin cobertura en ${ciudad}`);
  if (kilos <= 0) throw new RangeError('kilos debe ser positivo');
  return BASE[ciudad] + Math.ceil(kilos) * 1200;
}
```

```json
{
  "name": "app-cotizador",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "dependencies": {
    "@rutaflow/tarifas": "file:../tarifas/rutaflow-tarifas-1.0.0.tgz"
  }
}
```

```javascript
import { cotizar } from '@rutaflow/tarifas';

console.log('Bogotá 2.5 kg =', cotizar('Bogotá', 2.5));
console.log('Medellín 1 kg =', cotizar('Medellín', 1));
```

> **Trampa común:** Volver a publicar una corrección olvidando incrementar la versión con `npm version patch` (o intentar sobrescribir `1.0.0`); los registros npm son inmutables por versión y rechazan cualquier intento de republicar un número ya existente.

#### Ejercicio verificable 6

Con la función `cotizar(ciudad, kilos)` de `@rutaflow/tarifas`, ¿qué valores imprime `app` para `cotizar('Bogotá', 2.5)` y `cotizar('Medellín', 1)`, y qué tipo de error lanza `cotizar('Bogotá', 0)`?

<details>
<summary>Ver solución comentada</summary>

Para Bogotá, `BASE['Bogotá']` es `5000` y `Math.ceil(2.5)` es `3`, por lo que `5000 + 3 * 1200 = 8600`. Para Medellín, `7000 + Math.ceil(1) * 1200 = 8200`. Al pasar `0` kilos, la guardia `if (kilos <= 0)` lanza específicamente un `RangeError('kilos debe ser positivo')`.

</details>

**Respuesta esperada:** Imprime `8600` para Bogotá 2.5 kg y `8200` para Medellín 1 kg; con `0` kilos lanza `RangeError('kilos debe ser positivo')`.

</details>

#### 1. Inicializa el workspace y sus hooks

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir proyecto-modulo-1
cd proyecto-modulo-1
mkdir -p packages/core/src packages/api/src scripts
npm init -y
```

```js
const major = Number(process.versions.node.split(".")[0]);

if (major < 22) {
  console.error(`Node ${process.version} no es compatible; usa Node 22 o superior`);
  process.exitCode = 1;
} else {
  console.log(`Node compatible: ${process.version}`);
}
```

```json
{
  "name": "api-operativa-entregas",
  "version": "1.0.0",
  "private": true,
  "workspaces": ["packages/*"],
  "engines": { "node": ">=22.12" },
  "scripts": {
    "preinstall": "node scripts/verificar-node.js",
    "postinstall": "node -e \"console.log('Dependencias listas')\"",
    "generate": "node -e \"console.log('Artefactos reproducibles generados')\"",
    "prepare": "npm run generate",
    "check": "npm run check --workspaces"
  }
}
```

</details>

#### 2. Crea el dominio compartido

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```json
{
  "name": "@academia/core",
  "version": "1.0.0",
  "type": "module",
  "exports": "./src/index.js",
  "scripts": {
    "check": "node --check src/index.js"
  }
}
```

```js
export function crearGuia(numero) {
  const guia = String(numero).trim().toUpperCase();
  if (!/^RF-\d{3,}$/.test(guia)) {
    throw new Error("La guía debe tener formato RF- seguido de al menos 3 dígitos");
  }
  return Object.freeze({ numero: guia, estado: "creada" });
}
```

</details>

#### 3. Crea la API consumidora y clasifica dependencias

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```json
{
  "name": "@academia/api",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node src/main.js",
    "check": "node --check src/main.js"
  },
  "dependencies": {
    "@academia/core": "1.0.0"
  }
}
```

```js
import { crearGuia } from "@academia/core";

console.log("Guía creada desde workspace:", crearGuia("rf-100"));
```

```bash
npm install express --workspace @academia/api --foreground-scripts
npm install --save-dev vitest --workspace @academia/api --foreground-scripts
npm pkg get dependencies devDependencies --workspace @academia/api
```

</details>

#### 4. Comprueba el enlace y modifica un rango

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
npm run check
npm run start --workspace @academia/api
```

```bash
npm install express --workspace @academia/api
```

</details>

#### 5. Verifica la instalación reproducible

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
cp package-lock.json package-lock.referencia.json
npm ci
diff -u package-lock.referencia.json package-lock.json
```

</details>

#### 6. Comprueba el límite de los scripts automáticos

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
npm ci --ignore-scripts
npm run generate
npm run start --workspace @academia/api
```

</details>

#### Verificación y entrega del workspace

Antes de cerrar el módulo, verifica que los paquetes del monorepo comparten versiones deterministas, que el lockfile coincide y que ningún script implícito bloquea una instalación limpia:

```bash
npm ci --ignore-scripts
npm run generate
npm test --workspaces --if-present
```

> **Hacia dónde vamos:** En el [Módulo 2: FS y streams](/curso/node/2) continuarás dentro de tu misma carpeta viva `~/labs/node/aurora-node` (sin empezar en carpetas desconectadas) para avanzar hacia **Sistema de archivos y streams**.
