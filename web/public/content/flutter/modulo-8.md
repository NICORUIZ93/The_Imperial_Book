# Módulo 8: Diseño Material 3, temas claro/oscuro y accesibilidad real

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Diseño Material 3, temas claro/oscuro y accesibilidad real**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Tema Material 3 coherente con ColorScheme.fromSeed (claro y oscuro)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Diseño Material 3, temas claro/oscuro y accesibilidad real**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Diseño Material 3, temas claro/oscuro y accesibilidad real**.

**Ficha conceptual (las 5 preguntas clave para Diseño Material 3, temas claro/oscuro y accesibilidad real):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Diseño Material 3, temas claro/oscuro y accesibilidad real** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Diseño Material 3, temas claro/oscuro y accesibilidad real** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Diseño Material 3, temas claro/oscuro y accesibilidad real** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Diseño Material 3, temas claro/oscuro y accesibilidad real**. |


### Tema 1: Tema Material 3 coherente con ColorScheme.fromSeed (claro y oscuro) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- generar una paleta armónica completa desde un color semilla (`ColorScheme.fromSeed`) para modo claro y modo oscuro
- usar colores semánticos (`Theme.of(context).colorScheme.surface`, `onSurface`, `primary`) en vez de `Colors.black` o `Colors.white` fijos
- respetar la preferencia del sistema con `ThemeMode.system` y permitir cambio manual

**Problema real:** La app se ve bien en modo claro pero en modo oscuro la mitad de los botones quedan ilegibles porque los colores estaban hardcodeados.

**Modelo mental:** `ColorScheme` entrega pares garantizados de contraste: todo lo que va sobre `primary` usa `onPrimary`; todo lo que va sobre `surface` usa `onSurface`, adaptándose automáticamente a claro y oscuro.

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

#### Conceptos clave
- **`ColorScheme.fromSeed`:** Generador tonal de Material 3 que calcula automáticamente todos los roles de color con contraste accesible a partir de un color base.
- **Par semántico (`primary`/`onPrimary`):** Convención de Material 3 donde el color `onX` está diseñado específicamente para texto e iconos dibujados encima de `X`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Mezclar `Colors.grey[600]` manual sobre un fondo dinámico de `colorScheme`: puede tener buen contraste en claro y fallar WCAG en oscuro.

**Si algo falla:**
- **El modo oscuro no cambia al alternar en el sistema:** Verifica que pasaste `darkTheme` Y `themeMode: ThemeMode.system` en `MaterialApp`.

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

**Problema real:** Un botón de cerrar es un `GestureDetector(child: Icon(Icons.close, size: 18))`: es casi imposible tocarlo con el pulgar y TalkBack solo anuncia «botón sin etiqueta».

**Modelo mental:** Tres reglas simples cubren el 80 % de accesibilidad móvil: (1) área táctil `>= 48x48` (`IconButton` ya lo cumple), (2) etiqueta hablada (`tooltip` / `Semantics`), y (3) textos flexibles que no exploten al subir el tamaño de letra del sistema.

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

#### Conceptos clave
- **WCAG AA:** Estándar de accesibilidad que exige una relación de contraste mínima de `4.5:1` para texto normal y `3:1` para texto grande.
- **`Semantics`:** Widget de Flutter que anota el árbol de accesibilidad leído por TalkBack (Android) y VoiceOver (iOS).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Poner alturas fijas `height: 44` a contenedores con texto dentro: cuando el usuario aumenta la fuente del sistema al 150 %, el texto se corta o da overflow.

**Si algo falla:**
- **Comprobar accesibilidad en tests:** `flutter_test` incluye `meetsGuideline(androidTapTargetGuideline)` y `meetsGuideline(textContrastGuideline)`.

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

**Problema real:** Cada pantalla elige un tono distinto de verde (`Colors.green`, `Color(0xFF00AA00)`, `Colors.teal`) rompiendo la coherencia visual en modo oscuro.

**Modelo mental:** `ThemeExtension` es un cajón oficial dentro de `ThemeData` donde guardas tus tokens de marca con soporte nativo para interpolación suave (`lerp`) al alternar claro <-> oscuro.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["AuroraColores extends ThemeExtension"] --> TD["ThemeData(extensions: [AuroraColores.claro])"]
  TD --> Widget["Theme.of(context).extension<AuroraColores>()!.exito"]
```

1. **Extender `ThemeExtension<T>`:** Define `copyWith` y `lerp` usando `Color.lerp(...)`.
2. **Registrar en `ThemeData.extensions`:** Una instancia para `claro()` y otra con mejor luminosidad para `oscuro()`.
3. **Leer con un helper conciso:** Evita repetir `Theme.of(context).extension<AuroraColores>()!` en cada widget.

#### Conceptos clave
- **`ThemeExtension`:** Mecanismo oficial de Flutter para extender `ThemeData` con tokens de diseño tipados personalizados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

**Trampa común:** Olvidar registrar `AuroraColores` en `ThemeData(extensions: [...])` y luego hacer `!` al leerlo: devuelve `null` en runtime.

**Si algo falla:**
- **`Null check operator` al leer la extensión:** Confirma que tanto `claro()` como `oscuro()` incluyen `extensions: const [AuroraColores.claro]` / `[AuroraColores.oscuro]`.

#### Ejercicio verificable 3
¿Qué clase oficial de Flutter permite añadir tokens propios (como `exito` y `advertencia`) directamente dentro de `ThemeData`?

**Respuesta esperada:** ThemeExtension

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Tema Material 3 coherente con ColorScheme.fromSeed (claro y oscuro)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Diseño Material 3, temas claro/oscuro y accesibilidad real** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se modifica una lista dentro de un widget sin envolver el cambio en `setState()` (o estado reactivo), dejando la interfaz congelada.

#### Procedimiento recomendado antes de programar (Diseño Material 3, temas claro/oscuro y accesibilidad real)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Diseño Material 3, temas claro/oscuro y accesibilidad real** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Diseño Material 3, temas claro/oscuro y accesibilidad real** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Diseño Material 3, temas claro/oscuro y accesibilidad real** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Diseño Material 3, temas claro/oscuro y accesibilidad real** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Diseño Material 3, temas claro/oscuro y accesibilidad real** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Diseño Material 3, temas claro/oscuro y accesibilidad real** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/flutter/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/flutter/9).
