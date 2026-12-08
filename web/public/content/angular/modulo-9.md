# Módulo 9: RxJS esencial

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

#### Ejercicios

```practica
id: ng9-e1
tipo: escalon
nivel: 1
pregunta: Escribe el campo `reloj` que convierte `interval(1000)` en signal y empieza en 0.
texto: reloj = toSignal(interval(1000), { initialValue: 0 });
texto: reloj = toSignal(interval(1000), {initialValue: 0});
pista: Como `segundos` en la explicación.
paso: `toSignal(observable, { initialValue: ... })`.
paso: Respuesta: `reloj = toSignal(interval(1000), { initialValue: 0 });`.
```

### Tema 2: Transformar cada valor · Básico · 15 min

#### Explicación



#### Ejemplos

```animacion
ng-rx-map
```

#### Ejercicios

```practica
id: ng9-e2
tipo: escalon
nivel: 2
pregunta: Escribe solo el `pipe` que convierte cada número `n` en `n * 2`.
texto: .pipe(map(n => n * 2))
texto: pipe(map(n => n * 2))
texto: .pipe(map((n) => n * 2))
pista: Mira el ejemplo de este tema.
paso: Dentro de `pipe`, `map` recibe cada valor y devuelve el nuevo.
paso: Respuesta: `.pipe(map(n => n * 2))`.
```

### Tema 3: Esperar antes de buscar · Básico · 15 min

#### Explicación

Es el uso más común de RxJS en una aplicación Angular.

#### Ejemplos

```animacion
ng-rx-debounce
```

#### Ejercicios

```practica
id: ng9-e3
tipo: escalon
nivel: 3
pregunta: Escribe el `pipe` que deja pasar el texto solo cuando pasan 500 ms sin escribir.
texto: .pipe(debounceTime(500))
texto: pipe(debounceTime(500))
pista: Mira el ejemplo de este tema.
paso: `debounceTime(ms)` espera ese tiempo sin valores nuevos.
paso: Respuesta: `.pipe(debounceTime(500))`.
```

```practica
id: ng9-e4
tipo: escalon
nivel: 4
pregunta: `filtro` es un signal. Escribe la expresión que lo convierte en Observable.
texto: toObservable(this.filtro)
texto: toObservable(filtro)
pista: Mira el ejemplo de este tema.
paso: De signal a Observable es `toObservable`.
paso: Respuesta: `toObservable(this.filtro)`.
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
paso: **Usarlo.** `@for (p of productos(); track p.id)`, igual que en el capítulo 8. En código nuevo, `httpResource` hace lo mismo y además da cargando y error.
```

#### Ejercicios

```practica
id: ng9-e5
tipo: escalon
nivel: 5
pregunta: Sale `TS2532: Object is possibly 'undefined'.` en `{{ reloj() + 1 }}`. ¿Qué falta?
opciones:
- Importar `map`
- [x] Darle `initialValue` al `toSignal`
- Cambiar `interval` por `signal`
pista: Mira el ejemplo de este tema.
paso: Sin `initialValue`, antes del primer dato `reloj()` es `undefined`.
paso: Con `{ initialValue: 0 }` siempre es un número.
```
