# Módulo 9: Formularios

**Objetivo:** un formulario cuyos campos llenan un dato solos, con reglas (obligatorio, correo válido) y un botón que no deja enviar mientras algo esté mal.

**Fuente:** documentación oficial de Angular 22. Se usa **Signal Forms** (`@angular/forms/signals`), que en Angular 22 es parte estable del framework. Probado con Angular CLI 22.3.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Un formulario · Básico · 15 min

#### Explicación

En el capítulo 5 el campo se copiaba a mano con `(input)`. Con un formulario, el campo y el dato quedan unidos solos.

#### Ejemplos

```animacion
ng-form
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un número
paso: En el modelo: `modelo = signal({ nombre: '', edad: 0 });`.
paso: En el HTML: `<input type="number" [formField]="registro.edad" />`. Con `type="number"` el campo guarda un número, no un texto.
paso: Para verlo: `<p>{{ modelo().nombre }} tiene {{ modelo().edad }} años</p>`.
```

```pasos
titulo: Ejemplo 2 · Una casilla
paso: En el modelo: `acepta: false`.
paso: En el HTML: `<input type="checkbox" [formField]="registro.acepta" />`.
paso: Al marcarla, `modelo().acepta` pasa a `true`.
```

### Tema 2: Un campo obligatorio · Básico · 15 min

#### Explicación

Un formulario casi siempre tiene reglas: el nombre no puede quedar vacío, la edad debe ser un número válido. Las reglas van en la segunda parte de `form()`, y cada campo responde `invalid()` cuando incumple alguna.

#### Ejemplos

```animacion
ng-required
```

```animacion
ng-email
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una edad mínima
paso: Importa `min` junto a los demás: `import { form, FormField, min } from '@angular/forms/signals';`.
paso: En las reglas: `min(campo.edad, 18);`.
paso: En el HTML: `@if (registro.edad().invalid()) { <p>Debes ser mayor de edad</p> }`. Con 17 o menos se ve el mensaje.
```

```pasos
titulo: Ejemplo 2 · Una contraseña de al menos 8 caracteres
paso: Importa `minLength` y en las reglas escribe `minLength(campo.clave, 8);`.
paso: En el HTML: `<input type="password" [formField]="registro.clave" />` y `@if (registro.clave().invalid()) { <p>Mínimo 8 caracteres</p> }`.
paso: Vacía no se queja (igual que `email`); con 1 a 7 caracteres, sí. Para que tampoco pueda quedar vacía, agrega `required(campo.clave);`.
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

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Enviar
paso: En la clase: `mensaje = signal('');` y un método `enviar() { this.mensaje.set('Registrado: ' + this.modelo().nombre); }`.
paso: El botón: `<button [disabled]="registro().invalid()" (click)="enviar()">Enviar</button>`.
paso: Debajo: `<p>{{ mensaje() }}</p>`. Al enviar dice «Registrado: Ana».
```

```pasos
titulo: Ejemplo 2 · Limpiar después de enviar
paso: Dentro de `enviar()`, al final: `this.modelo.set({ nombre: '', edad: 0 });`.
paso: Los campos quedan vacíos solos: el formulario sigue al modelo.
paso: El botón vuelve a apagarse, porque los campos vacíos no cumplen las reglas.
```
