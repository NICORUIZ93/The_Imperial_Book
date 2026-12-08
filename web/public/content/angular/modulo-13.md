# Módulo 13: RxJS esencial

**Objetivo:** entender los Observables (datos que llegan en el tiempo), transformarlos con `pipe` y `map`, esperar con `debounceTime` y llevarlos a signals con `toSignal`.

**Fuente:** documentación oficial de Angular 22 y de RxJS. Probado con Angular CLI 22.3.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Observables y toSignal · Básico · 15 min

#### Explicación

Un signal tiene un valor ahora. Un **Observable** es distinto: entrega valores a lo largo del tiempo, como los segundos de un reloj o lo que escribe alguien. Angular los convierte en signals con `toSignal`.

#### Ejemplos

```animacion
ng-rx
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Más rápido
paso: `medios = toSignal(interval(500), { initialValue: 0 });`.
paso: En el HTML: `<p>{{ medios() }}</p>`.
paso: Sube dos veces por segundo: a los 3 segundos va en 5 o 6.
```

```pasos
titulo: Ejemplo 2 · Empezar sin esperar
paso: `interval(1000)` espera un segundo antes de entregar el primer 0.
paso: `timer(0, 1000)` entrega el 0 enseguida y después uno por segundo: `ya = toSignal(timer(0, 1000), { initialValue: 0 });`.
paso: Se importa igual que `interval`: `import { interval, timer } from 'rxjs';`.
```

### Tema 2: Transformar cada valor · Básico · 15 min

#### Explicación

Un Observable entrega valores uno tras otro. Con `pipe` se ponen pasos en el camino, y `map` cambia cada valor antes de que llegue: lo multiplica, le da formato, saca una parte.

#### Ejemplos

```animacion
ng-rx-map
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Convertir en texto
paso: `texto = toSignal(interval(1000).pipe(map(n => 'Van ' + n + ' segundos')), { initialValue: 'Van 0 segundos' });`.
paso: `map` puede devolver otro tipo: entra un número y sale un texto.
paso: En el HTML: `<p>{{ texto() }}</p>`.
```

```pasos
titulo: Ejemplo 2 · Dejar pasar solo algunos
paso: `filter` deja pasar un valor solo si cumple la condición: `pares = toSignal(interval(1000).pipe(filter(n => n % 2 === 0)), { initialValue: 0 });`.
paso: `n % 2 === 0` es «n es par». El 1, el 3, el 5 no pasan.
paso: Se ve 0, 2, 4…, uno cada dos segundos. `filter` se importa de `rxjs`, como `map`.
```

### Tema 3: Esperar antes de buscar · Básico · 15 min

#### Explicación

Es el uso más común de RxJS en una aplicación Angular.

#### Ejemplos

```animacion
ng-rx-debounce
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Esperar más
paso: Cambia `debounceTime(300)` por `debounceTime(800)`.
paso: Escribe «pan» seguido: mientras escribes, «Buscando» no cambia.
paso: 800 ms después de la última letra aparece «pan». Más tiempo, menos pedidos; menos tiempo, respuesta más rápida.
```

```pasos
titulo: Ejemplo 2 · No buscar lo mismo dos veces
paso: Agrega otro paso: `toObservable(this.texto).pipe(debounceTime(800), distinctUntilChanged())`.
paso: Si escribes «pan», borras una letra y la vuelves a poner, después de esperar el texto es otra vez «pan».
paso: `distinctUntilChanged()` no lo deja pasar porque es igual al anterior: no se repite la búsqueda.
```

### Tema 4: El error más común · Básico · 15 min

#### Explicación

Olvidar `initialValue`.

**Donde vas a ver Observables.** `HttpClient`, la forma anterior a `httpResource` de pedir datos, devuelve Observables. Lo vas a encontrar en proyectos que ya existen.

#### Ejemplos

```animacion
ng-rx-inicial
```

```pasos
titulo: Los productos con HttpClient y toSignal
paso: **Pedir HttpClient.** En la clase: `private http = inject(HttpClient);` (con su `import` desde `@angular/common/http`).
paso: **Pedir los datos.** `this.http.get<Producto[]>('/productos.json')` devuelve un Observable que entrega la lista una vez.
paso: **Volverlo signal.** `productos = toSignal(this.http.get<Producto[]>('/productos.json'), { initialValue: [] });`. Mientras llega, la lista está vacía.
paso: **Usarlo.** `@for (p of productos(); track p.id)`, igual que en el capítulo 12. En código nuevo, `httpResource` hace lo mismo y además da cargando y error.
```
