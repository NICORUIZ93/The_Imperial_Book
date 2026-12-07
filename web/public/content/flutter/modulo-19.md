# Módulo 19: Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Ensamblaje final: Composition Root, Riverpod, go_router y estrategia offline-first**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release**.

**Ficha conceptual (las 5 preguntas clave para Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release**. |


### Tema 1: Ensamblaje final: Composition Root, Riverpod, go_router y estrategia offline-first · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conectar todas las capas de `aurora-app` en un único `main.dart` limpio sin lógica de negocio dispersa
- combinar caché local SQLite con refresco remoto vía Dio para que el catálogo abra al instante incluso sin señal
- proteger rutas privadas con `go_router` y manejo global de errores

**Problema real:** Muchos proyectos de portafolio acumulan widgets sueltos sin un flujo real de extremo a extremo ni tolerancia a errores de red.

**Modelo mental:** El `Composition Root` (`main.dart`) es el tablero eléctrico principal de `aurora-app`: inicializa captura de errores, abre las dependencias persistentes, monta `ProviderScope` y delega toda la experiencia a `MaterialApp.router`.

#### Cómo funciona

```mermaid
flowchart TD
  Main["main.dart (Captura errores + ProviderScope)"] --> App["AuroraApp (MaterialApp.router + Material 3 + l10n)"]
  App --> Router["go_router (/catalogo, /producto/:sku, /carrito, /seguimiento)"]
  Router --> State["Riverpod Notifiers"]
  State --> Repo["CatalogoOfflineFirstRepo (SQLite + Dio)"]
```

1. **Conectar repositorio offline-first en el provider raíz:** Sirve caché inmediata y sincroniza contra `aurora-api` en segundo plano.
2. **Centralizar tema Material 3, traducciones y router en `AuroraApp`:** Un único punto limpio facilita pruebas de integración completas.
3. **Evitar lógica pesada síncrona antes de `runApp`:** Mantén el arranque por debajo de 1 segundo.

#### Conceptos clave
- **Composition Root:** Punto único al arranque de la app donde se conectan todas las implementaciones concretas de repositorios y servicios.
- **Offline-first:** Estrategia que muestra datos locales al instante y sincroniza cambios con el servidor cuando hay red.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib
```

**Paso 2 — Escribe `lib/main.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/app_config.dart';
import 'core/observabilidad_errores.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();

  configurarCapturaGlobalDeErrores((error, stack) {
    debugPrint('[Aurora][entorno=${AppConfig.entorno}] Error: $error');
  });

  runApp(const ProviderScope(child: AuroraApp()));
}

class AuroraApp extends StatelessWidget {
  const AuroraApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Tienda Aurora',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorSchemeSeed: const Color(0xFF02569B),
      ),
      home: const Scaffold(
        body: Center(child: Text('Tienda Aurora lista para produccion')),
      ),
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

`WidgetsFlutterBinding.ensureInitialized()` garantiza que los canales nativos estén listos antes de inicializar observabilidad o almacenamiento local.

**Salida esperada:**
```text
No issues found!
```

> **Trampa común:** Llamar a `await dio.get("/catalogo")` antes de `runApp(...)`: si el usuario está sin señal, la app se queda congelada en la pantalla de splash blanca.

**Si algo falla:**
- **Pantalla blanca prolongada al iniciar:** Mueve las cargas iniciales de red dentro de un `AsyncNotifier` y muestra un estado de carga o caché SQLite inmediatamente.

#### Ejercicio verificable 1
¿Por qué nunca debes bloquear `main()` con una petición HTTP remota antes de llamar a `runApp(...)`?

**Respuesta esperada:** Porque si la red es lenta o está caída, la app queda congelada en la pantalla de arranque sin mostrar UI ni caché local

</details>

### Tema 2: Auditoría de calidad final: tests, rendimiento en DevTools y accesibilidad · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- verificar la suite completa (`flutter analyze`, `flutter test --coverage`, pruebas de widgets clave)
- comprobar el rendimiento en modo Profile (`flutter run --profile`) sin jank en listas ni animaciones
- validar accesibilidad: escalado de fuente al 200 %, contraste y etiquetas `Semantics`

**Problema real:** Al subir el tamaño de fuente del sistema al 150 %, los botones del checkout se desbordan con franjas amarillas y negras (`RenderFlex overflowed`).

**Modelo mental:** La auditoría final son 4 filtros objetivos antes de liberar: código estático limpio, tests en verde, frames fluidos en Profile y cero desbordamientos con texto ampliado.

#### Cómo funciona

```mermaid
flowchart LR
  A["1. flutter analyze"] --> B["2. flutter test --coverage"]
  B --> C["3. Profile 60 FPS"]
  C --> D["4. Accesibilidad (texto 200%)"]
```

1. **Ejecutar `flutter test --coverage` y revisar rutas críticas:** Asegura cobertura en dominio, carrito, parser JSON y widgets principales.
2. **Probar escalado de texto con `MediaQuery.withClampedTextScaling` solo donde corresponda o layouts flexibles (`Expanded`/`Flexible`):** Nunca bloquees por completo el escalado de accesibilidad del usuario.
3. **Revisar el *Frame Rendering Chart* en DevTools en modo Profile:** Cualquier barra roja (>16 ms) indica trabajo pesado en `build()` o falta de `const`.

#### Conceptos clave
- **Modo Profile:** Compilación casi idéntica a Release pero con métricas de DevTools activas para medir FPS reales.
- **`RenderFlex overflow`:** Error visual cuando un `Row` o `Column` no tiene espacio suficiente para sus hijos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p test
```

**Paso 2 — Escribe `test/aurora_app_smoke_test.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('renderiza Tienda Aurora sin overflow con texto al 150%', (tester) async {
    await tester.pumpWidget(
      const ProviderScope(
        child: MediaQuery(
          data: MediaQueryData(textScaler: TextScaler.linear(1.5)),
          child: MaterialApp(
            home: Scaffold(
              body: SafeArea(
                child: Padding(
                  padding: EdgeInsets.all(16),
                  child: Text('Tienda Aurora lista para produccion'),
                ),
              ),
            ),
          ),
        ),
      ),
    );

    expect(find.text('Tienda Aurora lista para produccion'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
```

Ejecuta en tu terminal dentro de la raíz de `aurora_app` (si conservas el `test/widget_test.dart` inicial generado por `flutter create` que referencia a `MyApp`, elimínalo o actualízalo a `AuroraApp`):

```bash
flutter test test/aurora_app_smoke_test.dart
```

Probar con `TextScaler.linear(1.5)` y verificar `tester.takeException() == isNull` detecta desbordamientos de accesibilidad directamente en CI.

**Salida esperada:**
```text
00:01 +1: All tests passed!
```

> **Trampa común:** Medir FPS en modo Debug (`flutter run`) y pensar que Flutter es lento: el modo Debug corre con JIT sin optimizar y siempre muestra tiempos mucho más altos que Profile/Release.

**Si algo falla:**
- **`A RenderFlex overflowed by X pixels` con texto grande:** Envuelve el texto en `Flexible` o `Expanded`, usa `Wrap` en lugar de `Row` cuando los elementos puedan saltar de línea y evita alturas fijas en tarjetas con texto.

#### Ejercicio verificable 2
¿En qué modo de compilación debes medir siempre el rendimiento real (FPS y memoria) en Flutter DevTools?

**Respuesta esperada:** En modo Profile (flutter run --profile) en un dispositivo físico

</details>

### Tema 3: Documentación de portafolio, arquitectura ADR y pipeline de CI/CD · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir un `README.md` reproducible con comandos de instalación, entornos y pruebas
- automatizar `dart format`, `flutter analyze` y `flutter test` en GitHub Actions
- documentar decisiones clave (Riverpod, go_router, SQLite offline-first) en un ADR corto

**Problema real:** Un candidato entrega una buena app pero sin `README.md`, sin CI y con archivos `.env` faltantes: quien evalúa el proyecto no logra ni compilarlo.

**Modelo mental:** Un proyecto profesional es reproducible por un desconocido en 3 comandos: `flutter pub get`, `flutter test` y `flutter run --dart-define-from-file=env/dev.example.json`.

#### Cómo funciona

```mermaid
flowchart LR
  PR["Pull Request"] --> CI["GitHub Actions: format + analyze + test"]
  CI --> Tag["Tag v1.0.0 -> Build AAB/IPA + Símbolos"]
```

1. **Incluir un workflow mínimo de CI en `.github/workflows/flutter_ci.yml`:** Bloquea merges si falla el formato, el analizador o cualquier test.
2. **Documentar arquitectura y capturas en `README.md`:** Explica brevemente el flujo offline-first y la conexión con `aurora-api`.
3. **Registrar decisiones en `docs/adr/001-arquitectura-flutter.md`:** Resume por qué elegiste Riverpod, `go_router` y `freezed`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p .github/workflows
```

**Paso 2 — Escribe `.github/workflows/flutter_ci.yml`** dentro de `~/labs/flutter/aurora-app`:

```yaml
name: Aurora App CI
on: [push, pull_request]

jobs:
  verificar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: subosito/flutter-action@v2
        with:
          channel: stable
      - run: flutter pub get
      - run: dart format --output=none --set-exit-if-changed lib test
      - run: flutter analyze --fatal-infos
      - run: flutter test --coverage
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze && flutter test
```

Este workflow ejecuta exactamente las mismas verificaciones que corres en local: formato consistente, cero advertencias estáticas y pruebas con cobertura.

**Salida esperada:**
```text
No issues found! All tests passed!
```

**Trampa común:** Publicar un proyecto final sin `env/dev.example.json` ni instrucciones de arranque, impidiendo que otra persona lo ejecute.

**Si algo falla:**
- **El paso `dart format` falla en CI pero no en local:** Asegúrate de usar la misma versión del SDK de Flutter en local y en `flutter-action`.

#### Ejercicio verificable 3
¿Qué tres pasos mínimos debe ejecutar tu pipeline de CI en Flutter antes de aprobar un Pull Request?

**Respuesta esperada:** Verificación de formato (dart format), análisis estático (flutter analyze) y ejecución de pruebas (flutter test)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Ensamblaje final: Composition Root, Riverpod, go_router y estrategia offline-first**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `TextEditingController` o `AnimationController` no se libera en `dispose()`, acumulando listeners en memoria al navegar entre pantallas.

#### Procedimiento recomendado antes de programar (Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, la arquitectura limpia conecta el *Composition Root* (`main.dart`) con `ProviderScope`, tema Material 3, enrutamiento declarativo y repositorios offline-first (SQLite + Dio) sin bloquear el arranque antes de `runApp`.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de `aurora_app`.
2. Ejecuta `flutter analyze && flutter test` y valida que termina con código de salida `0`.
3. Modifica el escalado de texto o un estado de red y comprueba cómo responde la UI sin overflows.
- **Comprobación:** Ejecuta `flutter test` comprobando el arranque de `AuroraApp`, la tolerancia a `TextScaler.linear(1.5)` y cero excepciones en `tester.takeException()`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 18](/curso/flutter/18) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **flutter**.
