# Módulo 2: Propiedades, clases y estilos

**Objetivo:** que un botón se apague solo, que un texto cambie de color o de tamaño según un dato.

**Fuente:** documentación oficial de Angular 22. Probado con Angular CLI 22.3.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Enlazar una propiedad · Básico · 15 min

#### Explicación

Entre corchetes, `[propiedad]="expresión"`, Angular mantiene esa propiedad del elemento igual al valor de la expresión, y la actualiza cada vez que el dato cambia.

#### Ejemplos

```animacion
ng-propiedad
```

#### Ejercicios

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

### Tema 2: Una clase · Básico · 15 min

#### Explicación

`[class.nombre]` pone la clase cuando el valor es `true` y la quita cuando es `false`.

#### Ejemplos

```animacion
ng-clase
```

#### Ejercicios

```practica
id: ng2-e2
tipo: escalon
nivel: 2
pregunta: Un `<li>` debe tener la clase `elegido` cuando `elegido()` es `true`. Escribe la etiqueta de apertura.
texto: <li [class.elegido]="elegido()">
pista: Mira el ejemplo de este tema.
paso: `[class.nombre]="expresión"`.
paso: Respuesta: `<li [class.elegido]="elegido()">`.
```

### Tema 3: Un estilo · Básico · 15 min

#### Explicación

`[style.propiedad.unidad]` pone un estilo con el valor del dato.

#### Ejemplos

```animacion
ng-estilo
```

#### Ejercicios

```practica
id: ng2-e3
tipo: escalon
nivel: 3
pregunta: Un `<div>` debe medir `alto()` píxeles de alto. Escribe la etiqueta de apertura.
texto: <div [style.height.px]="alto()">
pista: Mira el ejemplo de este tema.
paso: `[style.propiedad.unidad]="expresión"`.
paso: Respuesta: `<div [style.height.px]="alto()">`.
```

### Tema 4: Una condición · Básico · 15 min

#### Explicación

Entre las comillas cabe cualquier expresión que dé `true` o `false`.

#### Ejemplos

```animacion
ng-condicion
```

#### Ejercicios

```practica
id: ng2-e4
tipo: escalon
nivel: 4
pregunta: El precio debe verse con la clase `oferta` cuando `precio()` es menor que 10000. Escribe la etiqueta de apertura de un `<p>`.
texto: <p [class.oferta]="precio() < 10000">
pista: Mira el ejemplo de este tema.
paso: La clase es `oferta` y la condición es `precio() < 10000`.
paso: Respuesta: `<p [class.oferta]="precio() < 10000">`.
```

### Tema 5: El error más común · Básico · 15 min

#### Explicación

Escribir mal el nombre de la propiedad.

#### Ejemplos

```animacion
ng-propiedad-mal
```

#### Ejercicios

```practica
id: ng2-e5
tipo: escalon
nivel: 5
pregunta: Sale `NG8002: Can't bind to 'dissabled' since it isn't a known property of 'button'`. ¿Qué pasó?
opciones:
- Falta importar `signal`
- [x] La propiedad está mal escrita: es `disabled`
- El botón necesita un `(click)`
pista: Mira el ejemplo de este tema.
paso: El error dice que `button` no tiene ninguna propiedad llamada `dissabled`.
paso: Es un error de escritura: la propiedad correcta es `disabled`.
```
