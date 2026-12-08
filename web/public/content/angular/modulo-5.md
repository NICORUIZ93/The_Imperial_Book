# Módulo 5: Formularios

**Objetivo:** un formulario cuyos campos llenan un dato solos, con reglas (obligatorio, correo válido) y un botón que no deja enviar mientras algo esté mal.

**Fuente:** documentación oficial de Angular 22. Se usa **Signal Forms** (`@angular/forms/signals`), que en Angular 22 es parte estable del framework. Probado con Angular CLI 22.3.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Un formulario · Básico · 15 min

#### Explicación

En el capítulo 1 el campo se copiaba a mano con `(input)`. Con un formulario, el campo y el dato quedan unidos solos.

#### Ejemplos

```animacion
ng-form
```

#### Ejercicios

```practica
id: ng5-e1
tipo: escalon
nivel: 1
pregunta: Escribe la línea de la clase con el modelo de un formulario de contacto: `asunto` y `mensaje`, los dos vacíos.
texto: modelo = signal({ asunto: '', mensaje: '' });
texto: modelo = signal({ asunto: "", mensaje: "" });
pista: Como `modelo = signal({ nombre: '' });`.
paso: El modelo es un signal con un objeto: un dato por campo.
paso: Respuesta: `modelo = signal({ asunto: '', mensaje: '' });`.
```

```practica
id: ng5-e2
tipo: escalon
nivel: 2
pregunta: Escribe la línea que crea el formulario `contacto` a partir de `this.modelo`, sin reglas.
texto: contacto = form(this.modelo);
texto: contacto = form(this.modelo)
pista: Explicación, paso 2.
paso: `form()` recibe el modelo.
paso: Respuesta: `contacto = form(this.modelo);`.
```

```practica
id: ng5-e3
tipo: escalon
nivel: 2
pregunta: Escribe el input unido al campo `asunto` del formulario `contacto`.
texto: <input [formField]="contacto.asunto" />
texto: <input [formField]="contacto.asunto">
pista: Explicación, paso 3.
paso: `[formField]` une el input con su campo.
paso: Respuesta: `<input [formField]="contacto.asunto" />`.
```

### Tema 2: Un campo obligatorio · Básico · 15 min

#### Explicación

**Un correo válido.**

#### Ejemplos

```animacion
ng-required
```

```animacion
ng-email
```

#### Ejercicios

```practica
id: ng5-e4
tipo: escalon
nivel: 3
pregunta: Dentro de las reglas de `form()`, escribe la que hace obligatorio `campo.mensaje`.
texto: required(campo.mensaje);
texto: required(campo.mensaje)
pista: Mira el ejemplo de este tema.
paso: La regla de obligatorio es `required`.
paso: Respuesta: `required(campo.mensaje);`.
```

```practica
id: ng5-e5
tipo: escalon
nivel: 4
pregunta: Escribe la línea que abre un `@if` que se cumple cuando el campo `mensaje` de `contacto` no cumple sus reglas.
texto: @if (contacto.mensaje().invalid()) {
pista: Mira el ejemplo de este tema.
paso: El estado de un campo se lee llamándolo: `contacto.mensaje()`.
paso: Respuesta: `@if (contacto.mensaje().invalid()) {`.
```

### Tema 3: No dejar enviar · Básico · 15 min

#### Explicación

El formulario completo también responde `invalid()`.

**El error más común.** Olvidar `FormField` en `imports`.

#### Ejemplos

```animacion
ng-enviar
```

```animacion
ng-sin-formfield
```

#### Ejercicios

```practica
id: ng5-e6
tipo: escalon
nivel: 5
pregunta: Escribe el botón «Enviar» que se apaga mientras todo el formulario `contacto` sea inválido.
texto: <button [disabled]="contacto().invalid()">Enviar</button>
pista: Mira el ejemplo de este tema.
paso: `contacto()` es el estado de todo el formulario.
paso: Respuesta: `<button [disabled]="contacto().invalid()">Enviar</button>`.
```
