# Módulo 12: Versiones, compatibilidad y migraciones de Angular

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Versiones, compatibilidad y migraciones de Angular**, comprobando su comportamiento con pruebas reproducibles.

Este capítulo enseña a reconocer la época de un proyecto, comprobar compatibilidad y migrar con evidencia. A julio de 2026, Angular 22 está en soporte activo; Angular 21 y 20 permanecen en LTS. No memorices este dato: aprende a comprobarlo en la tabla oficial antes de iniciar una migración.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Reconocer la versión y la arquitectura de un proyecto**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Versiones, compatibilidad y migraciones de Angular**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Angular organiza la aplicación mediante un árbol de componentes *standalone*, **inyección de dependencias jerárquica** y reactividad explícita basada en **Signals** y RxJS. La detección de cambios actualiza el DOM de forma granular cuando cambian las señales leídas en la plantilla, evitando ciclos innecesarios si mantienes el estado predecible e inmutable. En este módulo aplicas exactamente ese principio al trabajar con **Versiones, compatibilidad y migraciones de Angular**.

**Ficha conceptual (las 5 preguntas clave para Versiones, compatibilidad y migraciones de Angular):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Versiones, compatibilidad y migraciones de Angular** dentro de `angular`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Versiones, compatibilidad y migraciones de Angular** en proyectos de angular. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `angular`. |
| **Por qué se aplica aquí** | Porque dominar **Versiones, compatibilidad y migraciones de Angular** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Versiones, compatibilidad y migraciones de Angular**. |


### Tema 1: Reconocer la versión y la arquitectura de un proyecto · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- inspeccionar en un repositorio real las versiones efectivas de `@angular/core`, `@angular/cli`, Node.js y TypeScript;
- contrastar esas versiones frente a la tabla oficial de compatibilidad de Angular antes de tocar dependencias;
- distinguir patrones heredados (`NgModule`, directivas estructurales clásicas, inyección por constructor) de prácticas vigentes (`standalone`, `@if`/`@for`, `inject()`).

**Problema real:** Entras a mantener un proyecto Angular existente y `ng build` falla con errores crípticos de compilación o de ESM porque alguien actualizó Node.js o TypeScript en local sin comprobar qué rango soporta realmente la versión de `@angular/core` instalada en el repositorio.

**Modelo mental:** `@angular/core`, `@angular/cli`, Node.js y TypeScript funcionan como un engranaje acoplado: antes de diagnosticar errores o migrar código, levantas una radiografía exacta del entorno y la cruzas contra la matriz oficial de compatibilidad.

#### Conceptos clave
- **LTS (Long-Term Support):** Ventana de soporte extendido de 18 meses por cada versión mayor de Angular (6 meses de soporte activo y 12 meses de parches críticos y de seguridad).
- **Matriz de compatibilidad:** Tabla oficial mantenida por el equipo de Angular que especifica los rangos exactos de Node.js, TypeScript y RxJS soportados por cada versión mayor del framework.
- **ng version:** Comando de Angular CLI que reporta las versiones reales resueltas en el workspace de `@angular/cli`, `@angular/core`, paquetes `@angular/*`, Node.js y gestor de paquetes.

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

**Problema real:** Un desarrollador sube las versiones de `@angular/*` editando `package.json` a mano y corriendo `npm install`; la app parece instalar bien, pero al omitir los schematics de `ng update` quedan configuraciones obsoletas en `angular.json` y llamadas a APIs eliminadas que rompen la compilación o el runtime.

**Modelo mental:** `ng update` es mucho más que actualizar versiones en `package.json`: es un asistente de migración que inspecciona tu árbol AST y reescribe configuraciones y código siguiendo la guía oficial, siempre que empieces con un commit limpio y simules primero con `--dry-run`.

#### Conceptos clave
- **Angular Update Guide:** Herramienta oficial interactiva (`angular.dev/update-guide`) que genera la lista exacta de pasos previos, migraciones automáticas y cambios manuales según versión origen, versión destino y complejidad de la app.
- **ng update --dry-run:** Opción de simulación de `ng update` que calcula el grafo de paquetes y lista las transformaciones de schematics que se ejecutarían sin escribir ningún archivo en disco.
- **Migration schematic:** Transformación automatizada basada en análisis sintáctico (AST) que `ng update` ejecuta sobre el código y la configuración del proyecto para adaptarlos a la nueva versión mayor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** Un equipo intenta saltar de Angular 18 a Angular 22 en un único pull request; se acumulan cuatro ciclos de APIs eliminadas, conflictos de TypeScript y librerías de UI rotas, haciendo imposible aislar qué versión introdujo cada fallo.

**Modelo mental:** Migrar varias versiones mayores es cruzar un río apoyándote en cada piedra intermedia: cada salto `N → N+1` ejecuta los schematics propios de esa transición y sella un punto seguro (`ng build` + `ng test` + commit) al que puedes volver al instante.

#### Conceptos clave
- **Salto incremental (N → N+1):** Estrategia de migración secuencial donde `ng update` se ejecuta estrictamente de una versión mayor a la siguiente para garantizar que todos los schematics intermedios se apliquen en orden.
- **Frontera de verificación:** Puerta de calidad obligatoria entre dos saltos mayores que exige compilación de producción, ejecución de pruebas y revisión de advertencias antes de pasar al siguiente salto.
- **Rollback controlado:** Reversión atómica de la rama de trabajo al commit verificado de la versión anterior cuando un salto revela bloqueos incompatibles.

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

**Trampa común:** Usar `--force` o `--legacy-peer-deps` para silenciar errores de peer dependencies durante un salto oculta incompatibilidades reales de compilación que estallan después en `ng build` o en el navegador.

#### Ejercicio verificable 3
Avanzado. Si un proyecto parte en Angular 18 y su objetivo es Angular 22, ¿qué secuencia de saltos debe generar tu plan de migración y qué debes validar en cada frontera antes de continuar?

<details>
<summary>Ver solución comentada</summary>

La secuencia correcta es `18→19`, `19→20`, `20→21` y `21→22`, ejecutando `ng update` de a una versión mayor por vez para aplicar cada schematic puente y validando en cada frontera `build` y `test` antes de hacer commit y pasar al siguiente salto.

</details>

**Respuesta esperada:** 18→19, 19→20, 20→21, 21→22 (validando build y tests en cada salto)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Reconocer la versión y la arquitectura de un proyecto**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Versiones, compatibilidad y migraciones de Angular** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
En una plantilla `@for (item of items; track $index)` eliminas el primer elemento y el estado interno de los hijos queda desfasado. ¿Por qué debes usar `track item.id` en lugar de `$index`?

#### Procedimiento recomendado antes de programar (Versiones, compatibilidad y migraciones de Angular)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Versiones, compatibilidad y migraciones de Angular** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Versiones, compatibilidad y migraciones de Angular** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Versiones, compatibilidad y migraciones de Angular** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Versiones, compatibilidad y migraciones de Angular** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Angular moderno, los componentes *standalone* usan Signals (`signal`, `computed`, `effect`) o RxJS con flujo unidireccional, inyección de dependencias mediante `inject()` y detección de cambios granular sin mutaciones ocultas.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta `ng test` / prueba unitaria verificando que las señales actualicen la vista y no queden suscripciones abiertas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Versiones, compatibilidad y migraciones de Angular** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Versiones, compatibilidad y migraciones de Angular** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/angular/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 13](/curso/angular/13).
