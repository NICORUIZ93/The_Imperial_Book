# Módulo 10: Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración

> **De dónde venimos:** En el [Módulo 9: Animaciones y rendimiento UI](/curso/flutter/9) dejaste listo en `~/labs/flutter/aurora-app`: *Transiciones fluidas en aurora_app sin fugas de Ticker ni caídas de frames (jank)*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración**.

## Aprende construyendo

### Tema 1: Pruebas unitarias de lógica de negocio y Riverpod con mocktail · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir pruebas unitarias rápidas en `test/` usando `group`, `test` y `expect`
- simular repositorios HTTP con `mocktail` (`when(...)`, `verify(...)`) sin tocar la red real
- probar un `ProviderContainer` de Riverpod con `overrides` aislados por caso de prueba

> **Antes de empezar:** Hasta el módulo anterior probabas `aurora-app` haciendo clic a mano en el emulador. A partir de 10 pantallas eso deja de escalar: las pruebas automatizadas verifican cada regla en milisegundos.

> **Problema real:** Un cambio pequeño en el cálculo de descuento del carrito rompe el total cuando el cupón supera el subtotal, y nadie lo nota hasta que un usuario paga de menos en producción.

> **Modelo mental:** Una prueba unitaria es un banco de pruebas en laboratorio: sustituye la API real por un doble controlado (`MockRepositorio`), inyecta datos exactos y comprueba el resultado sin esperar red ni emulador.

#### Cómo funciona

```mermaid
flowchart LR
  Test["test/carrito_test.dart"] --> Mock["MockCatalogoRepo (mocktail)"]
  Mock --> PC["ProviderContainer(overrides)"]
  PC --> Exp["expect(total, 2682)"]
```

1. **Añadir `mocktail` en `dev_dependencies`:** No requiere generación de código y funciona con null safety estricto.
2. **Aislar cada prueba con `ProviderContainer`:** Crea un contenedor nuevo por test y llámalo con `addTearDown(container.dispose)`.
3. **Seguir Arrange-Act-Assert:** Prepara el mock, ejecuta la acción y afirma estado y llamadas esperadas.

#### Glosario del tema
- **`mocktail`:** Biblioteca Dart para crear dobles de prueba (`class MockRepo extends Mock implements Repo {}`) sin `build_runner`.
- **`ProviderContainer`:** Contenedor de Riverpod que permite probar providers y notifiers fuera del árbol de widgets.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `test/carrito_descuento_test.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter test test/carrito_descuento_test.dart`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
flutter pub add dev:mocktail
mkdir -p test
```

**Paso 2 — Escribe `test/carrito_descuento_test.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';

abstract class RepositorioCupones {
  Future<int> porcentajeDescuento(String codigo);
}

class MockRepositorioCupones extends Mock implements RepositorioCupones {}

Future<int> calcularTotalConCupon(
  int subtotalCentavos,
  String codigo,
  RepositorioCupones repo,
) async {
  final pct = (await repo.porcentajeDescuento(codigo)).clamp(0, 50);
  return subtotalCentavos - (subtotalCentavos * pct) ~/ 100;
}

void main() {
  group('calcularTotalConCupon', () {
    test('aplica descuento valido y acota maximo al 50%', () async {
      final repo = MockRepositorioCupones();
      when(() => repo.porcentajeDescuento('AURORA10')).thenAnswer((_) async => 10);

      final total = await calcularTotalConCupon(3000, 'AURORA10', repo);

      expect(total, 2700);
      verify(() => repo.porcentajeDescuento('AURORA10')).called(1);
    });
  });
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter test test/carrito_descuento_test.dart
```

`when(() => repo.porcentajeDescuento(...))` fija la respuesta del doble y `verify(...).called(1)` confirma que el repositorio se consultó exactamente una vez.

> **Salida esperada:**
> ```text
> 00:01 +1: All tests passed!
> ```

> **Trampa común:** Dejar que una prueba unitaria haga llamadas HTTP reales con Dio a un servidor externo: la prueba se vuelve lenta y falla sin internet.

> **Si algo falla:**
> - **`Bad state: No matching calls` en mocktail:** Asegúrate de registrar `when(...)` con los mismos argumentos (o `any()`) antes de llamar a la función bajo prueba.

> **Dudas frecuentes:**
> - *¿Cuándo usar `mocktail` frente a un `Fake` escrito a mano?* Para repositorios simples en memoria, un `Fake` es aún más legible; `mocktail` brilla cuando quieres verificar interacciones o simular errores concretos.

#### Ejercicio verificable 1
¿Por qué debemos llamar a `addTearDown(container.dispose)` al crear un `ProviderContainer` en una prueba unitaria?

**Respuesta esperada:** Para liberar suscripciones y evitar que el estado de un test contamine a los siguientes

</details>

### Tema 2: Tests de widgets con testWidgets, Finder, pump y pumpAndSettle · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- renderizar cualquier widget aislado en memoria con `tester.pumpWidget(const MaterialApp(home: ...))`
- simular toques y entrada de texto con `tester.tap(...)` y `tester.enterText(...)`
- distinguir cuándo usar `pump()` frente a `pumpAndSettle()`

> **Antes de empezar:** Las pruebas de widgets corren en menos de un segundo sin emulador ni dispositivo físico, porque Flutter dibuja el árbol en un motor de pruebas headless.

> **Problema real:** Un botón de "Agregar al carrito" deja de responder tras refactorizar un `GestureDetector`, pero las pruebas unitarias pasan porque solo prueban lógica sin UI.

> **Modelo mental:** `WidgetTester` es un usuario robótico ultrarrápido: monta tu pantalla, busca widgets por texto, icono o `Key`, pulsa botones, avanza frames (`pump`) y comprueba qué quedó dibujado.

#### Cómo funciona

```mermaid
flowchart LR
  PW["pumpWidget(MaterialApp)"] --> Tap["tester.tap(find.byKey(...))"]
  Tap --> Pump["tester.pump()"]
  Pump --> Exp["expect(find.text('1'), findsOneWidget)"]
```

1. **Envolver el widget en `MaterialApp`:** Muchos widgets (`Scaffold`, `TextField`, `Theme`) exigen un `Directionality` y `MediaQuery` padre.
2. **Usar `Key` estables para controles clave:** `find.byKey(const Key("btn-agregar"))` no se rompe si mañana cambias el copy del botón.
3. **Elegir `pump()` vs `pumpAndSettle()`:** `pump()` avanza un frame exacto; `pumpAndSettle()` espera a que terminen todas las animaciones (cuidado con spinners infinitos).

#### Glosario del tema
- **`Finder`:** Localizador de widgets en el árbol (`find.text`, `find.byKey`, `find.byType`).
- **`pumpAndSettle()`:** Avanza frames repetidamente hasta que no queden animaciones ni timers activos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `test/tarjeta_producto_test.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter test test/tarjeta_producto_test.dart`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p test
```

**Paso 2 — Escribe `test/tarjeta_producto_test.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

class TarjetaProductoWidget extends StatefulWidget {
  const TarjetaProductoWidget({super.key, required this.nombre});
  final String nombre;

  @override
  State<TarjetaProductoWidget> createState() => _TarjetaProductoWidgetState();
}

class _TarjetaProductoWidgetState extends State<TarjetaProductoWidget> {
  int _cantidad = 0;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text(widget.nombre),
        Text('Cantidad: $_cantidad', key: const Key('txt-cantidad')),
        ElevatedButton(
          key: const Key('btn-sumar'),
          onPressed: () => setState(() => _cantidad++),
          child: const Text('Agregar'),
        ),
      ],
    );
  }
}

void main() {
  testWidgets('incrementa la cantidad al pulsar Agregar', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(home: Scaffold(body: TarjetaProductoWidget(nombre: 'Cafe Origen'))),
    );

    expect(find.text('Cantidad: 0'), findsOneWidget);

    await tester.tap(find.byKey(const Key('btn-sumar')));
    await tester.pump();

    expect(find.text('Cantidad: 1'), findsOneWidget);
  });
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter test test/tarjeta_producto_test.dart
```

Tras `tester.tap(...)`, la UI todavía no se redibujó hasta ejecutar `await tester.pump()`, que procesa el frame disparado por `setState`.

> **Salida esperada:**
> ```text
> 00:01 +1: All tests passed!
> ```

> **Trampa común:** Llamar a `pumpAndSettle()` en una pantalla que muestra un `CircularProgressIndicator` infinito: la prueba fallará por timeout tras 10 minutos virtuales.

> **Si algo falla:**
> - **`pumpAndSettle timed out`:** Hay una animación continua (como un spinner). Usa `await tester.pump(const Duration(milliseconds: 300))` en su lugar.

> **Dudas frecuentes:**
> - *¿Cómo pruebo un widget que usa Riverpod?* Envuélvelo en `ProviderScope(overrides: [...], child: MaterialApp(...))`.

#### Ejercicio verificable 2
¿Por qué falla `pumpAndSettle()` si el widget en pantalla muestra un `CircularProgressIndicator` indefinido?

**Respuesta esperada:** Porque el indicador nunca deja de animar frames y pumpAndSettle espera indefinidamente hasta agotar el timeout

</details>

### Tema 3: Pruebas de integración y cobertura de código con flutter test --coverage · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir una prueba de flujo completo en `integration_test/compra_flow_test.dart`
- medir cobertura real con `flutter test --coverage` y leer `coverage/lcov.info`
- decidir qué proporción de pruebas unitarias, de widgets y de integración mantener en CI

> **Antes de empezar:** Las pruebas unitarias y de widgets validan piezas aisladas; las pruebas de integración arrancan la app real con `IntegrationTestWidgetsFlutterBinding` para comprobar navegación, almacenamiento y estado juntos.

> **Problema real:** Un equipo escribe 100 % pruebas end-to-end en emulador que tardan 25 minutos en CI y fallan por timeouts aleatorios, así que terminan desactivándolas.

> **Modelo mental:** Usa una pirámide equilibrada: muchas pruebas unitarias (milisegundos), pruebas de widgets para cada pantalla clave (segundos) y 3–5 flujos de integración críticos (login, catálogo, compra).

#### Cómo funciona

```mermaid
flowchart TD
  E2E["Integración (3-5 flujos críticos)"] --> W["Widgets (pantallas y formularios)"]
  W --> U["Unitarias (dominio, Riverpod, parsers)"]
```

1. **Inicializar `IntegrationTestWidgetsFlutterBinding.ensureInitialized()`:** Conecta el runner de integración con el dispositivo o emulador.
2. **Medir cobertura en CI:** Ejecuta `flutter test --coverage` para generar `coverage/lcov.info`.
3. **Priorizar rutas con dinero o datos de usuario:** Checkout, login, sincronización offline y validación de formularios van primero.

#### Glosario del tema
- **`integration_test`:** Paquete oficial del SDK de Flutter para ejecutar pruebas completas sobre un dispositivo o emulador real.
- **`lcov.info`:** Archivo estándar de cobertura línea por línea que generan las herramientas de CI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `integration_test/compra_flow_test.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter test --coverage`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p integration_test
```

**Paso 2 — Escribe `integration_test/compra_flow_test.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('flujo basico de agregar producto al carrito', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: StatefulBuilder(
            builder: (context, setState) {
              var items = 0;
              return Column(
                children: [
                  Text('Carrito: $items'),
                  ElevatedButton(
                    key: const Key('btn-comprar'),
                    onPressed: () => setState(() => items++),
                    child: const Text('Comprar'),
                  ),
                ],
              );
            },
          ),
        ),
      ),
    );

    expect(find.text('Carrito: 0'), findsOneWidget);
    await tester.tap(find.byKey(const Key('btn-comprar')));
    await tester.pumpAndSettle();
  });
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter test --coverage
```

`flutter test --coverage` ejecuta toda la suite de `test/` y genera `coverage/lcov.info` listo para revisar o subir a CI.

> **Salida esperada:**
> ```text
> All tests passed! (archivo coverage/lcov.info generado)
> ```

> **Trampa común:** Perseguir 100 % de cobertura probando getters triviales o archivos generados (`*.g.dart`) mientras dejas sin probar el manejo de errores HTTP y los casos borde.

> **Si algo falla:**
> - **`integration_test` no encontrado:** Agrégalo bajo `dev_dependencies: integration_test: sdk: flutter` en `pubspec.yaml` y ejecuta `flutter pub get`.

> **Dudas frecuentes:**
> - *¿Se pueden correr golden tests (capturas pixel a pixel)?* Sí, con `matchesGoldenFile("goldens/tarjeta.png")`, siempre generados en el mismo sistema operativo (por ejemplo Linux en CI) para evitar diferencias de tipografía.

#### Ejercicio verificable 3
¿Qué bandera de `flutter test` genera el archivo `coverage/lcov.info` con la cobertura de pruebas?

**Respuesta esperada:** --coverage

</details>

> **Hacia dónde vamos:** Ya tienes listo *Suite de pruebas unitarias, de widgets con Riverpod sobreescrito y flujo end-to-end para Tienda Aurora App* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 11: Canales nativos y Pigeon](/curso/flutter/11) continuaremos sobre estos mismos archivos para avanzar a **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon**.
