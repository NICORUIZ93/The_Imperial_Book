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

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un botón «Me gusta»
paso: En la clase: `likes = signal(0);`.
paso: En el HTML, el número: `<p>Me gusta: {{ likes() }}</p>`.
paso: El botón suma directo desde el HTML: `<button (click)="likes.update(n => n + 1)">Me gusta</button>`.
paso: Cada toque suma 1: 1, 2, 3…
```

```pasos
titulo: Ejemplo 2 · Restar en vez de sumar
paso: En la clase: `vidas = signal(3);`.
paso: En el HTML: `<p>Vidas: {{ vidas() }}</p>`.
paso: El botón resta: `<button (click)="vidas.update(n => n - 1)">Perder vida</button>`.
paso: Cada toque resta 1: 2, 1, 0, -1… (en el capítulo 2 se apaga al llegar a 0).
```

```pasos
titulo: Ejemplo 3 · De a 5, con un método
paso: En la clase: `puntos = signal(0);`.
paso: Un método que suma 5: `ganar() { this.puntos.update(n => n + 5); }`.
paso: En el HTML: `<p>Puntos: {{ puntos() }}</p>` y `<button (click)="ganar()">Ganar</button>`.
paso: Cada toque suma 5: 5, 10, 15… Cuando la cuenta es más larga que una línea, va en un método.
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

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Elegir un color
paso: En la clase: `color = signal('rojo');`.
paso: En el HTML: `<p>Color: {{ color() }}</p>`.
paso: Dos botones: `<button (click)="color.set('azul')">Azul</button>` y `<button (click)="color.set('verde')">Verde</button>`.
paso: Cada botón pone su color, sin importar cuál había.
```

```pasos
titulo: Ejemplo 2 · Encender y apagar
paso: En la clase: `encendido = signal(false);`.
paso: En el HTML: `<p>Encendido: {{ encendido() }}</p>`.
paso: `<button (click)="encendido.set(true)">Encender</button>` y `<button (click)="encendido.set(false)">Apagar</button>`.
paso: La página muestra `true` o `false` según el último botón tocado.
```

```pasos
titulo: Ejemplo 3 · Sumar y reiniciar
paso: Con `puntos = signal(0);` y el método `ganar()` del tema anterior.
paso: Otro botón: `<button (click)="puntos.set(0)">Reiniciar</button>`.
paso: Ganar usa `update` (depende de lo que había); Reiniciar usa `set` (siempre 0).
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

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Precio con IVA
paso: En la clase: `precio = signal(1000);`.
paso: El calculado: `conIva = computed(() => this.precio() * 1.19);`.
paso: En el HTML: `<p>Con IVA: {{ conIva() }}</p>`. Muestra 1190.
paso: Si el precio cambia con `set`, el precio con IVA cambia solo.
```

```pasos
titulo: Ejemplo 2 · Un saludo calculado
paso: En la clase: `nombre = signal('Ana');`.
paso: El calculado: `saludo = computed(() => 'Hola, ' + this.nombre());`.
paso: En el HTML: `<p>{{ saludo() }}</p>`. Muestra «Hola, Ana».
```

```pasos
titulo: Ejemplo 3 · Sí o no según un dato
paso: Con `vidas = signal(3);`.
paso: El calculado: `vivo = computed(() => this.vidas() > 0);`.
paso: En el HTML: `<p>{{ vivo() ? 'Sigue jugando' : 'Perdiste' }}</p>`.
paso: `condición ? A : B` muestra A si se cumple y B si no. Al llegar a 0 vidas dice «Perdiste».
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

### Tema 4: La tecla Enter · Básico · 15 min

#### Explicación

`(click)` escucha un toque. Angular también escucha el teclado: `(keyup.enter)` se ejecuta cuando sueltas Enter dentro de un campo. Sirve para agregar algo sin tocar un botón.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · Saludar al presionar Enter
paso: En la clase: `saludo = signal('');`.
paso: En el HTML: `<input #campo (keyup.enter)="saludo.set('Hola, ' + campo.value)" />`. `#campo` le pone nombre al campo para leer lo escrito con `campo.value`.
paso: Debajo: `<p>{{ saludo() }}</p>`. Escribe «Ana» y presiona Enter: «Hola, Ana».
```

```pasos
titulo: Ejemplo 2 · Una lista de tareas
paso: En la clase: `tareas = signal<string[]>([]);` y `agregar(t: string) { this.tareas.update(lista => [...lista, t]); }`.
paso: El campo: `<input #campo (keyup.enter)="agregar(campo.value); campo.value = ''" />`. Después del `;` va una segunda orden: dejar el campo vacío.
paso: La lista: `@for (t of tareas(); track $index) { <p>{{ t }}</p> }` (el `@for` se explica en el capítulo 3). Escribe «Comprar pan», Enter, «Hornear», Enter: se ven las dos y el campo queda vacío.
```

#### Ejercicios

```practica
id: ng1-e8
tipo: escalon
nivel: 3
pregunta: Escribe un campo que llame `buscar(campo.value)` al presionar Enter.
texto: <input #campo (keyup.enter)="buscar(campo.value)" />
texto: <input #campo (keyup.enter)="buscar(campo.value)">
pista: Como el ejemplo 1, con `buscar` en vez de `saludo.set`.
paso: `#campo` da nombre al campo; `(keyup.enter)` escucha Enter.
paso: Respuesta: `<input #campo (keyup.enter)="buscar(campo.value)" />`.
```

### Tema 5: El error más común · Básico · 15 min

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
