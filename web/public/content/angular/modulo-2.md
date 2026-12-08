# Módulo 2: Propiedades, clases y estilos

**Objetivo:** que un botón se apague solo, que un texto cambie de color o de tamaño según un dato.

**Fuente:** documentación oficial de Angular 22 ([Enlazar propiedades, clases y estilos](https://angular.dev/guide/templates/binding)). Probado con Angular CLI 22.3.

## Aprende construyendo

### Tema 1: Antes necesitas · Básico · 5 min

El [capítulo 1](/curso/angular/1): un signal, `(click)` y `update`.

```practica
id: ng2-pre1
tipo: gancho
nivel: 1
pregunta: ¿Qué escribes en el HTML para mostrar el signal `vidas`?
texto: {{ vidas() }}
pista: Capítulo 1: con paréntesis.
paso: Un signal se lee llamándolo.
paso: Respuesta: `{{ vidas() }}`.
```

### Tema 2: Explicación · Básico · 10 min

```video
id: pendiente
```

Entre corchetes, `[propiedad]="expresión"`, Angular mantiene esa propiedad del elemento igual al valor de la expresión, y la actualiza cada vez que el dato cambia ([Enlazar propiedades](https://angular.dev/guide/templates/binding)).

```animacion
ng-propiedad
```

### Tema 3: Subir de nivel · Básico · 30 min

**Nivel 1 · Una clase.** `[class.nombre]` pone la clase cuando el valor es `true` y la quita cuando es `false`.

```animacion
ng-clase
```

**Nivel 2 · Un estilo.** `[style.propiedad.unidad]` pone un estilo con el valor del dato.

```animacion
ng-estilo
```

**Nivel 3 · Una condición.** Entre las comillas cabe cualquier expresión que dé `true` o `false`.

```animacion
ng-condicion
```

**Nivel 4 · El error más común.** Escribir mal el nombre de la propiedad.

```animacion
ng-propiedad-mal
```

### Tema 4: Tu práctica · Básico · 20 min

Escribe el código tal cual; no importan los espacios ni las mayúsculas.

```practica
id: ng2-e1
tipo: escalon
nivel: 1
pregunta: Un botón «Comprar» debe apagarse cuando el signal `agotado` es `true`. Escribe el botón (sin `(click)`).
texto: <button [disabled]="agotado()">Comprar</button>
pista: Como la explicación: `[disabled]="..."`.
paso: La propiedad es `disabled`, entre corchetes.
paso: Respuesta: `<button [disabled]="agotado()">Comprar</button>`.
```

```practica
id: ng2-e2
tipo: escalon
nivel: 2
pregunta: Un `<li>` debe tener la clase `elegido` cuando `elegido()` es `true`. Escribe la etiqueta de apertura.
texto: <li [class.elegido]="elegido()">
pista: Nivel 1.
paso: `[class.nombre]="expresión"`.
paso: Respuesta: `<li [class.elegido]="elegido()">`.
```

```practica
id: ng2-e3
tipo: escalon
nivel: 3
pregunta: Un `<div>` debe medir `alto()` píxeles de alto. Escribe la etiqueta de apertura.
texto: <div [style.height.px]="alto()">
pista: Nivel 2: propiedad `height`, unidad `px`.
paso: `[style.propiedad.unidad]="expresión"`.
paso: Respuesta: `<div [style.height.px]="alto()">`.
```

```practica
id: ng2-e4
tipo: escalon
nivel: 4
pregunta: El precio debe verse con la clase `oferta` cuando `precio()` es menor que 10000. Escribe la etiqueta de apertura de un `<p>`.
texto: <p [class.oferta]="precio() < 10000">
pista: Nivel 3: una condición entre las comillas.
paso: La clase es `oferta` y la condición es `precio() < 10000`.
paso: Respuesta: `<p [class.oferta]="precio() < 10000">`.
```

```practica
id: ng2-e5
tipo: escalon
nivel: 5
pregunta: Sale `NG8002: Can't bind to 'dissabled' since it isn't a known property of 'button'`. ¿Qué pasó?
opciones:
- Falta importar `signal`
- [x] La propiedad está mal escrita: es `disabled`
- El botón necesita un `(click)`
pista: Nivel 4: lee el nombre entre comillas del error.
paso: El error dice que `button` no tiene ninguna propiedad llamada `dissabled`.
paso: Es un error de escritura: la propiedad correcta es `disabled`.
```

### Tema 5: ¿Qué método es? · Básico · 5 min

```practica
id: ng2-mix1
tipo: mezcla
nivel: 2
pregunta: Quieres que un botón no se pueda tocar mientras se guarda. ¿Qué usas?
opciones:
- [x] `[disabled]="guardando()"`
- `[class.disabled]="guardando()"`
- `(click)="guardando()"`
pista: ¿Es una propiedad del botón o solo un aspecto?
paso: Que no se pueda tocar es la propiedad `disabled` del botón.
paso: Una clase solo cambia cómo se ve; el botón seguiría funcionando.
```

```practica
id: ng2-mix2
tipo: mezcla
nivel: 3
pregunta: Quieres que un mensaje se vea rojo cuando hay un error. ¿Qué usas?
opciones:
- `[disabled]="hayError()"`
- [x] `[class.error]="hayError()"` con la clase en el CSS
- `{{ hayError() }}`
pista: Es un aspecto: color.
paso: Cambiar el aspecto según un dato es poner o quitar una clase.
paso: El color rojo va en el CSS, dentro de la clase `error`.
```

```practica
id: ng2-mix3
tipo: mezcla
nivel: 3
pregunta: Una barra de progreso debe medir `porcentaje()` por ciento de ancho. ¿Qué usas?
opciones:
- `[class.ancho]="porcentaje()"`
- [x] `[style.width.%]="porcentaje()"`
- `[disabled]="porcentaje()"`
pista: Es un número con unidad.
paso: Un valor numérico con unidad es un estilo.
paso: La propiedad es `width` y la unidad `%`: `[style.width.%]`.
```

### Tema 6: De la documentación · Básico · 10 min

En [Enlazar propiedades, clases y estilos](https://angular.dev/guide/templates/binding) (en inglés) vas a reconocer tres ejemplos de este capítulo:

- `<button [disabled]="isFormValid()">Save</button>`: la explicación.
- `<ul [class.expanded]="isExpanded()">`: el nivel 1.
- `<section [style.height.px]="sectionHeightInPixels()">`: el nivel 2.
