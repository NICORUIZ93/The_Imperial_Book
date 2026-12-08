# Módulo 4: Componentes que se comunican

**Objetivo:** pasarle datos a un componente para reusarlo con otros valores, y que el componente avise cuando pasa algo.

**Fuente:** documentación oficial de Angular 22. Probado con Angular CLI 22.3.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Inputs y outputs · Básico · 15 min

#### Explicación

Un componente sirve para muchas cosas si los datos le llegan de afuera. Eso es un **input**.

**Avisar hacia afuera.** Un **output** es lo contrario: el componente avisa y el de afuera decide qué hacer.

#### Ejemplos

```animacion
ng-input
```

```animacion
ng-output
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un input con valor por defecto
paso: En el componente `Estrellas`: `cantidad = input(5);` y en su HTML `<p>{{ cantidad() }} estrellas</p>`.
paso: Usado con dato: `<app-estrellas [cantidad]="3" />` muestra «3 estrellas».
paso: Usado sin dato: `<app-estrellas />` muestra «5 estrellas», el valor por defecto.
```

```pasos
titulo: Ejemplo 2 · Un input que se usa en un computed
paso: En `Producto`: `precio = input(0);` y `conIva = computed(() => this.precio() * 1.19);`.
paso: En su HTML: `<p>Con IVA: {{ conIva() }}</p>`.
paso: Usado con `<app-producto nombre="Pan" [precio]="1000" />` muestra «Con IVA: 1190». Un input es un signal: sirve en un computed.
```

```pasos
titulo: Ejemplo 3 · Un output que manda un número
paso: En `Estrellas`: `elegir = output<number>();`.
paso: En su HTML: `<button (click)="elegir.emit(4)">Cuatro</button>`.
paso: Afuera, en `App`: `calificacion = signal(0);` y `<app-estrellas (elegir)="calificacion.set($event)" />`.
paso: Al tocar «Cuatro», `$event` vale 4 y la calificación queda en 4.
```

#### Ejercicios

```practica
id: ng4-e1
tipo: escalon
nivel: 1
pregunta: Escribe la línea de la clase de un componente que recibe un `titulo` obligatorio de tipo texto.
texto: titulo = input.required<string>();
texto: titulo = input.required<string>()
pista: Como `nombre` en la explicación.
paso: Obligatorio es `input.required`, y el tipo va entre `< >`.
paso: Respuesta: `titulo = input.required<string>();`.
```

```practica
id: ng4-e2
tipo: escalon
nivel: 2
pregunta: Escribe la línea que crea un input `cantidad` que vale 1 si no se lo pasan.
texto: cantidad = input(1);
texto: cantidad = input(1)
pista: Como `precio` en la explicación.
paso: Un input con valor por defecto es `input(valor)`.
paso: Respuesta: `cantidad = input(1);`.
```

```practica
id: ng4-e3
tipo: escalon
nivel: 3
pregunta: Usa `<app-tarjeta />` pasándole el texto fijo «Hola» en `titulo` y el número 5 en `cantidad`.
texto: <app-tarjeta titulo="Hola" [cantidad]="5" />
texto: <app-tarjeta [cantidad]="5" titulo="Hola" />
pista: Texto fijo sin corchetes; número con corchetes.
paso: `titulo="Hola"` pasa el texto tal cual.
paso: `[cantidad]="5"` pasa el número 5. Respuesta: `<app-tarjeta titulo="Hola" [cantidad]="5" />`.
```

```practica
id: ng4-e4
tipo: escalon
nivel: 4
pregunta: Escribe la línea de la clase que crea un output `borrar` que avisa sin mandar ningún dato.
texto: borrar = output<void>();
texto: borrar = output<void>()
texto: borrar = output();
pista: Sin dato se escribe `<void>`.
paso: Un aviso sin dato es `output<void>()`.
paso: Respuesta: `borrar = output<void>();`.
```

```practica
id: ng4-e5
tipo: escalon
nivel: 5
pregunta: Escribe la etiqueta que usa `<app-tarjeta>` con `titulo="Hola"` y llama a `quitar($event)` cuando avisa `borrar`.
texto: <app-tarjeta titulo="Hola" (borrar)="quitar($event)" />
pista: Como `(agregar)="sumar($event)"`.
paso: Un output se escucha como un evento: `(nombre)="método($event)"`.
paso: Respuesta: `<app-tarjeta titulo="Hola" (borrar)="quitar($event)" />`.
```

### Tema 2: Un dato que va y vuelve con model() · Intermedio · 20 min

#### Explicación

Un `input()` solo baja del padre al hijo, y un `output()` solo sube. Cuando el hijo debe poder **cambiar** el dato del padre (un selector de cantidad, un interruptor), se usa `model()`: es un input que el hijo también puede cambiar con `set`.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · Un selector de cantidad
paso: `ng g c cantidad`. En la clase: `valor = model(1);` (con `model` en el `import` de `@angular/core`).
paso: En `cantidad.html`: `<button (click)="valor.set(valor() - 1)">-</button> {{ valor() }} <button (click)="valor.set(valor() + 1)">+</button>`.
paso: Sin padre, empieza en 1 y los botones lo cambian.
```

```pasos
titulo: Ejemplo 2 · Unido al padre con [( )]
paso: En el padre: `cantidad = signal(2);` y `Cantidad` en `imports`.
paso: En su HTML: `<app-cantidad [(valor)]="cantidad" />`. Los dos signos `[( )]` dicen «baja y vuelve».
paso: Debajo: `<p>Pides {{ cantidad() }}</p>`. Empieza en 2; al tocar + en el hijo, el padre dice «Pides 3».
```

#### Ejercicios

```practica
id: ng4-e7
tipo: escalon
nivel: 4
pregunta: El padre tiene `volumen = signal(5);` y el hijo `app-control` tiene `nivel = model(0);`. Escribe la etiqueta que los une en las dos direcciones.
texto: <app-control [(nivel)]="volumen" />
texto: <app-control [(nivel)]="volumen"></app-control>
pista: Ejemplo 2, paso 2.
paso: Entre `[( )]` va el nombre del `model` del hijo; al lado, el signal del padre, sin paréntesis.
paso: Respuesta: `<app-control [(nivel)]="volumen" />`.
```

### Tema 3: El error de olvidar un input obligatorio · Básico · 15 min

#### Explicación

**Todo junto con `@for`.** Los productos salen de una lista y cada uno avisa al carrito.

#### Ejemplos

```animacion
ng-input-falta
```

```animacion
ng-sin-event
```

```pasos
titulo: Una tienda con una lista de productos
paso: **La lista.** En `app.ts`: `productos = signal([{ nombre: 'Pan', precio: 2500 }, { nombre: 'Leche', precio: 4200 }]);`.
paso: **Repetir.** En `app.html`: `@for (p of productos(); track p.nombre) {` … `}`.
paso: **Pasar los datos.** Dentro: `<app-producto [nombre]="p.nombre" [precio]="p.precio" (agregar)="sumar($event)" />`. Ahora `nombre` va entre corchetes porque es una expresión (`p.nombre`), no un texto fijo.
paso: **Resultado.** Dos productos y un carrito que suma con cualquiera de los dos botones.
```

#### Ejercicios

```practica
id: ng4-e6
tipo: escalon
nivel: 5
pregunta: Sale `NG8008: Required input 'titulo' from component Tarjeta must be specified.` ¿Qué falta?
opciones:
- Importar `input`
- [x] Pasarle `titulo` donde se usa `<app-tarjeta>`
- Agregar un `output`
pista: Mira el ejemplo de este tema.
paso: `titulo` es obligatorio (`input.required`).
paso: Hay que pasarlo en la etiqueta: `<app-tarjeta titulo="…" />`.
```
