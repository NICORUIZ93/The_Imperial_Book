# Módulo 6: Servicios

**Objetivo:** guardar datos y funciones en un servicio para que varios componentes compartan lo mismo.

**Fuente:** documentación oficial de Angular 22. Probado con Angular CLI 22.3, que genera los servicios con `@Service()`.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Un servicio compartido · Básico · 15 min

#### Explicación

Con inputs y outputs (capítulo 4) los datos pasan de padre a hijo. Cuando muchos componentes, lejos unos de otros, necesitan el mismo dato, se guarda en un **servicio**.

#### Ejemplos

```animacion
ng-servicio
```

```animacion
ng-servicio-metodo
```

```animacion
ng-servicio-mas
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un contador que comparten dos componentes
paso: **El servicio:** `ng g s contador`. En la clase: `valor = signal(0);` y `sumar() { this.valor.update(v => v + 1); }`.
paso: **Un componente con el botón:** `contador = inject(Contador);` y en su HTML `<button (click)="contador.sumar()">Sumar</button>`.
paso: **Otro componente que solo muestra:** también `contador = inject(Contador);`, y en su HTML `<p>Valor: {{ contador.valor() }}</p>`. Al tocar Sumar dos veces, el otro muestra 2: los dos usan el mismo servicio.
```

```pasos
titulo: Ejemplo 2 · Un dato calculado en el servicio
paso: En el servicio, debajo de `valor`: `doble = computed(() => this.valor() * 2);` (agrega `computed` al `import`).
paso: En cualquier componente que lo pida: `<p>Doble: {{ contador.doble() }}</p>`.
paso: Con valor 2 se ve «Doble: 4». La cuenta vive en un solo lugar y todos la leen igual.
```

#### Ejercicios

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

### Tema 2: El error más común · Básico · 15 min

#### Explicación

Llamar `inject()` en el lugar equivocado.

#### Ejemplos

```animacion
ng-inject-mal
```

```pasos
titulo: Los lugares donde inject() funciona
paso: **En un campo de la clase.** `carrito = inject(Carrito);` Es la forma de este capítulo.
paso: **En el constructor.** `constructor() { const c = inject(Carrito); }` También funciona: el componente se está creando.
paso: **No en un método** que se llama después, como `agregar()`, ni dentro de un `(click)`: ahí sale NG0203.
paso: **La regla.** Se pide el servicio al crear el componente, se guarda en un campo y se usa todas las veces que haga falta.
```

#### Ejercicios

```practica
id: ng6-e5
tipo: escalon
nivel: 5
pregunta: En la consola del navegador sale `NG0203: ... inject() function must be called from an injection context`. ¿Qué pasó?
opciones:
- Falta `@Service()`
- [x] Se llamó `inject()` dentro de un método; debe ir en un campo o en el constructor
- El servicio no tiene signals
pista: Mira el ejemplo de este tema.
paso: NG0203 dice que `inject()` se llamó fuera del momento de crear el componente.
paso: Se arregla pidiéndolo en un campo: `carrito = inject(Carrito);`.
```
