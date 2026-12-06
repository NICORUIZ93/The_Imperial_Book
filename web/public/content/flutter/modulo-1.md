# Módulo 1: Dart orientado a objetos, async/await y tu primera pantalla Flutter

> **De dónde venimos:** En el [Módulo 0: Dart desde cero](/curso/flutter/0) dejaste listo en `~/labs/flutter/aurora-app`: *Tu carpeta viva ~/labs/flutter/aurora-app creada con tus primeros 3 scripts Dart ejecutados*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Dart orientado a objetos, async/await y tu primera pantalla Flutter**.

## Aprende construyendo

### Tema 1: Clases Dart inmutables, constructores const y clases selladas · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir una clase de dominio `Producto` con campos `final` y constructor `const` con parámetros nombrados
- usar `sealed class` + `switch` exhaustivo en Dart 3 para modelar estados de pantalla (`Cargando`, `Listo`, `Error`)
- entender cómo `const Producto(...)` ayuda al rendimiento de Flutter

> **Antes de empezar:** En Flutter casi todos tus modelos y widgets son clases inmutables con campos `final` y constructor `const`.

> **Problema real:** Una pantalla guarda tres booleanos sueltos (`isLoading`, `hasError`, `hasData`) y termina mostrando un spinner encima de un mensaje de error al mismo tiempo.

> **En palabras sencillas:** Una `sealed class EstadoPantalla` garantiza en Dart 3 que tu pantalla esté en exactamente UN estado (`Cargando`, `Datos(lista)` o `Fallo(mensaje)`) y el `switch` te obliga a dibujar los tres.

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

#### Glosario del tema
- **Constructor `const`:** Constructor de Dart que crea instancias inmutables canónicas en tiempo de compilación cuando todos sus argumentos son constantes.
- **`sealed class` (Dart 3):** Jerarquía cerrada dentro del mismo archivo que habilita verificación exhaustiva en expresiones `switch`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `modelo_aurora.dart` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/flutter/aurora-app` (ya tienes `hola.dart`, `carrito_simple.dart`, `cupon_seguro.dart`) · Comando para probarlo: `dart run modelo_aurora.dart`.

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

> **Salida esperada:**
> ```text
> Cargando catálogo...
> Mostrando 1 productos
> ```

> **Trampa común:** Olvidar `final` en algún campo de una clase con constructor `const`: Dart exige que todos los campos de instancia sean `final`.

> **Si algo falla:**
> - **Error de sintaxis en `switch (estado) { ... }`:** Verifica con `dart --version` que usas Dart 3.0 o superior.

> **Dudas frecuentes:**
> - *¿Qué es `this.sku` en los parámetros del constructor?* Es un atajo oficial de Dart (*initializing formal*) que asigna el parámetro directo al campo `sku` sin repetir `this.sku = sku;`.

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

> **Antes de empezar:** Si una llamada a internet bloqueara el hilo principal de Flutter durante 2 segundos, las animaciones y el scroll de la pantalla se congelarían por completo.

> **Problema real:** Un principiante llama a una función que devuelve `Future<String>` olvidando `await`, e imprime `Instance of 'Future<String>'` en la pantalla del usuario.

> **En palabras sencillas:** Un `Future<String>` es un ticket de pedido en una cafetería: te lo entregan de inmediato para que sigas atendiendo la UI, y `await` espera sin congelar la interfaz hasta que el café esté listo.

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

#### Glosario del tema
- **`Future<T>`:** Promesa de un valor de tipo `T` (o un error) que estará disponible en el futuro sin bloquear el hilo de UI.
- **`Future.wait`:** Utilidad que ejecuta varios `Future` en paralelo y espera a que todos terminen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `asincronia_aurora.dart` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/flutter/aurora-app` (ya tienes `carrito_simple.dart`, `cupon_seguro.dart`, `modelo_aurora.dart`) · Comando para probarlo: `dart run asincronia_aurora.dart`.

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

> **Salida esperada:**
> ```text
> Producto: Café Aurora | Stock disponible: 14
> ```

> **Trampa común:** Olvidar `await` delante de una función `Future<void>` al guardar datos o navegar: el código siguiente corre antes de que la operación termine.

> **Si algo falla:**
> - **`The await expression can only be used in an async function`:** Añade `async` antes de `{` en `main()` o en tu función.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre `Future` y `Stream`?* Un `Future` emite **un solo** resultado final (ej. una petición HTTP); un `Stream` emite **múltiples** eventos en el tiempo (ej. GPS o WebSocket).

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

> **Antes de empezar:** En Flutter **todo es un widget**: el texto, el espaciado (`Padding`), la columna (`Column`), el tema (`MaterialApp`) y la estructura de pantalla (`Scaffold`).

> **Problema real:** Un principiante coloca un `Text("Hola")` directo en `runApp(Text("Hola"))` sin `MaterialApp` ni `Scaffold` y obtiene un error rojo de `No Directionality widget found` con texto amarillo subrayado.

> **En palabras sencillas:** `MaterialApp` es el escenario completo (tema Material 3, idioma, navegación); `Scaffold` es el esqueleto visual de una pantalla (barra superior `appBar`, contenido `body` y botón flotante).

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

#### Glosario del tema
- **`StatelessWidget`:** Widget inmutable que dibuja su interfaz únicamente a partir de los parámetros recibidos en su constructor.
- **Hot Reload:** Recarga sub-segundo de Flutter que inyecta tu código modificado en la app en ejecución conservando el estado actual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/main.dart` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/flutter/aurora-app` (ya tienes `cupon_seguro.dart`, `modelo_aurora.dart`, `asincronia_aurora.dart`) · Comando para probarlo: `flutter create aurora_app && cd aurora_app && flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
flutter create --org com.aurora --project-name aurora_app .
mkdir -p aurora_app/lib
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
flutter create aurora_app && cd aurora_app && flutter analyze
```

Usar `const` en `AuroraApp`, `PortadaPage`, `Center` e `Icon` permite a Flutter omitir reconstrucciones innecesarias. `flutter analyze` verifica cero advertencias incluso sin abrir un emulador.

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Poner lógica de red o llamadas HTTP dentro del método `build(BuildContext context)`: `build` se ejecuta muchas veces por segundo y debe ser rápido y puro.

> **Si algo falla:**
> - **No tienes emulador móvil todavía:** Puedes ejecutar la app al instante en navegador o escritorio con `flutter run -d chrome` o `flutter run -d macos`/`windows`.

> **Dudas frecuentes:**
> - *¿Qué significa `{super.key}` en el constructor del widget?* Reenvía la clave opcional `Key` al widget padre para ayudar a Flutter a identificar widgets cuando cambian de posición en listas.

#### Ejercicio verificable 3
¿Por qué un `Text` suelto dentro de `runApp` sin `MaterialApp` ni `Scaffold` falla o se ve roto?

**Respuesta esperada:** Porque MaterialApp provee dirección de texto (Directionality), tema y navegación, y Scaffold provee la superficie Material base

</details>

> **Hacia dónde vamos:** Ya tienes listo *Proyecto aurora_app creado con flutter create mostrando el catálogo inicial en MaterialApp y Scaffold* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 2: Widgets y layout responsive](/curso/flutter/2) continuaremos sobre estos mismos archivos para avanzar a **Widgets y Layout responsive: restricciones, Row/Column y ListView**.
