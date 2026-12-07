# Módulo 14: Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Traducciones tipadas con archivos ARB y flutter gen-l10n**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml**.

**Ficha conceptual (las 5 preguntas clave para Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml**. |


### Tema 1: Traducciones tipadas con archivos ARB y flutter gen-l10n · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar `l10n.yaml` y `generate: true` en `pubspec.yaml`
- escribir cadenas con parámetros y plurales ICU en `app_es.arb` y `app_en.arb`
- consumir textos con `AppLocalizations.of(context)!.productosEnCarrito(n)` sin claves mágicas

**Problema real:** Una app traduce cadenas concatenando `"Tienes " + n.toString() + " productos"`, produciendo `"Tienes 1 productos"` y rompiendo el orden gramatical en otros idiomas.

**Modelo mental:** Los archivos ARB + `gen-l10n` son un diccionario compilado: Flutter genera una clase `AppLocalizations` con métodos tipados; si falta una traducción o un parámetro, el compilador avisa antes de publicar.

#### Cómo funciona

```mermaid
flowchart LR
  ARB["l10n/app_es.arb + app_en.arb"] -->|"flutter gen-l10n"| Gen["AppLocalizations (tipado)"]
  Gen --> UI["Text(l10n.productosEnCarrito(3))"]
```

1. **Activar `generate: true` en `pubspec.yaml`:** Añade también `flutter_localizations: sdk: flutter` e `intl`.
2. **Definir plurales con sintaxis ICU:** `{count, plural, =0{Carrito vacío} =1{1 producto} other{{count} productos}}`.
3. **Registrar `localizationsDelegates` y `supportedLocales` en `MaterialApp`:** Flutter adapta incluso botones del sistema (`Cancelar`, calendarios y dirección RTL).

#### Conceptos clave
- **Plurales ICU:** Sintaxis internacional para expresar reglas gramaticales de cantidad (`=0`, `=1`, `other`) por idioma.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara las dependencias y `pubspec.yaml`** (ejecuta en la raíz de `aurora_app`):

```bash
flutter pub add intl
flutter pub add flutter_localizations --sdk=flutter
mkdir -p lib/l10n
```

Asegúrate de activar `generate: true` bajo la sección `flutter:` en `pubspec.yaml`:

```yaml
flutter:
  uses-material-design: true
  generate: true
```

Crea también `l10n.yaml` en la raíz de `aurora_app` indicando que el archivo plantilla es `app_es.arb`:

```yaml
arb-dir: lib/l10n
template-arb-file: app_es.arb
output-localization-file: app_localizations.dart
```

**Paso 2 — Escribe `lib/l10n/app_es.arb`** dentro de `~/labs/flutter/aurora-app`:

```json
{
  "@@locale": "es",
  "tituloTienda": "Tienda Aurora",
  "saludoCliente": "Hola, {nombre}",
  "@saludoCliente": {
    "placeholders": {
      "nombre": { "type": "String" }
    }
  },
  "productosEnCarrito": "{cantidad, plural, =0{Tu carrito esta vacio} =1{Tienes 1 producto} other{Tienes {cantidad} productos}}",
  "@productosEnCarrito": {
    "placeholders": {
      "cantidad": { "type": "int" }
    }
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter gen-l10n
```

Cada clave con `{param}` declara su tipo en `@clave.placeholders`, de modo que `AppLocalizations` genera `String productosEnCarrito(int cantidad)` con seguridad de tipos.

**Salida esperada:**
```text
AppLocalizations generada sin claves faltantes
```

> **Trampa común:** Concatenar fragmentos traducidos por separado (`l10n.tienes + " $n " + l10n.productos`): rompe el orden de palabras en idiomas como japonés o alemán.

**Si algo falla:**
- **`AppLocalizations.of(context)` devuelve `null`:** Comprueba que incluiste `AppLocalizations.localizationsDelegates` en `MaterialApp` y que el `context` está debajo de `MaterialApp`.

#### Ejercicio verificable 1
¿Por qué debemos usar plurales ICU en archivos ARB en lugar de concatenar cadenas con `if (n == 1)` en el widget?

**Respuesta esperada:** Porque cada idioma tiene reglas gramaticales y de orden distintas, y ICU permite delegar esas reglas al archivo de traducción de cada idioma

</details>

### Tema 2: Formateo local de monedas, números y fechas con el paquete intl · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- formatear precios en centavos según el `Locale` activo usando `NumberFormat.simpleCurrency`
- formatear fechas con `DateFormat.yMMMd(locale)` respetando orden día/mes de cada país
- centralizar formateadores para evitar inconsistencias visuales en toda la app

**Problema real:** Un cliente en Estados Unidos lee `04/05/2026` como 5 de abril cuando la tienda quiso decir 4 de mayo, generando reclamos por retrasos ficticios.

**Modelo mental:** Almacena siempre dinero en centavos (`int`) y fechas en UTC (`DateTime.utc`), y convierte al formato regional del usuario únicamente en el último instante al pintar la pantalla.

#### Cómo funciona

```mermaid
flowchart LR
  Raw["1490 centavos + DateTime UTC"] --> Intl["NumberFormat / DateFormat(locale)"]
  Intl --> ES["es_ES: 14,90 € · 5 dic 2026"]
  Intl --> EN["en_US: $14.90 · Dec 5, 2026"]
```

1. **Inicializar datos de fecha con `initializeDateFormatting()` si usas locales explícitos:** Evita `LocaleDataException` en pruebas unitarias.
2. **Crear un helper `FormatoAurora` con el `locale` actual:** Así todas las tarjetas, tickets y resúmenes comparten el mismo formato.
3. **Evitar `double` para sumar dinero:** Divide entre `100.0` únicamente al pasar el valor a `NumberFormat`.

#### Conceptos clave
- **`NumberFormat.simpleCurrency`:** Formateador del paquete `intl` que coloca símbolo, separador de miles y decimales según región.
- **`DateFormat.yMMMd`:** Patrón regional de fecha con mes abreviado sin ambigüedad entre día y mes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/core
```

**Paso 2 — Escribe `lib/core/formato_aurora.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:intl/intl.dart';

class FormatoAurora {
  const FormatoAurora(this.localeTag);
  final String localeTag;

  String precioDesdeCentavos(int centavos, {String moneda = 'USD'}) {
    final formato = NumberFormat.simpleCurrency(locale: localeTag, name: moneda);
    return formato.format(centavos / 100.0);
  }

  String fechaCorta(DateTime fechaUtc) {
    final local = fechaUtc.toLocal();
    return DateFormat.yMMMd(localeTag).format(local);
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

Pasar `fechaUtc.toLocal()` antes de formatear asegura que el cliente vea la hora de entrega en su zona horaria y no en UTC.

**Salida esperada:**
```text
No issues found!
```

> **Trampa común:** Formatear fechas numéricas `dd/MM/yyyy` para todos los países: en inglés estadounidense se interpreta al revés (`MM/dd/yyyy`). Usar `yMMMd` elimina toda ambigüedad.

**Si algo falla:**
- **`LocaleDataException: Locale data has not been initialized`:** Llama a `await initializeDateFormatting(localeTag)` antes de usar `DateFormat` en código fuera de `MaterialApp`.

#### Ejercicio verificable 2
¿Por qué debemos guardar fechas en UTC y dinero en centavos (`int`), convirtiéndolos solo en la capa de presentación?

**Respuesta esperada:** Para evitar errores de precisión decimal y ambigüedades de zona horaria al persistir o enviar datos al servidor

</details>

### Tema 3: Reglas estrictas de calidad en analysis_options.yaml y CI sin advertencias · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar modo estricto del analizador (`strict-casts`, `strict-inference`, `strict-raw-types`)
- habilitar reglas clave de rendimiento y seguridad (`prefer_const_constructors`, `unawaited_futures`, `cancel_subscriptions`)
- ejecutar `dart analyze --fatal-infos` y `dart format --set-exit-if-changed` como puerta de calidad

**Problema real:** Un `Future` que guarda el carrito en disco se llama sin `await` y falla silenciosamente; el bug pasa revisión porque nadie vio ningún aviso en el editor.

**Modelo mental:** `analysis_options.yaml` es un revisor automático incansable que revisa cada línea antes de que llegue a code review, atrapando fugas de suscripciones, `const` olvidados y tipos `dynamic` peligrosos.

#### Cómo funciona

```mermaid
flowchart LR
  Code["Código Dart"] --> An["dart analyze --fatal-infos"]
  Code --> Fmt["dart format --set-exit-if-changed"]
  An --> CI["CI Verde garantizado"]
  Fmt --> CI
```

1. **Activar `language: strict-casts / strict-inference / strict-raw-types`:** Elimina `dynamic` accidentales en listas y mapas.
2. **Activar `unawaited_futures` y `cancel_subscriptions`:** Previene bugs asíncronos silenciosos y fugas de `StreamSubscription`.
3. **Excluir archivos generados (`**/*.g.dart`, `**/*.freezed.dart`):** Evita ruido falso en código generado por `build_runner`.

#### Conceptos clave
- **`strict-casts`:** Impide asignar un `dynamic` a un tipo concreto sin conversión o comprobación explícita.
- **`unawaited_futures`:** Lint que avisa cuando llamas una función `async` sin `await` ni envolverla explícitamente en `unawaited(...)`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/flutter/aurora-app` y Configura `analysis_options.yaml` en la raíz de `~/labs/flutter/aurora-app` con reglas de calidad profesional:

```yaml
include: package:flutter_lints/flutter.yaml

analyzer:
  exclude:
    - "build/**"
    - "**/*.g.dart"
    - "**/*.freezed.dart"
  language:
    strict-casts: true
    strict-inference: true
    strict-raw-types: true
  errors:
    unawaited_futures: error
    cancel_subscriptions: error

linter:
  rules:
    prefer_const_constructors: true
    prefer_final_locals: true
    unawaited_futures: true
    cancel_subscriptions: true
    avoid_print: true
    always_declare_return_types: true
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
dart analyze --fatal-infos
```

Elevar `unawaited_futures` y `cancel_subscriptions` a `error` impide que código con fugas de streams o llamadas asíncronas perdidas pase la validación.

**Salida esperada:**
```text
Analyzing aurora-app... No issues found!
```

**Trampa común:** Llenar el código de `// ignore: ...` sin motivo para silenciar el analizador en lugar de arreglar la causa raíz.

**Si algo falla:**
- **Muchos avisos al activar modo estricto en un proyecto existente:** Ejecuta `dart fix --apply` primero para corregir automáticamente la mayoría de reglas simples (como `prefer_const_constructors`).

#### Ejercicio verificable 3
¿Qué comando aplica automáticamente correcciones seguras sugeridas por los lints de `analysis_options.yaml`?

**Respuesta esperada:** dart fix --apply

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Traducciones tipadas con archivos ARB y flutter gen-l10n**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se modifica una lista dentro de un widget sin envolver el cambio en `setState()` (o estado reactivo), dejando la interfaz congelada.

#### Procedimiento recomendado antes de programar (Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 13](/curso/flutter/13) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 15](/curso/flutter/15).
