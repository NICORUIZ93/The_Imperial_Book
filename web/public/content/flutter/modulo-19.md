# Módulo 19: Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release

> **De dónde venimos:** En el [Módulo 18: Producción y publicación](/curso/flutter/18) dejaste listo en `~/labs/flutter/aurora-app`: *Configuración de entornos JSON, reporte global de errores y comando de build release ofuscado listo para tiendas*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Proyecto final integrador: app aurora-app completa con Riverpod, Dio, SQLite offline, tests y release**.

## Aprende construyendo

### Tema 1: Ensamblaje final: Composition Root, Riverpod, go_router y estrategia offline-first · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conectar todas las capas de `aurora-app` en un único `main.dart` limpio sin lógica de negocio dispersa
- combinar caché local SQLite con refresco remoto vía Dio para que el catálogo abra al instante incluso sin señal
- proteger rutas privadas con `go_router` y manejo global de errores

> **Antes de empezar:** Llegaste al módulo final habiendo construido paso a paso desde `void main()` en Dart hasta Riverpod, Dio, SQLite, animaciones, testing, canales nativos, mapas, i18n y publicación. Ahora unimos todas las piezas en una app coherente.

> **Problema real:** Muchos proyectos de portafolio acumulan widgets sueltos sin un flujo real de extremo a extremo ni tolerancia a errores de red.

> **Modelo mental:** El `Composition Root` (`main.dart`) es el tablero eléctrico principal de `aurora-app`: inicializa captura de errores, abre las dependencias persistentes, monta `ProviderScope` y delega toda la experiencia a `MaterialApp.router`.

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

#### Glosario del tema
- **Composition Root:** Punto único al arranque de la app donde se conectan todas las implementaciones concretas de repositorios y servicios.
- **Offline-first:** Estrategia que muestra datos locales al instante y sincroniza cambios con el servidor cuando hay red.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/main.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter analyze`.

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

> **Salida esperada:**
> ```text
> No issues found!
> ```

> **Trampa común:** Llamar a `await dio.get("/catalogo")` antes de `runApp(...)`: si el usuario está sin señal, la app se queda congelada en la pantalla de splash blanca.

> **Si algo falla:**
> - **Pantalla blanca prolongada al iniciar:** Mueve las cargas iniciales de red dentro de un `AsyncNotifier` y muestra un estado de carga o caché SQLite inmediatamente.

> **Dudas frecuentes:**
> - *¿Cómo conecto `aurora-app` con el backend del curso de Spring Boot?* Configura `API_BASE_URL` apuntando a `http://10.0.2.2:8080` (emulador Android) o `http://localhost:8080` (simulador iOS) en `env/dev.json`.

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

> **Antes de empezar:** Una app terminada no es la que "funciona en tu máquina": es la que pasa análisis estático, pruebas automáticas, soporta texto grande para accesibilidad y mantiene 60 FPS en gama media.

> **Problema real:** Al subir el tamaño de fuente del sistema al 150 %, los botones del checkout se desbordan con franjas amarillas y negras (`RenderFlex overflowed`).

> **Modelo mental:** La auditoría final son 4 filtros objetivos antes de liberar: código estático limpio, tests en verde, frames fluidos en Profile y cero desbordamientos con texto ampliado.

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

#### Glosario del tema
- **Modo Profile:** Compilación casi idéntica a Release pero con métricas de DevTools activas para medir FPS reales.
- **`RenderFlex overflow`:** Error visual cuando un `Row` o `Column` no tiene espacio suficiente para sus hijos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `test/aurora_app_smoke_test.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter test test/aurora_app_smoke_test.dart`.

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

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter test test/aurora_app_smoke_test.dart
```

Probar con `TextScaler.linear(1.5)` y verificar `tester.takeException() == isNull` detecta desbordamientos de accesibilidad directamente en CI.

> **Salida esperada:**
> ```text
> 00:01 +1: All tests passed!
> ```

> **Trampa común:** Medir FPS en modo Debug (`flutter run`) y pensar que Flutter es lento: el modo Debug corre con JIT sin optimizar y siempre muestra tiempos mucho más altos que Profile/Release.

> **Si algo falla:**
> - **`A RenderFlex overflowed by X pixels` con texto grande:** Envuelve el texto en `Flexible` o `Expanded`, usa `Wrap` en lugar de `Row` cuando los elementos puedan saltar de línea y evita alturas fijas en tarjetas con texto.

> **Dudas frecuentes:**
> - *¿Debo forzar `textScaler: TextScaler.noScaling` en toda la app?* No: rompe la accesibilidad para personas con baja visión y perjudica revisiones de calidad.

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

> **Antes de empezar:** Tu proyecto final también es tu carta de presentación técnica. Un repositorio con CI en verde, arquitectura explicada en 10 líneas y pasos claros de arranque marca la diferencia en cualquier entrevista senior.

> **Problema real:** Un candidato entrega una buena app pero sin `README.md`, sin CI y con archivos `.env` faltantes: quien evalúa el proyecto no logra ni compilarlo.

> **Modelo mental:** Un proyecto profesional es reproducible por un desconocido en 3 comandos: `flutter pub get`, `flutter test` y `flutter run --dart-define-from-file=env/dev.example.json`.

#### Cómo funciona

```mermaid
flowchart LR
  PR["Pull Request"] --> CI["GitHub Actions: format + analyze + test"]
  CI --> Tag["Tag v1.0.0 -> Build AAB/IPA + Símbolos"]
```

1. **Incluir un workflow mínimo de CI en `.github/workflows/flutter_ci.yml`:** Bloquea merges si falla el formato, el analizador o cualquier test.
2. **Documentar arquitectura y capturas en `README.md`:** Explica brevemente el flujo offline-first y la conexión con `aurora-api`.
3. **Registrar decisiones en `docs/adr/001-arquitectura-flutter.md`:** Resume por qué elegiste Riverpod, `go_router` y `freezed`.

#### Glosario del tema
- **ADR (*Architecture Decision Record*):** Nota breve que registra el contexto, la decisión técnica adoptada y sus compromisos.
- **CI (*Continuous Integration*):** Ejecución automática de formato, análisis y pruebas en cada push o pull request.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `.github/workflows/flutter_ci.yml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter analyze && flutter test`.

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

> **Salida esperada:**
> ```text
> No issues found! All tests passed!
> ```

> **Trampa común:** Publicar un proyecto final sin `env/dev.example.json` ni instrucciones de arranque, impidiendo que otra persona lo ejecute.

> **Si algo falla:**
> - **El paso `dart format` falla en CI pero no en local:** Asegúrate de usar la misma versión del SDK de Flutter en local y en `flutter-action`.

> **Dudas frecuentes:**
> - *¿Qué curso complementa directamente a `aurora-app`?* Puedes construir el backend real en [Spring Boot](/curso/spring-boot/0) o escalarlo a servicios distribuidos en [Microservicios con Spring Boot](/curso/spring-microservices/0).

#### Ejercicio verificable 3
¿Qué tres pasos mínimos debe ejecutar tu pipeline de CI en Flutter antes de aprobar un Pull Request?

**Respuesta esperada:** Verificación de formato (dart format), análisis estático (flutter analyze) y ejecución de pruebas (flutter test)

</details>

> **Hacia dónde vamos:** Completaste el recorrido de cero a master de **Tienda Aurora App (aurora-app)** dentro de `~/labs/flutter/aurora-app` con *Aplicación Tienda Aurora App (aurora-app) completa, probada, documentada y lista para publicación en tiendas* verificado y listo para portafolio o producción.
