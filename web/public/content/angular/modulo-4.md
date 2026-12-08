# Módulo 4: Componentes que se comunican

**Objetivo:** pasarle datos a un componente para reusarlo con otros valores, y que el componente avise cuando pasa algo.

**Fuente:** documentación oficial de Angular 22 ([Inputs](https://angular.dev/guide/components/inputs), [Outputs](https://angular.dev/guide/components/outputs)). Probado con Angular CLI 22.3.

## Aprende construyendo

### Tema 1: Antes necesitas · Básico · 5 min

El [capítulo 0](/curso/angular/0) (un componente dentro de otro) y el [capítulo 3](/curso/angular/3) (`@for`).

```practica
id: ng4-pre1
tipo: gancho
nivel: 1
pregunta: Para usar el componente `Producto` dentro de `App`, además del `import` y de escribir su etiqueta, ¿dónde se agrega?
texto: imports
texto: imports: [Producto]
pista: Capítulo 0, nivel 4.
paso: Son tres cosas: el `import`, la lista `imports` del `@Component` y la etiqueta.
paso: Respuesta: en `imports: [Producto]`.
```

### Tema 2: Explicación · Básico · 15 min

```video
id: pendiente
```

Un componente sirve para muchas cosas si los datos le llegan de afuera. Eso es un **input** ([Inputs](https://angular.dev/guide/components/inputs)).

```animacion
ng-input
```

### Tema 3: Subir de nivel · Intermedio · 35 min

**Nivel 1 · Avisar hacia afuera.** Un **output** es lo contrario: el componente avisa y el de afuera decide qué hacer ([Outputs](https://angular.dev/guide/components/outputs)).

```animacion
ng-output
```

**Nivel 2 · El error de olvidar un input obligatorio.**

```animacion
ng-input-falta
```

**Nivel 3 · El error de olvidar `$event`.**

```animacion
ng-sin-event
```

**Nivel 4 · Todo junto con `@for`.** Los productos salen de una lista y cada uno avisa al carrito.

```pasos
titulo: Una tienda con una lista de productos
paso: **La lista.** En `app.ts`: `productos = signal([{ nombre: 'Pan', precio: 2500 }, { nombre: 'Leche', precio: 4200 }]);`.
paso: **Repetir.** En `app.html`: `@for (p of productos(); track p.nombre) {` … `}`.
paso: **Pasar los datos.** Dentro: `<app-producto [nombre]="p.nombre" [precio]="p.precio" (agregar)="sumar($event)" />`. Ahora `nombre` va entre corchetes porque es una expresión (`p.nombre`), no un texto fijo.
paso: **Resultado.** Dos productos y un carrito que suma con cualquiera de los dos botones.
```

### Tema 4: Tu práctica · Intermedio · 20 min

Escribe el código tal cual; no importan los espacios ni las mayúsculas.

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

```practica
id: ng4-e6
tipo: escalon
nivel: 5
pregunta: Sale `NG8008: Required input 'titulo' from component Tarjeta must be specified.` ¿Qué falta?
opciones:
- Importar `input`
- [x] Pasarle `titulo` donde se usa `<app-tarjeta>`
- Agregar un `output`
pista: Nivel 2.
paso: `titulo` es obligatorio (`input.required`).
paso: Hay que pasarlo en la etiqueta: `<app-tarjeta titulo="…" />`.
```

### Tema 5: ¿Qué método es? · Intermedio · 5 min

```practica
id: ng4-mix1
tipo: mezcla
nivel: 2
pregunta: Un componente `Avatar` debe mostrar la foto de cada usuario. ¿Cómo le llega la foto?
opciones:
- [x] Con un `input`
- Con un `output`
- Con `@switch`
pista: ¿El dato entra o sale?
paso: La foto la tiene quien usa el componente y debe entrar.
paso: Lo que entra es un `input`.
```

```practica
id: ng4-mix2
tipo: mezcla
nivel: 3
pregunta: Un componente `Estrellas` debe decirle a la página qué calificación eligió el usuario. ¿Qué usas?
opciones:
- Un `input`
- [x] Un `output` con el número elegido
- Un `computed`
pista: ¿El dato entra o sale?
paso: La calificación nace dentro del componente y debe salir.
paso: Lo que sale es un `output`, por ejemplo `output<number>()`.
```

```practica
id: ng4-mix3
tipo: mezcla
nivel: 3
pregunta: Pasas `[precio]="2500"`. ¿Por qué con corchetes?
opciones:
- Porque es obligatorio
- [x] Porque así se pasa el número 2500 y no el texto «2500»
- Porque es un output
pista: Sin corchetes, todo es texto.
paso: Sin corchetes, `precio="2500"` pasaría el texto «2500».
paso: Con corchetes se evalúa la expresión: el número 2500.
```

### Tema 6: De la documentación · Intermedio · 10 min

En la documentación oficial (en inglés) vas a reconocer:

- [Inputs](https://angular.dev/guide/components/inputs): `value = input(0);`, `value = input.required<number>();` y `<custom-slider [value]="50" />`. Es la explicación.
- [Outputs](https://angular.dev/guide/components/outputs): `panelClosed = output<void>();`, `this.panelClosed.emit();` y `<expandable-panel (panelClosed)="savePanelState()" />`. Es el nivel 1.
