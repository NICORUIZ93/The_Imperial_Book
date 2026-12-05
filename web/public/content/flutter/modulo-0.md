# Módulo 0: Dart desde cero: instalación, variables, funciones y null safety

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Tienda Aurora App (aurora-app)**. Abre tu terminal y crea tu carpeta limpia con `mkdir -p ~/labs/flutter/aurora-app/m00 && cd ~/labs/flutter/aurora-app/m00`; no asumimos conocimientos previos ni otros cursos externos.

## Aprende construyendo

### Tema 1: Instalar Flutter/Dart y ejecutar tu primer programa con void main() · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- comprobar la instalación de Flutter y Dart en terminal con `flutter doctor` y `dart --version`;
- escribir y ejecutar tu primer archivo `hola_aurora.dart` usando `dart run`;
- declarar variables inmutables con `final`, constantes de compilación con `const` y mutables con `var`;

> **Antes de seguir:** Todas las pantallas y reglas de Flutter se escriben en **Dart**. El SDK de Flutter ya trae Dart incluido, así que puedes practicar la base del lenguaje directamente desde la terminal antes de abrir un emulador.

> **Problema real:** Muchos principiantes abren un proyecto Flutter de 20 archivos sin entender `final`, `const` ni `void main()`, y se frustran ante el primer error rojo del editor.

> **Modelo mental:** `var` es una pizarra borrable cuyo tipo Dart deduce automáticamente; `final` es un contrato firmado una vez en ejecución; y `const` es una placa grabada desde la compilación (muy usada en Flutter para evitar redibujar widgets).

#### Cómo funciona

```mermaid
flowchart LR
  Src["hola_aurora.dart (void main)"] -->|"dart run hola_aurora.dart"| VM["Dart VM"]
  VM --> Out["Consola: Bienvenido a Tienda Aurora"]
```

1. **Verificar el SDK:** `dart --version` confirma que tienes Dart 3+ listo en tu `PATH`.
2. **Elegir `final` o `const` por defecto:** Solo usa `var` o tipo explícito sin `final` cuando el valor realmente deba cambiar.
3. **Usar interpolación de texto:** En Dart escribes `"Total: \$${total}"` o `"Producto: $nombre"` sin concatenaciones con `+`.

#### Glosario del tema
- **`final` vs `const`:** `final` se asigna una sola vez en ejecución (ej. `DateTime.now()`); `const` debe conocerse en tiempo de compilación (ej. `const iva = 19;`).
- **Interpolación `$variable`:** Sintaxis de Dart para insertar variables o expresiones `${a + b}` directamente dentro de cadenas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta `~/labs/flutter/aurora-app/m00` · Archivo `hola_aurora.dart` · Estado previo: arrancas limpio en `~/labs/flutter/aurora-app/m00` con tu entorno verificado · Ejecución: `dart run hola_aurora.dart`.

Crea `hola_aurora.dart` en `~/labs/flutter/aurora-app/m00` y ejecútalo con `dart run`:

```dart
void main() {
  const String tienda = 'Tienda Aurora';
  const int ivaPct = 19;
  final int precioCentavos = 1490;
  var cantidad = 2;

  final subtotal = precioCentavos * cantidad;
  final total = subtotal + (subtotal * ivaPct) ~/ 100;

  print('Bienvenido a $tienda');
  print('Subtotal: ${(subtotal / 100).toStringAsFixed(2)} | Total: ${(total / 100).toStringAsFixed(2)}');
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app/m00`:

```bash
dart run hola_aurora.dart
```

Nota el operador `~/` en Dart: realiza división entera exacta (equivalente a `/` entre `int` en Java), evitando decimales inesperados porque `/` en Dart siempre devuelve `double`.

> **Salida esperada:**
> ```text
> Bienvenido a Tienda Aurora
> Subtotal: 29.80 | Total: 35.46
> ```

> **Trampa común:** Usar `/` en lugar de `~/` esperando un entero en Dart: `10 / 2` devuelve `5.0` (`double`), lo cual da error de tipo si lo asignas a un `int`.

> **Si algo falla:**
> - **`dart: command not found`:** Instala Flutter desde docs.flutter.dev y añade `flutter/bin` a tu variable `PATH`.

> **Dudas frecuentes:**
> - *¿En Dart el punto y coma `;` es obligatorio?* Sí, cada instrucción termina con `;`.

#### Ejercicio verificable 1
¿Qué operador de Dart realiza división entera devolviendo un `int` en vez de `double`?

**Respuesta esperada:** ~/

</details>

### Tema 2: Control de flujo, listas, mapas y funciones con parámetros nombrados · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir funciones con **parámetros nombrados** (`{required String sku, int descuento = 0}`), omnipresentes en los widgets de Flutter;
- recorrer `List` y `Map` con `for-in` y colecciones literales (`[]`, `{}`);
- usar funciones flecha (`=>`) para expresiones de una línea;

> **Antes de seguir:** Cuando construyas widgets en Flutter escribirás cosas como `Text("Hola", style: ...)` y `Padding(padding: ..., child: ...)`: eso son simplemente **parámetros nombrados** de Dart.

> **Problema real:** Un principiante abre `Scaffold(appBar: ..., body: ...)` y piensa que es una sintaxis especial mágica de Flutter, cuando en realidad es una función Dart con llaves `{...}`.

> **Modelo mental:** Los parámetros nombrados `{required int precio, int descuentoPct = 0}` son etiquetas en cada argumento: puedes pasarlos en cualquier orden, leer al instante qué significa cada número y dar valores por defecto claros.

#### Cómo funciona

```mermaid
flowchart LR
  Call["calcularTotal(precio: 1490, cantidad: 2, descuentoPct: 10)"] --> Fn["Función con parámetros nombrados"]
  Fn --> Out["2682 centavos"]
```

1. **Declarar parámetros entre `{ ... }`:** Marca los obligatorios con `required` y da valor por defecto a los opcionales (`int descuentoPct = 0`).
2. **Trabajar con `List<String>` y `Map<String, int>`:** Dart infiere tipos y protege tus colecciones en compilación.
3. **Simplificar retornos simples con `=>`:** `String etiqueta(String sku) => "SKU:$sku";`

#### Glosario del tema
- **Parámetro nombrado:** Parámetro encerrado entre `{}` que se invoca por su nombre (`cantidad: 2`), base de la sintaxis de todos los widgets de Flutter.
- **`required`:** Modificador que exige al llamador proporcionar un parámetro nombrado obligatorio en compilación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta `~/labs/flutter/aurora-app/m00` · Archivo `funciones_catalogo.dart` · Estado previo: continúas sobre el trabajo probado en el **Tema 1** dentro de `~/labs/flutter/aurora-app/m00` · Ejecución: `dart run funciones_catalogo.dart`.

Crea `funciones_catalogo.dart` practicando funciones con parámetros nombrados, `List` y `Map`:

```dart
int calcularTotal({required int precioCentavos, required int cantidad, int descuentoPct = 0}) {
  final bruto = precioCentavos * cantidad;
  return bruto - (bruto * descuentoPct) ~/ 100;
}

void main() {
  final precios = <String, int>{'CAF-001': 1490, 'TAZ-002': 2990};
  final carrito = ['CAF-001', 'TAZ-002'];

  var suma = 0;
  for (final sku in carrito) {
    suma += calcularTotal(precioCentavos: precios[sku]!, cantidad: 1, descuentoPct: 10);
  }
  print('Artículos: ${carrito.length} | Total con 10% desc: ${(suma / 100).toStringAsFixed(2)}');
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app/m00`:

```bash
dart run funciones_catalogo.dart
```

Llamar `calcularTotal(precioCentavos: ..., cantidad: 1, descuentoPct: 10)` se lee idéntico a un constructor de widget Flutter.

> **Salida esperada:**
> ```text
> Artículos: 2 | Total con 10% desc: 40.32
> ```

> **Trampa común:** Abusar del operador `!` (`precios[sku]!`) cuando no estás 100 % seguro de que la clave existe: si falta la clave, lanza error en ejecución (en el Tema 3 aprenderás a evitar `!` con null safety).

> **Si algo falla:**
> - **`The named parameter 'precioCentavos' is required`:** Debes escribir el nombre del parámetro antes de su valor (`precioCentavos: 1490`).

> **Dudas frecuentes:**
> - *¿Por qué `const` es tan importante en colecciones?* `const ['A', 'B']` crea una lista inmutable compartida en memoria sin reasignar en cada redibujo.

#### Ejercicio verificable 2
¿Qué palabra clave hace obligatorio un parámetro nombrado dentro de `{ ... }` en una función de Dart?

**Respuesta esperada:** required

</details>

### Tema 3: Null safety sin sustos: ?, ??, ?. y por qué evitar ! · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir un tipo no nulo (`String`) de uno nullable (`String?`);
- leer valores opcionales de forma segura con `??` (valor por defecto) y `?.` (acceso condicional);
- eliminar el operador peligroso `!` usando promoción de tipos con `if (valor != null)`;

> **Antes de seguir:** En Dart 3, una variable `String nombre` **jamás puede ser `null`**. Si un dato puede faltar (como un cupón opcional o un campo que no vino en un JSON), debes declararlo explícitamente como `String?`.

> **Problema real:** Alguien escribe `cupon!.toUpperCase()` para callar al compilador; el usuario entra sin cupón y la app móvil se cierra de golpe con `Null check operator used on a null value`.

> **Modelo mental:** El signo `?` es una etiqueta de advertencia «puede estar vacío»: `?.` solo abre la caja si hay algo adentro, y `??` entrega un valor de respaldo limpio si estaba vacía.

#### Cómo funciona

```mermaid
flowchart LR
  Val["String? cupon"] --> Op{"¿Es null?"}
  Op -->|"No"| Up["cupon?.toUpperCase() -> 'VIP10'"]
  Op -->|"Sí"| Def["?? 'SIN-CUPON' (nunca falla)"]
```

1. **Declarar `?` solo cuando realmente puede faltar:** Mantén la mayoría de campos sin `?` para que el compilador te proteja.
2. **Combinar `?.` y `??`:** `final limpio = cupon?.trim().toUpperCase() ?? "NINGUNO";` nunca crashea.
3. **Aprovechar *type promotion*:** Dentro de `if (precio != null) { ... }`, Dart promueve automáticamente `precio` de `int?` a `int` no nulo.

#### Glosario del tema
- **Sound Null Safety:** Sistema de tipos de Dart 3 que garantiza en compilación que las variables sin `?` nunca contienen `null`.
- **Operador `??` (*if-null*):** Operador que devuelve el lado izquierdo si no es `null`, o el valor de respaldo del lado derecho si lo es.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta `~/labs/flutter/aurora-app/m00` · Archivo `null_safety_seguro.dart` · Estado previo: continúas sobre el trabajo probado en el **Tema 2** dentro de `~/labs/flutter/aurora-app/m00` · Ejecución: `dart run null_safety_seguro.dart`.

Crea `null_safety_seguro.dart` leyendo precios y cupones opcionales sin usar ni un solo `!`:

```dart
String normalizarCupon(String? cupon) {
  return cupon?.trim().toUpperCase() ?? 'SIN-CUPON';
}

void main() {
  final catalogo = {'CAF-001': 1490};
  final int? precioExistente = catalogo['CAF-001'];
  final int? precioAusente = catalogo['XXX-999'];

  print('Cupón nulo    : ${normalizarCupon(null)}');
  print('Cupón escrito : ${normalizarCupon("  aurora10  ")}');
  print('CAF-001 precio: ${precioExistente ?? 0}');
  print('XXX-999 precio: ${precioAusente ?? 0}');
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app/m00`:

```bash
dart run null_safety_seguro.dart
```

Cero operadores `!`: tanto `null` como una clave inexistente en `catalogo` producen salidas seguras y limpias.

> **Salida esperada:**
> ```text
> Cupón nulo    : SIN-CUPON
> Cupón escrito : AURORA10
> CAF-001 precio: 1490
> XXX-999 precio: 0
> ```

> **Trampa común:** Poner `!` automáticamente cada vez que el IDE subraya un posible `null`: convierte un error que Dart detectó en compilación en un crash en el teléfono del usuario.

> **Si algo falla:**
> - **`A value of type 'int?' can't be assigned to a variable of type 'int'`:** Usa `?? 0` para dar un valor por defecto o comprueba con `if (valor != null)`.

> **Dudas frecuentes:**
> - *¿Cuándo sí es aceptable `late`?* Solo cuando un campo se inicializa garantizadamente en `initState()` antes de usarse (por ejemplo `late final AnimationController`), y nunca para esquivar validaciones.

#### Ejercicio verificable 3
Si `String? alias = null;`, ¿qué devuelve la expresión `alias?.toUpperCase() ?? "INVITADO"`?

**Respuesta esperada:** INVITADO

</details>

> **Hacia dónde vamos:** Ya tienes listo *Scripts Dart ejecutables en ~/labs/flutter/aurora-app/m00 aplicando variables, funciones y null safety seguro* en `~/labs/flutter/aurora-app/m00`. En el [Módulo 1: POO, async y primera pantalla](/curso/flutter/1) reutilizarás exactamente estos conceptos para construir **Dart orientado a objetos, async/await y tu primera pantalla Flutter**.
