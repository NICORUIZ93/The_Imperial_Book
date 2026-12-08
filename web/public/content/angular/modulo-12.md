# Módulo 12: Interoperabilidad RxJS ↔ Signals

**Objetivo:** reconocer un Observable, transformarlo con los operadores más usados de RxJS y pasar de Observable a signal (y al revés) sin fugas de memoria, sabiendo cuándo conviene cada uno.

**Fuente:** documentación oficial de Angular 22 (angular.dev) y de RxJS 7.8. Probado el 8 de diciembre de 2026 con Angular 22.3: `of` e `interval` con `subscribe`, `pipe` con `filter` y `map`, una búsqueda con `toObservable`, `debounceTime`, `distinctUntilChanged` y `switchMap`, `toSignal` con `initialValue`, `takeUntilDestroyed` al quitar un componente con `@if`, y los errores TS2532 y NG0203.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Observable y subscribe() · Básico · 15 min

#### Explicación

Un signal tiene un valor ahora. Un **Observable** es un **flujo** (stream): entrega valores a lo largo del tiempo, como los segundos de un reloj o las letras que alguien escribe. Viene de la librería **RxJS**, que ya trae todo proyecto de Angular. Un Observable no hace nada hasta que alguien se **suscribe** con `subscribe()`, que recibe una función: esa función se ejecuta con cada valor que llega.

#### Ejemplos

```animacion
a12-observable
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ver los precios en la consola
paso: En `app.ts`, arriba: `import { of } from 'rxjs';`.
paso: En la clase `App`: `constructor() { of(2500, 2200, 3000).subscribe(precio => console.log('Llegó', precio)); }`.
paso: Abre la consola del navegador (F12): aparecen `Llegó 2500`, `Llegó 2200` y `Llegó 3000`, en ese orden.
```

```pasos
titulo: Ejemplo 2 · Un valor por segundo
paso: Cambia el `import` por `import { interval } from 'rxjs';` y agrega `signal` al `import` de `@angular/core`.
paso: En la clase: `segundos = signal(0);`.
paso: En el constructor: `interval(1000).subscribe(n => this.segundos.set(n));`.
paso: En `app.html`: `<p>Segundos: {{ segundos() }}</p>`. El número sube uno por segundo.
```

### Tema 2: Operadores: pipe(), map() y filter() · Básico · 15 min

#### Explicación

Un **operador** es una función de RxJS que se pone en el camino del flujo. Se ponen dentro de `pipe()`, separados por coma, y se aplican en orden. `filter()` deja pasar solo los valores que cumplen una condición; `map()` cambia cada valor que pasa por otro. Todos se importan de `rxjs`.

#### Ejemplos

```animacion
a12-map-filter
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Solo map
paso: Importa: `import { map, of } from 'rxjs';`.
paso: En el constructor: `of(2500, 2200, 3000).pipe(map(p => p + 500)).subscribe(p => console.log(p));`.
paso: La consola muestra 3000, 2700 y 3500: cada precio con 500 pesos más.
```

```pasos
titulo: Ejemplo 2 · De número a texto
paso: `map` puede devolver otro tipo: `of(2500, 2200, 3000).pipe(map(p => 'Cuesta ' + p + ' pesos')).subscribe(t => console.log(t));`.
paso: Entra un número y sale un texto: `Cuesta 2500 pesos`, `Cuesta 2200 pesos`, `Cuesta 3000 pesos`.
```

### Tema 3: debounceTime() y distinctUntilChanged() · Básico · 15 min

#### Explicación

En un buscador, pedir resultados con cada letra es un desperdicio. `debounceTime(300)` espera a que pasen 300 milisegundos sin valores nuevos y deja pasar solo el último. `distinctUntilChanged()` no deja pasar un valor si es igual al anterior. Juntos son la forma más común de RxJS en una aplicación Angular.

#### Ejemplos

```animacion
a12-debounce
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Esperar más
paso: En el código de la animación, cambia `debounceTime(300)` por `debounceTime(800)`.
paso: Escribe «pan» y mira la consola: no aparece nada mientras escribes.
paso: 800 ms después de la última letra aparece `Buscando: pan`. Más espera, menos búsquedas; menos espera, respuesta más rápida.
```

```pasos
titulo: Ejemplo 2 · Probar distinctUntilChanged()
paso: Con «pan» escrito, borra la n y vuélvela a poner rápido (antes de 300 ms).
paso: La consola no muestra otro `Buscando: pan`: el valor es igual al anterior y `distinctUntilChanged()` lo detuvo.
paso: Quita `distinctUntilChanged()` del `pipe` y repite: ahora sí sale `Buscando: pan` otra vez.
```

### Tema 4: switchMap() · Intermedio · 20 min

#### Explicación

Buscar en un servidor también es un Observable: la respuesta llega después. `switchMap()` recibe cada valor (el texto) y lo **cambia** por otro Observable (la búsqueda). Si llega un texto nuevo mientras la búsqueda anterior no ha respondido, abandona la anterior. Así nunca se muestran resultados de algo que ya no está escrito. En el capítulo de HTTP la búsqueda será un pedido real.

#### Ejemplos

```animacion
a12-switchmap
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ver cuándo se busca
paso: En el `switchMap`, cambia `t => this.buscar(t)` por `t => { console.log('Buscando:', t); return this.buscar(t); }`.
paso: Escribe «pan» seguido: la consola muestra un solo `Buscando: pan`, gracias a `debounceTime`.
paso: La lista queda con «Pan de bono».
```

```pasos
titulo: Ejemplo 2 · Una búsqueda más lenta
paso: En `buscar`, cambia `delay(500)` por `delay(3000)`.
paso: Escribe «pan», espera medio segundo y escribe «man» en su lugar.
paso: Tres segundos después la lista muestra solo «Mantecada»: la búsqueda de «pan» se abandonó y nunca aparece.
```

### Tema 5: toSignal() · Básico · 15 min

#### Explicación

`toSignal()` convierte un Observable en un signal: se suscribe por ti y guarda el último valor que llegó. Se importa de `@angular/core/rxjs-interop`. Su opción **initialValue** (valor inicial) dice cuánto vale el signal antes del primer dato. En la plantilla se lee como cualquier signal, y Angular cancela la suscripción solo cuando el componente se destruye.

#### Ejemplos

```animacion
a12-tosignal
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Más rápido
paso: `medios = toSignal(interval(500), { initialValue: 0 });`.
paso: En el HTML: `<p>{{ medios() }}</p>`.
paso: Sube dos veces por segundo: a los 3 segundos va en 5.
```

```pasos
titulo: Ejemplo 2 · Con operadores
paso: Importa `map` junto a `interval`: `import { interval, map } from 'rxjs';`.
paso: `texto = toSignal(interval(1000).pipe(map(n => 'Van ' + n + ' segundos')), { initialValue: 'Van 0 segundos' });`.
paso: En el HTML: `<p>{{ texto() }}</p>`. El texto cambia cada segundo.
```

### Tema 6: toObservable() · Básico · 15 min

#### Explicación

`toObservable()` hace lo contrario: convierte un signal en un Observable que entrega cada valor nuevo del signal. Sirve para aplicarle a un signal los operadores de RxJS, como `debounceTime` o `switchMap`. También se importa de `@angular/core/rxjs-interop` y se llama al crear el componente, por ejemplo en un campo de la clase.

#### Ejemplos

```animacion
a12-toobservable
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ida y vuelta
paso: Importa `toObservable` y `toSignal` de `@angular/core/rxjs-interop`, y `map` de `rxjs`.
paso: En la clase: `cantidad = signal(1);`.
paso: Otro campo: `precio = toSignal(toObservable(this.cantidad).pipe(map(c => c * 2500)), { initialValue: 2500 });`.
paso: En el HTML: `<button (click)="cantidad.set(cantidad() + 1)">Otro pan de bono</button>`.
paso: Debajo: `<p>Pagas: {{ precio() }}</p>`. Al tocar el botón, pasa a 5000.
```

### Tema 7: takeUntilDestroyed() · Intermedio · 15 min

#### Explicación

Una suscripción hecha con `subscribe()` sigue viva aunque el componente se destruya: sigue gastando memoria y ejecutando código. Eso es una **fuga de memoria** (memory leak). `takeUntilDestroyed()` es un operador de Angular que corta el flujo cuando el componente se destruye. Se pone dentro de `pipe()` y, como `inject()`, solo funciona al crear el componente.

#### Ejemplos

```animacion
a12-takeuntildestroyed
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Dónde no funciona
paso: En `Reloj`, crea un método: `iniciar() { interval(1000).pipe(takeUntilDestroyed()).subscribe(); }`.
paso: En su plantilla, un botón: `<button (click)="iniciar()">Iniciar</button>`.
paso: Al tocarlo, la consola muestra: `` ERROR RuntimeError: NG0203: takeUntilDestroyed() can only be used within an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`. Find more at https://v22.angular.dev/errors/NG0203 ``.
paso: Solución: llama `takeUntilDestroyed()` en el constructor, como en la animación.
```

```pasos
titulo: Ejemplo 2 · Cuándo no hace falta
paso: `toSignal()` se cancela solo al destruir el componente: no necesita `takeUntilDestroyed()`.
paso: Lo necesitas cuando escribes tú el `subscribe()` en un componente que puede desaparecer (con `@if` o al cambiar de página).
```

### Tema 8: RxJS para flujos, signals para estado · Básico · 10 min

#### Explicación

El **estado** es lo que la página recuerda ahora: cuántos panes hay en el carrito, el total. Eso va en `signal` y `computed`. Un **flujo** es algo que pasa en el tiempo: letras que se escriben, un reloj, respuestas que tardan. Eso se maneja con RxJS y, al final, se lleva a la plantilla con `toSignal()`.

#### Ejemplos

```animacion
a12-criterio
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Decidir con una pregunta
paso: **¿Es un valor que cambia cuando alguien lo cambia?** El carrito, el usuario, un filtro elegido: `signal`.
paso: **¿Se calcula de otros valores?** El total, la cantidad de productos: `computed`.
paso: **¿Importa cuándo llega o hay que esperar, cancelar o combinar?** Un buscador, un reloj, pedidos que se reemplazan: RxJS, y luego `toSignal()`.
```

### Tema 9: El error más común: toSignal() sin initialValue · Básico · 10 min

#### Explicación

Sin `initialValue`, antes del primer dato el signal vale `undefined`. Si la plantilla hace una cuenta con él, `ng build` se niega a compilar con el error TS2532: «el objeto puede ser undefined».

#### Ejemplos

```animacion
a12-sin-inicial
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Otra salida: aceptar el undefined
paso: Deja `segundos = toSignal(interval(1000));`, sin `initialValue`.
paso: En el HTML usa `??`, que da un valor de reemplazo cuando hay `undefined`: `<p>{{ (segundos() ?? 0) + 1 }}</p>`.
paso: Compila sin error y muestra 1 mientras llega el primer dato.
```
