# Módulo 6: Servicios

**Objetivo:** guardar datos y funciones en un servicio para que varios componentes compartan lo mismo.

**Fuente:** documentación oficial de Angular 22 ([Crear y usar servicios](https://angular.dev/guide/di/creating-and-using-services)). Probado con Angular CLI 22.3, que genera los servicios con `@Service()`.

## Aprende construyendo

### Tema 1: Antes necesitas · Básico · 5 min

Los capítulos [1](/curso/angular/1) (signals, `update`, `computed`) y [4](/curso/angular/4) (varios componentes en una página).

```practica
id: ng6-pre1
tipo: gancho
nivel: 1
pregunta: Escribe la línea que le suma 1 al signal `cantidad` desde un método de la clase.
texto: this.cantidad.update(n => n + 1);
texto: this.cantidad.update((n) => n + 1);
pista: Capítulo 1.
paso: Para partir del valor anterior se usa `update`.
paso: Respuesta: `this.cantidad.update(n => n + 1);`.
```

### Tema 2: Explicación · Básico · 15 min

```video
id: pendiente
```

Con inputs y outputs (capítulo 4) los datos pasan de padre a hijo. Cuando muchos componentes, lejos unos de otros, necesitan el mismo dato, se guarda en un **servicio** ([Crear y usar servicios](https://angular.dev/guide/di/creating-and-using-services)).

```animacion
ng-servicio
```

### Tema 3: Subir de nivel · Intermedio · 30 min

**Nivel 1 · La lógica va en el servicio.**

```animacion
ng-servicio-metodo
```

**Nivel 2 · Un servicio con más cosas.**

```animacion
ng-servicio-mas
```

**Nivel 3 · El error más común.** Llamar `inject()` en el lugar equivocado.

```animacion
ng-inject-mal
```

**Nivel 4 · Dónde se puede usar `inject()`.**

```pasos
titulo: Los lugares donde inject() funciona
paso: **En un campo de la clase.** `carrito = inject(Carrito);` Es la forma de este capítulo.
paso: **En el constructor.** `constructor() { const c = inject(Carrito); }` También funciona: el componente se está creando.
paso: **No en un método** que se llama después, como `agregar()`, ni dentro de un `(click)`: ahí sale NG0203.
paso: **La regla.** Se pide el servicio al crear el componente, se guarda en un campo y se usa todas las veces que haga falta.
```

### Tema 4: Tu práctica · Intermedio · 20 min

Escribe el código tal cual; no importan los espacios ni las mayúsculas.

```practica
id: ng6-e1
tipo: escalon
nivel: 1
pregunta: Escribe el comando que crea un servicio llamado `sesion`.
texto: ng generate service sesion
texto: ng g s sesion
texto: ng g service sesion
texto: ng generate s sesion
pista: Como `ng g s carrito`.
paso: `ng generate service` seguido del nombre; corto: `ng g s`.
paso: Respuesta: `ng g s sesion`.
```

```practica
id: ng6-e2
tipo: escalon
nivel: 2
pregunta: ¿Qué decorador pone Angular 22 encima de la clase de un servicio nuevo?
texto: @Service()
pista: Explicación, paso 2.
paso: `ng g s` crea la clase con `@Service()`.
paso: Eso la deja disponible para toda la aplicación.
```

```practica
id: ng6-e3
tipo: escalon
nivel: 3
pregunta: Escribe el campo de un componente que pide el servicio `Sesion` y lo guarda en `sesion`.
texto: sesion = inject(Sesion);
texto: sesion = inject(Sesion)
pista: Como `carrito = inject(Carrito);`.
paso: Se usa `inject` con la clase del servicio.
paso: Respuesta: `sesion = inject(Sesion);`.
```

```practica
id: ng6-e4
tipo: escalon
nivel: 4
pregunta: El servicio `Sesion` tiene un signal `usuario`. Escribe cómo mostrarlo en el HTML del componente del ejercicio anterior.
texto: {{ sesion.usuario() }}
pista: Como `{{ carrito.cantidad() }}`.
paso: Primero el campo (`sesion`), luego el signal, con paréntesis.
paso: Respuesta: `{{ sesion.usuario() }}`.
```

```practica
id: ng6-e5
tipo: escalon
nivel: 5
pregunta: En la consola del navegador sale `NG0203: ... inject() function must be called from an injection context`. ¿Qué pasó?
opciones:
- Falta `@Service()`
- [x] Se llamó `inject()` dentro de un método; debe ir en un campo o en el constructor
- El servicio no tiene signals
pista: Nivel 3.
paso: NG0203 dice que `inject()` se llamó fuera del momento de crear el componente.
paso: Se arregla pidiéndolo en un campo: `carrito = inject(Carrito);`.
```

### Tema 5: ¿Qué método es? · Intermedio · 5 min

```practica
id: ng6-mix1
tipo: mezcla
nivel: 2
pregunta: El nombre del usuario se muestra en el menú, en el perfil y en el pie de página. ¿Dónde lo guardas?
opciones:
- En un signal de cada componente
- [x] En un servicio que los tres piden con `inject`
- En un `output`
pista: Muchos componentes, el mismo dato.
paso: Tres copias se desordenan: cambiar una no cambia las otras.
paso: Un servicio guarda una sola copia que todos comparten.
```

```practica
id: ng6-mix2
tipo: mezcla
nivel: 3
pregunta: Un botón de una tarjeta debe avisarle solo a su lista padre que lo borren. ¿Qué usas?
opciones:
- [x] Un `output`
- Un servicio
- `inject`
pista: Hijo a padre directo.
paso: Es un aviso de un hijo a su padre, que está al lado.
paso: Eso es un `output` (capítulo 4). El servicio es para datos que muchos comparten.
```

```practica
id: ng6-mix3
tipo: mezcla
nivel: 3
pregunta: El total del carrito depende de la cantidad guardada en el servicio. ¿Qué pones en el servicio?
opciones:
- Otro signal que actualizas a mano
- [x] Un `computed`
- Un `input`
pista: Nivel 2.
paso: Un dato que depende de otro es un `computed`.
paso: Dentro de un servicio funciona igual que en un componente.
```

### Tema 6: De la documentación · Intermedio · 10 min

En [Crear y usar servicios](https://angular.dev/guide/di/creating-and-using-services) (en inglés) vas a reconocer:

- `ng generate service CUSTOM_NAME`: el comando del capítulo.
- `@Service()` encima de `export class BasicDataStore {`: el servicio.
- `dataStore = inject(BasicDataStore);`: cómo lo pide un componente, en un campo.
