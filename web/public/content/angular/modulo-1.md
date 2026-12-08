# Módulo 1: Eventos y datos que cambian

**Objetivo:** que la página reaccione: un botón que cambia un dato, un dato que se calcula solo y un campo que se lee mientras escribes.

**Fuente:** documentación oficial de Angular 22. Probado con Angular CLI 22.3.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Un botón que cambia un dato · Básico · 15 min

#### Explicación

Un dato normal no avisa cuando cambia. Un **signal** sí: guarda un valor y Angular actualiza la página cada vez que cambia.

#### Ejemplos

```animacion
ng-evento
```

#### Ejercicios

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

### Tema 2: `set` · Básico · 15 min

#### Explicación

`update` calcula el nuevo valor a partir del anterior; `set` pone uno directo.

#### Ejemplos

```animacion
ng-set
```

#### Ejercicios

```practica
id: ng1-e6
tipo: escalon
nivel: 4
pregunta: Quieres volver a 3 vidas sin importar cuántas quedan. ¿Qué usas?
opciones:
- `this.vidas.update(n => n + 3)`
- [x] `this.vidas.set(3)`
- `this.vidas = 3`
pista: Mira el ejemplo de este tema.
paso: `update` suma a lo que haya; `set` pone el valor directo.
paso: `this.vidas = 3` reemplaza el signal por un número y la página deja de enterarse de los cambios.
```

### Tema 3: `computed` · Básico · 15 min

#### Explicación

Un dato que depende de otro se calcula, no se cambia a mano.

**Un campo de texto.** El mismo signal, ahora lleno con lo que escribes.

#### Ejemplos

```animacion
ng-computed
```

```animacion
ng-campo
```

#### Ejercicios

```practica
id: ng1-e5
tipo: escalon
nivel: 3
pregunta: Escribe la línea de la clase que crea `vivo`, que es `true` mientras `vidas()` sea mayor que 0.
texto: vivo = computed(() => this.vidas() > 0);
texto: vivo = computed(() => this.vidas() > 0)
pista: Mira el ejemplo de este tema.
paso: Se usa `computed`, que recibe una función.
paso: Respuesta: `vivo = computed(() => this.vidas() > 0);`.
```

### Tema 4: El error más común · Básico · 15 min

#### Explicación

Olvidar los paréntesis al leer un signal.

#### Ejemplos

```animacion
ng-olvido
```

#### Ejercicios

```practica
id: ng1-e2
tipo: escalon
nivel: 2
pregunta: ¿Qué escribes en el HTML para mostrar el signal `vidas`?
texto: {{ vidas() }}
pista: Mira el ejemplo de este tema.
paso: Un signal se lee llamándolo, con paréntesis.
paso: Respuesta: `{{ vidas() }}`.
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
pista: Mira el ejemplo de este tema.
paso: Se está mostrando el signal mismo, no su valor.
paso: Se arregla llamándolo: `{{ vidas() }}`. La terminal también lo avisa con NG8109.
```
