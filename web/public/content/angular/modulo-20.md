# Módulo 20: Formularios reactivos

**Objetivo:** armar formularios con `FormControl`, `FormGroup` y `FormArray`, ponerles reglas con `Validators` y con validadores propios, y mostrar cada error solo cuando corresponde.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: cada ejemplo se compiló con `ng build` y se recorrió en el navegador con Playwright (escribir, tocar botones, limpiar, agregar y quitar productos), y el error NG8002 se provocó de verdad.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: ReactiveFormsModule y FormControl · Básico · 15 min

#### Explicación

Los **formularios reactivos** (Reactive Forms) son la forma clásica de Angular para hacer formularios: cada campo se crea en la clase, no en el HTML. Un **FormControl** es un campo: guarda su valor, sabe si está bien y avisa cuando cambia. **ReactiveFormsModule** es el paquete que trae las directivas para unirlos con el HTML, como `[formControl]`.

Los verás en casi todos los proyectos que ya existen. En el capítulo 21 conocerás **Signal Forms**, la forma nueva con signals.

#### Ejemplos

```animacion
a20-formcontrol
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Cambiar el valor desde la clase
paso: En `app.html`, debajo del input, agrega `<button (click)="nombre.setValue('Ana')">Poner Ana</button>`.
paso: Guarda y toca el botón.
paso: El campo se llena con «Ana» y el párrafo dice «Hola, Ana». `setValue` cambia el valor y el input lo sigue solo.
```

```pasos
titulo: Ejemplo 2 · Un campo de número
paso: En la clase: `cantidad = new FormControl(1);`.
paso: En el HTML: `<input type="number" [formControl]="cantidad" />`.
paso: Debajo: `<p>Unidades: {{ cantidad.value }}</p>`. Al escribir 3, dice «Unidades: 3».
```

### Tema 2: FormGroup · Básico · 15 min

#### Explicación

Un formulario real tiene varios campos. Un **FormGroup** (grupo de controles) los reúne con un nombre cada uno, y su `value` es un objeto con todos los valores. En el HTML, `[formGroup]` va en la etiqueta `<form>` y cada input dice a qué campo pertenece con **formControlName**. El evento **(ngSubmit)** corre un método al enviar, sin recargar la página.

#### Ejemplos

```animacion
a20-formgroup
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ver todo el valor del grupo
paso: En el componente, importa `JsonPipe` de `@angular/common` y agrégalo a `imports`.
paso: En el HTML: `<p>{{ pedido.value | json }}</p>`.
paso: Escribe «Ana» y «ana@correo.com». La página muestra `{ "nombre": "Ana", "correo": "ana@correo.com" }`.
```

```pasos
titulo: Ejemplo 2 · Leer un solo control del grupo
paso: `pedido.controls.correo` es el `FormControl` del correo, con todo lo que aprendiste en el tema 1.
paso: En el HTML: `<p>Te escribiremos a {{ pedido.controls.correo.value }}</p>`.
paso: TypeScript conoce los nombres: si escribes `pedido.controls.corro`, `ng build` te avisa el error antes de abrir la página.
```

### Tema 3: FormBuilder y NonNullableFormBuilder · Básico · 15 min

#### Explicación

Escribir `new FormControl` muchas veces cansa. **FormBuilder** es un servicio que crea grupos y controles con menos código: `fb.group({ nombre: 'Pan de bono' })`. Con FormBuilder, `reset()` deja los campos en `null`. **NonNullableFormBuilder** crea controles que nunca son `null`: al limpiar vuelven a su valor inicial, y TypeScript sabe que el valor siempre es texto.

#### Ejemplos

```animacion
a20-formbuilder
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comprobar la diferencia
paso: Con `inject(FormBuilder)`, un grupo `{ nombre: 'Pan de bono' }` y el botón Limpiar, el valor queda `{ "nombre": null }`.
paso: Cambia a `inject(NonNullableFormBuilder)` y guarda.
paso: Escribe «Mantecada» y toca Limpiar: el valor vuelve a `{ "nombre": "Pan de bono", "cantidad": 1 }`.
```

```pasos
titulo: Ejemplo 2 · Un campo con valor y reglas
paso: Cuando un campo lleva reglas, se escribe como lista: `nombre: ['', Validators.required]`.
paso: Lo primero es el valor inicial; lo segundo, la regla (o una lista de reglas).
paso: Lo verás en el tema 4: es la forma más común en los proyectos.
```

### Tema 4: Validators · Básico · 20 min

#### Explicación

Un **validador** (validator) es una regla que revisa el valor de un campo. **Validators** trae las de siempre: `required` (obligatorio), `email` (forma de correo), `minLength(3)` (mínimo 3 letras) y `pattern` (debe cumplir un patrón). Cada control tiene `valid`, `invalid` y `errors`, y el grupo es inválido si algún campo lo es.

#### Ejemplos

```animacion
a20-validators
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ver qué regla falló
paso: En el HTML: `<p>{{ cliente.controls.nombre.errors | json }}</p>` (con `JsonPipe` en `imports`).
paso: Con el nombre vacío dice `{ "required": true }`.
paso: Con «An» dice `{ "minlength": { "requiredLength": 3, "actualLength": 2 } }`: pide 3 letras y hay 2.
paso: Con «Ana» dice `null`: sin errores.
```

```pasos
titulo: Ejemplo 2 · El celular con pattern
paso: La regla `Validators.pattern(/^3\d{9}$/)` pide un 3 y nueve dígitos más.
paso: Escribe `123`. `cliente.controls.celular.errors` dice `{ "pattern": { "requiredPattern": "/^3\\d{9}$/", "actualValue": "123" } }`.
paso: Escribe `3001234567`. Los errores pasan a `null`.
paso: Como el celular no tiene `required`, vacío también es válido.
```

### Tema 5: Mostrar errores: touched, invalid y hasError · Básico · 15 min

#### Explicación

Un mensaje de error que sale apenas abre la página regaña a alguien que todavía no ha escrito. **touched** (tocado) es `true` cuando la persona entró al campo y salió. Con `touched && invalid` el mensaje espera su turno. **hasError('email')** pregunta por una regla en particular, para mostrar el mensaje exacto.

#### Ejemplos

```animacion
a20-errores
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Probar el orden
paso: Abre la página: no hay mensajes.
paso: Haz clic en el correo y luego afuera, sin escribir: sale «El correo es obligatorio».
paso: Escribe `ana@`: cambia a «Correo no válido».
paso: Escribe `ana@correo.com`: el mensaje desaparece.
```

```pasos
titulo: Ejemplo 2 · dirty, el otro estado
paso: **dirty** (modificado) es `true` cuando la persona cambió el valor.
paso: En el HTML: `<p>Modificado: {{ cliente.controls.correo.dirty }}</p>`.
paso: Dice `false` hasta que escribes la primera letra. Algunos equipos usan `dirty` en vez de `touched` para mostrar errores.
```

### Tema 6: FormArray · Intermedio · 20 min

#### Explicación

A veces no se sabe cuántos campos habrá: un pedido puede tener uno o diez productos. Un **FormArray** es una lista de controles que crece y se encoge. `push` agrega un control al final y `removeAt(i)` quita el de la posición `i`. En el HTML, `formArrayName` señala la lista y cada input usa su posición: `[formControlName]="$index"`.

#### Ejemplos

```animacion
a20-formarray
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ver la lista de productos
paso: En el HTML: `<p>{{ pedido.value.productos }}</p>`.
paso: Al empezar dice «Pan de bono».
paso: Toca Agregar producto y escribe «Almojábana»: dice «Pan de bono,Almojábana».
paso: Toca el primer Quitar: dice «Almojábana» y «Productos: 1».
```

```pasos
titulo: Ejemplo 2 · Un producto vacío no deja pedir
paso: Cada control nuevo lleva `Validators.required`.
paso: En el HTML: `<button [disabled]="pedido.invalid">Pedir</button>`.
paso: Al agregar un producto sin escribirlo, el botón se apaga; al escribirlo, se enciende.
```

### Tema 7: Validadores propios tipados: ValidatorFn · Intermedio · 20 min

#### Explicación

Cuando ninguna regla de `Validators` sirve, escribes la tuya. Un **ValidatorFn** es una función que recibe el control (`AbstractControl`) y devuelve `null` si todo está bien, o un objeto **ValidationErrors** con el nombre del error. Ese nombre es el que luego preguntas con `hasError`. Escribir los tipos hace que TypeScript revise que la función tenga la forma correcta.

#### Ejemplos

```animacion
a20-validador-propio
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un validador con un número
paso: Una función que recibe el máximo y devuelve el validador: `export function maximo(max: number): ValidatorFn { … }`.
paso: Dentro: `return (control: AbstractControl): ValidationErrors | null => control.value > max ? { maximo: { max, actual: control.value } } : null;`.
paso: En el grupo: `cantidad: [1, maximo(24)]`.
```

```pasos
titulo: Ejemplo 2 · Usar los datos del error
paso: En el HTML: `@if (pedido.controls.cantidad.errors?.['maximo']; as e) { <p>Máximo {{ e.max }} unidades (pediste {{ e.actual }})</p> }`.
paso: Escribe 30 en la cantidad.
paso: La página dice «Máximo 24 unidades (pediste 30)». El objeto del error lleva los datos para armar el mensaje.
```

### Tema 8: El error más común: olvidar ReactiveFormsModule · Básico · 10 min

#### Explicación

`[formGroup]`, `formControlName` y `[formControl]` vienen en **ReactiveFormsModule**. Si no está en `imports` del componente, Angular no los conoce y `ng build` se detiene con el error **NG8002**: no puede enlazar una propiedad que no existe en la etiqueta.

#### Ejemplos

```animacion
a20-sin-reactive
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el mensaje
paso: `Can't bind to 'formGroup'`: no se puede enlazar `formGroup`.
paso: `since it isn't a known property of 'form'`: porque la etiqueta `<form>` no tiene esa propiedad.
paso: Es el mismo NG8002 de una propiedad mal escrita: la directiva que la agrega no está importada.
```
