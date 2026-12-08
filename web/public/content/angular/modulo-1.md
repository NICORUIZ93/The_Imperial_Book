# Módulo 1: Eventos y datos que cambian

**Objetivo:** que la página reaccione: un botón que cambia un dato, un dato que se calcula solo y un campo que se lee mientras escribes.

**Fuente:** documentación oficial de Angular 22 ([Signals](https://angular.dev/guide/signals), [Eventos](https://angular.dev/guide/templates/event-listeners)). Probado con Angular CLI 22.3.

## Aprende construyendo

### Tema 1: Antes necesitas · Básico · 5 min

El [capítulo 0](/curso/angular/0): una clase con datos y `{{ }}` para mostrarlos en el HTML.

```practica
id: ng1-pre1
tipo: gancho
nivel: 1
pregunta: La clase tiene `titulo = 'Tienda';`. ¿Qué escribes en el HTML para mostrarlo?
texto: {{ titulo }}
pista: Capítulo 0, nivel 1.
paso: Lo que va entre `{{ }}` se reemplaza por el valor de la clase.
paso: Respuesta: `{{ titulo }}`.
```

### Tema 2: Explicación · Básico · 15 min

```video
id: pendiente
```

Un dato normal no avisa cuando cambia. Un **signal** sí: guarda un valor y Angular actualiza la página cada vez que cambia ([Signals](https://angular.dev/guide/signals)).

```animacion
ng-evento
```

### Tema 3: Subir de nivel · Básico · 35 min

**Nivel 1 · `set`.** `update` calcula el nuevo valor a partir del anterior; `set` pone uno directo.

```animacion
ng-set
```

**Nivel 2 · `computed`.** Un dato que depende de otro se calcula, no se cambia a mano.

```animacion
ng-computed
```

**Nivel 3 · Un campo de texto.** El mismo signal, ahora lleno con lo que escribes ([Eventos](https://angular.dev/guide/templates/event-listeners)).

```animacion
ng-campo
```

**Nivel 4 · El error más común.** Olvidar los paréntesis al leer un signal.

```animacion
ng-olvido
```

### Tema 4: Tu práctica · Básico · 20 min

Escribe el código tal cual; no importan los espacios ni las mayúsculas.

```practica
id: ng1-e1
tipo: escalon
nivel: 1
pregunta: Escribe la línea de la clase que crea un signal `vidas` que empieza en 3.
texto: vidas = signal(3);
texto: vidas = signal(3)
pista: Como `cuenta = signal(0);` de la explicación.
paso: Un signal se crea con `signal(valor inicial)`.
paso: Respuesta: `vidas = signal(3);`.
```

```practica
id: ng1-e2
tipo: escalon
nivel: 2
pregunta: ¿Qué escribes en el HTML para mostrar el signal `vidas`?
texto: {{ vidas() }}
pista: Nivel 4: no olvides los paréntesis.
paso: Un signal se lee llamándolo, con paréntesis.
paso: Respuesta: `{{ vidas() }}`.
```

```practica
id: ng1-e3
tipo: escalon
nivel: 2
pregunta: Escribe el botón que llama al método `perder()` cuando se toca. Su texto es «Perder».
texto: <button (click)="perder()">Perder</button>
texto: <button (click)='perder()'>Perder</button>
pista: Como el botón Sumar de la explicación.
paso: `(click)="método()"` llama al método al tocar.
paso: Respuesta: `<button (click)="perder()">Perder</button>`.
```

```practica
id: ng1-e4
tipo: escalon
nivel: 3
pregunta: Dentro de `perder()`, escribe la línea que le resta 1 a `vidas`.
texto: this.vidas.update(n => n - 1);
texto: this.vidas.update((n) => n - 1);
texto: this.vidas.update(v => v - 1);
texto: this.vidas.update((v) => v - 1);
pista: Como `sumar()`, pero restando.
paso: `update` recibe el valor actual y devuelve el nuevo.
paso: Respuesta: `this.vidas.update(n => n - 1);`.
```

```practica
id: ng1-e5
tipo: escalon
nivel: 3
pregunta: Escribe la línea de la clase que crea `vivo`, que es `true` mientras `vidas()` sea mayor que 0.
texto: vivo = computed(() => this.vidas() > 0);
texto: vivo = computed(() => this.vidas() > 0)
pista: Nivel 2: un dato que se calcula de otro.
paso: Se usa `computed`, que recibe una función.
paso: Respuesta: `vivo = computed(() => this.vidas() > 0);`.
```

```practica
id: ng1-e6
tipo: escalon
nivel: 4
pregunta: Quieres volver a 3 vidas sin importar cuántas quedan. ¿Qué usas?
opciones:
- `this.vidas.update(n => n + 3)`
- [x] `this.vidas.set(3)`
- `this.vidas = 3`
pista: Nivel 1.
paso: `update` suma a lo que haya; `set` pone el valor directo.
paso: `this.vidas = 3` reemplaza el signal por un número y la página deja de enterarse de los cambios.
```

```practica
id: ng1-e7
tipo: escalon
nivel: 5
pregunta: La página muestra «Vidas: [Signal (vidas): 3]». ¿Qué falta?
opciones:
- Importar `signal`
- [x] Los paréntesis: `{{ vidas() }}`
- Usar `set` en vez de `update`
pista: Nivel 4.
paso: Se está mostrando el signal mismo, no su valor.
paso: Se arregla llamándolo: `{{ vidas() }}`. La terminal también lo avisa con NG8109.
```

### Tema 5: ¿Qué método es? · Básico · 5 min

```practica
id: ng1-mix1
tipo: mezcla
nivel: 2
pregunta: El total de un carrito es la suma de sus precios. ¿Cómo lo guardas?
opciones:
- Un signal que cambias a mano cada vez
- [x] Un `computed` a partir de los precios
- Un número normal en la clase
pista: ¿Depende de otro dato?
paso: El total depende de los precios.
paso: Lo que depende de otro dato es un `computed`: se recalcula solo.
```

```practica
id: ng1-mix2
tipo: mezcla
nivel: 3
pregunta: Un botón «Me gusta» suma 1 cada vez. ¿Qué usas?
opciones:
- [x] `update(n => n + 1)`
- `set(1)`
- `computed`
pista: El nuevo valor depende del anterior.
paso: Hay que partir del valor que había.
paso: Eso es `update`; `set(1)` lo dejaría siempre en 1.
```

```practica
id: ng1-mix3
tipo: mezcla
nivel: 3
pregunta: Un botón «Vaciar carrito» deja la cantidad en 0. ¿Qué usas?
opciones:
- `update(n => n - 1)`
- [x] `set(0)`
- `computed`
pista: No importa cuánto había.
paso: El valor nuevo no depende del anterior.
paso: Eso es `set(0)`.
```

### Tema 6: De la documentación · Básico · 15 min

La documentación oficial está en inglés; esto es lo que vas a reconocer en cada página:

- [Guía de signals](https://angular.dev/guide/signals): `signal(0)`, `count.set(3)`, `count.update((value) => value + 1)` y `computed(() => count() * 2)`. Son los mismos cuatro de este capítulo, con otros nombres.
- [Escuchar eventos](https://angular.dev/guide/templates/event-listeners): cómo se escribe `(click)` y los demás eventos en el HTML.
