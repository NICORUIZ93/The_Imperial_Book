# Módulo 14: Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml

> **De dónde venimos:** En el [Módulo 13: Generación de código y features](/curso/flutter/13) dejaste listo en `~/labs/flutter/aurora-app`: *Modelos inmutables con copyWith/igualdad/JSON generados y estructura feature-first para catálogo y carrito*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml**.

## Aprende construyendo

### Tema 1: Traducciones tipadas con archivos ARB y flutter gen-l10n · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar `l10n.yaml` y `generate: true` en `pubspec.yaml`
- escribir cadenas con parámetros y plurales ICU en `app_es.arb` y `app_en.arb`
- consumir textos con `AppLocalizations.of(context)!.productosEnCarrito(n)` sin claves mágicas

> **Antes de empezar:** Si dejas textos en español escritos directamente en cada `Text("Comprar")`, cuando Tienda Aurora abra en Estados Unidos o Brasil tendrás que buscar y reemplazar cientos de archivos a mano.

> **Problema real:** Una app traduce cadenas concatenando `"Tienes " + n.toString() + " productos"`, produciendo `"Tienes 1 productos"` y rompiendo el orden gramatical en otros idiomas.

> **Modelo mental:** Los archivos ARB + `gen-l10n` son un diccionario compilado: Flutter genera una clase `AppLocalizations` con métodos tipados; si falta una traducción o un parámetro, el compilador avisa antes de publicar.

#### Cómo funciona

```mermaid
flowchart LR
  ARB["l10n/app_es.arb + app_en.arb"] -->|"flutter gen-l10n"| Gen["AppLocalizations (tipado)"]
  Gen --> UI["Text(l10n.productosEnCarrito(3))"]
```

1. **Activar `generate: true` en `pubspec.yaml`:** Añade también `flutter_localizations: sdk: flutter` e `intl`.
2. **Definir plurales con sintaxis ICU:** `{count, plural, =0{Carrito vacío} =1{1 producto} other{{count} productos}}`.
3. **Registrar `localizationsDelegates` y `supportedLocales` en `MaterialApp`:** Flutter adapta incluso botones del sistema (`Cancelar`, calendarios y dirección RTL).

#### Glosario del tema
- **ARB (*Application Resource Bundle*):** Formato JSON estándar que usa Flutter para almacenar traducciones y metadatos de parámetros.
- **Plurales ICU:** Sintaxis internacional para expresar reglas gramaticales de cantidad (`=0`, `=1`, `other`) por idioma.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/l10n/app_es.arb` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter gen-l10n`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
flutter pub add intl
mkdir -p lib/l10n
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

> **Salida esperada:**
> ```text
> AppLocalizations generada sin claves faltantes
> ```

> **Trampa común:** Concatenar fragmentos traducidos por separado (`l10n.tienes + " $n " + l10n.productos`): rompe el orden de palabras en idiomas como japonés o alemán.

> **Si algo falla:**
> - **`AppLocalizations.of(context)` devuelve `null`:** Comprueba que incluiste `AppLocalizations.localizationsDelegates` en `MaterialApp` y que el `context` está debajo de `MaterialApp`.

> **Dudas frecuentes:**
> - *¿Cómo pruebo la app en inglés sin cambiar el idioma del teléfono?* Pasa `locale: const Locale("en")` temporalmente en `MaterialApp` o en tu `testWidgets`.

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

> **Antes de empezar:** En `es_ES` el precio se muestra `14,90 €` y la fecha `5 dic 2026`; en `en_US` es `$14.90` y `Dec 5, 2026`. Nunca formatees dinero ni fechas concatenando puntos o comas a mano.

> **Problema real:** Un cliente en Estados Unidos lee `04/05/2026` como 5 de abril cuando la tienda quiso decir 4 de mayo, generando reclamos por retrasos ficticios.

> **Modelo mental:** Almacena siempre dinero en centavos (`int`) y fechas en UTC (`DateTime.utc`), y convierte al formato regional del usuario únicamente en el último instante al pintar la pantalla.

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

#### Glosario del tema
- **`NumberFormat.simpleCurrency`:** Formateador del paquete `intl` que coloca símbolo, separador de miles y decimales según región.
- **`DateFormat.yMMMd`:** Patrón regional de fecha con mes abreviado sin ambigüedad entre día y mes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/core/formato_aurora.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter analyze`.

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

> **Salida esperada:**
> ```text
> No issues found!
> ```

> **Trampa común:** Formatear fechas numéricas `dd/MM/yyyy` para todos los países: en inglés estadounidense se interpreta al revés (`MM/dd/yyyy`). Usar `yMMMd` elimina toda ambigüedad.

> **Si algo falla:**
> - **`LocaleDataException: Locale data has not been initialized`:** Llama a `await initializeDateFormatting(localeTag)` antes de usar `DateFormat` en código fuera de `MaterialApp`.

> **Dudas frecuentes:**
> - *¿Cómo obtengo el `localeTag` actual desde un widget?* Con `Localizations.localeOf(context).toLanguageTag()`.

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

> **Antes de empezar:** Dart incluye uno de los analizadores estáticos más potentes del ecosistema, pero la configuración por defecto deja pasar `dynamic` implícitos y `Future` olvidados sin `await`.

> **Problema real:** Un `Future` que guarda el carrito en disco se llama sin `await` y falla silenciosamente; el bug pasa revisión porque nadie vio ningún aviso en el editor.

> **Modelo mental:** `analysis_options.yaml` es un revisor automático incansable que revisa cada línea antes de que llegue a code review, atrapando fugas de suscripciones, `const` olvidados y tipos `dynamic` peligrosos.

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

#### Glosario del tema
- **`strict-casts`:** Impide asignar un `dynamic` a un tipo concreto sin conversión o comprobación explícita.
- **`unawaited_futures`:** Lint que avisa cuando llamas una función `async` sin `await` ni envolverla explícitamente en `unawaited(...)`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `analysis_options.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `dart analyze --fatal-infos`.

Asegúrate de estar dentro de `~/labs/flutter/aurora-app` y Configura `analysis_options.yaml` en la raíz de `~/labs/flutter/aurora-app` con reglas de calidad profesional:

```yaml
include: package:flutter_lints/flutter.yaml

analyzer:
  exclude:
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

> **Salida esperada:**
> ```text
> Analyzing aurora-app... No issues found!
> ```

> **Trampa común:** Llenar el código de `// ignore: ...` sin motivo para silenciar el analizador en lugar de arreglar la causa raíz.

> **Si algo falla:**
> - **Muchos avisos al activar modo estricto en un proyecto existente:** Ejecuta `dart fix --apply` primero para corregir automáticamente la mayoría de reglas simples (como `prefer_const_constructors`).

> **Dudas frecuentes:**
> - *¿Cómo indico intencionalmente que un `Future` no necesita `await`?* Importa `dart:async` y envuélvelo en `unawaited(miFuturo())` para documentar la intención.

#### Ejercicio verificable 3
¿Qué comando aplica automáticamente correcciones seguras sugeridas por los lints de `analysis_options.yaml`?

**Respuesta esperada:** dart fix --apply

</details>

> **Hacia dónde vamos:** Ya tienes listo *Archivos app_es.arb y app_en.arb con plurales/fechas locales y analysis_options.yaml estricto en cero avisos* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 15: Isolates y Dart FFI](/curso/flutter/15) continuaremos sobre estos mismos archivos para avanzar a **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI**.
