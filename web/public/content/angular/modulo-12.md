# Módulo 12: Versiones, compatibilidad y migraciones de Angular

Este capítulo enseña a reconocer la época de un proyecto, comprobar compatibilidad y migrar con evidencia. A julio de 2026, Angular 22 está en soporte activo; Angular 21 y 20 permanecen en LTS. No memorices este dato: aprende a comprobarlo en la tabla oficial antes de iniciar una migración.

> **De dónde venimos:** En el [Módulo 11: Performance y SSR](/curso/angular/11) cerraste *Práctica verificable de Performance y SSR*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (proyecto **Centro de control logístico Tienda Aurora (aurora-angular)**) para dar el siguiente paso lógico: **Versiones, compatibilidad y migraciones de Angular**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/angular/aurora-angular`.

## Aprende construyendo

### Tema 1: Reconocer la versión y la arquitectura de un proyecto · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- inspeccionar en un repositorio real las versiones efectivas de `@angular/core`, `@angular/cli`, Node.js y TypeScript;
- contrastar esas versiones frente a la tabla oficial de compatibilidad de Angular antes de tocar dependencias;
- distinguir patrones heredados (`NgModule`, directivas estructurales clásicas, inyección por constructor) de prácticas vigentes (`standalone`, `@if`/`@for`, `inject()`).

> **Problema real:** Entras a mantener un proyecto Angular existente y `ng build` falla con errores crípticos de compilación o de ESM porque alguien actualizó Node.js o TypeScript en local sin comprobar qué rango soporta realmente la versión de `@angular/core` instalada en el repositorio.

> **Modelo mental:** `@angular/core`, `@angular/cli`, Node.js y TypeScript funcionan como un engranaje acoplado: antes de diagnosticar errores o migrar código, levantas una radiografía exacta del entorno y la cruzas contra la matriz oficial de compatibilidad.

#### Glosario del tema

**LTS (Long-Term Support)**
- **Definición técnica:** Ventana de soporte extendido de 18 meses por cada versión mayor de Angular (6 meses de soporte activo y 12 meses de parches críticos y de seguridad).
- **En palabras sencillas:** El periodo garantizado en el que una versión mayor sigue recibiendo correcciones urgentes sin obligarte a saltar a la siguiente versión al instante.
- **Ejemplo:** Con `Angular 22` en soporte activo, `Angular 21` y `Angular 20` permanecen en ventana LTS con parches de seguridad.
- **Error típico:** Dar por hecho que una versión LTS recibe nuevas funcionalidades o ignorar cuándo vence su ventana de soporte antes de planificar el roadmap.

**Matriz de compatibilidad**
- **Definición técnica:** Tabla oficial mantenida por el equipo de Angular que especifica los rangos exactos de Node.js, TypeScript y RxJS soportados por cada versión mayor del framework.
- **En palabras sencillas:** La tabla de cruce que confirma si tu versión de Node.js y TypeScript encaja con la versión de Angular del proyecto.
- **Ejemplo:** Consultar `angular.dev/reference/versions` antes de subir la imagen de Node.js en el pipeline de CI.
- **Error típico:** Instalar la versión `latest` de `typescript` o actualizar Node.js sin validar que el compilador `ngc` de esa versión de Angular la soporte.

**ng version**
- **Definición técnica:** Comando de Angular CLI que reporta las versiones reales resueltas en el workspace de `@angular/cli`, `@angular/core`, paquetes `@angular/*`, Node.js y gestor de paquetes.
- **En palabras sencillas:** El comando diagnóstico único para saber qué versiones están corriendo de verdad en la carpeta del proyecto.
- **Ejemplo:** Ejecutar `npx ng version` dentro de la raíz del repositorio en lugar de confiar en la CLI instalada globalmente.
- **Error típico:** Revisar solo los rangos `^` en `package.json` sin verificar qué versión concreta quedó resuelta en el lockfile.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
  P["package.json: core y CLI"] --> M["tabla de compatibilidad"]
  N["node --version"] --> M
  T["TypeScript"] --> M
  M --> D{"¿soportada?"}
  D -->|"sí"| OK["continuar"]
  D -->|"no"| FIX["actualizar la incompatible"]
```

1. **Inventario de las tres piezas del entorno:** Recoges las versiones exactas de `@angular/core` y `@angular/cli` desde `package.json` (o `ng version`), la versión activa de Node.js (`node --version`) y la versión de TypeScript instalada.
2. **Cruce contra la matriz oficial:** Comparas ese trío contra la tabla de compatibilidad de Angular, ya que el compilador, los paquetes ESM y los tipos de Angular exigen rangos específicos de Node y TypeScript.
3. **Corrección focalizada antes de depurar código:** Si la combinación es soportada puedes avanzar; si alguna pieza queda fuera de rango, actualizas primero la herramienta incompatible en vez de perseguir errores falsos en tu código fuente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-version-angular
cd ejemplo-version-angular
npm init -y
npm install --save-dev @angular/cli@22
npx ng version
```

```javascript
// La función clasifica la línea mayor; no intenta adivinar compatibilidad.
export function estadoAngular(mayor) {
  if (mayor === 22) return 'activo en julio de 2026';
  if (mayor === 21 || mayor === 20) return 'LTS en julio de 2026';
  return 'consultar tabla oficial: el estado cambia con el tiempo';
}

console.log(estadoAngular(22));
```

```bash
node clasificar-version.mjs
```

> **Trampa común:** Ejecutar `ng version` de forma global fuera de la carpeta del proyecto o mirar únicamente `package.json` sin comprobar el lockfile oculta desajustes entre la CLI global y el `@angular/core` local.

#### Ejercicio verificable 1
Avanzado. ¿Qué comando local de Angular CLI ejecuta la inspección completa de versiones efectivas (`@angular/cli`, `@angular/core`, Node.js y TypeScript) dentro de un workspace sin depender de una instalación global?

<details>
<summary>Ver solución comentada</summary>

`npx ng version` invoca el binario local de `@angular/cli` instalado en `node_modules` y muestra las versiones reales resueltas del framework, Node.js, TypeScript y el gestor de paquetes, evitando falsas lecturas de una CLI global desactualizada.

</details>

**Respuesta esperada:** npx ng version

</details>

### Tema 2: Leer la guía de actualización antes de modificar archivos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- generar un inventario de migración previo consultando la guía oficial de actualización entre tu versión origen y destino;
- ejecutar `ng update --dry-run` sobre un árbol Git limpio para previsualizar qué paquetes y schematics se aplicarán;
- distinguir los refactors automáticos ejecutados por `ng update` de los cambios de arquitectura que requieren decisión manual.

> **Problema real:** Un desarrollador sube las versiones de `@angular/*` editando `package.json` a mano y corriendo `npm install`; la app parece instalar bien, pero al omitir los schematics de `ng update` quedan configuraciones obsoletas en `angular.json` y llamadas a APIs eliminadas que rompen la compilación o el runtime.

> **Modelo mental:** `ng update` es mucho más que actualizar versiones en `package.json`: es un asistente de migración que inspecciona tu árbol AST y reescribe configuraciones y código siguiendo la guía oficial, siempre que empieces con un commit limpio y simules primero con `--dry-run`.

#### Glosario del tema

**Angular Update Guide**
- **Definición técnica:** Herramienta oficial interactiva (`angular.dev/update-guide`) que genera la lista exacta de pasos previos, migraciones automáticas y cambios manuales según versión origen, versión destino y complejidad de la app.
- **En palabras sencillas:** La hoja de ruta oficial que te avisa qué cambiará automáticamente y qué tendrás que revisar a mano antes de actualizar.
- **Ejemplo:** Filtrar de Angular 21 a 22 marcando opciones usadas (SSR, Material, NgRx) para revisar breaking changes antes de tocar archivos.
- **Error típico:** Empezar a actualizar sin leer la sección de pasos posteriores o ignorar avisos de dependencias externas incompatibles.

**ng update --dry-run**
- **Definición técnica:** Opción de simulación de `ng update` que calcula el grafo de paquetes y lista las transformaciones de schematics que se ejecutarían sin escribir ningún archivo en disco.
- **En palabras sencillas:** Un ensayo general en frío para ver qué va a tocar la migración antes de comprometer tu repositorio.
- **Ejemplo:** `npx ng update @angular/core@22 @angular/cli@22 --dry-run`.
- **Error típico:** Lanzar `ng update` directamente con cambios locales sin guardar en Git, mezclando trabajo previo con cambios automáticos de migración.

**Migration schematic**
- **Definición técnica:** Transformación automatizada basada en análisis sintáctico (AST) que `ng update` ejecuta sobre el código y la configuración del proyecto para adaptarlos a la nueva versión mayor.
- **En palabras sencillas:** Un script oficial que actualiza por ti imports, firmas de funciones o entradas de `angular.json` que cambiaron entre versiones.
- **Ejemplo:** Un schematic que reemplaza configuraciones obsoletas de builder o actualiza firmas de providers en `app.config.ts`.
- **Error típico:** Asumir que los schematics migran el 100% del código o adaptan librerías de terceros que no proveen su propio schematic `ng-update`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
npx @angular/cli@21 new ejemplo-update --standalone --routing --style=scss --skip-git
cd ejemplo-update
npx ng build
git init
git add .
git commit -m "linea base Angular 21"
npx ng update @angular/core@22 @angular/cli@22 --dry-run
```

> **Trampa común:** Editar manualmente las versiones de `@angular/core` en `package.json` y ejecutar `npm install` salta los migration schematics de `ng update`, dejando APIs deprecadas y ajustes de `angular.json` sin transformar.

#### Ejercicio verificable 2
Avanzado. ¿Qué bandera de `ng update` simula el proceso de actualización y muestra los cambios sin modificar archivos en disco, y qué requisito de Git protege esa operación antes de aplicarla?

<details>
<summary>Ver solución comentada</summary>

La bandera `--dry-run` previsualiza actualizaciones de dependencias y schematics sin escribir en el sistema de archivos. Además, `ng update` exige tener un working tree limpio en Git (cambios previamente commiteados) para poder revisar el diff o revertir limpiamente si algo falla.

</details>

**Respuesta esperada:** --dry-run (con working tree limpio en Git)

</details>

### Tema 3: Migrar una versión mayor a la vez y verificar cada salto · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- dividir una actualización de varias versiones mayores en saltos consecutivos de una versión a la vez (`N → N+1`);
- validar cada frontera con compilación y suite de tests antes de consolidar el commit de avance;
- revertir un salto problemático en Git de manera limpia sin perder el trabajo ya validado en saltos previos.

> **Problema real:** Un equipo intenta saltar de Angular 18 a Angular 22 en un único pull request; se acumulan cuatro ciclos de APIs eliminadas, conflictos de TypeScript y librerías de UI rotas, haciendo imposible aislar qué versión introdujo cada fallo.

> **Modelo mental:** Migrar varias versiones mayores es cruzar un río apoyándote en cada piedra intermedia: cada salto `N → N+1` ejecuta los schematics propios de esa transición y sella un punto seguro (`ng build` + `ng test` + commit) al que puedes volver al instante.

#### Glosario del tema

**Salto incremental (N → N+1)**
- **Definición técnica:** Estrategia de migración secuencial donde `ng update` se ejecuta estrictamente de una versión mayor a la siguiente para garantizar que todos los schematics intermedios se apliquen en orden.
- **En palabras sencillas:** Subir las escaleras peldaño a peldaño en lugar de intentar brincar cuatro pisos de golpe.
- **Ejemplo:** Planificar `18→19`, `19→20`, `20→21` y `21→22`, validando y commiteando cada transición por separado.
- **Error típico:** Saltar directamente de `18` a `22`, perdiendo schematics puente que solo existían en las versiones intermedias.

**Frontera de verificación**
- **Definición técnica:** Puerta de calidad obligatoria entre dos saltos mayores que exige compilación de producción, ejecución de pruebas y revisión de advertencias antes de pasar al siguiente salto.
- **En palabras sencillas:** La lista mínima de pruebas en verde que certifica que el proyecto sigue vivo antes de avanzar de versión.
- **Ejemplo:** Correr `npx ng build` y `npx ng test --watch=false` al terminar el salto `19→20` antes de iniciar `20→21`.
- **Error típico:** Encadenar varios `ng update` seguidos comprobando solo que `npm install` terminó, sin correr tests ni build.

**Rollback controlado**
- **Definición técnica:** Reversión atómica de la rama de trabajo al commit verificado de la versión anterior cuando un salto revela bloqueos incompatibles.
- **En palabras sencillas:** Dar un paso atrás limpio en Git cuando la siguiente versión tropieza con una librería bloqueada, conservando intactas las actualizaciones previas.
- **Ejemplo:** Dejar el proyecto estable en `Angular 20` con su commit verificado mientras se reemplaza una librería externa antes de retomar `20→21`.
- **Error típico:** Forzar instalaciones con `--legacy-peer-deps` o `--force` sobre un salto roto y arrastrar conflictos ocultos hacia las siguientes versiones.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  V18["Angular 18"] -->|"build + test"| V19["Angular 19"]
  V19 -->|"build + test"| V20["Angular 20"]
  V20 -->|"build + test"| V21["Angular 21"]
  V21 -->|"build + test"| V22["Angular 22"]
```

1. **Avance de un único salto mayor por etapa (`N → N+1`):** Pasas de Angular 18 a 19, luego a 20, 21 y finalmente 22 ejecutando `ng update` en cada escalón para que corran sus *schematics* automáticos de migración.
2. **Compuerta obligatoria `build + test` entre versiones:** No avanzas a la versión siguiente hasta que la aplicación compile limpiamente, pasen las pruebas y quede un commit verificado que sirve como punto de *rollback*.
3. **Aislamiento de regresiones:** Si un cambio de API o dependencia rompe algo en el salto `20 → 21`, sabes con certeza qué versión introdujo el fallo en lugar de depurar cuatro ciclos de cambios acumulados a la vez.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir plan-migracion
cd plan-migracion
npm init -y
mkdir src
```

```javascript
// Devuelve cada salto consecutivo para poder validarlo por separado.
export function crearPlan(origen, destino) {
  if (!Number.isInteger(origen) || !Number.isInteger(destino) || destino <= origen) {
    throw new Error('El destino debe ser una versión mayor entera');
  }
  return Array.from({ length: destino - origen }, (_, i) => [origen + i, origen + i + 1]);
}

console.log(crearPlan(18, 22).map(([a, b]) => `${a}→${b}`).join(', '));
```

```bash
node src/plan.mjs
```

> **Trampa común:** Usar `--force` o `--legacy-peer-deps` para silenciar errores de peer dependencies durante un salto oculta incompatibilidades reales de compilación que estallan después en `ng build` o en el navegador.

#### Ejercicio verificable 3
Avanzado. Si un proyecto parte en Angular 18 y su objetivo es Angular 22, ¿qué secuencia de saltos debe generar tu plan de migración y qué debes validar en cada frontera antes de continuar?

<details>
<summary>Ver solución comentada</summary>

La secuencia correcta es `18→19`, `19→20`, `20→21` y `21→22`, ejecutando `ng update` de a una versión mayor por vez para aplicar cada schematic puente y validando en cada frontera `build` y `test` antes de hacer commit y pasar al siguiente salto.

</details>

**Respuesta esperada:** 18→19, 19→20, 20→21, 21→22 (validando build y tests en cada salto)

</details>

> **Hacia dónde vamos:** En el [Módulo 13: Producción frontend](/curso/angular/13) continuarás dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (sin empezar en carpetas desconectadas) para avanzar hacia **Angular en producción — accesibilidad, seguridad e internacionalización**.
