# Módulo 18: Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Configuración por entornos con --dart-define-from-file sin secretos en el repositorio**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas**.

**Ficha conceptual (las 5 preguntas clave para Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas**. |


### Tema 1: Configuración por entornos con --dart-define-from-file sin secretos en el repositorio · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inyectar `API_URL`, `ENTORNO` y banderas en compilación con `String.fromEnvironment`
- separar `env/dev.json`, `env/staging.json` y `env/prod.json` con `--dart-define-from-file`
- distinguir configuración pública del cliente frente a secretos que jamás deben vivir en la app móvil

**Problema real:** Un desarrollador cambia a mano la URL del backend a `staging` para probar y por accidente publica esa versión en Google Play apuntando a pruebas.

**Modelo mental:** `--dart-define-from-file=env/prod.json` inyecta las constantes del entorno en compilación sin editar código fuente: el mismo repositorio compila `dev`, `staging` y `prod` de forma determinista.

#### Cómo funciona

```mermaid
flowchart LR
  Env["env/prod.json"] -->|"--dart-define-from-file"| Build["flutter build appbundle"]
  Build --> Cfg["AppConfig (String.fromEnvironment)"]
```

1. **Centralizar todas las lecturas `fromEnvironment` en una clase `AppConfig`:** Valida en arranque que `apiUrl` no esté vacía en producción.
2. **Versionar solo `env/dev.example.json` si contiene tokens sensibles:** Inyecta `env/prod.json` desde los secretos de CI.
3. **Recordar que `const String.fromEnvironment(...)` exige ser `const`:** Si olvidas `const`, Dart devuelve cadena vacía.

#### Conceptos clave
- **`--dart-define-from-file`:** Bandera de `flutter run` y `flutter build` que lee un JSON de variables en tiempo de compilación.
- **Flavor / Scheme:** Variante de compilación nativa (Android productFlavors / iOS Schemes) para instalar dev y prod a la vez con distinto `applicationId`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/core
```

**Paso 2 — Escribe `lib/core/app_config.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
class AppConfig {
  const AppConfig._();

  static const String entorno = String.fromEnvironment(
    'ENTORNO',
    defaultValue: 'dev',
  );

  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:8080',
  );

  static const String sentryDsn = String.fromEnvironment(
    'SENTRY_DSN',
    defaultValue: '',
  );

  static bool get esProduccion => entorno == 'prod';
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter run --dart-define-from-file=env/dev.json
```

Si no se pasa archivo en local, los `defaultValue` permiten trabajar inmediatamente contra tu backend local sin configuraciones extra.

**Salida esperada:**
```text
App iniciada con ENTORNO=dev y API_BASE_URL configurada
```

> **Trampa común:** Olvidar `const` al declarar `String.fromEnvironment("API_BASE_URL")` o guardar una clave secreta de Stripe/AWS en el JSON pensando que `--dart-define` la encripta.

**Si algo falla:**
- **`apiBaseUrl` siempre sale vacía:** Verifica que la clave en el JSON coincida exactamente en mayúsculas y que la declaración usa `static const`.

#### Ejercicio verificable 1
¿Por qué nunca debes guardar claves privadas de base de datos o pagos dentro de un JSON pasado a `--dart-define-from-file`?

**Respuesta esperada:** Porque las constantes compiladas quedan dentro del binario de la app y cualquiera puede extraerlas inspeccionando el APK o IPA

</details>

### Tema 2: Observabilidad en producción: errores globales, Sentry y símbolos de ofuscación · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- capturar errores síncronos de Flutter (`FlutterError.onError`) y asíncronos de la plataforma (`PlatformDispatcher.instance.onError`)
- ofuscar el código Dart en release con `--obfuscate --split-debug-info=build/symbols`
- guardar los archivos de símbolos para desofuscar stack traces reales en Sentry o Crashlytics

**Problema real:** Un equipo activa `--obfuscate` pero borra la carpeta de símbolos tras publicar: cuando llegan reportes de crashes, el stack trace muestra solo direcciones hexadecimales imposibles de leer.

**Modelo mental:** La ofuscación renombra tus clases para dificultar ingeniería inversa, y `--split-debug-info` guarda el mapa traductor fuera del binario: subes ese mapa a Sentry/Crashlytics en cada release para leer errores claros.

#### Cómo funciona

```mermaid
flowchart LR
  Err["Excepción en teléfono real"] --> Hook["FlutterError / PlatformDispatcher"]
  Hook --> Sentry["Sentry / Crashlytics"]
  Sym["build/symbols (subido en CI)"] --> Sentry
  Sentry --> Trace["Stack trace legible línea a línea"]
```

1. **Registrar ambos manejadores globales antes de `runApp`:** `FlutterError.onError` atrapa errores de build/layout; `PlatformDispatcher.instance.onError` atrapa `Future` sin capturar.
2. **Adjuntar versión de app y entorno, nunca contraseñas ni tokens:** Filtra PII antes de enviar cualquier reporte.
3. **Archivar `build/symbols/<version>` como artefacto en CI:** Imprescindible para traducir crashes de esa versión exacta.

#### Conceptos clave
- **`--obfuscate`:** Bandera de `flutter build` que reemplaza nombres de clases y métodos Dart en el binario release.
- **`--split-debug-info`:** Directorio donde Flutter guarda los archivos de símbolos separados del binario publicado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/core
```

**Paso 2 — Escribe `lib/core/observabilidad_errores.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'dart:ui';
import 'package:flutter/foundation.dart';

typedef ReportadorError = void Function(Object error, StackTrace stack);

void configurarCapturaGlobalDeErrores(ReportadorError reportar) {
  FlutterError.onError = (FlutterErrorDetails detalles) {
    FlutterError.presentError(detalles);
    reportar(
      detalles.exception,
      detalles.stack ?? StackTrace.current,
    );
  };

  PlatformDispatcher.instance.onError = (Object error, StackTrace stack) {
    reportar(error, stack);
    return true;
  };
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

Al inyectar `ReportadorError`, en desarrollo imprimes en consola/DevTools y en producción envías `Sentry.captureException(error, stackTrace: stack)` sin acoplar todo el código.

**Salida esperada:**
```text
No issues found!
```

> **Trampa común:** Activar `--obfuscate` sin conservar la carpeta de `--split-debug-info`: pierdes por completo la capacidad de depurar crashes de esa versión.

**Si algo falla:**
- **Stack traces ilegibles en consola de errores:** Usa `flutter symbolize -i crash.txt -d build/symbols/app.android-arm64.symbols` o sube los símbolos a Sentry en tu pipeline de CI.

#### Ejercicio verificable 2
¿Por qué es obligatorio conservar o subir a Sentry los archivos generados por `--split-debug-info` cuando compilas con `--obfuscate`?

**Respuesta esperada:** Porque sin esos símbolos no se pueden traducir (desofuscar) los stack traces de los errores que ocurran en producción

</details>

### Tema 3: Firma criptográfica, App Bundle (.aab), IPA y lista de verificación pre-publicación · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- generar un Android App Bundle (`.aab`) firmado con keystore fuera del repositorio
- entender el versionado `version: 1.2.0+14` (nombre visible + código entero creciente)
- validar tamaño del binario con `--analyze-size` y preparar los requisitos de Google Play y App Store

**Problema real:** Un equipo sube el archivo `upload-keystore.jks` y `key.properties` a un repositorio Git, exponiendo la llave de firma de su app.

**Modelo mental:** La firma criptográfica es el pasaporte oficial de tu aplicación: garantiza a Google Play y App Store que la actualización proviene del mismo autor legítimo; por eso la keystore jamás entra en Git.

#### Cómo funciona

```mermaid
flowchart LR
  Code["Repo limpio + version 1.0.0+1"] --> AAB["flutter build appbundle --obfuscate"]
  Code --> IPA["flutter build ipa --obfuscate"]
  AAB --> Play["Google Play Console (Pruebas internas -> Prod)"]
  IPA --> AppStore["TestFlight -> App Store Review"]
```

1. **Incrementar siempre el número tras `+` (`1.0.0+2`) en cada subida:** Google Play y TestFlight rechazan compilaciones con el mismo build number.
2. **Guardar `key.properties` y `*.jks` en `.gitignore` y secretos de CI:** Usa Play App Signing para poder recuperar la clave de subida si se pierde.
3. **Publicar primero en Pruebas Internas / TestFlight:** Prueba instalación limpia, actualización desde versión anterior y compras reales antes de abrir al 100 %.

#### Conceptos clave
- **`--analyze-size`:** Bandera de `flutter build` que genera un reporte JSON de qué dependencias y assets ocupan más megabytes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p scripts
```

**Paso 2 — Escribe `scripts/release_android.sh`** dentro de `~/labs/flutter/aurora-app`:

```bash
#!/usr/bin/env bash
set -euo pipefail

flutter analyze
flutter test
flutter build appbundle \
  --release \
  --obfuscate \
  --split-debug-info=build/symbols \
  --dart-define-from-file=env/prod.json
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
bash -n scripts/release_android.sh
```

`set -euo pipefail` detiene el script al instante si `flutter analyze` o `flutter test` fallan, evitando empaquetar una versión rota.

**Salida esperada:**
```text
Sintaxis de script válida (sin errores)
```

**Trampa común:** Subir un binario compilado en modo Debug o Profile, o olvidar incrementar el código de compilación (`+N`) en `pubspec.yaml`.

**Si algo falla:**
- **`Execution failed for task :app:validateSigningRelease`:** Revisa que `android/key.properties` existe en la máquina de build (o CI) y apunta a la ruta correcta de tu keystore.

#### Ejercicio verificable 3
En `version: 1.4.2+18` dentro de `pubspec.yaml`, ¿qué significa el número `18` y por qué debe incrementarse en cada subida a las tiendas?

**Respuesta esperada:** Es el código entero de compilación (versionCode/CFBundleVersion) que las tiendas exigen incrementar estrictamente en cada nuevo binario

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Configuración por entornos con --dart-define-from-file sin secretos en el repositorio**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dentro del método `build()` de un `StatelessWidget` o `StatefulWidget` se dispara una llamada HTTP en cada reconstrucción de frame. ¿Dónde debe ir (`initState` / provider)?

#### Procedimiento recomendado antes de programar (Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 17](/curso/flutter/17) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 19](/curso/flutter/19).
