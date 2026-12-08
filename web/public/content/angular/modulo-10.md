# Módulo 10: El estado de la aplicación

**Objetivo:** guardar lo que la aplicación recuerda (el carrito, el usuario) en un servicio que solo él puede cambiar, y que sobreviva a recargar la página.

**Fuente:** documentación oficial de Angular 22 ([Signals](https://angular.dev/guide/signals)): `asReadonly()` y `effect()`. Probado con Angular CLI 22.3.

## Aprende construyendo

### Tema 1: Antes necesitas · Básico · 5 min

El [capítulo 6](/curso/angular/6) (servicios) y el [capítulo 1](/curso/angular/1) (`computed`).

```practica
id: ng10-pre1
tipo: gancho
nivel: 1
pregunta: ¿Con qué decorador se marca un servicio en Angular 22?
texto: @Service()
pista: Capítulo 6.
paso: `ng g s` crea la clase con `@Service()`.
paso: Respuesta: `@Service()`.
```

### Tema 2: Explicación · Intermedio · 15 min

```video
id: pendiente
```

Si cualquier componente puede cambiar el carrito, cuando algo sale mal no se sabe quién fue. La regla: **solo el servicio cambia el estado**; los componentes lo leen y le piden cambios ([Signals](https://angular.dev/guide/signals)).

```animacion
ng-estado
```

### Tema 3: Subir de nivel · Intermedio · 30 min

**Nivel 1 · Guardar en el navegador.** `localStorage` es un espacio del navegador que no se borra al recargar. `effect()` sirve justo para esto: llevar un signal a algo que no es de Angular.

```animacion
ng-estado-guardar
```

**Nivel 2 · El error más común.** Querer cambiar el estado desde un componente.

```animacion
ng-estado-solo-lectura
```

**Nivel 3 · Qué va en el estado y qué no.**

```pasos
titulo: Decidir dónde va cada dato
paso: **En el servicio:** lo que varios componentes comparten o lo que debe sobrevivir a cambiar de página: el carrito, el usuario que inició sesión.
paso: **En el componente:** lo que solo le importa a él: si un menú está abierto, lo que se está escribiendo en un campo.
paso: **Calculado (`computed`):** lo que sale de otros datos: el total, la cantidad de productos. Nunca se guarda aparte.
paso: **La prueba:** si al cerrar el componente el dato se puede perder sin problema, no va en el servicio.
```

**Nivel 4 · `effect()` solo para lo de afuera.** La documentación recomienda `computed` para calcular y deja `effect()` para hablar con cosas que no son signals: `localStorage`, el título de la pestaña, un registro en la consola.

```pasos
titulo: computed o effect
paso: **¿Calculas un dato a partir de otro?** `computed`. Ejemplo: el total.
paso: **¿Llevas un dato a algo que no es de Angular?** `effect`. Ejemplo: `localStorage`.
paso: **No uses `effect` para cambiar otro signal:** eso es un `computed` escrito de la forma difícil.
```

### Tema 4: Tu práctica · Intermedio · 20 min

Escribe el código tal cual; no importan los espacios ni las mayúsculas.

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

```practica
id: ng10-e4
tipo: escalon
nivel: 4
pregunta: Escribe el `effect` que guarda `_usuario()` en `localStorage` con la clave `'usuario'`.
texto: effect(() => localStorage.setItem('usuario', this._usuario()));
texto: effect(() => localStorage.setItem("usuario", this._usuario()));
pista: Nivel 1 (aquí es texto: no hace falta `JSON.stringify`).
paso: `effect(() => ...)` se repite cada vez que cambia `_usuario`.
paso: Respuesta: `effect(() => localStorage.setItem('usuario', this._usuario()));`.
```

```practica
id: ng10-e5
tipo: escalon
nivel: 5
pregunta: Sale `TS2339: Property 'set' does not exist on type 'Signal<string>'` en `sesion.usuario.set('')`. ¿Cómo lo arreglas?
opciones:
- Quitar `asReadonly()`
- [x] Agregar al servicio un método `salir()` que haga `this._usuario.set('')`, y llamarlo
- Hacer `_usuario` público
pista: Nivel 2.
paso: `usuario` es de solo lectura a propósito.
paso: El cambio se pide al servicio con un método; así solo el servicio cambia el estado.
```

### Tema 5: ¿Qué método es? · Intermedio · 5 min

```practica
id: ng10-mix1
tipo: mezcla
nivel: 2
pregunta: Un menú desplegable abierto o cerrado. ¿Dónde guardas ese dato?
opciones:
- En un servicio de estado
- [x] En un signal del propio componente
- En `localStorage`
pista: Nivel 3.
paso: Solo le importa al menú y se puede perder sin problema.
paso: Va en el componente.
```

```practica
id: ng10-mix2
tipo: mezcla
nivel: 3
pregunta: El idioma elegido debe seguir igual mañana. ¿Qué usas?
opciones:
- Un `computed`
- [x] Un servicio con un `effect` que lo guarde en `localStorage`
- Un `input`
pista: Nivel 1.
paso: Debe sobrevivir a cerrar el navegador.
paso: Se guarda con `effect` en `localStorage` y se lee al empezar.
```

```practica
id: ng10-mix3
tipo: mezcla
nivel: 3
pregunta: El total del carrito. ¿Cómo lo tienes?
opciones:
- Un signal que actualizas en cada `agregar`
- [x] Un `computed` a partir de la lista
- Un `effect` que lo recalcula
pista: Nivel 4.
paso: El total sale de la lista.
paso: Lo que se calcula es `computed`; un `effect` sería la forma difícil.
```

### Tema 6: De la documentación · Intermedio · 10 min

En [Signals](https://angular.dev/guide/signals) (en inglés) vas a reconocer:

- `readonly count = this._count.asReadonly(); // public readonly`: la explicación, con un contador.
- La recomendación de usar `effect` solo para conectar signals con cosas que no son reactivas: el nivel 4.
