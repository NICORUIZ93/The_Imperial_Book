# Módulo 0: Fundamentos y Angular CLI

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **angular** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Fundamentos y Angular CLI**, comprobando su comportamiento con pruebas reproducibles.

## Antes de comenzar (sin requisitos ocultos)

- Instala **Node.js LTS** (`node -v`), **npm** y **Visual Studio Code**.
- Conviene tener nociones básicas de HTML, CSS y TypeScript (o JavaScript moderno).
- En la Capa 2 del Tema 1 crearemos juntos tu proyecto Angular moderno dentro de `~/labs/angular/aurora-angular` usando `npx -p @angular/cli@21 ng new`.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **El CLI ya no genera NgModules**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Fundamentos y Angular CLI**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Angular organiza la aplicación mediante un árbol de componentes *standalone*, **inyección de dependencias jerárquica** y reactividad explícita basada en **Signals** y RxJS. La detección de cambios actualiza el DOM de forma granular cuando cambian las señales leídas en la plantilla, evitando ciclos innecesarios si mantienes el estado predecible e inmutable. En este módulo aplicas exactamente ese principio al trabajar con **Fundamentos y Angular CLI**.

**Ficha conceptual (las 5 preguntas clave para Fundamentos y Angular CLI):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Fundamentos y Angular CLI** dentro de `angular`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Fundamentos y Angular CLI** en proyectos de angular. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `angular`. |
| **Por qué se aplica aquí** | Porque dominar **Fundamentos y Angular CLI** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Fundamentos y Angular CLI**. |


### Tema 1: El CLI ya no genera NgModules · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- verificar en tu equipo Node.js LTS, npm y Angular CLI sin errores;
- distinguir entre un arranque moderno `standalone` (`bootstrapApplication`) y una estructura legacy basada en `NgModule`;
- localizar dónde se registran los proveedores globales y la ruta raíz en un proyecto recién creado.

**Conceptos clave:** `standalone`, `NgModule`, `bootstrapApplication`, `ApplicationConfig`, `Angular CLI`

**Problema real:** Un desarrollador nuevo descarga Angular por primera vez, sigue un tutorial antiguo de YouTube que habla de `app.module.ts` y pasa horas creyendo que su instalación falló porque ese archivo no existe en su proyecto recién creado.

**Modelo mental:** Antes, cada pieza de Angular tenía que registrarse en una recepción central (`AppModule`) antes de poder entrar al edificio. Hoy, cada componente `standalone` lleva su propia credencial de acceso y declara directamente qué necesita para funcionar.

#### Conceptos clave
- **standalone:** Componente, directiva o pipe que declara sus propias dependencias en `imports` sin pertenecer a ningún `NgModule`.
- **bootstrapApplication:** Función de arranque en `src/main.ts` que monta el componente raíz junto con su `ApplicationConfig`.

#### CÓMO FUNCIONA

Cuando ejecutas `ng new`, Angular CLI construye un árbol mínimo de archivos pensado para empezar sin ceremonia. El punto de entrada `src/main.ts` llama a `bootstrapApplication(App, appConfig)`.

Dentro de `src/app/app.config.ts` viven los proveedores globales (`provideRouter`, `provideHttpClient`). Dentro de `src/app/app.ts` vive el componente raíz que renderiza la interfaz inicial.

```mermaid
flowchart LR
  A["index.html (&lt;app-root&gt;)"] --> B["src/main.ts (bootstrapApplication)"]
  B --> C["src/app/app.config.ts (providers)"]
  B --> D["src/app/app.ts (componente raíz standalone)"]
```

> **Trampa común:** No mezcles guías de Angular 14–16 con proyectos nuevos de Angular 20/21+. Si encuentras `NgModule`, `BrowserModule` o `@NgModule({ declarations })` en tutoriales externos, verifica si el proyecto realmente los usa antes de copiar código.

#### Problema resuelto 1.1
Necesitas confirmar qué versión de Node.js y Angular CLI tienes instalada y revisar la estructura inicial de un proyecto standalone sin instalar librerías todavía.

**Razonamiento:** Comprobar primero las versiones evita incompatibilidades de TypeScript o Node; usar `--skip-install` permite inspeccionar el esqueleto generado en segundos.

```bash
node -v
npx -p @angular/cli@21 ng new aurora-angular --standalone --style=scss --routing --skip-git --defaults --skip-install
```

```text
v24.18.0
CREATE aurora-angular/package.json
CREATE aurora-angular/angular.json
CREATE aurora-angular/src/main.ts
CREATE aurora-angular/src/app/app.config.ts
CREATE aurora-angular/src/app/app.ts
```

#### Checkpoint 1.1
¿En qué archivo de un proyecto Angular moderno registras `provideRouter(routes)` para que esté disponible en toda la aplicación?

Respuesta: En `src/app/app.config.ts`, dentro del arreglo `providers` de `appConfig`.

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Node.js 22 LTS, npm y Angular CLI (@angular/cli)** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id OpenJS.NodeJS.LTS Git.Git && npm install -g @angular/cli` |
| **macOS** (Terminal + Homebrew) | `brew install node git && npm install -g @angular/cli` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y nodejs npm git && npm install -g @angular/cli` |

**Verificación rápida en tu terminal:**
```bash
node -v && npx ng version
```

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Angular Signals y Change Detection Granular](/visuals/temas/angular/signals-change-detection-lab.html)

[Laboratorio visual interactivo: Maquetación CSS (Box Model, Flexbox y CSS Grid)](/visuals/temas/frontend/maquetacion-css-lab.html)

#### Maquetación moderna y buenas prácticas en Angular
- **Componentes standalone y encapsulación limpia:** define estilos con `:host`, variables CSS de diseño (*design tokens*), `display: grid`/`flex` responsive y evita selectores profundos que acoplen componentes hijos.
- **Accesibilidad desde la plantilla:** usa etiquetas `<label for>`, atributos ARIA solo cuando el HTML nativo no baste y gestión explícita de foco al abrir diálogos o cambiar de ruta.

#### Vista previa visual: Interpolación `{{ }}` y Property Binding `[disabled]`

Así luce en pantalla un componente Angular `standalone` básico enlazando datos del componente con su plantilla HTML:

```preview
<style>
  .card { max-width: 340px; background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 14px; }
  .head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
  .pill { font-size: 11px; padding: 2px 8px; border-radius: 99px; background: var(--accent); color: #fff; }
  button { margin-top: 8px; padding: 6px 12px; border-radius: 6px; border: 0; background: var(--accent); color: #fff; cursor: pointer; font-weight: 600; }
  button:disabled { opacity: .45; cursor: not-allowed; }
</style>
<section class="card">
  <div class="head">
    <strong id="titulo"></strong>
    <span class="pill" id="estado"></span>
  </div>
  <p style="margin:0;font-size:13px">Destino: <strong id="destino"></strong></p>
  <button id="btn">Marcar como entregado</button>
</section>
<script>
  // Equivalente visual de @Component standalone con {{ titulo }} y [disabled]="entregado"
  let entregado = false;
  const titulo = 'Guía RF-4471', destino = 'Bogotá · Zona Norte';
  const btn = document.getElementById('btn'), estado = document.getElementById('estado');
  document.getElementById('titulo').textContent = titulo;
  document.getElementById('destino').textContent = destino;
  function sync() {
    estado.textContent = entregado ? 'Entregado' : 'En tránsito';
    btn.disabled = entregado;
    btn.textContent = entregado ? '✓ Entregado' : 'Marcar como entregado';
  }
  btn.onclick = () => { entregado = true; sync(); };
  sync();
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 0 — Crea tu proyecto Angular moderno en tu carpeta viva (solo la primera vez)

```bash
node -v && npm -v
mkdir -p ~/labs/angular && cd ~/labs/angular
npx -p @angular/cli@21 ng new aurora-angular --standalone --style=scss --routing --skip-git --defaults
cd aurora-angular
```

**Verificación:** Ya cuentas con `src/main.ts`, `src/app/app.config.ts` y `src/app/app.ts` dentro de `~/labs/angular/aurora-angular` (sin `app.module.ts` heredado).

#### Paso 1 · Verifica tu entorno
Ejecuta `node -v` y `npm -v` en tu terminal para confirmar Node.js LTS (20+ o 24 LTS) y npm disponibles.

#### Paso 2 · Crea un componente standalone mínimo
Revisa cómo luce un componente Angular moderno de una sola pieza:

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-bienvenida',
  template: `<h1>Hola, {{ nombre() }}</h1>`,
})
export class BienvenidaComponent {
  readonly nombre = signal('Academia');
}
```

#### Resumen
- Los proyectos modernos arrancan con `bootstrapApplication` en `src/main.ts` y `ApplicationConfig` en `src/app/app.config.ts`.
- Cada componente declara sus propias dependencias en `imports` sin necesitar `NgModule`.

#### Ejercicio verificable 1
Básico. En un proyecto Angular moderno creado por defecto, ¿cómo se llama la función invocada en `src/main.ts` para iniciar la aplicación?

<details>
<summary>Ver solución comentada</summary>

`bootstrapApplication` recibe el componente raíz (`App`) y el objeto `appConfig` exportado desde `src/app/app.config.ts`, eliminando la necesidad de un `AppModule` central.

</details>

**Respuesta esperada:** bootstrapApplication

</details>

### Tema 2: Interpolación y property binding · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- diferenciar cuándo usar interpolación `{{ valor }}` frente a enlace de propiedad `[propiedad]="valor"`;
- evitar errores silenciosos al enlazar atributos booleanos como `disabled` o rutas en `src`;
- construir plantillas seguras donde Angular escapa contenido textual automáticamente.

**Conceptos clave:** `interpolación`, `property binding`, `event binding`, `XSS`

**Problema real:** Un formulario de envío tiene `[disabled]` mal escrito como `disabled="{{ bloqueado }}"`. Como `"false"` como texto sigue siendo una cadena no vacía (truthy), el botón queda bloqueado permanentemente aunque `bloqueado` sea `false`.

**Modelo mental:** La interpolación `{{ }}` convierte cualquier dato en texto impreso en una etiqueta de papel. El property binding `[ ]` conecta directamente un cable eléctrico con la propiedad real (booleano, número u objeto) del elemento HTML.

#### Conceptos clave
- **property binding:** Sintaxis `[propiedad]="expresión"` que asigna el valor tipado de una expresión TypeScript directamente a una propiedad del DOM o de un componente hijo.

#### CÓMO FUNCIONA

Angular distingue tres direcciones de datos en la plantilla:
1. Del código a la vista como texto: `{{ titulo }}`.
2. Del código a una propiedad DOM o input de componente preservando el tipo: `[disabled]="esInvalido"`.
3. De la vista al código ante una acción del usuario: `(click)="guardar()"`.

```mermaid
flowchart LR
  T["Clase TypeScript (estado / signal)"] -->|"{{ texto }}"| H["Texto seguro en DOM"]
  T -->|"[propiedad]"| D["Propiedad tipada del elemento"]
  D -->|"(evento)"| T
```

> **Trampa común:** Nunca concatenes HTML crudo dentro de `[innerHTML]` usando entradas del usuario. Si solo quieres mostrar texto, `{{ valor }}` escapa etiquetas peligrosas automáticamente.

#### Problema resuelto 2.1
Tienes un botón de pago que debe deshabilitarse mientras `enviando` sea `true` y mostrar cuántas unidades hay en el carrito.

**Razonamiento:** La etiqueta visible necesita texto interpolado (`{{ unidades }}`), mientras que el estado deshabilitado necesita un booleano real (`[disabled]="enviando"`).

```html
<button type="button" [disabled]="enviando" (click)="pagar()">
  Pagar ({{ unidades }} artículos)
</button>
```

#### Checkpoint 2.1
¿Por qué `<img src="{{ avatarUrl }}">` funciona pero `<button disabled="{{ cargando }}">` falla cuando `cargando` es `false`?

Respuesta: Porque la interpolación siempre produce un `string`; en HTML, la presencia del atributo `disabled="false"` sigue deshabilitando el botón, mientras que `[disabled]="cargando"` asigna el booleano `false` al DOM.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Enlaza propiedad, texto y evento en una plantilla
Prueba esta plantilla mínima en un componente standalone:

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-contador-seguro',
  template: `
    <p>Intentos: {{ intentos() }}</p>
    <button type="button" [disabled]="bloqueado()" (click)="incrementar()">Sumar</button>
  `,
})
export class ContadorSeguroComponent {
  readonly intentos = signal(0);
  readonly bloqueado = signal(false);

  incrementar(): void {
    this.intentos.update(v => v + 1);
  }
}
```

#### Ejercicio verificable 2
Básico. ¿Qué sintaxis de enlace en Angular pasa un booleano real a la propiedad `disabled` de un botón?

<details>
<summary>Ver solución comentada</summary>

`[disabled]="expresion"` usa corchetes (*property binding*) para pasar el valor booleano evaluado directamente a la propiedad DOM `disabled` del botón.

</details>

**Respuesta esperada:** [disabled]

</details>

### Tema 3: TypeScript a fondo: unknown, any, never y utility types · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- sustituir `any` por `unknown` con *type guards* al leer respuestas JSON externas;
- usar `never` para garantizar comprobaciones exhaustivas en uniones discriminadas;
- derivar variantes seguras de modelos de dominio usando `Pick`, `Omit`, `Partial` y `Readonly`.

**Conceptos clave:** `unknown`, `any`, `never`, `utility types`, `narrowing`

**Problema real:** Un servicio usa `any` para leer la respuesta de una API de pagos. Al cambiar `total` por `amountCents` en el backend, Angular compila sin errores y la aplicación muestra `NaN` en producción.

**Modelo mental:** `any` es apagar el detector de metales del aeropuerto: deja pasar todo sin revisar. `unknown` es una caja cerrada que te obliga a inspeccionar qué hay dentro antes de usar su contenido.

#### Conceptos clave
- **unknown:** Tipo superior seguro en TypeScript que admite cualquier valor pero impide operar sobre él hasta estrechar su tipo (*narrowing*).

#### CÓMO FUNCIONA

En aplicaciones Angular con `strict: true` (el estándar moderno), `unknown` fuerza contratos claros en la frontera HTTP o `localStorage`, mientras que `never` detecta casos olvidados en tiempo de compilación:

```ts
type EstadoPedido =
  | { tipo: 'borrador' }
  | { tipo: 'pagado'; referencia: string };

function etiquetaEstado(estado: EstadoPedido): string {
  switch (estado.tipo) {
    case 'borrador':
      return 'Pendiente';
    case 'pagado':
      return `Pagado (${estado.referencia})`;
    default: {
      const exhaustivo: never = estado;
      return exhaustivo;
    }
  }
}
```

**Trampa común:** Evita `any` como atajo cuando el compilador se queja en una suscripción o evento; usa `unknown` en entradas externas y `Partial<T>` o `Pick<T, K>` para formularios de actualización.

#### Checkpoint 3.1
Si añades `{ tipo: 'cancelado' }` a `EstadoPedido` sin agregar su `case` en `etiquetaEstado`, ¿qué ocurre al compilar?

Respuesta: TypeScript falla en la asignación `const exhaustivo: never = estado;` avisando que falta manejar la variante `'cancelado'`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Crea un modelo derivado con Utility Types
```ts
export interface Usuario {
  readonly id: string;
  nombre: string;
  correo: string;
  passwordHash: string;
}

export type UsuarioPublico = Omit<Usuario, 'passwordHash'>;
export type ActualizarPerfil = Partial<Pick<Usuario, 'nombre' | 'correo'>>;
```

#### Ejercicio verificable 3
Intermedio. ¿Qué utility type de TypeScript crea un nuevo tipo excluyendo propiedades sensibles como `passwordHash` de `Usuario`?

<details>
<summary>Ver solución comentada</summary>

`Omit<Usuario, 'passwordHash'>` construye un tipo nuevo con todas las propiedades de `Usuario` excepto las indicadas en el segundo parámetro.

</details>

**Respuesta esperada:** Omit

</details>

### Tema 4: Compilador AOT frente a JIT · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar qué compila AOT durante `ng build` y por qué el navegador no descarga el compilador completo;
- interpretar errores de plantilla en compilación (propiedades inexistentes, tipos incompatibles en `@Input` / `input()`);
- comprender el impacto directo en tamaño de paquete y arranque inicial (*Time to Interactive*).

**Conceptos clave:** `AOT`, `JIT`, `tree-shaking`, `ng build`

**Problema real:** Una plantilla llama a `{{ usuario.nombree }}` con un error de escritura. Sin verificación estática de plantillas, el fallo solo se vería al abrir esa pantalla exacta en producción; con AOT y verificación estricta, el build falla de inmediato antes de desplegar.

**Modelo mental:** JIT es enviar la receta y todos los utensilios de cocina al cliente para que cocine al llegar a casa. AOT es preparar el plato en la cocina profesional durante el `build` y entregar solo lo listo para servir.

#### Conceptos clave
- **AOT (Ahead-of-Time):** Modo de compilación por defecto en Angular que traduce plantillas HTML y decoradores a instrucciones JavaScript antes de distribuir el bundle al navegador.

#### CÓMO FUNCIONA

```mermaid
flowchart LR
  S["Plantilla HTML + TS"] --> C["ng build (Compilador AOT)"]
  C --> V["Verifica tipos en HTML"]
  C --> T["Tree-shaking (quita código no usado)"]
  T --> D["dist/ optimizado sin compilador JIT"]
```

**Trampa común:** Marcar métodos usados desde el HTML como `private` rompe la compilación AOT estricta; usa `protected` para miembros exclusivos de la plantilla o `readonly` para signals públicos de lectura.

#### Checkpoint 4.1
¿Cuál es la principal ventaja en el navegador de usuario al compilar con AOT en `ng build`?

Respuesta: El navegador descarga código ya compilado y optimizado sin incluir el compilador de plantillas en el bundle, reduciendo el tamaño y detectando errores de plantilla en el build.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Comprueba el bundle AOT generado
Ejecuta `npm run build` en la carpeta `web/` del proyecto y observa los chunks iniciales y perezosos (`lazy chunks`) generados en `dist/`.

#### Resumen
- `standalone` y `bootstrapApplication` eliminan la ceremonia innecesaria al arrancar Angular.
- `[propiedad]` respeta tipos reales; `{{ }}` siempre produce texto seguro.
- `unknown` + `never` protegen la frontera de datos y `AOT` valida tus plantillas antes de desplegar.

#### Ejercicio verificable 4
Intermedio. ¿Cómo se llama el modo de compilación por defecto de Angular CLI que compila las plantillas durante `ng build` antes de llegar al navegador?

<details>
<summary>Ver solución comentada</summary>

AOT (*Ahead-of-Time*) compila plantillas y metadatos durante el build de producción, reduciendo el peso enviado al navegador y validando tipos dentro del HTML.

</details>

**Respuesta esperada:** AOT

#### En el trabajo
En equipos profesionales, la combinación de proyectos `standalone`, `strictTemplates: true` y verificación AOT en CI bloquea errores tipográficos en HTML y regresiones de contratos TypeScript en cada pull request antes de llegar a staging.

</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Al terminar este módulo debes poder crear un componente standalone desde cero, diferenciar `{{ }}` de `[propiedad]`, proteger entradas externas con `unknown` y verificar el bundle compilado con AOT sin errores.

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **El CLI ya no genera NgModules**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Fundamentos y Angular CLI** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
En una plantilla `@for (item of items; track $index)` eliminas el primer elemento y el estado interno de los hijos queda desfasado. ¿Por qué debes usar `track item.id` en lugar de `$index`?

#### Procedimiento recomendado antes de programar (Fundamentos y Angular CLI)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Fundamentos y Angular CLI** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Fundamentos y Angular CLI** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Fundamentos y Angular CLI** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Fundamentos y Angular CLI** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Angular moderno, los componentes *standalone* usan Signals (`signal`, `computed`, `effect`) o RxJS con flujo unidireccional, inyección de dependencias mediante `inject()` y detección de cambios granular sin mutaciones ocultas.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta `ng test` / prueba unitaria verificando que las señales actualicen la vista y no queden suscripciones abiertas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Fundamentos y Angular CLI** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Fundamentos y Angular CLI** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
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
Continúa ahora con el [Módulo 1](/curso/angular/1).
