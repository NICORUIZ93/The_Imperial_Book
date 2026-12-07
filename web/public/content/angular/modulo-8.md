# Módulo 8: Standalone components y arquitectura sin NgModules

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Standalone components y arquitectura sin NgModules**, comprobando su comportamiento con pruebas reproducibles.

Cada tema verifica su garantía con código real: un error de DI genuino de Angular al faltar un provider, un script Node con `fs` real que audita cohesión de carpetas, y el esquema oficial `ng generate @angular/core:standalone` junto con un error real de plantilla al migrar de forma incompleta.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Bootstrap sin NgModules**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Standalone components y arquitectura sin NgModules**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Angular organiza la aplicación mediante un árbol de componentes *standalone*, **inyección de dependencias jerárquica** y reactividad explícita basada en **Signals** y RxJS. La detección de cambios actualiza el DOM de forma granular cuando cambian las señales leídas en la plantilla, evitando ciclos innecesarios si mantienes el estado predecible e inmutable. En este módulo aplicas exactamente ese principio al trabajar con **Standalone components y arquitectura sin NgModules**.

**Ficha conceptual (las 5 preguntas clave para Standalone components y arquitectura sin NgModules):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Standalone components y arquitectura sin NgModules** dentro de `angular`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Standalone components y arquitectura sin NgModules** en proyectos de angular. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `angular`. |
| **Por qué se aplica aquí** | Porque dominar **Standalone components y arquitectura sin NgModules** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Standalone components y arquitectura sin NgModules**. |


### Tema 1: Bootstrap sin NgModules · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- arrancar una aplicación Angular con `bootstrapApplication(App, appConfig)` sin declarar ningún `AppModule`;
- centralizar proveedores globales mediante funciones `provide*()` dentro de `ApplicationConfig`;
- diagnosticar por qué la ausencia de un provider explícito (como `provideRouter` o `provideHttpClient`) dispara el error `NG0201` en tiempo de ejecución.

**Problema real:** Un equipo migra a una app sin `AppModule` pero olvida registrar `provideHttpClient()` en `app.config.ts`. En compilación TypeScript no aparece ningún aviso, pero al navegar hacia la primera pantalla con datos la consola explota en runtime con `NG0201: No provider found for _HttpClient`.

**Modelo mental:** Sin `NgModule`s que importen dependencias de forma implícita y en cascada, el inyector raíz arranca completamente vacío salvo por los proveedores declarados en `ApplicationConfig.providers`. Cada capacidad de framework (`provideRouter`, `provideHttpClient`, `provideAnimationsAsync`) se enchufa explícitamente en `app.config.ts`, mientras cada componente declara sus propios bloques de plantilla en `@Component({ imports: [...] })`.

#### Conceptos clave
- **bootstrapApplication:** Función de `@angular/platform-browser` que inicializa una aplicación Angular directamente desde un componente standalone raíz y un objeto opcional `ApplicationConfig`.
- **ApplicationConfig:** Interfaz que define el arreglo raíz `providers` (de tipo `(Provider | EnvironmentProviders)[]`) pasado al arranque de la aplicación en `main.ts`.
- **NG0201:** Código de error en tiempo de ejecución del sistema de inyección de dependencias de Angular que indica que no existe ningún proveedor registrado para un token solicitado con `inject()`.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con un error real de inyección de dependencias de Angular (NG0201), que bootstrapApplication y ApplicationConfig reemplazan completamente al AppModule: sin ningún módulo central que "arrastre" providers implícitamente, cada provider debe declararse explícitamente o la aplicación falla al iniciar.**

#### LA ANALOGÍA
**Conceptos clave:** `bootstrapApplication`, ausencia de `AppModule`, `ApplicationConfig`, `NG0201`.

Antes de que existieran los standalone components (Módulo 0), toda aplicación Angular requería un `AppModule` raíz decorado con `@NgModule({ declarations: [...], imports: [...], bootstrap: [AppComponent] })`, que actuaba como el punto de entrada obligatorio de la aplicación, declarando explícitamente qué componentes pertenecían a ese módulo y qué otros módulos importaba. Con `bootstrapApplication(App, appConfig)` en `main.ts`, ese `AppModule` raíz desaparece por completo: el componente raíz se arranca directamente, y su configuración global (proveedores de routing, HTTP, animaciones, etc.) se declara en un objeto `ApplicationConfig` plano (típicamente en `app.config.ts`), sin ninguna clase de módulo de por medio.

`app.config.ts` centraliza el arreglo `providers` que anteriormente estaría distribuido entre el `AppModule` y potencialmente varios módulos de features (`imports: [RouterModule.forRoot(routes), HttpClientModule]`), reemplazándolo por funciones `provide*()` explícitas (`provideRouter(routes)`, `provideHttpClient()`), cada una responsable de configurar exactamente un aspecto concreto de la aplicación, en vez de un módulo monolítico que agrupaba configuración heterogénea bajo una única declaración `imports`.

Sin `AppModule`, tampoco existen `declarations` ni el concepto de "módulo de features" que agrupa componentes relacionados bajo un `NgModule` dedicado: cada componente standalone declara directamente, en su propio decorador `@Component({ imports: [...] })` (Módulo 0), exactamente qué otros componentes, directivas y pipes necesita, haciendo explícitas sus propias dependencias sin depender de qué módulo lo "envuelva" externamente.

**Analogía:** el `AppModule` tradicional era como un directorio telefónico central que había que consultar y mantener actualizado para saber qué partes de la aplicación existían y cómo se relacionaban entre sí; con standalone components, cada componente lleva consigo su propia lista de contactos directos, sin depender de un directorio centralizado externo.

**Código del ejemplo:**

```ts
// main.ts
bootstrapApplication(App, appConfig);

// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes), provideHttpClient()],
};
// No existe AppModule, ni declarations, ni imports de módulo.
```

**Diagrama:**

```mermaid
flowchart LR
  A[AppModule tradicional] -->|declarations + imports| B[bootstrap centralizado]
  C[bootstrapApplication] -->|ApplicationConfig plano| D[provide* explicitos, sin modulo]
```

#### CÓMO FUNCIONA
En el arranque standalone, `main.ts` invoca `bootstrapApplication(App, appConfig)` creando un inyector de entorno con los elementos de `appConfig.providers`. A partir de ahí, Angular instancia `App` y resuelve recursivamente solo las directivas, pipes y componentes listados en `@Component({ imports: [...] })`, sin cargar módulos heredados salvo que se importen explícitamente con `importProvidersFrom(...)`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás confirmar, con un error real de inyección de dependencias de Angular (`NG0201`), que `bootstrapApplication` y `ApplicationConfig` reemplazan completamente al `AppModule`: sin ningún módulo central que "arrastre" providers implícitamente, cada provider debe declararse explícitamente o la aplicación falla al iniciar.

**Conocimiento previo:** Módulo 0 de este track (standalone components); Módulo 4 (providers e inyección de dependencias).

#### Implementación paso a paso

1. Crea un proyecto standalone (`ng new demo-bootstrap --standalone --skip-git --defaults`) y abre `src/main.ts` y `src/app/app.config.ts` para comprobar que no existe ningún archivo `app.module.ts`.
2. Inyecta `HttpClient` dentro del componente raíz `App` (`private http = inject(HttpClient)`) dejando `providers: []` vacío en `app.config.ts`, ejecuta la aplicación o un test con `TestBed.createComponent(App)` y observa el error real `NG0201` indicando que falta el proveedor de `HttpClient`.
3. Añade `provideHttpClient()` en `appConfig.providers` (o en `TestBed.configureTestingModule({ providers: [provideHttpClient()] })`) y verifica que el error desaparece sin necesidad de `NgModule`.

> **Trampa común:** Confundir las dependencias de plantilla (`@Component({ imports: [RouterOutlet] })`) con los proveedores de servicios (`ApplicationConfig.providers: [provideRouter(routes)]`); omitir cualquiera de las dos produce fallos distintos (`NG8001` en plantilla vs. `NG0201` en DI).

#### Ejercicio verificable 1
Intermedio. Si inyectas `HttpClient` en un componente standalone de una aplicación recién arrancada con `bootstrapApplication(App, { providers: [] })`, ¿qué código de error de Angular lanza la inyección de dependencias en tiempo de ejecución?

<details>
<summary>Ver solución comentada</summary>

Al no existir un `AppModule` que importe `HttpClientModule` de forma implícita y estar vacío `providers`, el inyector raíz no encuentra el proveedor de `HttpClient` y lanza `NG0201`. Se resuelve añadiendo `provideHttpClient()` al arreglo `providers` de `ApplicationConfig`.

</details>

**Respuesta esperada:** NG0201

</details>

### Tema 2: Organización por feature · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- estructurar el código de una aplicación Angular por carpetas de dominio (*feature-first*) en lugar de agruparlo por capas técnicas (`components/`, `services/`);
- mantener cohesionados en una misma carpeta el componente, el servicio y el archivo `*.routes.ts` que cambian juntos;
- auditar automáticamente esa cohesión estructural mediante un script Node con `node:fs` y pruebas en Vitest.

**Problema real:** Un proyecto organiza `src/app/components/`, `src/app/services/` y `src/app/routes/`. Para añadir un filtro al módulo de entregas, el desarrollador debe abrir cuatro carpetas desconectadas, y al borrar una funcionalidad obsoleta quedan servicios huérfanos en la carpeta compartida porque nadie sabe si otra pantalla los usa.

**Modelo mental:** La arquitectura por *feature* aplica el principio de localidad del cambio: «todo lo que cambia junto debe vivir junto». Cada carpeta bajo `src/app/` representa una capacidad de negocio autocontenida (`entregas/`, `usuarios/`) con sus propios componentes, estado local y archivo `.routes.ts` cargado de forma perezosa desde las rutas principales, dejando en `shared/` únicamente utilidades verdaderamente transversales.

#### Conceptos clave
- **Arquitectura por feature (Feature-first):** Organización del código fuente agrupando artefactos heterogéneos (componentes, servicios, modelos y rutas) dentro de un directorio por dominio funcional en vez de por tipo técnico de archivo.
- **Cohesión estructural:** Grado en que los archivos necesarios para implementar y enrutar una unidad funcional residen dentro del mismo límite de directorio y evolucionan juntos.

#### CÓMO FUNCIONA

En una carpeta de *feature* standalone, `entregas.routes.ts` exporta un arreglo `Routes` propio que el `app.routes.ts` raíz carga bajo demanda con `loadChildren`. A su vez, `auditarCohesion` lee el sistema de archivos real con `readdirSync` para verificar de forma objetiva en CI o pruebas locales que ninguna carpeta de feature quedó incompleta o fragmentada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── src/app/tareas/ ─────────────┐   ← todo lo relacionado con "tareas" vive junto
│  tarea-lista.ts                │
│  tarea-detalle.ts              │
│  tareas.service.ts             │
│  tareas.routes.ts              │
└─────────────────────────────────┘
┌── src/app/usuarios/ ───────────┐
│  ...                            │
└─────────────────────────────────┘
```

```bash
mkdir -p src/app/entregas
```

```ts
// src/app/entregas/entregas.service.ts
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class EntregasService {
  entregas = signal<string[]>(['PED-001', 'PED-002']);
}
```

```ts
// scripts/verificar-cohesion.mjs
import { readdirSync } from 'node:fs';

export function auditarCohesion(rutaFeature) {
  const archivos = readdirSync(rutaFeature);
  const tieneServicio = archivos.some((f) => f.endsWith('.service.ts'));
  const tieneComponente = archivos.some((f) => f.endsWith('.component.ts'));
  const tieneRutas = archivos.some((f) => f.endsWith('.routes.ts'));
  return { tieneServicio, tieneComponente, tieneRutas, completa: tieneServicio && tieneComponente && tieneRutas };
}
```

```ts
// scripts/verificar-cohesion.spec.mjs
import { describe, it, expect } from 'vitest';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { auditarCohesion } from './verificar-cohesion.mjs';

describe('auditarCohesion (fs real, sin simulacion)', () => {
  it('una carpeta con los tres archivos relacionados esta completa', () => {
    mkdirSync('tmp-entregas', { recursive: true });
    writeFileSync('tmp-entregas/entregas.service.ts', '');
    writeFileSync('tmp-entregas/entregas-lista.component.ts', '');
    writeFileSync('tmp-entregas/entregas.routes.ts', '');

    const resultado = auditarCohesion('tmp-entregas');
    expect(resultado.completa).toBe(true);

    rmSync('tmp-entregas', { recursive: true, force: true });
  });
});
```

```bash
npx vitest run scripts/verificar-cohesion.spec.mjs
```

> **Trampa común:** Mover archivos a una carpeta `shared/` prematuramente antes de que al menos dos features independientes compartan exactamente la misma abstracción, convirtiendo `shared/` en un cajón desastre acoplado a toda la aplicación.

#### Ejercicio verificable 2
Básico. En el script `scripts/verificar-cohesion.mjs`, ¿qué devolvería `auditarCohesion` para la propiedad `completa` si dentro de `src/app/entregas/` creamos el componente y el servicio pero olvidamos crear `entregas.routes.ts`?

<details>
<summary>Ver solución comentada</summary>

`tieneServicio` y `tieneComponente` serán `true`, pero `tieneRutas` evaluará a `false` porque ningún archivo termina en `.routes.ts`. En consecuencia, `completa` devolverá `false`, evidenciando que las rutas siguen fuera de la carpeta de la feature.

</details>

**Respuesta esperada:** false

</details>

### Tema 3: Migración desde NgModules · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- ejecutar de forma incremental la migración de `NgModule`s a standalone usando `ng generate @angular/core:standalone`;
- entender los tres pasos del esquema oficial: convertir componentes, migrar a `bootstrapApplication`/`provideRouter` y eliminar módulos vacíos;
- diagnosticar el error de compilación de plantilla `NG8001` cuando un componente convertido a standalone omite declarar otro componente hijo en su arreglo `imports`.

**Problema real:** Un proyecto grande con veinte `NgModule`s intenta reescribir toda su arquitectura a mano en una sola rama. Durante semanas no compila, y al convertir un componente a `standalone: true` deja de reconocer `<app-badge>` en su HTML porque antes lo heredaba del módulo padre sin que nadie lo notara.

**Modelo mental:** La migración a standalone es una transición controlada en tres fases donde módulos y componentes standalone conviven sin romper la aplicación. Al sacar un componente de un `NgModule`, pierde la visibilidad automática de sus vecinos en `declarations` y pasa a ser autosuficiente: todo selector que aparezca en su `template` debe figurar en su propio `@Component({ imports: [...] })`, o el compilador te avisará de inmediato con `NG8001`.

#### Conceptos clave
- **ng generate @angular/core:standalone:** Esquema (*schematic*) oficial del CLI de Angular que automatiza en pasos secuenciales la conversión de componentes/directivas/pipes a standalone, la limpieza de `NgModule`s innecesarios y el cambio a `bootstrapApplication`.
- **NG8001:** Error del compilador de plantillas de Angular (`'selector' is not a known element`) emitido cuando una etiqueta HTML personalizada en un template no coincide con ningún componente ni directiva en el ámbito de compilación del componente.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás aplicar el esquema oficial ng generate @angular/core:standalone y confirmar, con un error real de plantilla del compilador de Angular (NG8001, "is not a known element"), por qué una migración incompleta —donde un componente se convierte a standalone pero olvida declarar una dependencia en su propio imports— produce un fallo real y diagnosticable, no un comportamiento silencioso.**

#### LA ANALOGÍA
**Conceptos clave:** conversión gradual, `ng generate @angular/core:standalone`, compatibilidad durante la transición, `NG8001`.

Migrar un proyecto existente basado en NgModules hacia standalone components es un proceso incremental, no un "big bang" que deba completarse de una sola vez: el primer paso consiste en convertir cada componente declarado en un `NgModule` a `standalone: true`, moviendo sus dependencias desde el arreglo `imports` del módulo contenedor hacia el propio decorador `@Component` de cada componente individual, un cambio que puede hacerse componente por componente mientras el resto de la aplicación sigue usando NgModules normalmente (Angular soporta la coexistencia de componentes standalone y basados en módulos durante la transición).

El segundo paso reemplaza `RouterModule.forRoot(routes)` (la configuración tradicional de routing dentro de un `NgModule`) por `provideRouter(routes)` dentro de `bootstrapApplication`, moviendo la configuración de rutas desde el sistema de módulos hacia el sistema de providers standalone (Módulo 4). El tercer paso, una vez que todos los componentes de un `NgModule` ya son standalone y ya no queda ningún `declarations` con contenido real, elimina ese `NgModule` ahora vacío por completo, dado que ya no cumple ninguna función.

El CLI de Angular incluye `ng generate @angular/core:standalone`, un esquema de migración automática (Módulo 12) que analiza el proyecto existente y aplica gran parte de estos tres pasos automáticamente, reduciendo significativamente el trabajo manual necesario para una migración completa, aunque revisar manualmente el resultado sigue siendo necesario para casos especiales que el esquema automático no cubre perfectamente.

**Analogía:** migrar de NgModules a standalone es como remodelar una casa habitada habitación por habitación en vez de demoler la casa entera y reconstruirla de cero: cada habitación (componente) se puede actualizar de forma independiente mientras el resto de la casa sigue siendo habitable y funcional durante todo el proceso.

**Diagrama:**

```mermaid
flowchart TD
  A["Paso 1: NgModule -> standalone: true (mover imports al componente)"] --> B["Paso 2: RouterModule.forRoot -> provideRouter(routes)"]
  B --> C["Paso 3: eliminar el NgModule ya vacio"]
  C --> D["Automatizacion: ng generate @angular/core:standalone"]
```

#### CÓMO FUNCIONA
Un componente standalone puede importarse dentro de un `NgModule` existente (`imports: [TarjetaComponent]`) mientras dura la transición, y viceversa: un componente standalone puede importar un `NgModule` heredado que aún no hayas migrado. Al ejecutar `ng generate @angular/core:standalone` en sus tres modos sucesivos, Angular reescribe los decoradores, actualiza las rutas y borra los módulos sin miembros.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
npx ng generate module legacy --routing=false
npx ng generate component legacy/tarjeta --module=legacy
```

```bash
npx ng generate @angular/core:standalone
```

```ts
// src/app/legacy/badge.component.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-badge',
  template: `<span class="badge">Nuevo</span>`,
})
export class BadgeComponent {}
```

```ts
// src/app/legacy/tarjeta.component.ts (tras una migracion INCOMPLETA)
import { Component } from '@angular/core';

@Component({
  selector: 'app-tarjeta',
  standalone: true,
  imports: [], // migracion incompleta: falta declarar lo que el template usa
  template: `<app-badge></app-badge>`, // <app-badge> no esta declarado en imports
})
export class TarjetaComponent {}
```

```ts
// src/app/legacy/tarjeta.component.spec.ts
import { TestBed } from '@angular/core/testing';
import { TarjetaComponent } from './tarjeta.component';

describe('Migracion NgModule -> standalone', () => {
  it('la tarjeta migrada renderiza su badge', () => {
    const fixture = TestBed.createComponent(TarjetaComponent);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nuevo');
  });
});
```

**Trampa común:** Ejecutar solo el primer paso de `ng generate @angular/core:standalone` y olvidar correr el esquema para eliminar los `NgModule`s vacíos y pasar a `bootstrapApplication`, dejando una arquitectura híbrida indefinida con archivos muertos.

#### Ejercicio verificable 3
Intermedio. En `src/app/legacy/tarjeta.component.ts`, `TarjetaComponent` usa `<app-badge></app-badge>` en su template con `imports: []`. ¿Qué código de error del compilador de Angular se produce al compilar o correr el test antes de añadir `BadgeComponent` a `imports`?

<details>
<summary>Ver solución comentada</summary>

El compilador de plantillas de Angular reporta `NG8001` (`'app-badge' is not a known element`) porque en componentes standalone cada etiqueta personalizada debe estar declarada en el arreglo `imports` del propio componente (en este caso, `imports: [BadgeComponent]`).

</details>

**Respuesta esperada:** NG8001

</details>

### Tema 4: Librerías y monorepos con Angular CLI: un workspace, varias aplicaciones y código compartido · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- crear un workspace multi-proyecto con `ng new --no-create-application` que albergue librerías y varias aplicaciones Angular;
- controlar la frontera pública de una librería mediante su punto de entrada `public-api.ts`;
- compilar una librería (`ng build rutas-ui`) y consumirla desde una aplicación mediante su nombre de paquete mapeado en `tsconfig`.

**Problema real:** Dos aplicaciones de la empresa (`panel` interno y `portal` de clientes) copian y pegan el mismo componente de tarjeta de envío. Meses después cambia la regla de formato de guías (`ENV-42`), se actualiza solo en `panel`, y el `portal` queda mostrando códigos inconsistentes en producción.

**Modelo mental:** Un monorepo de Angular CLI actúa como un taller con estantes internos: debajo de `projects/` conviven librerías reutilizables (`rutas-ui`) y aplicaciones consumidoras (`panel`, `portal`). El archivo `public-api.ts` es el mostrador oficial de cada librería: las aplicaciones solo pueden importar lo que esté exportado allí (`import { TarjetaEnvio } from 'rutas-ui'`), nunca hurgando en rutas relativas hacia archivos privados dentro de `lib/`.

#### Conceptos clave
- **public-api.ts (Barrel de librería):** Punto de entrada público declarado en `ng-package.json` que reexporta exclusivamente los símbolos que forman la API pública compilada de una librería Angular.
- **Workspace multi-proyecto (`--no-create-application`):** Configuración de `angular.json` generada sin aplicación raíz inicial para alojar múltiples librerías y aplicaciones bajo `projects/` compartiendo `package.json` y versión de Angular.

#### CÓMO FUNCIONA
```mermaid
flowchart TB
    subgraph WS["workspace rutaflow-ws"]
      L["projects/rutas-ui<br/>librería"]
      P["projects/panel<br/>aplicación"]
      C["projects/portal<br/>aplicación"]
    end
    L -->|"public-api.ts"| P
    L -->|"public-api.ts"| C
```

Cuando ejecutas `ng generate library rutas-ui --prefix rf`, Angular CLI crea la librería con `ng-packagr`, registra el prefijo de selectores `rf` y añade el mapeo de rutas en `tsconfig.json`. Al compilarla con `ng build rutas-ui`, `ng-packagr` empaqueta únicamente los símbolos expuestos en `public-api.ts` dentro de `dist/rutas-ui`, dejándola lista para ser importada por `panel` y `portal` como si fuera un paquete externo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```ts
import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'rf-tarjeta-envio',
  template: `<article><strong>{{ codigoFormateado() }}</strong> · {{ estado() }}</article>`,
})
export class TarjetaEnvio {
  readonly codigo = input.required<string>();
  readonly estado = input('CREADO');
  // Regla compartida: un solo lugar para el formato del código.
  readonly codigoFormateado = computed(() => this.codigo().toUpperCase().replace(/^ENV(\d+)$/, 'ENV-$1'));
}
```

```ts
// Solo lo exportado aquí es parte de la API pública de la librería.
export * from './lib/tarjeta-envio';
```

```ts
import { Component } from '@angular/core';
import { TarjetaEnvio } from 'rutas-ui'; // se importa como un paquete

@Component({
  selector: 'app-root',
  imports: [TarjetaEnvio],
  template: `<rf-tarjeta-envio codigo="env42" estado="EN_RUTA" />`,
})
export class App {}
```

```bash
ng new rutaflow-ws --no-create-application
cd rutaflow-ws
ng generate library rutas-ui --prefix rf
ng generate application panel
ng generate application portal
ng build rutas-ui
ng serve panel
```

```text
ng build rutas-ui termina con «Built rutas-ui» y crea dist/rutas-ui.
ng serve panel muestra «ENV-42 · EN_RUTA» en http://localhost:4200.
```

**Trampa común:** Modificar `TarjetaEnvio` en `projects/rutas-ui` y ver que `panel` sigue renderizando la versión vieja o falla al construir porque olvidaste correr `ng build rutas-ui` (o mantener `ng build rutas-ui --watch` en otra terminal) para actualizar `dist/rutas-ui`.

#### Ejercicio verificable 4
Básico. En un workspace Angular con la librería `rutas-ui`, ¿en qué archivo de la librería debes reexportar `TarjetaEnvio` para que las aplicaciones `panel` y `portal` puedan importarlo desde `'rutas-ui'`?

<details>
<summary>Ver solución comentada</summary>

`public-api.ts` define la frontera oficial de la librería. Todo componente, servicio o tipo que deba ser visible para las aplicaciones consumidoras debe reexportarse desde `public-api.ts` (`export * from './lib/tarjeta-envio';`).

</details>

**Respuesta esperada:** public-api.ts

</details>

### Tema 5: Microfrontends con criterio: Native Federation y cuándo no usarlos · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- conectar una aplicación *host* con una aplicación *remote* independiente en tiempo de ejecución mediante `@angular-architects/native-federation` y `loadRemoteModule`;
- configurar dependencias compartidas (`shareAll` con `singleton: true`) para no descargar dos copias de Angular y RxJS en el navegador;
- evaluar cuándo un monorepo con librerías compartidas resuelve mejor el problema y cuándo el despliegue independiente justifica un microfrontend.

**Problema real:** Un equipo pequeño de cuatro personas divide su aplicación en cinco microfrontends por moda arquitectónica. Pronto descubre que un cambio en un botón compartido exige desplegar y versionar cinco repositorios, coordinar pruebas de integración entre puertos y lidiar con desajustes de versión de Angular en tiempo de ejecución.

**Modelo mental:** A diferencia de una librería de monorepo (que se une al compilar antes del despliegue), Native Federation une aplicaciones distintas **en tiempo de ejecución** dentro del navegador: el *host* consulta `federation.manifest.json`, descarga `remoteEntry.json` del servidor remoto y carga perezosamente su componente mediante `loadRemoteModule`. El precio de esa independencia de despliegue es mayor complejidad operativa, por lo que solo compensa cuando distintos equipos necesitan desplegar a ritmos independientes.

#### Conceptos clave
- **Native Federation (`loadRemoteModule`):** Implementación agnóstica del bundler basada en ES Modules e Import Maps que permite cargar en runtime módulos expuestos por otra aplicación Angular desplegada por separado.
- **Dependencias compartidas (`singleton: true`):** Configuración en `withNativeFederation` (`shared: shareAll({ singleton: true, ... })`) que garantiza una única instancia compartida en memoria del navegador para paquetes críticos como `@angular/core` y `rxjs`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    H["Host: panel<br/>localhost:4200"] -->|"loadRemoteModule"| E["remoteEntry.json<br/>facturación :4201"]
    E --> F["FacturasPagina"]
    H -. "Angular y RxJS compartidos" .- F
```

El proyecto remoto (`facturacion` en `:4201`) declara en su configuración `exposes: { './Pagina': './src/app/facturas-pagina.ts' }` y genera un manifiesto `remoteEntry.json`. El proyecto host (`panel` en `:4200`) lee `federation.manifest.json` y, solo cuando el usuario navega a `/facturas`, descarga el chunk remoto reutilizando las instancias de Angular y RxJS ya cargadas por el host.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
const { withNativeFederation, shareAll } = require('@angular-architects/native-federation/config');

module.exports = withNativeFederation({
  name: 'facturacion',
  exposes: {
    './Pagina': './src/app/facturas-pagina.ts', // lo único que ve el host
  },
  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },
});
```

```ts
import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';

export const routes: Routes = [
  {
    path: 'facturas',
    // Se descarga en tiempo de ejecución desde el despliegue de facturación.
    loadComponent: () => loadRemoteModule('facturacion', './Pagina').then((m) => m.FacturasPagina),
  },
];
```

```bash
ng add @angular-architects/native-federation --project facturacion --port 4201 --type remote
ng add @angular-architects/native-federation --project panel --port 4200 --type dynamic-host
# registra el remoto en panel/public/federation.manifest.json:
#   { "facturacion": "http://localhost:4201/remoteEntry.json" }
ng serve facturacion   # terminal 1
ng serve panel         # terminal 2
```

```text
Al abrir http://localhost:4200/facturas, la pestaña Network muestra la descarga de remoteEntry.json desde el **puerto** 4201 (número que identifica un servicio en la máquina) y luego la página de facturas.
Si cambias el texto de la página en el remoto y recargas, el panel muestra el cambio sin recompilar el panel.
```

**Trampa común:** Olvidar registrar la URL del remoto en `panel/public/federation.manifest.json` o intentar cargar un archivo interno del remoto no declarado bajo `exposes`, lo que provoca un fallo en tiempo de ejecución al navegar a `/facturas`.

#### Ejercicio verificable 5
Intermedio. En la configuración del host `panel`, ¿qué función de `@angular-architects/native-federation` colocas dentro de `loadComponent` en `routes` para descargar en tiempo de ejecución `./Pagina` desde el remoto `'facturacion'`?

<details>
<summary>Ver solución comentada</summary>

`loadRemoteModule('facturacion', './Pagina')` resuelve dinámicamente el manifiesto del remoto y devuelve la promesa del módulo expuesto, del cual se extrae `m.FacturasPagina` para que el router de Angular lo renderice de forma perezosa.

</details>

**Respuesta esperada:** loadRemoteModule

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Bootstrap sin NgModules**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Standalone components y arquitectura sin NgModules** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un componente con `ChangeDetectionStrategy.OnPush` muta `this.lista.push(nuevo)` sin crear una nueva referencia ni usar `signal`. ¿Por qué la vista no se actualiza?

#### Procedimiento recomendado antes de programar (Standalone components y arquitectura sin NgModules)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Standalone components y arquitectura sin NgModules** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Standalone components y arquitectura sin NgModules** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Standalone components y arquitectura sin NgModules** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Standalone components y arquitectura sin NgModules** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Angular moderno, los componentes *standalone* usan Signals (`signal`, `computed`, `effect`) o RxJS con flujo unidireccional, inyección de dependencias mediante `inject()` y detección de cambios granular sin mutaciones ocultas.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta `ng test` / prueba unitaria verificando que las señales actualicen la vista y no queden suscripciones abiertas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Standalone components y arquitectura sin NgModules** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Standalone components y arquitectura sin NgModules** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/angular/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/angular/9).
