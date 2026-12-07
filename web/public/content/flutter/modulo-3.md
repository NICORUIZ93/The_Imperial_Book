# Módulo 3: Estado local e interacción: StatefulWidget, setState y formularios

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Estado local e interacción: StatefulWidget, setState y formularios**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **StatelessWidget vs StatefulWidget y ciclo de vida (initState / dispose)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Estado local e interacción: StatefulWidget, setState y formularios**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Estado local e interacción: StatefulWidget, setState y formularios**.

**Ficha conceptual (las 5 preguntas clave para Estado local e interacción: StatefulWidget, setState y formularios):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Estado local e interacción: StatefulWidget, setState y formularios** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Estado local e interacción: StatefulWidget, setState y formularios** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Estado local e interacción: StatefulWidget, setState y formularios** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Estado local e interacción: StatefulWidget, setState y formularios**. |


### Tema 1: StatelessWidget vs StatefulWidget y ciclo de vida (initState / dispose) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir cuándo basta un `StatelessWidget` y cuándo necesitas `StatefulWidget` con `setState()`
- entender el ciclo de vida mínimo: `initState()`, `build()` y `dispose()`
- comprender que `setState(() { ... })` avisa a Flutter que vuelva a ejecutar `build()` solo en ese subárbol

**Problema real:** Un principiante modifica `contador++` fuera de `setState(...)` y se pregunta por qué el número en pantalla jamás cambia aunque `print(contador)` sí aumente.

**Modelo mental:** `setState(() => _cantidad++)` es tocar el timbre de Flutter: «cambié `_cantidad`, por favor vuelve a llamar `build()` para actualizar solo esta pieza de la interfaz».

#### Cómo funciona

```mermaid
flowchart LR
  Tap["Usuario pulsa '+'"] --> Set["setState(() => _cantidad++)"]
  Set --> Build["Flutter re-ejecuta build()"]
  Build --> UI["Texto actualiza a 2"]
```

1. **Mantener el estado lo más bajo posible:** Envuelve solo el contador en un `StatefulWidget` pequeño para no reconstruir toda la pantalla.
2. **Liberar recursos en `dispose()`:** Todo `TextEditingController`, `FocusNode` o `ScrollController` creado en `State` DEBE cerrarse en `dispose()`.
3. **Nunca hacer operaciones `async` dentro de `setState(() {})`:** Primero `await`, comprueba `if (!mounted) return;`, y luego llama `setState`.

#### Conceptos clave
- **`setState`:** Método de `State` que marca el widget como sucio para que Flutter ejecute `build()` en el siguiente cuadro.
- **`mounted`:** Bandera booleana de `State` que indica si el widget sigue en el árbol; compruébala tras un `await` antes de usar `setState` o `context`.

[Laboratorio visual interactivo: Prueba MainAxisAlignment y composición Flutter](/visuals/temas/flutter/widgets-estado-layout.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/widgets
```

**Paso 2 — Escribe `aurora_app/lib/widgets/selector_cantidad.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';

class SelectorCantidad extends StatefulWidget {
  final ValueChanged<int> alCambiar;
  const SelectorCantidad({super.key, required this.alCambiar});

  @override
  State<SelectorCantidad> createState() => _SelectorCantidadState();
}

class _SelectorCantidadState extends State<SelectorCantidad> {
  int _cantidad = 1;

  void _actualizar(int delta) {
    final nueva = (_cantidad + delta).clamp(1, 10);
    if (nueva == _cantidad) return;
    setState(() => _cantidad = nueva);
    widget.alCambiar(_cantidad);
  }

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        IconButton(onPressed: _cantidad > 1 ? () => _actualizar(-1) : null, icon: const Icon(Icons.remove)),
        Text('$_cantidad', style: Theme.of(context).textTheme.titleMedium),
        IconButton(onPressed: _cantidad < 10 ? () => _actualizar(1) : null, icon: const Icon(Icons.add)),
      ],
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

Deshabilitar el botón `-` cuando `_cantidad == 1` (`onPressed: null`) comunica el límite visualmente al usuario sin mostrar errores innecesarios.

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Llamar a `setState` tras un `await` sin comprobar `if (!mounted) return;`: si el usuario navegó atrás mientras esperaba, Flutter lanza excepción.

**Si algo falla:**
- **`setState() called after dispose()`:** Agrega `if (!mounted) return;` inmediatamente después de cualquier `await` dentro de un `State`.

#### Ejercicio verificable 1
¿Qué propiedad de `State` debes comprobar tras un `await` antes de llamar a `setState(...)` para evitar errores si el usuario salió de la pantalla?

**Respuesta esperada:** mounted (if (!mounted) return;)

</details>

### Tema 2: Formularios profesionales con Form, GlobalKey<FormState> y TextFormField · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- agrupar campos con `Form(key: _formKey)` y validar todos a la vez con `_formKey.currentState!.validate()`
- liberar siempre cada `TextEditingController` dentro de `dispose()`
- configurar teclado apropiado (`TextInputType.number`) y texto de error claro por campo

**Problema real:** Un formulario permite enviar un precio vacío o texto `"abc"`, rompe `int.parse` al pulsar Guardar y nunca libera sus `TextEditingController` filtrando memoria.

**Modelo mental:** `GlobalKey<FormState>` es el botón maestro del inspector: al pulsar «Guardar», llamas `_formKey.currentState!.validate()`, que dispara cada función `validator` y pinta en rojo solo los campos que fallaron.

#### Cómo funciona

```mermaid
flowchart LR
  Btn["Botón Guardar"] --> Val{"_formKey.currentState!.validate()"}
  Val -->|"Algún campo devuelve String error"| Red["Muestra error bajo el input"]
  Val -->|"Todos devuelven null"| Save["Construye Producto válido"]
```

1. **Crear `TextEditingController` en `State` y liberarlos en `dispose()`:** Evita fugas de memoria cada vez que se cierra la pantalla.
2. **Escribir validadores puros:** Devuelven `null` si el campo es válido, o el mensaje de error `String` si falla.
3. **Configurar `keyboardType` y `textInputAction`:** Mejora drásticamente la experiencia real en Android e iOS.

#### Conceptos clave
- **`GlobalKey<FormState>`:** Clave que da acceso al `FormState` para invocar `.validate()` y `.reset()` sobre todos los `TextFormField` hijos.
- **`TextEditingController`:** Controlador que lee y modifica el texto de un campo de entrada y requiere llamarse `.dispose()` al destruir el `State`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/pages
```

**Paso 2 — Escribe `aurora_app/lib/pages/nuevo_producto_page.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';

class NuevoProductoPage extends StatefulWidget {
  const NuevoProductoPage({super.key});

  @override
  State<NuevoProductoPage> createState() => _NuevoProductoPageState();
}

class _NuevoProductoPageState extends State<NuevoProductoPage> {
  final _formKey = GlobalKey<FormState>();
  final _nombreCtrl = TextEditingController();
  final _precioCtrl = TextEditingController();

  @override
  void dispose() {
    _nombreCtrl.dispose();
    _precioCtrl.dispose();
    super.dispose();
  }

  void _guardar() {
    if (!(_formKey.currentState?.validate() ?? false)) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Guardado: ${_nombreCtrl.text.trim()}')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Nuevo producto')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            children: [
              TextFormField(
                controller: _nombreCtrl,
                decoration: const InputDecoration(labelText: 'Nombre del producto'),
                validator: (v) => (v == null || v.trim().isEmpty) ? 'Ingresa un nombre' : null,
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _precioCtrl,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(labelText: 'Precio en centavos'),
                validator: (v) {
                  final n = int.tryParse((v ?? '').trim());
                  return (n == null || n <= 0) ? 'Debe ser un entero mayor que 0' : null;
                },
              ),
              const SizedBox(height: 20),
              FilledButton(onPressed: _guardar, child: const Text('Guardar producto')),
            ],
          ),
        ),
      ),
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

Usamos `int.tryParse` (nunca `int.parse` que lanza excepción) dentro del `validator` y cerramos ambos controladores en `dispose()`.

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Instanciar `TextEditingController()` dentro del método `build()`: borra todo lo que escribe el usuario cada vez que la pantalla se reconstruye.

**Si algo falla:**
- **El teclado tapa los botones en pantallas pequeñas:** Envuelve el `Form` dentro de un `SingleChildScrollView` para que el usuario pueda deslizar con el teclado abierto.

#### Ejercicio verificable 2
¿Qué valor debe devolver la función `validator` de un `TextFormField` cuando la entrada es válida?

**Respuesta esperada:** null

</details>

### Tema 3: Elevar estado (Lifting State Up) y cuándo pasar a gestión global · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- compartir estado entre widgets hermanos elevándolo al ancestro común más cercano
- evitar *prop drilling* excesivo reconociendo cuándo toca introducir Riverpod (Módulo 5)
- distinguir estado efímero de UI (tab actual, texto de búsqueda) de estado de aplicación (sesión, carrito)

**Problema real:** Un equipo mete hasta el `bool mostrarContrasena` en estado global o, en el extremo opuesto, pasa el carrito como parámetro por 8 widgets anidados (*prop drilling*).

**Modelo mental:** Pregunta una sola cosa: «¿otra pantalla distinta necesita leer o cambiar este dato?» Si NO -> `StatefulWidget` local. Si SÍ -> gestión de estado compartida (Módulo 5: Riverpod).

#### Cómo funciona

```mermaid
flowchart LR
  Q{"¿Lo comparten varias pantallas?"} -->|"No (ej. formulario, filtro local)"| Loc["StatefulWidget + setState"]
  Q -->|"Sí (ej. carrito, sesión, catálogo)"| Glob["Riverpod (Módulo 5)"]
```

1. **Pasar datos hacia abajo y callbacks hacia arriba:** El padre pasa `cantidad` y recibe `alCambiar(int)` (flujo unidireccional de datos).
2. **Mantener widgets pequeños y enfocados:** Separar `TarjetaProducto` de `SelectorCantidad` facilita reutilización y pruebas.
3. **Preparar el salto a navegación y Riverpod:** En los Módulos 4 y 5 conectarás múltiples pantallas y un carrito global reactivo.

#### Conceptos clave
- **Lifting state up:** Mover un estado compartido al widget ancestro común más cercano y pasar callbacks hacia los hijos.
- **Estado efímero vs estado de app:** Efímero: local a una pantalla/animación (`StatefulWidget`); de app: compartido entre pantallas o persistido (Riverpod).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/widgets
```

**Paso 2 — Escribe `aurora_app/lib/widgets/resumen_carrito_local.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';
import 'selector_cantidad.dart';

class ResumenCarritoLocal extends StatefulWidget {
  final int precioUnitarioCentavos;
  const ResumenCarritoLocal({super.key, required this.precioUnitarioCentavos});

  @override
  State<ResumenCarritoLocal> createState() => _ResumenCarritoLocalState();
}

class _ResumenCarritoLocalState extends State<ResumenCarritoLocal> {
  int _unidades = 1;

  @override
  Widget build(BuildContext context) {
    final total = (_unidades * widget.precioUnitarioCentavos / 100).toStringAsFixed(2);
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        SelectorCantidad(alCambiar: (n) => setState(() => _unidades = n)),
        Text('Total: \$$total', style: Theme.of(context).textTheme.titleMedium),
      ],
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

`SelectorCantidad` no sabe nada de precios; solo avisa `alCambiar(n)` y `ResumenCarritoLocal` recalcula `total` de forma reactiva y predecible.

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

**Trampa común:** Duplicar un valor derivado (`_total`) como variable mutable en el `State` en vez de calcularlo desde `_unidades * precio`: tarde o temprano quedan desincronizados.

**Si algo falla:**
- **`widget.precioUnitarioCentavos` no se encuentra:** Dentro de `State<T>`, las propiedades del widget se leen a través de `widget.<propiedad>`.

#### Ejercicio verificable 3
¿Por qué es mejor calcular `total = _unidades * precio` en `build` en lugar de guardar una segunda variable mutable `_total`?

**Respuesta esperada:** Porque es un estado derivado y calcularlo evita que quede desincronizado respecto a _unidades

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **StatelessWidget vs StatefulWidget y ciclo de vida (initState / dispose)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Estado local e interacción: StatefulWidget, setState y formularios** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dentro del método `build()` de un `StatelessWidget` o `StatefulWidget` se dispara una llamada HTTP en cada reconstrucción de frame. ¿Dónde debe ir (`initState` / provider)?

#### Procedimiento recomendado antes de programar (Estado local e interacción: StatefulWidget, setState y formularios)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Estado local e interacción: StatefulWidget, setState y formularios** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Estado local e interacción: StatefulWidget, setState y formularios** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el flujo de datos unidireccional eleva el estado compartido al ancestro común y pasa callbacks (`ValueChanged<int>`) hacia los hijos, llamando a `setState()` solo en el widget que posee ese estado y liberando controladores en `dispose()`.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de `aurora_app`.
2. Ejecuta `flutter analyze` y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el estado inicial, la interacción con botones (`tester.tap`) y la limpieza en `dispose()`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Estado local e interacción: StatefulWidget, setState y formularios** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Estado local e interacción: StatefulWidget, setState y formularios** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Estado local e interacción: StatefulWidget, setState y formularios** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Estado local e interacción: StatefulWidget, setState y formularios** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/flutter/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/flutter/4).
