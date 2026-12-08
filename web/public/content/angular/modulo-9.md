# Módulo 9: RxJS esencial

**Objetivo:** entender los Observables (datos que llegan en el tiempo), transformarlos con `pipe` y `map`, esperar con `debounceTime` y llevarlos a signals con `toSignal`.

**Fuente:** documentación oficial de Angular 22 ([Signals y RxJS](https://angular.dev/ecosystem/rxjs-interop)) y de [RxJS](https://rxjs.dev/guide/overview). Probado con Angular CLI 22.3.

## Aprende construyendo

### Tema 1: Antes necesitas · Básico · 5 min

Los capítulos [1](/curso/angular/1) (signals) y [8](/curso/angular/8) (datos de un servidor).

```practica
id: ng9-pre1
tipo: gancho
nivel: 1
pregunta: ¿Qué escribes en el HTML para mostrar el signal `total`?
texto: {{ total() }}
pista: Capítulo 1.
paso: Un signal se lee con paréntesis.
paso: Respuesta: `{{ total() }}`.
```

### Tema 2: Explicación · Básico · 15 min

```video
id: pendiente
```

Un signal tiene un valor ahora. Un **Observable** es distinto: entrega valores a lo largo del tiempo, como los segundos de un reloj o lo que escribe alguien. Angular los convierte en signals con `toSignal` ([Signals y RxJS](https://angular.dev/ecosystem/rxjs-interop)).

```animacion
ng-rx
```

### Tema 3: Subir de nivel · Intermedio · 35 min

**Nivel 1 · Transformar cada valor.**

```animacion
ng-rx-map
```

**Nivel 2 · Esperar antes de buscar.** Es el uso más común de RxJS en una aplicación Angular.

```animacion
ng-rx-debounce
```

**Nivel 3 · El error más común.** Olvidar `initialValue`.

```animacion
ng-rx-inicial
```

**Nivel 4 · Donde vas a ver Observables.** `HttpClient`, la forma anterior a `httpResource` de pedir datos, devuelve Observables. Lo vas a encontrar en proyectos que ya existen.

```pasos
titulo: Los productos con HttpClient y toSignal
paso: **Pedir HttpClient.** En la clase: `private http = inject(HttpClient);` (con su `import` desde `@angular/common/http`).
paso: **Pedir los datos.** `this.http.get<Producto[]>('/productos.json')` devuelve un Observable que entrega la lista una vez.
paso: **Volverlo signal.** `productos = toSignal(this.http.get<Producto[]>('/productos.json'), { initialValue: [] });`. Mientras llega, la lista está vacía.
paso: **Usarlo.** `@for (p of productos(); track p.id)`, igual que en el capítulo 8. En código nuevo, `httpResource` hace lo mismo y además da cargando y error.
```

### Tema 4: Tu práctica · Intermedio · 20 min

Escribe el código tal cual; no importan los espacios ni las mayúsculas.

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

```practica
id: ng9-e2
tipo: escalon
nivel: 2
pregunta: Escribe solo el `pipe` que convierte cada número `n` en `n * 2`.
texto: .pipe(map(n => n * 2))
texto: pipe(map(n => n * 2))
texto: .pipe(map((n) => n * 2))
pista: Nivel 1.
paso: Dentro de `pipe`, `map` recibe cada valor y devuelve el nuevo.
paso: Respuesta: `.pipe(map(n => n * 2))`.
```

```practica
id: ng9-e3
tipo: escalon
nivel: 3
pregunta: Escribe el `pipe` que deja pasar el texto solo cuando pasan 500 ms sin escribir.
texto: .pipe(debounceTime(500))
texto: pipe(debounceTime(500))
pista: Nivel 2, con 500 en vez de 300.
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
pista: Nivel 2: lo contrario de `toSignal`.
paso: De signal a Observable es `toObservable`.
paso: Respuesta: `toObservable(this.filtro)`.
```

```practica
id: ng9-e5
tipo: escalon
nivel: 5
pregunta: Sale `TS2532: Object is possibly 'undefined'.` en `{{ reloj() + 1 }}`. ¿Qué falta?
opciones:
- Importar `map`
- [x] Darle `initialValue` al `toSignal`
- Cambiar `interval` por `signal`
pista: Nivel 3.
paso: Sin `initialValue`, antes del primer dato `reloj()` es `undefined`.
paso: Con `{ initialValue: 0 }` siempre es un número.
```

### Tema 5: ¿Qué método es? · Intermedio · 5 min

```practica
id: ng9-mix1
tipo: mezcla
nivel: 2
pregunta: Un buscador no debe pedir al servidor en cada letra. ¿Qué usas?
opciones:
- `map`
- [x] `debounceTime`
- `initialValue`
pista: Esperar.
paso: Hay que esperar a que la persona deje de escribir.
paso: Eso es `debounceTime`.
```

```practica
id: ng9-mix2
tipo: mezcla
nivel: 3
pregunta: Los precios llegan en dólares y debes mostrarlos en pesos. ¿Qué usas en el `pipe`?
opciones:
- [x] `map`
- `debounceTime`
- `toObservable`
pista: Cambiar cada valor.
paso: Cada valor se transforma en otro.
paso: Eso es `map`.
```

```practica
id: ng9-mix3
tipo: mezcla
nivel: 3
pregunta: Tienes un Observable y quieres usarlo en el HTML como los demás datos. ¿Qué usas?
opciones:
- `toObservable`
- [x] `toSignal`
- `subscribe` en el HTML
pista: Al revés que `toObservable`.
paso: En la plantilla se leen signals.
paso: `toSignal` convierte el Observable en signal.
```

### Tema 6: De la documentación · Intermedio · 10 min

En [Signals y RxJS](https://angular.dev/ecosystem/rxjs-interop) (en inglés) vas a reconocer:

- `counterObservable = interval(1000);` y `counter = toSignal(this.counterObservable, {initialValue: 0});`: la explicación.
- `const obs$ = toObservable(mySignal);`: el nivel 2.

En la [guía de RxJS](https://rxjs.dev/guide/overview) está todo lo demás que trae la librería.
