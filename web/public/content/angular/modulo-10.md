# Módulo 10: El estado de la aplicación

**Objetivo:** guardar lo que la aplicación recuerda (el carrito, el usuario) en un servicio que solo él puede cambiar, y que sobreviva a recargar la página.

**Fuente:** documentación oficial de Angular 22: `asReadonly()` y `effect()`. Probado con Angular CLI 22.3.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: El estado en un servicio · Básico · 15 min

#### Explicación

Si cualquier componente puede cambiar el carrito, cuando algo sale mal no se sabe quién fue. La regla: **solo el servicio cambia el estado**; los componentes lo leen y le piden cambios.

#### Ejemplos

```animacion
ng-estado
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Vaciar el carrito
paso: En el servicio: `vaciar() { this._items.set([]); }`.
paso: En el componente: `<button (click)="carrito.vaciar()">Vaciar</button>`.
paso: El componente no toca la lista: le pide al servicio que la vacíe.
```

```pasos
titulo: Ejemplo 2 · Quitar un producto
paso: En el servicio: `quitar(nombre: string) { this._items.update(lista => lista.filter(item => item.nombre !== nombre)); }`.
paso: `filter` deja los que no se llaman así: si había dos panes, quita los dos. La lista vieja no se cambia: se crea una nueva.
paso: En el componente: `<button (click)="carrito.quitar('Pan')">Quitar pan</button>`. El total baja solo (con dos panes, a 0), porque es un `computed`.
```

#### Ejercicios

```practica
id: ng10-e1
tipo: escalon
nivel: 1
pregunta: Escribe el campo privado `_usuario`, un signal de texto que empieza vacío, que no se puede reasignar.
texto: private readonly _usuario = signal('');
texto: private readonly _usuario = signal("");
texto: private readonly _usuario = signal<string>('');
pista: Como `_items`.
paso: `private` para que no se vea afuera; `readonly` para no reemplazar el signal.
paso: Respuesta: `private readonly _usuario = signal('');`.
```

```practica
id: ng10-e2
tipo: escalon
nivel: 2
pregunta: Escribe el campo público `usuario`, de solo lectura, a partir de `_usuario`.
texto: readonly usuario = this._usuario.asReadonly();
texto: usuario = this._usuario.asReadonly();
pista: Explicación, paso 2.
paso: `asReadonly()` da la versión de solo lectura.
paso: Respuesta: `readonly usuario = this._usuario.asReadonly();`.
```

```practica
id: ng10-e3
tipo: escalon
nivel: 3
pregunta: Escribe el `computed` `logueado`, que es `true` cuando `_usuario()` no está vacío.
texto: readonly logueado = computed(() => this._usuario() !== '');
texto: logueado = computed(() => this._usuario() !== '');
texto: readonly logueado = computed(() => this._usuario() !== "");
pista: Un dato calculado de otro.
paso: Lo calculado es un `computed`.
paso: Respuesta: `readonly logueado = computed(() => this._usuario() !== '');`.
```

### Tema 2: Guardar en el navegador · Básico · 15 min

#### Explicación

`localStorage` es un espacio del navegador que no se borra al recargar. `effect()` sirve justo para esto: llevar un signal a algo que no es de Angular.

#### Ejemplos

```animacion
ng-estado-guardar
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Recordar el modo oscuro
paso: `oscuro = signal(localStorage.getItem('oscuro') === 'si');`: al empezar, lee lo guardado.
paso: En el constructor: `effect(() => localStorage.setItem('oscuro', this.oscuro() ? 'si' : 'no'));`.
paso: Un botón: `<button (click)="oscuro.set(!oscuro())">Modo oscuro: {{ oscuro() ? 'sí' : 'no' }}</button>`. Lo activas, recargas y sigue en «sí».
```

```pasos
titulo: Ejemplo 2 · El título de la pestaña
paso: `visitas = signal(0);` y un botón que la suba.
paso: En el constructor: `effect(() => { document.title = 'Visitas: ' + this.visitas(); });`.
paso: El título de la pestaña del navegador cambia cada vez. Es otra cosa que no es de Angular, como `localStorage`.
```

#### Ejercicios

```practica
id: ng10-e4
tipo: escalon
nivel: 4
pregunta: Escribe el `effect` que guarda `_usuario()` en `localStorage` con la clave `'usuario'`.
texto: effect(() => localStorage.setItem('usuario', this._usuario()));
texto: effect(() => localStorage.setItem("usuario", this._usuario()));
pista.stringify`).
paso: `effect(() => ...)` se repite cada vez que cambia `_usuario`.
paso: Respuesta: `effect(() => localStorage.setItem('usuario', this._usuario()));`.
```

### Tema 3: El error más común · Básico · 15 min

#### Explicación

Querer cambiar el estado desde un componente.

**`effect()` solo para lo de afuera.** La documentación recomienda `computed` para calcular y deja `effect()` para hablar con cosas que no son signals: `localStorage`, el título de la pestaña, un registro en la consola.

#### Ejemplos

```animacion
ng-estado-solo-lectura
```

```pasos
titulo: Decidir dónde va cada dato
paso: **En el servicio:** lo que varios componentes comparten o lo que debe sobrevivir a cambiar de página: el carrito, el usuario que inició sesión.
paso: **En el componente:** lo que solo le importa a él: si un menú está abierto, lo que se está escribiendo en un campo.
paso: **Calculado (`computed`):** lo que sale de otros datos: el total, la cantidad de productos. Nunca se guarda aparte.
paso: **La prueba:** si al cerrar el componente el dato se puede perder sin problema, no va en el servicio.
```

```pasos
titulo: computed o effect
paso: **¿Calculas un dato a partir de otro?** `computed`. Ejemplo: el total.
paso: **¿Llevas un dato a algo que no es de Angular?** `effect`. Ejemplo: `localStorage`.
paso: **No uses `effect` para cambiar otro signal:** eso es un `computed` escrito de la forma difícil.
```

#### Ejercicios

```practica
id: ng10-e5
tipo: escalon
nivel: 5
pregunta: Sale `TS2339: Property 'set' does not exist on type 'Signal<string>'` en `sesion.usuario.set('')`. ¿Cómo lo arreglas?
opciones:
- Quitar `asReadonly()`
- [x] Agregar al servicio un método `salir()` que haga `this._usuario.set('')`, y llamarlo
- Hacer `_usuario` público
pista: Mira el ejemplo de este tema.
paso: `usuario` es de solo lectura a propósito.
paso: El cambio se pide al servicio con un método; así solo el servicio cambia el estado.
```
