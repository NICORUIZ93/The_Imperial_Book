# Módulo 10: Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Pruebas unitarias de lógica de negocio y Riverpod con mocktail**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración**.

**Ficha conceptual (las 5 preguntas clave para Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración**. |


### Tema 1: Pruebas unitarias de lógica de negocio y Riverpod con mocktail · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir pruebas unitarias rápidas en `test/` usando `group`, `test` y `expect`
- simular repositorios HTTP con `mocktail` (`when(...)`, `verify(...)`) sin tocar la red real
- probar un `ProviderContainer` de Riverpod con `overrides` aislados por caso de prueba

**Problema real:** Un cambio pequeño en el cálculo de descuento del carrito rompe el total cuando el cupón supera el subtotal, y nadie lo nota hasta que un usuario paga de menos en producción.

**Modelo mental:** Una prueba unitaria es un banco de pruebas en laboratorio: sustituye la API real por un doble controlado (`MockRepositorio`), inyecta datos exactos y comprueba el resultado sin esperar red ni emulador.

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

#### Conceptos clave
- **`mocktail`:** Biblioteca Dart para crear dobles de prueba (`class MockRepo extends Mock implements Repo {}`) sin `build_runner`.
- **`ProviderContainer`:** Contenedor de Riverpod que permite probar providers y notifiers fuera del árbol de widgets.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app/aurora_app`):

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

**Salida esperada:**
```text
00:01 +1: All tests passed!
```

> **Trampa común:** Dejar que una prueba unitaria haga llamadas HTTP reales con Dio a un servidor externo: la prueba se vuelve lenta y falla sin internet.

**Si algo falla:**
- **`Bad state: No matching calls` en mocktail:** Asegúrate de registrar `when(...)` con los mismos argumentos (o `any()`) antes de llamar a la función bajo prueba.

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

**Problema real:** Un botón de "Agregar al carrito" deja de responder tras refactorizar un `GestureDetector`, pero las pruebas unitarias pasan porque solo prueban lógica sin UI.

**Modelo mental:** `WidgetTester` es un usuario robótico ultrarrápido: monta tu pantalla, busca widgets por texto, icono o `Key`, pulsa botones, avanza frames (`pump`) y comprueba qué quedó dibujado.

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

#### Conceptos clave
- **`Finder`:** Localizador de widgets en el árbol (`find.text`, `find.byKey`, `find.byType`).
- **`pumpAndSettle()`:** Avanza frames repetidamente hasta que no queden animaciones ni timers activos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
00:01 +1: All tests passed!
```

> **Trampa común:** Llamar a `pumpAndSettle()` en una pantalla que muestra un `CircularProgressIndicator` infinito: la prueba fallará por timeout tras 10 minutos virtuales.

**Si algo falla:**
- **`pumpAndSettle timed out`:** Hay una animación continua (como un spinner). Usa `await tester.pump(const Duration(milliseconds: 300))` en su lugar.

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

**Problema real:** Un equipo escribe 100 % pruebas end-to-end en emulador que tardan 25 minutos en CI y fallan por timeouts aleatorios, así que terminan desactivándolas.

**Modelo mental:** Usa una pirámide equilibrada: muchas pruebas unitarias (milisegundos), pruebas de widgets para cada pantalla clave (segundos) y 3–5 flujos de integración críticos (login, catálogo, compra).

#### Cómo funciona

```mermaid
flowchart TD
  E2E["Integración (3-5 flujos críticos)"] --> W["Widgets (pantallas y formularios)"]
  W --> U["Unitarias (dominio, Riverpod, parsers)"]
```

1. **Inicializar `IntegrationTestWidgetsFlutterBinding.ensureInitialized()`:** Conecta el runner de integración con el dispositivo o emulador.
2. **Medir cobertura en CI:** Ejecuta `flutter test --coverage` para generar `coverage/lcov.info`.
3. **Priorizar rutas con dinero o datos de usuario:** Checkout, login, sincronización offline y validación de formularios van primero.

#### Conceptos clave
- **`integration_test`:** Paquete oficial del SDK de Flutter para ejecutar pruebas completas sobre un dispositivo o emulador real.
- **`lcov.info`:** Archivo estándar de cobertura línea por línea que generan las herramientas de CI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app/aurora_app`):

```bash
flutter pub add dev:integration_test --sdk=flutter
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

**Salida esperada:**
```text
All tests passed! (archivo coverage/lcov.info generado)
```

**Trampa común:** Perseguir 100 % de cobertura probando getters triviales o archivos generados (`*.g.dart`) mientras dejas sin probar el manejo de errores HTTP y los casos borde.

**Si algo falla:**
- **`integration_test` no encontrado:** Agrégalo bajo `dev_dependencies: integration_test: sdk: flutter` en `pubspec.yaml` y ejecuta `flutter pub get`.

#### Ejercicio verificable 3
¿Qué bandera de `flutter test` genera el archivo `coverage/lcov.info` con la cobertura de pruebas?

**Respuesta esperada:** --coverage

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Pruebas unitarias de lógica de negocio y Riverpod con mocktail**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `TextEditingController` o `AnimationController` no se libera en `dispose()`, acumulando listeners en memoria al navegar entre pantallas.

#### Procedimiento recomendado antes de programar (Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/flutter/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/flutter/11).
