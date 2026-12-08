# Módulo 13: Change Detection y Zoneless

**Objetivo:** entender cómo decide Angular cuándo actualizar la página, reconocer OnPush (el modo por defecto en Angular 22) y Eager, saber por qué ya no se usa zone.js y arreglar una página que no se actualiza.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: componentes sin `changeDetection`, con `OnPush`, con `Eager` y con `Default`; un dato normal cambiado en `setTimeout`; los arreglos con `signal` y `markForCheck()`; `provideZonelessChangeDetection()`; y `provideZoneChangeDetection()` sin zone.js (error NG0908).

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Detección de cambios (change detection) · Básico · 15 min

#### Explicación

Cambiar un dato en la clase no cambia la página por sí solo. La **detección de cambios** (change detection) es el trabajo de Angular de revisar las plantillas, comparar cada `{{ }}` con su valor actual y escribir en la página lo que cambió. La pregunta de este capítulo es: ¿cuándo decide Angular revisar un componente?

#### Ejemplos

```animacion
a13-deteccion
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un segundo botón
paso: En `Contador`, agrega un método: `restar() { this.clics--; }`.
paso: En la plantilla, debajo de Sumar: `<button (click)="restar()">Restar</button>`.
paso: Cada clic en cualquiera de los dos botones hace que Angular revise el componente: el número sube o baja al instante.
```

### Tema 2: ChangeDetectionStrategy.OnPush · Intermedio · 20 min

#### Explicación

La **estrategia de detección de cambios** (`ChangeDetectionStrategy`) dice cuándo se revisa un componente. Con **OnPush**, Angular lo revisa solo si hubo un evento en su plantilla (un clic), si cambió un signal que su plantilla lee, si cambió uno de sus inputs o si alguien llamó `markForCheck()`. En Angular 22.3 un componente sin `changeDetection` ya se comporta así: OnPush es el modo por defecto (lo comprobamos en las pruebas).

#### Ejemplos

```animacion
a13-onpush
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Escribirlo explícito
paso: En `aviso.ts`, agrega `ChangeDetectionStrategy` al `import` de `@angular/core`.
paso: En `@Component`, debajo del `selector`: `changeDetection: ChangeDetectionStrategy.OnPush,`.
paso: Guarda y espera 2 segundos: igual que antes, sigue en «Cargando…» hasta que toques Sumar. Escribirlo o no da lo mismo en Angular 22.
```

```pasos
titulo: Ejemplo 2 · Un input también hace revisar
paso: Crea un componente `Precio` con `precio = input(0);` y la plantilla `<p>Precio: {{ precio() }}</p>`.
paso: En el padre: `p = signal(0);` y `<app-precio [precio]="p()" />`.
paso: En el padre, un botón: `<button (click)="p.set(p() + 2500)">Pan de bono</button>`.
paso: Al tocarlo, el hijo muestra «Precio: 2500»: cambió su input, así que Angular lo revisó.
```

### Tema 3: ChangeDetectionStrategy.Eager · Intermedio · 15 min

#### Explicación

Con **Eager** (ansioso), Angular revisa el componente cada vez que revisa la página, aunque ese componente no haya cambiado: es el comportamiento de las versiones anteriores a la 22. Se escribe `changeDetection: ChangeDetectionStrategy.Eager`. Revisar de más gasta trabajo, por eso en código nuevo se deja el modo por defecto y se usan signals.

#### Ejemplos

```animacion
a13-eager
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Lo que agrega ng update
paso: Al actualizar un proyecto de Angular 21 a 22, `ng update` agrega `changeDetection: ChangeDetectionStrategy.Eager` a cada componente.
paso: Lo hace para que el proyecto se siga comportando como antes y nada deje de actualizarse.
paso: Si ves esa línea en todos los componentes de un proyecto, viene de esa migración. Puedes quitarla de un componente cuando su plantilla use solo signals.
```

```pasos
titulo: Ejemplo 2 · El nombre viejo: Default
paso: En código anterior verás `changeDetection: ChangeDetectionStrategy.Default`.
paso: En Angular 22 `Default` vale lo mismo que `Eager` y está marcado como obsoleto (deprecated): se quitará en una versión futura.
paso: Compila y se comporta igual que `Eager`; en código nuevo escribe `Eager`.
```

### Tema 4: Zoneless: provideZonelessChangeDetection() · Básico · 10 min

#### Explicación

**Zoneless** (sin zona) significa que Angular funciona sin la librería **zone.js**. Desde Angular 21 es el modo por defecto, y `ng new` en 22.3 ya no instala zone.js. `provideZonelessChangeDetection()` todavía existe y se pone en `app.config.ts`, pero en un proyecto nuevo no hace falta: lo verás en proyectos que lo activaron cuando era opcional.

#### Ejemplos

```animacion
a13-zoneless
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Agregarlo no cambia nada
paso: En `app.config.ts`, agrega `provideZonelessChangeDetection` al `import` de `@angular/core`.
paso: En `providers`, una línea más: `provideZonelessChangeDetection(),`.
paso: `ng build` compila sin errores y la página se comporta exactamente igual: ya era zoneless.
```

### Tema 5: Por qué zone.js ya no hace falta · Básico · 10 min

#### Explicación

zone.js envolvía cada clic, `setTimeout` y respuesta del servidor. Tras cada uno avisaba a Angular, que revisaba toda la página por si algo había cambiado. Funcionaba, pero revisaba de más y agregaba peso a la aplicación. Con signals, eventos de plantilla y `markForCheck()`, Angular ya sabe qué componente cambió, así que el vigilante sobra.

#### Ejemplos

```animacion
a13-zonejs
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Volver a la normalidad
paso: Si pusiste `provideZoneChangeDetection()` en `app.config.ts`, la página queda en blanco con `RuntimeError: NG0908: In this configuration Angular requires Zone.js` en la consola.
paso: Borra esa línea de `providers`.
paso: Quita también `provideZoneChangeDetection` del `import`. La página vuelve a aparecer.
```

### Tema 6: El error más común: la página no se actualiza · Intermedio · 15 min

#### Explicación

Un dato normal (no signal) que se cambia dentro de un `setTimeout`, un `subscribe()` o una promesa no hace revisar el componente: el dato cambia, pero la página no. No sale ningún error, lo que lo hace difícil de encontrar. El arreglo recomendado es usar un signal; en código viejo verás `markForCheck()`.

#### Ejemplos

```animacion
a13-no-actualiza
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El arreglo con markForCheck()
paso: Agrega `ChangeDetectorRef` e `inject` al `import` de `@angular/core`.
paso: En la clase: `private cdr = inject(ChangeDetectorRef);`.
paso: Dentro del `setTimeout`, después de `this.mensaje = 'Listo';`, escribe `this.cdr.markForCheck();`.
paso: Al segundo, la página muestra «Pedido: Listo».
```

```pasos
titulo: Ejemplo 2 · Cómo reconocer el error
paso: La página no cambia, pero en la consola (F12) no hay nada rojo.
paso: Pon `console.log(this.mensaje)` dentro del `setTimeout`, justo después de cambiarlo: la consola sí muestra «Listo».
paso: Si el dato cambió y la página no, es este error: vuelve el dato un signal.
```
