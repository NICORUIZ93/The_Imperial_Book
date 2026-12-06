# Módulo 0: Fundamentos y Angular CLI

> **En palabras sencillas (desde cero absoluto):** Angular es un framework completo de Google para construir aplicaciones web grandes y ordenadas con TypeScript. Si nunca lo has tocado, imagina que en lugar de comprar madera, clavos y herramientas por separado, Angular CLI te entrega una **caja de herramientas completa ya ensamblada** donde cada pieza de pantalla es un componente **standalone** autosuficiente.

## Antes de comenzar (sin requisitos ocultos)

- Instala **Node.js LTS** (`node -v`), **npm** y **Visual Studio Code**.
- Conviene tener nociones básicas de HTML, CSS y TypeScript (o JavaScript moderno).
- En la Capa 2 del Tema 1 crearemos juntos tu proyecto Angular moderno dentro de `~/labs/angular/aurora-angular` usando `npx -p @angular/cli@21 ng new`.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** dentro de una única carpeta viva: `~/labs/angular/aurora-angular`. Crearemos esta carpeta y tu entorno inicial paso a paso dentro de la Capa 2 del Tema 1; todos los módulos siguientes evolucionan sobre esta misma carpeta sin archivos fantasma.

## Aprende construyendo

### Tema 1: El CLI ya no genera NgModules · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- verificar en tu equipo Node.js LTS, npm y Angular CLI sin errores;
- distinguir entre un arranque moderno `standalone` (`bootstrapApplication`) y una estructura legacy basada en `NgModule`;
- localizar dónde se registran los proveedores globales y la ruta raíz en un proyecto recién creado.

**Conceptos clave:** `standalone`, `NgModule`, `bootstrapApplication`, `ApplicationConfig`, `Angular CLI`

> **Problema real:** Un desarrollador nuevo descarga Angular por primera vez, sigue un tutorial antiguo de YouTube que habla de `app.module.ts` y pasa horas creyendo que su instalación falló porque ese archivo no existe en su proyecto recién creado.

> **Modelo mental:** Antes, cada pieza de Angular tenía que registrarse en una recepción central (`AppModule`) antes de poder entrar al edificio. Hoy, cada componente `standalone` lleva su propia credencial de acceso y declara directamente qué necesita para funcionar.

#### Glosario del tema

**standalone**
- **Definición técnica:** Componente, directiva o pipe que declara sus propias dependencias en `imports` sin pertenecer a ningún `NgModule`.
- **En palabras sencillas:** Una pieza autosuficiente que trae su propia lista de herramientas sin depender de un archivo módulo central.
- **Dónde se rompe la comparación:** Aunque no necesites `AppModule`, la aplicación sigue teniendo una configuración común (`app.config.ts`) para servicios globales como el enrutador.
- **Ejemplo:** `@Component({ selector: 'app-saludo', standalone: true, template: '<p>Hola</p>' })` (desde Angular 19+, `standalone: true` es el valor por defecto y puede omitirse).
- **Error típico:** Crear manualmente un `app.module.ts` en proyectos modernos o intentar registrar un componente standalone dentro de `declarations: []`.

**bootstrapApplication**
- **Definición técnica:** Función de arranque en `src/main.ts` que monta el componente raíz junto con su `ApplicationConfig`.
- **En palabras sencillas:** El interruptor principal que enciende la aplicación en el navegador usando un componente inicial y su configuración.
- **Dónde se rompe la comparación:** No crea servicios por arte de magia; cualquier proveedor global debe declararse en `providers` dentro de `app.config.ts`.
- **Ejemplo:** `bootstrapApplication(App, appConfig).catch(err => console.error(err));`.
- **Error típico:** Registrar proveedores HTTP o de rutas en el componente raíz cuando deberían vivir en `app.config.ts`.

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


[Laboratorio visual interactivo: Estado inmutable, actualizaciones en cola y commits DOM](/visuals/temas/react/ciclo-render-estado.html)


> **En 60 segundos:** **Qué resuelve:** desarrollar aplicaciones web empresariales completas con arquitectura consistente, TypeScript estricto, Signals y componentes `standalone`. **Úsalo** cuando valoras estructura, formularios potentes y rendimiento predecible. **Evita** seguir tutoriales viejos con `NgModules` en proyectos nuevos.

> **Sí vs No:**
> - Sí — Usa componentes `standalone`, `signal()` / `computed()` para estado local síncrono, RxJS para flujos asíncronos complejos y `OnPush`.
> - No — Olvidar desuscribir observables manuales (`takeUntilDestroyed()` / `async` pipe) ni llamar funciones pesadas sin memoizar en plantillas.

> **Predice antes de ejecutar:** En Angular moderno (19/20/21+), ¿necesitas crear un archivo `app.module.ts` con `@NgModule` para que funcione un componente nuevo?
>
> Respuesta: **No.** Los componentes son `standalone` por defecto y el arranque global vive limpio en `bootstrapApplication` + `src/app/app.config.ts`.

> **Consejo de comunidad y producción:** **Fernando Herrera** y la comunidad de Angular en español insisten en adoptar Signals + control flow nativo (`@if`, `@for` con `track`) desde el primer proyecto: simplifican radicalmente la curva de aprendizaje. Referente en YouTube: [Fernando Herrera](https://www.youtube.com/@fernandoherrera).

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

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.


[Laboratorio visual interactivo: Angular Signals y Change Detection Granular](/visuals/temas/angular/signals-change-detection-lab.html)

[Laboratorio visual interactivo: Maquetación CSS (Box Model, Flexbox y CSS Grid)](/visuals/temas/frontend/maquetacion-css-lab.html)

#### Maquetación moderna y buenas prácticas en Angular
- **Componentes standalone y encapsulación limpia:** define estilos con `:host`, variables CSS de diseño (*design tokens*), `display: grid`/`flex` responsive y evita selectores profundos que acoplen componentes hijos.
- **Accesibilidad desde la plantilla:** usa etiquetas `<label for>`, atributos ARIA solo cuando el HTML nativo no baste y gestión explícita de foco al abrir diálogos o cambiar de ruta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: ninguno (creamos la carpeta y tu entorno inicial paso a paso en el bloque de abajo).

#### Paso 0 — Crea tu proyecto Angular moderno en tu carpeta viva (solo la primera vez)

```bash
node -v && npm -v
mkdir -p ~/labs/angular && cd ~/labs/angular
npx -p @angular/cli@21 ng new aurora-angular --standalone --style=scss --routing --skip-git --defaults
cd aurora-angular
```

> **Verificación:** Ya cuentas con `src/main.ts`, `src/app/app.config.ts` y `src/app/app.ts` dentro de `~/labs/angular/aurora-angular` (sin `app.module.ts` heredado).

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

> **Problema real:** Un formulario de envío tiene `[disabled]` mal escrito como `disabled="{{ bloqueado }}"`. Como `"false"` como texto sigue siendo una cadena no vacía (truthy), el botón queda bloqueado permanentemente aunque `bloqueado` sea `false`.

> **Modelo mental:** La interpolación `{{ }}` convierte cualquier dato en texto impreso en una etiqueta de papel. El property binding `[ ]` conecta directamente un cable eléctrico con la propiedad real (booleano, número u objeto) del elemento HTML.

#### Glosario del tema

**property binding**
- **Definición técnica:** Sintaxis `[propiedad]="expresión"` que asigna el valor tipado de una expresión TypeScript directamente a una propiedad del DOM o de un componente hijo.
- **En palabras sencillas:** Pasar el valor real (número, booleano u objeto) sin convertirlo primero en texto.
- **Dónde se rompe la comparación:** Algunos atributos HTML como `aria-label` o `colspan` no tienen propiedad equivalente con el mismo nombre y requieren el prefijo `[attr.aria-label]`.
- **Ejemplo:** `<button [disabled]="cargando()">Guardar</button>`.
- **Error típico:** Usar `disabled="{{ cargando() }}"` y esperar que `"false"` habilite el botón.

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

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Un servicio usa `any` para leer la respuesta de una API de pagos. Al cambiar `total` por `amountCents` en el backend, Angular compila sin errores y la aplicación muestra `NaN` en producción.

> **Modelo mental:** `any` es apagar el detector de metales del aeropuerto: deja pasar todo sin revisar. `unknown` es una caja cerrada que te obliga a inspeccionar qué hay dentro antes de usar su contenido.

#### Glosario del tema

**unknown**
- **Definición técnica:** Tipo superior seguro en TypeScript que admite cualquier valor pero impide operar sobre él hasta estrechar su tipo (*narrowing*).
- **En palabras sencillas:** Un contenedor temporal que dice «no sé qué llegó aquí; compruébalo antes de tocar sus propiedades».
- **Dónde se rompe la comparación:** Si haces `valor as MiTipo` sin validar en tiempo de ejecución, engañas al compilador y pierdes la seguridad real.
- **Ejemplo:** `if (typeof payload === 'object' && payload !== null && 'id' in payload) { ... }`.
- **Error típico:** Convertir `unknown` a otro tipo con `as` en vez de verificarlo con un type guard.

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

> **Trampa común:** Evita `any` como atajo cuando el compilador se queja en una suscripción o evento; usa `unknown` en entradas externas y `Partial<T>` o `Pick<T, K>` para formularios de actualización.

#### Checkpoint 3.1
Si añades `{ tipo: 'cancelado' }` a `EstadoPedido` sin agregar su `case` en `etiquetaEstado`, ¿qué ocurre al compilar?

Respuesta: TypeScript falla en la asignación `const exhaustivo: never = estado;` avisando que falta manejar la variante `'cancelado'`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Una plantilla llama a `{{ usuario.nombree }}` con un error de escritura. Sin verificación estática de plantillas, el fallo solo se vería al abrir esa pantalla exacta en producción; con AOT y verificación estricta, el build falla de inmediato antes de desplegar.

> **Modelo mental:** JIT es enviar la receta y todos los utensilios de cocina al cliente para que cocine al llegar a casa. AOT es preparar el plato en la cocina profesional durante el `build` y entregar solo lo listo para servir.

#### Glosario del tema

**AOT (Ahead-of-Time)**
- **Definición técnica:** Modo de compilación por defecto en Angular que traduce plantillas HTML y decoradores a instrucciones JavaScript antes de distribuir el bundle al navegador.
- **En palabras sencillas:** Compilar las pantallas durante la construcción del proyecto en tu máquina o CI, no en el celular del usuario.
- **Dónde se rompe la comparación:** En compilación AOT las expresiones de plantilla siguen necesitando miembros públicos o visibles para la plantilla (`protected` o `public`, nunca `private` en versiones antiguas aunque en modernas `protected` es ideal).
- **Ejemplo:** Ejecutar `ng build` genera código ya compilado en `dist/` y elimina el compilador de Angular del paquete final.
- **Error típico:** Ignorar advertencias de `strictTemplates` creyendo que solo importan los archivos `.ts`.

#### CÓMO FUNCIONA

```mermaid
flowchart LR
  S["Plantilla HTML + TS"] --> C["ng build (Compilador AOT)"]
  C --> V["Verifica tipos en HTML"]
  C --> T["Tree-shaking (quita código no usado)"]
  T --> D["dist/ optimizado sin compilador JIT"]
```

> **Trampa común:** Marcar métodos usados desde el HTML como `private` rompe la compilación AOT estricta; usa `protected` para miembros exclusivos de la plantilla o `readonly` para signals públicos de lectura.

#### Checkpoint 4.1
¿Cuál es la principal ventaja en el navegador de usuario al compilar con AOT en `ng build`?

Respuesta: El navegador descarga código ya compilado y optimizado sin incluir el compilador de plantillas en el bundle, reduciendo el tamaño y detectando errores de plantilla en el build.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Hacia dónde vamos:** En el [Módulo 1: Componentes](/curso/angular/1) continuarás dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (sin empezar en carpetas desconectadas) para avanzar hacia **Componentes, plantillas y data binding**.
