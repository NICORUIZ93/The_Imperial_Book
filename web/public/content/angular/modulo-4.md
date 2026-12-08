# Módulo 4: Tu primera aplicación Angular

**Objetivo:** entender qué es un componente, mostrar datos en él y armar uno dentro de otro, en la aplicación que creaste en el capítulo 0.

**Fuente:** documentación oficial de Angular 22. Todo se probó con Angular CLI 22.3.

## Aprende construyendo

### Tema 1: Qué es un componente · Básico · 15 min

#### Explicación

Una página Angular se arma con **componentes**: piezas con su propio HTML. Un componente es una clase con `@Component` encima; `templateUrl` dice dónde está su HTML. Lo que escribes en ese HTML es lo que se ve.

#### Ejemplos

```animacion
ng-componente
```

```pasos
titulo: Hazlo en tu computador
paso: Abre `src/app/app.html`. Todo lo que tiene es la página de bienvenida.
paso: Borra todo menos la última línea, `<router-outlet />` (se usa más adelante para las páginas).
paso: Arriba de esa línea escribe `<h1>Hola, Angular</h1>`.
paso: Guarda. El navegador muestra «Hola, Angular».
```

### Tema 2: Mostrar un dato con {{ }} · Básico · 15 min

#### Explicación

La clase del componente guarda datos. En el HTML, lo que va entre `{{ }}` se reemplaza por el valor de ese dato. Si el dato cambia, la página cambia.

#### Ejemplos

```animacion
ng-interpolacion
```

```pasos
titulo: Hazlo en tu computador
paso: Abre `src/app/app.ts`. Dentro de `export class App { … }`, debajo de la línea de `title`, escribe `nombre = 'Nicolás';` (con tu nombre).
paso: En `app.html` cambia el título por `<h1>Hola, {{ nombre }}</h1>`.
paso: Guarda los dos archivos. La página muestra «Hola, Nicolás».
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un número y una cuenta
paso: En `app.ts`, debajo de `nombre`: `edad = 30;`.
paso: En `app.html`: `<p>El próximo año tendrás {{ edad + 1 }}</p>`.
paso: Dentro de `{{ }}` también van cuentas: se ve «El próximo año tendrás 31».
```

```pasos
titulo: Ejemplo 2 · Unir textos
paso: En `app.html`: `<p>{{ 'Hola, ' + nombre }}</p>`.
paso: El texto entre comillas se pega con el dato: «Hola, Nicolás».
paso: Es lo mismo que `<p>Hola, {{ nombre }}</p>`; usa la forma que te resulte más clara.
```

### Tema 3: Un componente dentro de otro · Básico · 20 min

#### Explicación

`ng generate component` (corto: `ng g c`) crea un componente nuevo en su propia carpeta. Para usarlo dentro de otro hacen falta tres cosas: importarlo, agregarlo a `imports` y escribir su etiqueta, que es su `selector`.

#### Ejemplos

```animacion
ng-componer
```

```pasos
titulo: Hazlo en tu computador
paso: En una terminal nueva escribe `ng g c saludo` y Enter. A la izquierda aparece la carpeta `src/app/saludo`.
paso: En `app.ts`, debajo de los otros `import`, escribe `import { Saludo } from './saludo/saludo';`.
paso: En el mismo archivo cambia `imports: [RouterOutlet]` por `imports: [RouterOutlet, Saludo]`.
paso: En `app.html`, debajo del título, escribe `<app-saludo />`. Guarda: aparece «saludo works!».
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El mismo componente dos veces
paso: En `app.html`: `<app-saludo />` y debajo otra vez `<app-saludo />`.
paso: Guarda: el saludo se ve dos veces.
paso: Un componente se escribe una vez y se usa todas las que quieras.
```

```pasos
titulo: Ejemplo 2 · Un segundo componente
paso: `ng g c despedida`. En `despedida/despedida.html` cambia el texto por `<p>¡Hasta pronto!</p>`.
paso: En `app.ts`: `import { Despedida } from './despedida/despedida';` y agrégalo a `imports`, junto a `Saludo`.
paso: En `app.html`, al final: `<app-despedida />`. Guarda: el saludo arriba, la despedida abajo.
```

### Tema 4: Leer un error · Básico · 10 min

#### Explicación

Si escribes la etiqueta de un componente pero no lo agregas a `imports`, la página no se construye. La terminal de `npm start` muestra el error **NG8001**: «`app-saludo` no es un elemento conocido».

#### Ejemplos

```pasos
titulo: Provocar el error y arreglarlo
paso: En `app.ts`, quita `Saludo` de `imports: [RouterOutlet, Saludo]` y guarda.
paso: Mira la terminal de `npm start`: sale `NG8001: 'app-saludo' is not a known element`.
paso: El error dice que `App` no conoce la etiqueta. Su primera sugerencia es revisar los `imports`.
paso: Vuelve a poner `Saludo` en `imports` y guarda. El error desaparece.
```
