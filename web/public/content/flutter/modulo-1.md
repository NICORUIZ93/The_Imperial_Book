# Módulo 1: Dart orientado a objetos, async/await y tu primera pantalla Flutter

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Dart orientado a objetos, async/await y tu primera pantalla Flutter**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Clases Dart inmutables, constructores const y clases selladas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Dart orientado a objetos, async/await y tu primera pantalla Flutter**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Dart orientado a objetos, async/await y tu primera pantalla Flutter**.

**Ficha conceptual (las 5 preguntas clave para Dart orientado a objetos, async/await y tu primera pantalla Flutter):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Dart orientado a objetos, async/await y tu primera pantalla Flutter** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Dart orientado a objetos, async/await y tu primera pantalla Flutter** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Dart orientado a objetos, async/await y tu primera pantalla Flutter** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Dart orientado a objetos, async/await y tu primera pantalla Flutter**. |


### Tema 1: Clases Dart inmutables, constructores const y clases selladas · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir una clase de dominio `Producto` con campos `final` y constructor `const` con parámetros nombrados
- usar `sealed class` + `switch` exhaustivo en Dart 3 para modelar estados de pantalla (`Cargando`, `Listo`, `Error`)
- entender cómo `const Producto(...)` ayuda al rendimiento de Flutter

**Problema real:** Una pantalla guarda tres booleanos sueltos (`isLoading`, `hasError`, `hasData`) y termina mostrando un spinner encima de un mensaje de error al mismo tiempo.

#### Cómo funciona

```mermaid
flowchart LR
  Est["sealed class EstadoCatalogo"] --> C["Cargando"]
  Est --> L["Listo(productos)"]
  Est --> F["Fallo(mensaje)"]
```

1. **Declarar campos `final` + constructor `const`:** `const Producto({required this.sku, required this.nombre, required this.precioCentavos});`
2. **Modelar estados con `sealed class`:** El compilador avisa si olvidas cubrir una variante en tu `switch`.
3. **Crear métodos `copyWith` para actualizaciones inmutables:** Devuelve una nueva copia cambiando solo el campo actualizado.

#### Conceptos clave
- **Constructor `const`:** Constructor de Dart que crea instancias inmutables canónicas en tiempo de compilación cuando todos sus argumentos son constantes.
- **`sealed class` (Dart 3):** Jerarquía cerrada dentro del mismo archivo que habilita verificación exhaustiva en expresiones `switch`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/flutter/aurora-app` y En `~/labs/flutter/aurora-app`, crea `modelo_aurora.dart` combinando `const class` y `sealed class`:

```dart
class Producto {
  final String sku;
  final String nombre;
  final int precioCentavos;
  const Producto({required this.sku, required this.nombre, required this.precioCentavos});
}

sealed class EstadoCatalogo {}
class Cargando extends EstadoCatalogo {}
class Listo extends EstadoCatalogo {
  final List<Producto> items;
  Listo(this.items);
}
class Fallo extends EstadoCatalogo {
  final String motivo;
  Fallo(this.motivo);
}

String resumir(EstadoCatalogo estado) => switch (estado) {
  Cargando() => 'Cargando catálogo...',
  Listo(:final items) => 'Mostrando ${items.length} productos',
  Fallo(:final motivo) => 'Error: $motivo',
};

void main() {
  const cafe = Producto(sku: 'CAF-001', nombre: 'Café Aurora', precioCentavos: 1490);
  print(resumir(Cargando()));
  print(resumir(Listo([cafe])));
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
dart run modelo_aurora.dart
```

Nota `Listo(:final items)` en Dart 3: extrae automáticamente la propiedad `items` dentro del `switch` sin hacer castings manuales.

**Salida esperada:**
```text
Cargando catálogo...
Mostrando 1 productos
```

> **Trampa común:** Olvidar `final` en algún campo de una clase con constructor `const`: Dart exige que todos los campos de instancia sean `final`.

**Si algo falla:**
- **Error de sintaxis en `switch (estado) { ... }`:** Verifica con `dart --version` que usas Dart 3.0 o superior.

#### Ejercicio verificable 1
¿Qué requisito deben cumplir los campos de una clase en Dart para poder declarar un constructor `const`?

**Respuesta esperada:** Todos los campos de instancia deben ser final

</details>

### Tema 2: Asincronía sin congelar pantallas: Future, async y await · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender que Dart corre en un único hilo de UI (*event loop*) y por qué las tareas de red deben ser asíncronas
- escribir funciones `async` que devuelven `Future<T>` y esperan resultados limpiamente con `await`
- capturar errores asíncronos con `try / catch` y ejecutar varias peticiones en paralelo con `Future.wait`

**Problema real:** Un principiante llama a una función que devuelve `Future<String>` olvidando `await`, e imprime `Instance of 'Future<String>'` en la pantalla del usuario.

#### Cómo funciona

```mermaid
flowchart LR
  UI["Evento UI"] -->|"await cargarCatalogo()"| Fut["Future<List<Producto>>"]
  Fut -->|"Red completa"| Res["Lista lista -> actualiza pantalla"]
  Fut -->|"Fallo red"| Catch["catch (e) -> muestra error amigable"]
```

1. **Marcar la función como `async`:** Toda función que usa `await` lleva `async` y devuelve `Future<T>`.
2. **Manejar errores con `try / catch`:** Un `Future` fallido sin `catch` se convierte en excepción no controlada.
3. **Paralelizar consultas independientes:** `await Future.wait([cargarCatalogo(), cargarUsuario()])` ahorra tiempo real frente a esperarlas una tras otra.

#### Conceptos clave
- **`Future<T>`:** Promesa de un valor de tipo `T` (o un error) que estará disponible en el futuro sin bloquear el hilo de UI.
- **`Future.wait`:** Utilidad que ejecuta varios `Future` en paralelo y espera a que todos terminen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/flutter/aurora-app` y Crea `asincronia_aurora.dart` simulando una consulta de catálogo y saldo en paralelo con `Future.wait`:

```dart
Future<String> cargarNombreProducto() async {
  await Future<void>.delayed(const Duration(milliseconds: 100));
  return 'Café Aurora';
}

Future<int> cargarStock() async {
  await Future<void>.delayed(const Duration(milliseconds: 100));
  return 14;
}

Future<void> main() async {
  final resultados = await Future.wait([cargarNombreProducto(), cargarStock()]);
  print('Producto: ${resultados[0]} | Stock disponible: ${resultados[1]}');
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
dart run asincronia_aurora.dart
```

Ambas funciones esperan `100 ms` simultáneamente mediante `Future.wait`, terminando en ~100 ms totales en lugar de 200 ms.

**Salida esperada:**
```text
Producto: Café Aurora | Stock disponible: 14
```

> **Trampa común:** Olvidar `await` delante de una función `Future<void>` al guardar datos o navegar: el código siguiente corre antes de que la operación termine.

**Si algo falla:**
- **`The await expression can only be used in an async function`:** Añade `async` antes de `{` en `main()` o en tu función.

#### Ejercicio verificable 2
¿Qué aparece si imprimes directamente el retorno de una función `Future<String>` olvidando anteponer `await`?

**Respuesta esperada:** Instance of 'Future<String>' en lugar del texto resuelto

</details>

### Tema 3: Tu primera app Flutter real: MaterialApp, Scaffold y árbol de widgets · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear el proyecto real `aurora_app` con `flutter create` dentro de `~/labs/flutter/aurora-app`
- comprender la jerarquía básica `runApp -> MaterialApp -> Scaffold -> AppBar / body`
- usar *Hot Reload* (`r`) para ver cambios de interfaz en menos de un segundo

**Problema real:** Un principiante coloca un `Text("Hola")` directo en `runApp(Text("Hola"))` sin `MaterialApp` ni `Scaffold` y obtiene un error rojo de `No Directionality widget found` con texto amarillo subrayado.

#### Cómo funciona

```mermaid
flowchart TD
  Run["runApp(AuroraApp)"] --> Mat["MaterialApp (Material 3)"]
  Mat --> Scaf["Scaffold"]
  Scaf --> Bar["AppBar('Tienda Aurora')"]
  Scaf --> Body["Center -> Column -> Text"]
```

1. **Crear `aurora_app`:** `flutter create aurora_app` genera código listo para Android, iOS, Web o Desktop.
2. **Reemplazar `lib/main.dart`:** Escribe un `StatelessWidget` limpio con `MaterialApp` y `Scaffold`.
3. **Ejecutar con `flutter run`:** Prueba cambiar el texto del título y pulsa `r` en la terminal para comprobar Hot Reload.

#### Conceptos clave
- **`StatelessWidget`:** Widget inmutable que dibuja su interfaz únicamente a partir de los parámetros recibidos en su constructor.
- **Hot Reload:** Recarga sub-segundo de Flutter que inyecta tu código modificado en la app en ejecución conservando el estado actual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea el proyecto Flutter `aurora_app` dentro de `~/labs/flutter/aurora-app`** (ejecuta en tu terminal):

```bash
cd ~/labs/flutter/aurora-app
flutter create --org com.aurora aurora_app
```

**Paso 2 — Escribe `aurora_app/lib/main.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';

void main() => runApp(const AuroraApp());

class AuroraApp extends StatelessWidget {
  const AuroraApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Tienda Aurora',
      theme: ThemeData(colorSchemeSeed: const Color(0xFF02569B), useMaterial3: true),
      home: const PortadaPage(),
    );
  }
}

class PortadaPage extends StatelessWidget {
  const PortadaPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Tienda Aurora')),
      body: const Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(Icons.storefront, size: 56),
            SizedBox(height: 12),
            Text('Catálogo listo para empezar', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w600)),
          ],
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

Usar `const` en `AuroraApp`, `PortadaPage`, `Center` e `Icon` permite a Flutter omitir reconstrucciones innecesarias. `flutter analyze` verifica cero advertencias incluso sin abrir un emulador.

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

**Trampa común:** Poner lógica de red o llamadas HTTP dentro del método `build(BuildContext context)`: `build` se ejecuta muchas veces por segundo y debe ser rápido y puro.

**Si algo falla:**
- **No tienes emulador móvil todavía:** Puedes ejecutar la app al instante en navegador o escritorio con `flutter run -d chrome` o `flutter run -d macos`/`windows`.

#### Ejercicio verificable 3
¿Por qué un `Text` suelto dentro de `runApp` sin `MaterialApp` ni `Scaffold` falla o se ve roto?

**Respuesta esperada:** Porque MaterialApp provee dirección de texto (Directionality), tema y navegación, y Scaffold provee la superficie Material base

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Clases Dart inmutables, constructores const y clases selladas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Dart orientado a objetos, async/await y tu primera pantalla Flutter** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `TextEditingController` o `AnimationController` no se libera en `dispose()`, acumulando listeners en memoria al navegar entre pantallas.

#### Procedimiento recomendado antes de programar (Dart orientado a objetos, async/await y tu primera pantalla Flutter)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Dart orientado a objetos, async/await y tu primera pantalla Flutter** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Dart orientado a objetos, async/await y tu primera pantalla Flutter** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Dart orientado a objetos, async/await y tu primera pantalla Flutter** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Dart orientado a objetos, async/await y tu primera pantalla Flutter** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Dart orientado a objetos, async/await y tu primera pantalla Flutter** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Dart orientado a objetos, async/await y tu primera pantalla Flutter** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/flutter/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/flutter/2).
