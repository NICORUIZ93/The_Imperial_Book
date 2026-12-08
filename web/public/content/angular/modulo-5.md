# Módulo 5: Formularios

**Objetivo:** un formulario cuyos campos llenan un dato solos, con reglas (obligatorio, correo válido) y un botón que no deja enviar mientras algo esté mal.

**Fuente:** documentación oficial de Angular 22 ([Formularios con signals](https://angular.dev/essentials/signal-forms)). Se usa **Signal Forms** (`@angular/forms/signals`), que en Angular 22 es parte estable del framework. Probado con Angular CLI 22.3.

## Aprende construyendo

### Tema 1: Antes necesitas · Básico · 5 min

Los capítulos [1](/curso/angular/1) (signals y campos de texto), [2](/curso/angular/2) (`[disabled]`) y [3](/curso/angular/3) (`@if`).

```practica
id: ng5-pre1
tipo: gancho
nivel: 1
pregunta: ¿Qué escribes en el HTML para apagar un botón cuando `cargando()` es `true`?
texto: [disabled]="cargando()"
pista: Capítulo 2.
paso: La propiedad que apaga un botón es `disabled`.
paso: Respuesta: `[disabled]="cargando()"`.
```

### Tema 2: Explicación · Básico · 15 min

```video
id: pendiente
```

En el capítulo 1 el campo se copiaba a mano con `(input)`. Con un formulario, el campo y el dato quedan unidos solos ([Formularios con signals](https://angular.dev/essentials/signal-forms)).

```animacion
ng-form
```

### Tema 3: Subir de nivel · Intermedio · 35 min

**Nivel 1 · Un campo obligatorio.**

```animacion
ng-required
```

**Nivel 2 · Un correo válido.**

```animacion
ng-email
```

**Nivel 3 · No dejar enviar.** El formulario completo también responde `invalid()`.

```animacion
ng-enviar
```

**Nivel 4 · El error más común.** Olvidar `FormField` en `imports`.

```animacion
ng-sin-formfield
```

### Tema 4: Tu práctica · Intermedio · 20 min

Escribe el código tal cual; no importan los espacios ni las mayúsculas.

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

```practica
id: ng5-e4
tipo: escalon
nivel: 3
pregunta: Dentro de las reglas de `form()`, escribe la que hace obligatorio `campo.mensaje`.
texto: required(campo.mensaje);
texto: required(campo.mensaje)
pista: Nivel 1.
paso: La regla de obligatorio es `required`.
paso: Respuesta: `required(campo.mensaje);`.
```

```practica
id: ng5-e5
tipo: escalon
nivel: 4
pregunta: Escribe la línea que abre un `@if` que se cumple cuando el campo `mensaje` de `contacto` no cumple sus reglas.
texto: @if (contacto.mensaje().invalid()) {
pista: Nivel 1, segundo paso.
paso: El estado de un campo se lee llamándolo: `contacto.mensaje()`.
paso: Respuesta: `@if (contacto.mensaje().invalid()) {`.
```

```practica
id: ng5-e6
tipo: escalon
nivel: 5
pregunta: Escribe el botón «Enviar» que se apaga mientras todo el formulario `contacto` sea inválido.
texto: <button [disabled]="contacto().invalid()">Enviar</button>
pista: Nivel 3: el formulario completo es `contacto()`.
paso: `contacto()` es el estado de todo el formulario.
paso: Respuesta: `<button [disabled]="contacto().invalid()">Enviar</button>`.
```

### Tema 5: ¿Qué método es? · Intermedio · 5 min

```practica
id: ng5-mix1
tipo: mezcla
nivel: 2
pregunta: Un campo «Teléfono» no puede quedar vacío. ¿Qué regla usas?
opciones:
- [x] `required`
- `email`
- `[disabled]`
pista: Vacío o no vacío.
paso: Que no quede vacío es `required`.
paso: `email` revisa la forma de un correo; `[disabled]` apaga un elemento.
```

```practica
id: ng5-mix2
tipo: mezcla
nivel: 3
pregunta: Escribiste `ana@` en un campo con `email()`. ¿Qué pasa?
opciones:
- Nada, cualquier texto sirve
- [x] El campo queda inválido: no tiene forma de correo
- Angular borra lo escrito
pista: Nivel 2.
paso: `ana@` no tiene nada después de la arroba.
paso: `email()` lo marca inválido; `ana@correo.com` sí pasa.
```

```practica
id: ng5-mix3
tipo: mezcla
nivel: 3
pregunta: Sale `NG8002: Can't bind to 'formField' since it isn't a known property of 'input'`. ¿Qué falta?
opciones:
- Importar `signal`
- [x] Agregar `FormField` a `imports`
- Escribir `required`
pista: Nivel 4.
paso: Angular no conoce `formField` en ese componente.
paso: Se arregla con `imports: [FormField]` (y su `import` desde `@angular/forms/signals`).
```

### Tema 6: De la documentación · Intermedio · 15 min

En [Formularios con signals](https://angular.dev/essentials/signal-forms) (en inglés) vas a reconocer:

- `const loginForm = form(loginModel);`: la explicación.
- `<input type="email" [formField]="loginForm.email" />`: el campo unido.
- `required(schemaPath.email, {message: 'Email is required'});` y `email(...)`: los niveles 1 y 2, con un mensaje propio.
- `loginForm.email().invalid()`: el mensaje de error del nivel 1.
