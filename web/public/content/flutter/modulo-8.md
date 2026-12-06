# Módulo 8: Diseño Material 3, temas claro/oscuro y accesibilidad real

> **De dónde venimos:** En el [Módulo 7: Persistencia y offline-first](/curso/flutter/7) dejaste listo en `~/labs/flutter/aurora-app`: *Almacén SQLite versionado de productos + cola de pedidos pendientes sincronizable al volver la red*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Diseño Material 3, temas claro/oscuro y accesibilidad real**.

## Aprende construyendo

### Tema 1: Tema Material 3 coherente con ColorScheme.fromSeed (claro y oscuro) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- generar una paleta armónica completa desde un color semilla (`ColorScheme.fromSeed`) para modo claro y modo oscuro
- usar colores semánticos (`Theme.of(context).colorScheme.surface`, `onSurface`, `primary`) en vez de `Colors.black` o `Colors.white` fijos
- respetar la preferencia del sistema con `ThemeMode.system` y permitir cambio manual

> **Antes de empezar:** Si escribes `color: Colors.black` en tus textos, cuando el usuario activa el modo oscuro en su teléfono el texto negro desaparece sobre el fondo oscuro.

> **Problema real:** La app se ve bien en modo claro pero en modo oscuro la mitad de los botones quedan ilegibles porque los colores estaban hardcodeados.

> **Modelo mental:** `ColorScheme` entrega pares garantizados de contraste: todo lo que va sobre `primary` usa `onPrimary`; todo lo que va sobre `surface` usa `onSurface`, adaptándose automáticamente a claro y oscuro.

#### Cómo funciona

```mermaid
flowchart LR
  Seed["Color semilla #02569B"] --> Light["ColorScheme.fromSeed(Brightness.light)"]
  Seed --> Dark["ColorScheme.fromSeed(Brightness.dark)"]
  Light & Dark --> UI["Widgets usan colorScheme.primary / onSurface"]
```

1. **Centralizar `AuroraTheme.claro` y `AuroraTheme.oscuro`:** Un único archivo `lib/theme/aurora_theme.dart`.
2. **Leer siempre desde `Theme.of(context)`:** Nunca fijes `Colors.black` para texto principal ni `Colors.white` para fondos de tarjetas.
3. **Probar ambos modos en cada pantalla nueva:** Alternar claro/oscuro detecta al instante cualquier color hardcodeado.

#### Glosario del tema
- **`ColorScheme.fromSeed`:** Generador tonal de Material 3 que calcula automáticamente todos los roles de color con contraste accesible a partir de un color base.
- **Par semántico (`primary`/`onPrimary`):** Convención de Material 3 donde el color `onX` está diseñado específicamente para texto e iconos dibujados encima de `X`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/theme/aurora_theme.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/theme
```

**Paso 2 — Escribe `aurora_app/lib/theme/aurora_theme.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';

abstract final class AuroraTheme {
  static const _semilla = Color(0xFF02569B);

  static ThemeData claro() => ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(seedColor: _semilla, brightness: Brightness.light),
  );

  static ThemeData oscuro() => ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(seedColor: _semilla, brightness: Brightness.dark),
  );
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

En `MaterialApp.router` conectas `theme: AuroraTheme.claro()`, `darkTheme: AuroraTheme.oscuro()` y `themeMode: ThemeMode.system`.

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Mezclar `Colors.grey[600]` manual sobre un fondo dinámico de `colorScheme`: puede tener buen contraste en claro y fallar WCAG en oscuro.

> **Si algo falla:**
> - **El modo oscuro no cambia al alternar en el sistema:** Verifica que pasaste `darkTheme` Y `themeMode: ThemeMode.system` en `MaterialApp`.

> **Dudas frecuentes:**
> - *¿Cómo extiendo el tema con colores propios como «éxito» o «advertencia»?* Crea una `ThemeExtension<AuroraColores>` personalizada para mantener la misma ergonomía de `Theme.of(context)`.

#### Ejercicio verificable 1
¿Por qué es un error usar `Colors.black` directamente para textos en una app Flutter que soporta modo oscuro?

**Respuesta esperada:** Porque no se adapta al modo oscuro y el texto se vuelve ilegible sobre fondos oscuros; debe usarse colorScheme.onSurface

</details>

### Tema 2: Accesibilidad real: tamaños táctiles (>=48dp), Semantics y escalado de fuente · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- garantizar áreas táctiles mínimas de `48 x 48` píxeles lógicos en todos los botones e iconos interactivos
- añadir `tooltip` y `Semantics(label: ...)` a botones solo-icono para TalkBack (Android) y VoiceOver (iOS)
- soportar usuarios con texto agrandado (200 %) sin recortes ni overflows

> **Antes de empezar:** La accesibilidad no es un extra opcional: mejora la usabilidad para personas con baja visión, lectores de pantalla y cualquier usuario usando el móvil con una sola mano.

> **Problema real:** Un botón de cerrar es un `GestureDetector(child: Icon(Icons.close, size: 18))`: es casi imposible tocarlo con el pulgar y TalkBack solo anuncia «botón sin etiqueta».

> **Modelo mental:** Tres reglas simples cubren el 80 % de accesibilidad móvil: (1) área táctil `>= 48x48` (`IconButton` ya lo cumple), (2) etiqueta hablada (`tooltip` / `Semantics`), y (3) textos flexibles que no exploten al subir el tamaño de letra del sistema.

#### Cómo funciona

```mermaid
flowchart LR
  Acc["Widget interactivo"] --> T1["Área táctil >= 48x48 (IconButton)"]
  Acc --> T2["Etiqueta Semantics / tooltip para TalkBack & VoiceOver"]
  Acc --> T3["Contraste >= 4.5:1 (WCAG AA) + texto escalable"]
```

1. **Preferir `IconButton` sobre `GestureDetector` en iconos:** `IconButton` incluye área mínima `48x48`, efecto ripple y propiedad `tooltip` automática para lectores de pantalla.
2. **Agrupar tarjetas con `Semantics`:** `MergeSemantics` hace que el lector anuncie «Café Aurora, 14 dólares con 90» de corrido en lugar de 4 fragmentos sueltos.
3. **No fijar `textScaler: TextScaler.noScaling`:** Respeta el tamaño de fuente configurado por el usuario en su sistema operativo.

#### Glosario del tema
- **WCAG AA:** Estándar de accesibilidad que exige una relación de contraste mínima de `4.5:1` para texto normal y `3:1` para texto grande.
- **`Semantics`:** Widget de Flutter que anota el árbol de accesibilidad leído por TalkBack (Android) y VoiceOver (iOS).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/widgets/boton_favorito_accesible.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/widgets
```

**Paso 2 — Escribe `aurora_app/lib/widgets/boton_favorito_accesible.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';

class BotonFavoritoAccesible extends StatelessWidget {
  final String nombreProducto;
  final bool esFavorito;
  final VoidCallback onToggle;

  const BotonFavoritoAccesible({
    super.key,
    required this.nombreProducto,
    required this.esFavorito,
    required this.onToggle,
  });

  @override
  Widget build(BuildContext context) {
    final etiqueta = esFavorito
        ? 'Quitar $nombreProducto de favoritos'
        : 'Agregar $nombreProducto a favoritos';
    return Semantics(
      toggled: esFavorito,
      child: IconButton(
        tooltip: etiqueta,
        onPressed: onToggle,
        icon: Icon(esFavorito ? Icons.favorite : Icons.favorite_border),
      ),
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

`IconButton` garantiza el área táctil mínima de `48x48`, `tooltip` provee la etiqueta accesible y `Semantics(toggled: esFavorito)` anuncia el estado activado/desactivado.

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Poner alturas fijas `height: 44` a contenedores con texto dentro: cuando el usuario aumenta la fuente del sistema al 150 %, el texto se corta o da overflow.

> **Si algo falla:**
> - **Comprobar accesibilidad en tests:** `flutter_test` incluye `meetsGuideline(androidTapTargetGuideline)` y `meetsGuideline(textContrastGuideline)`.

> **Dudas frecuentes:**
> - *¿Cómo pruebo texto grande sin cambiar ajustes de mi teléfono?* En DevTools o envolviendo en test con `MediaQuery(data: MediaQueryData(textScaler: TextScaler.linear(1.8)), child: ...)`.

#### Ejercicio verificable 2
¿Cuál es el tamaño mínimo táctil recomendado en píxeles lógicos para botones interactivos en Flutter/Android?

**Respuesta esperada:** 48 x 48 píxeles lógicos (dp)

</details>

### Tema 3: Extensiones de tema (ThemeExtension) para tokens de diseño propios · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- añadir tokens semánticos propios (ej. color `exito`, `advertencia`) sin contaminar clases sueltas
- implementar `ThemeExtension<AuroraColores>` con `copyWith` y `lerp` para transiciones suaves al cambiar de tema
- consumir tus tokens con una extensión limpia `context.auroraColores`

> **Antes de empezar:** `ColorScheme` de Material 3 cubre `primary`, `secondary` y `error`, pero muchas apps necesitan también colores semánticos de negocio como `exito` (pedido entregado) o `advertencia` (stock bajo).

> **Problema real:** Cada pantalla elige un tono distinto de verde (`Colors.green`, `Color(0xFF00AA00)`, `Colors.teal`) rompiendo la coherencia visual en modo oscuro.

> **Modelo mental:** `ThemeExtension` es un cajón oficial dentro de `ThemeData` donde guardas tus tokens de marca con soporte nativo para interpolación suave (`lerp`) al alternar claro <-> oscuro.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["AuroraColores extends ThemeExtension"] --> TD["ThemeData(extensions: [AuroraColores.claro])"]
  TD --> Widget["Theme.of(context).extension<AuroraColores>()!.exito"]
```

1. **Extender `ThemeExtension<T>`:** Define `copyWith` y `lerp` usando `Color.lerp(...)`.
2. **Registrar en `ThemeData.extensions`:** Una instancia para `claro()` y otra con mejor luminosidad para `oscuro()`.
3. **Leer con un helper conciso:** Evita repetir `Theme.of(context).extension<AuroraColores>()!` en cada widget.

#### Glosario del tema
- **`ThemeExtension`:** Mecanismo oficial de Flutter para extender `ThemeData` con tokens de diseño tipados personalizados.
- **`lerp` (*linear interpolation*):** Función que interpola suavemente valores (como colores) durante la animación de cambio entre tema claro y oscuro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/theme/aurora_colores.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/theme
```

**Paso 2 — Escribe `aurora_app/lib/theme/aurora_colores.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';

class AuroraColores extends ThemeExtension<AuroraColores> {
  final Color exito;
  final Color advertencia;
  const AuroraColores({required this.exito, required this.advertencia});

  static const claro = AuroraColores(exito: Color(0xFF15803D), advertencia: Color(0xFFB45309));
  static const oscuro = AuroraColores(exito: Color(0xFF4ADE80), advertencia: Color(0xFFFBBF24));

  @override
  AuroraColores copyWith({Color? exito, Color? advertencia}) =>
      AuroraColores(exito: exito ?? this.exito, advertencia: advertencia ?? this.advertencia);

  @override
  AuroraColores lerp(ThemeExtension<AuroraColores>? other, double t) {
    if (other is! AuroraColores) return this;
    return AuroraColores(
      exito: Color.lerp(exito, other.exito, t)!,
      advertencia: Color.lerp(advertencia, other.advertencia, t)!,
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

En modo oscuro los tonos pasan a verde/ámbar más luminosos (`0xFF4ADE80`, `0xFFFBBF24`) para mantener contraste accesible automáticamente.

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Olvidar registrar `AuroraColores` en `ThemeData(extensions: [...])` y luego hacer `!` al leerlo: devuelve `null` en runtime.

> **Si algo falla:**
> - **`Null check operator` al leer la extensión:** Confirma que tanto `claro()` como `oscuro()` incluyen `extensions: const [AuroraColores.claro]` / `[AuroraColores.oscuro]`.

> **Dudas frecuentes:**
> - *¿`lerp` es obligatorio?* Sí, porque `MaterialApp` anima automáticamente las transiciones de `ThemeData` usando `lerp`.

#### Ejercicio verificable 3
¿Qué clase oficial de Flutter permite añadir tokens propios (como `exito` y `advertencia`) directamente dentro de `ThemeData`?

**Respuesta esperada:** ThemeExtension

</details>

> **Hacia dónde vamos:** Ya tienes listo *Sistema de temas claro/oscuro Material 3 y componentes accesibles verificados con Semantics* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 9: Animaciones y rendimiento UI](/curso/flutter/9) continuaremos sobre estos mismos archivos para avanzar a **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps**.
