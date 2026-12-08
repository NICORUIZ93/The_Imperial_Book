# Módulo 21: Signal Forms

**Objetivo:** hacer formularios con Signal Forms: un modelo en un signal, campos unidos con `[formField]`, reglas propias, reutilizables y asíncronas, y un formulario que se envía y se limpia leyendo su estado como signals.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: cada ejemplo se compiló con `ng build` y se recorrió en el navegador con Playwright (`form()`, `[formField]`, las reglas, `schema()`, `validate()`, `validateAsync()`, el estado, el envío con `[formRoot]` y `reset()`), y el error NG8002 se provocó de verdad.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: form() · Básico · 15 min

#### Explicación

**Signal Forms** es la forma nueva de hacer formularios en Angular, con signals; en Angular 22 ya es estable y vive en `@angular/forms/signals`. Todo empieza con un **modelo**: un `signal` con los datos del formulario. La función **form()** lo convierte en un formulario: cada propiedad del modelo pasa a ser un campo, como `pedido.nombre`.

#### Ejemplos

```animacion
a21-form
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El modelo manda
paso: Agrega un botón: `<button (click)="modelo.set({ nombre: 'Ana', cantidad: 6 })">Poner</button>`.
paso: Guarda y tócalo.
paso: La página dice «Ana pide 6». El formulario siempre muestra lo que tiene el modelo.
```

```pasos
titulo: Ejemplo 2 · Una casilla
paso: Agrega al modelo `acepta: false`.
paso: En el HTML: `<input type="checkbox" [formField]="pedido.acepta" />` (lo verás en el tema 2).
paso: Al marcarla, `modelo().acepta` pasa a `true`.
```

### Tema 2: [formField] y FormField · Básico · 15 min

#### Explicación

**[formField]** une un input con un campo del formulario en las dos direcciones: lo que se escribe entra al modelo, y si el modelo cambia, el input también. La directiva se llama **FormField** y hay que importarla en `imports` del componente. Con `type="number"`, el campo guarda un número de verdad, no un texto.

#### Ejemplos

```animacion
a21-formfield
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un número de verdad
paso: Escribe 3 en la cantidad.
paso: En el HTML: `<p>{{ modelo().cantidad + 1 }}</p>`.
paso: Dice 4, no «31»: el campo guardó el número 3.
```

```pasos
titulo: Ejemplo 2 · Un select
paso: Agrega al modelo `producto: 'Pan de bono'`.
paso: En el HTML: `<select [formField]="pedido.producto"><option>Pan de bono</option><option>Almojábana</option></select>`.
paso: Al elegir Almojábana, `modelo().producto` dice «Almojábana».
```

### Tema 3: Reglas: required, email, min, minLength y pattern · Básico · 20 min

#### Explicación

Las reglas van en la segunda parte de `form()`: una función que recibe los campos. **required** (obligatorio), **email** (forma de correo), **min** (número mínimo), **minLength** (mínimo de letras) y **pattern** (un patrón). Cada campo responde `invalid()` y **errors()**: la lista de errores, cada uno con `kind` (qué regla falló) y `message` (el texto que diste).

#### Ejemplos

```animacion
a21-reglas
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Qué regla falló
paso: En la clase, un método: `tipos() { return this.cliente.nombre().errors().map(e => e.kind); }`.
paso: En el HTML: `<p>{{ tipos() }}</p>`.
paso: Vacío dice `required`; con «An» dice `minLength`; con «Ana» no dice nada.
```

```pasos
titulo: Ejemplo 2 · Un error sin texto
paso: Si escribes `required(campo.correo)` sin `{ message: '…' }`, el error llega con `message` vacío.
paso: Con el `@for` de errores, la página pinta un párrafo en blanco.
paso: Por eso cada regla del ejemplo lleva su `message`.
```

### Tema 4: schema() · Intermedio · 15 min

#### Explicación

Si varias pantallas piden los mismos datos (un cliente con nombre y correo), repetir las reglas es un riesgo: cambias una y olvidas la otra. **schema()** guarda un grupo de reglas con nombre, fuera del componente. Se le pasa a `form()` en lugar de la función, o se usa dentro de otro formulario con **apply()**.

#### Ejemplos

```animacion
a21-schema
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El mismo schema en dos formularios
paso: En el HTML del pedido: `<input [formField]="pedido.cliente.nombre" />` y `<input [formField]="pedido.cliente.correo" />`.
paso: Debajo: `<p>{{ pedido().invalid() }}</p>`. Empieza en `true`.
paso: Llena nombre y un correo válido: cambia a `false`. Las reglas vienen de `reglasCliente`.
```

```pasos
titulo: Ejemplo 2 · Guardarlo en su propio archivo
paso: Mueve `interface Cliente` y `reglasCliente` a `src/app/reglas-cliente.ts`.
paso: En el componente: `import { reglasCliente } from './reglas-cliente';`.
paso: Así el registro, el pedido y el perfil usan exactamente las mismas reglas.
```

### Tema 5: validate() · Intermedio · 15 min

#### Explicación

Cuando ninguna regla de Angular sirve, **validate()** crea una propia. Recibe el campo y una función que lee el valor con `value()`. Si algo está mal, devuelve un error con `kind` (su nombre) y `message`; si todo está bien, devuelve `null`. La panadería, por ejemplo, vende algunos productos solo por media docena.

#### Ejemplos

```animacion
a21-validate
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Preguntar por esa regla
paso: En la clase: `porDocena() { return this.pedido.cantidad().errors().some(e => e.kind === 'docena'); }`.
paso: En el HTML: `@if (porDocena()) { <p>Pide 6, 12 o 18</p> }`.
paso: Con 7 sale el mensaje; con 12 desaparece.
```

### Tema 6: validateAsync() · Avanzado · 20 min

#### Explicación

Algunas reglas tienen que esperar una respuesta, como saber si un cupón existe. **validateAsync()** recibe `params` (qué revisar), `factory` (un `resource` que hace la revisión), `onSuccess` (convierte la respuesta en error o `null`) y `onError` (si la revisión falló). Mientras espera, el campo responde **pending()** con `true`.

#### Ejemplos

```animacion
a21-validate-async
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Mientras revisa, no es válido
paso: En el HTML: `<p>Válido: {{ pedido.cupon().valid() }}</p>`.
paso: Escribe GRATIS: mientras revisa dice `false`, y después también, porque el cupón no existe.
paso: Escribe ESPIGA10: al terminar la revisión dice `true`.
```

```pasos
titulo: Ejemplo 2 · Con un servidor de verdad
paso: Si la revisión es una petición HTTP, existe **validateHttp()**, que usa `httpResource` por dentro.
paso: La idea es la misma: qué pedir, y cómo convertir la respuesta en error o `null`.
paso: `validateAsync` con `resource` sirve para cualquier cosa que devuelva una Promise.
```

### Tema 7: El estado del formulario como signal · Intermedio · 15 min

#### Explicación

Cada campo, y el formulario entero, tiene un **estado** que se lee llamándolo: `cliente.correo()`. Sus partes son signals: **valid()** y **invalid()** (cumple o no las reglas), **touched()** (la persona entró y salió del campo), **dirty()** (cambió el valor) y **errors()**. Como son signals, la página se actualiza sola cuando cambian.

#### Ejemplos

```animacion
a21-estado
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Los errores de cada momento
paso: En la clase: `tipos() { return this.cliente.correo().errors().map(e => e.kind).join(', '); }`.
paso: En el HTML: `<p>{{ tipos() }}</p>`.
paso: Vacío dice `required`; con `ana@` dice `email`; con `ana@correo.com` no dice nada.
```

```pasos
titulo: Ejemplo 2 · El formulario entero
paso: `cliente()` (sin `.correo`) es el estado de todo el formulario.
paso: `cliente().valid()` es `true` solo si todos los campos cumplen sus reglas.
paso: Úsalo en el botón: `<button [disabled]="cliente().invalid()">Guardar</button>`.
```

### Tema 8: Enviar y limpiar · Intermedio · 20 min

#### Explicación

Para enviar, `form()` recibe un tercer dato con opciones: **submission**. Su `action` corre solo si el formulario es válido, y `onInvalid` si falta algo. **[formRoot]** une la etiqueta `<form>` con el formulario: al enviar, evita que la página se recargue y llama a `action`. **reset()** limpia el valor y deja `touched` y `dirty` en `false`.

#### Ejemplos

```animacion
a21-enviar
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comprobar que quedó limpio
paso: En el HTML: `<p>touched: {{ pedido.nombre().touched() }} · dirty: {{ pedido.nombre().dirty() }}</p>`.
paso: Escribe «Ana»: dice `dirty: true`.
paso: Envía y espera: el campo queda vacío y dice `touched: false · dirty: false`.
```

```pasos
titulo: Ejemplo 2 · Sin etiqueta form
paso: Un botón también puede enviar solo: `<button [disabled]="pedido().invalid()" (click)="enviar()">Enviar</button>`.
paso: En `enviar()`, haz lo que necesites con `this.modelo()`.
paso: Al final, `this.modelo.set({ nombre: '' });` vacía los campos, porque el formulario sigue al modelo.
```

### Tema 9: El error más común: olvidar FormField · Básico · 10 min

#### Explicación

`[formField]` es una directiva, y como toda directiva hay que importarla. Si **FormField** no está en `imports`, Angular no la conoce y `ng build` se detiene con **NG8002**, el mismo error que ya viste con `formGroup` en el capítulo 20.

#### Ejemplos

```animacion
a21-sin-formfield
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Dónde mirar
paso: El mensaje dice el archivo y la línea: `src/app/app.html:1:7`.
paso: La marca `~~~` señala `[formField]="pedido.nombre"`.
paso: Revisa `imports` del componente de ese HTML: ahí falta `FormField`.
```
