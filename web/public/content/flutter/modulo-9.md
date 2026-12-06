# Módulo 9: Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps

> **De dónde venimos:** En el [Módulo 8: Temas Material 3 y accesibilidad](/curso/flutter/8) dejaste listo en `~/labs/flutter/aurora-app`: *Sistema de temas claro/oscuro Material 3 y componentes accesibles verificados con Semantics*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps**.

## Aprende construyendo

### Tema 1: Animaciones implícitas: AnimatedContainer, AnimatedSwitcher y Hero · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- animar cambios de estado en 3 líneas usando widgets implícitos (`AnimatedContainer`, `AnimatedOpacity`, `AnimatedSwitcher`)
- conectar la foto del producto entre Catálogo y Detalle con el widget `Hero(tag: sku)`
- elegir animaciones implícitas primero antes de escribir un `AnimationController` manual

> **Antes de empezar:** Para el 80 % de las micro-interacciones (resaltar una tarjeta seleccionada, cambiar el contador del carrito, expandir un panel), Flutter incluye widgets `Animated*` que gestionan toda la interpolación por ti.

> **Problema real:** Un desarrollador escribe 90 líneas de `AnimationController`, `Tween` y `SingleTickerProviderStateMixin` solo para animar el cambio de color de un botón.

> **Modelo mental:** Las animaciones implícitas son como piloto automático: solo cambias el destino (`seleccionado ? 1.0 : 0.6`) y das una duración (`200 ms`) + curva (`Curves.easeOut`), y Flutter calcula cada cuadro intermedio.

#### Cómo funciona

```mermaid
flowchart LR
  St["Estado cambia (qty: 1 -> 2)"] --> AS["AnimatedSwitcher(duration: 200ms)"]
  AS --> Frame["Interpola escala/opacidad a 60/120 fps"]
```

1. **Empezar con `AnimatedContainer` / `AnimatedSwitcher`:** Cero `Ticker` ni `dispose()` manuales.
2. **Dar `ValueKey(qty)` dentro de `AnimatedSwitcher`:** Sin una `Key` distinta, `AnimatedSwitcher` cree que es el mismo `Text` y no anima el cambio.
3. **Emparejar `Hero(tag: "producto-$sku")`:** Asegura que el `tag` sea único en cada pantalla para evitar colisiones.

#### Glosario del tema
- **Animación implícita:** Animación declarativa (`AnimatedContainer`, `AnimatedOpacity`, `AnimatedSwitcher`) que se dispara automáticamente al cambiar una propiedad.
- **`Hero`:** Widget que anima suavemente un elemento visual (como la imagen de un producto) al navegar de una pantalla a otra compartiendo el mismo `tag`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/widgets/badge_animado.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/widgets
```

**Paso 2 — Escribe `aurora_app/lib/widgets/badge_animado.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';

class BadgeAnimado extends StatelessWidget {
  final int cantidad;
  const BadgeAnimado({super.key, required this.cantidad});

  @override
  Widget build(BuildContext context) {
    return AnimatedSwitcher(
      duration: const Duration(milliseconds: 220),
      transitionBuilder: (child, anim) => ScaleTransition(scale: anim, child: child),
      child: Text(
        '$cantidad',
        key: ValueKey(cantidad),
        style: Theme.of(context).textTheme.labelLarge,
      ),
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

`key: ValueKey(cantidad)` le indica a `AnimatedSwitcher` que el número cambió, disparando la transición `ScaleTransition` en 220 ms sin ningún `AnimationController`.

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Olvidar `key: ValueKey(cantidad)` en el hijo de `AnimatedSwitcher`: el texto cambia de golpe sin ninguna animación.

> **Si algo falla:**
> - **Error `There are multiple heroes that share the same tag`:** Dos ítems en la misma lista comparten el mismo `Hero.tag`; usa un identificador único (`"hero-$sku"`).

> **Dudas frecuentes:**
> - *¿Qué duración se siente natural en móvil?* Entre `180 ms` y `300 ms` con `Curves.easeOutCubic`; animaciones de más de `500 ms` hacen sentir la app lenta.

#### Ejercicio verificable 1
¿Por qué es obligatorio pasar una `ValueKey(cantidad)` al hijo de `AnimatedSwitcher` cuando animas el cambio de un mismo tipo de widget `Text`?

**Respuesta esperada:** Para que AnimatedSwitcher detecte que el hijo cambió y ejecute la transición en lugar de solo actualizar el texto sin animar

</details>

### Tema 2: Animaciones explícitas con AnimationController y AnimatedBuilder · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `AnimationController` + `SingleTickerProviderStateMixin` para animaciones repetitivas o controladas manualmente (ej. pulso de carga)
- limitar el área redibujada en cada cuadro usando `AnimatedBuilder` + parámetro `child`
- liberar SIEMPRE `_controller.dispose()` antes de `super.dispose()`

> **Antes de empezar:** Cuando necesitas repetir en bucle (`repeat(reverse: true)`), pausar o enlazar una animación a un gesto de arrastre, necesitas una animación explícita con `AnimationController`.

> **Problema real:** Un desarrollador añade un listener que llama a `setState(() {})` 60 veces por segundo en la raíz de la pantalla entera, provocando tirones (*jank*) y olvidando `dispose()`.

> **Modelo mental:** `AnimatedBuilder` con `child` aísla el movimiento: la parte estática (`child`) se construye **una sola vez**, y solo la transformación (`Transform.scale` u `Opacity`) corre cada cuadro.

#### Cómo funciona

```mermaid
flowchart LR
  Ctrl["AnimationController (0.0 -> 1.0)"] --> AB["AnimatedBuilder(child: widgetEstatico)"]
  AB -->|"Solo transforma, no reconstruye child"| Smooth["60 fps estables"]
```

1. **Mezclar `SingleTickerProviderStateMixin`:** Entrega `vsync: this` para pausar la animación automáticamente cuando la pantalla no está visible (ahorrando batería).
2. **Pasar el subárbol estático en `child:` de `AnimatedBuilder`:** Evita reconstruir textos o iconos 60 veces por segundo.
3. **Llamar `_controller.dispose()` en `dispose()`:** Previene fugas de Ticker y excepciones en pruebas.

#### Glosario del tema
- **`vsync` (`TickerProvider`):** Sincronización con el refresco de pantalla que además detiene la animación cuando la ruta queda oculta.
- **`AnimatedBuilder`:** Widget eficiente que reconstruye solo la envoltura animada conservando intacto su parámetro `child`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/widgets/pulso_carga.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/widgets
```

**Paso 2 — Escribe `aurora_app/lib/widgets/pulso_carga.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';

class PulsoCarga extends StatefulWidget {
  final Widget child;
  const PulsoCarga({super.key, required this.child});

  @override
  State<PulsoCarga> createState() => _PulsoCargaState();
}

class _PulsoCargaState extends State<PulsoCarga> with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 900),
  )..repeat(reverse: true);

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _ctrl,
      child: widget.child,
      builder: (context, child) => Opacity(opacity: 0.4 + 0.6 * _ctrl.value, child: child),
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

`widget.child` pasa una sola vez a `AnimatedBuilder`; durante los 60 cuadros por segundo solo cambia `Opacity`, y `_ctrl.dispose()` limpia el `Ticker` al salir.

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Olvidar `_ctrl.dispose()` antes de `super.dispose()`: lanza `Ticker was not disposed` y falla tus pruebas de widgets.

> **Si algo falla:**
> - **Tienes dos `AnimationController` en el mismo `State`:** Cambia `SingleTickerProviderStateMixin` por `TickerProviderStateMixin`.

> **Dudas frecuentes:**
> - *¿Debo probar el rendimiento en modo debug (`flutter run`)?* Nunca: el modo debug usa JIT sin optimizaciones; mide fluidez y cuadros siempre en modo `--profile`.

#### Ejercicio verificable 2
¿Por qué pasamos el subárbol estático en el parámetro `child:` de `AnimatedBuilder` en vez de construirlo dentro del `builder`?

**Respuesta esperada:** Para que Flutter construya ese subárbol una sola vez y no 60 veces por segundo durante la animación

</details>

### Tema 3: Medir cuadros y eliminar jank en modo --profile con DevTools · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender el presupuesto de cuadro: `16.6 ms` para 60 fps (`8.3 ms` para 120 fps)
- distinguir el hilo de UI (Dart `build`/layout) del hilo Raster (GPU/Impeller) en Performance Overlay
- aplicar las 4 victorias rápidas: `const`, `ListView.builder`, `RepaintBoundary` e imágenes dimensionadas (`cacheWidth`)

> **Antes de empezar:** Una app se siente fluida cuando cada cuadro se construye y dibuja dentro del presupuesto de `16.6 ms`. Superar ese tiempo provoca saltos visibles (*jank*).

> **Problema real:** Un listado carga fotos de 4000x3000 píxeles dentro de miniaturas de 64x64 sin `cacheWidth`, disparando el consumo de RAM y causando tirones al hacer scroll.

> **Modelo mental:** Cada cuadro tiene una ventana de 16.6 ms repartida entre **UI** (tu código Dart) y **Raster** (dibujado en GPU). Medir en `--profile` en un dispositivo real te muestra al instante cuál de las dos barras se pasó de rojo.

#### Cómo funciona

```mermaid
flowchart LR
  Prof["flutter run --profile"] --> DT["Flutter DevTools Performance"]
  DT -->|"Barra UI roja"| FixUI["Reducir rebuilds / const / Isolates"]
  DT -->|"Barra Raster roja"| FixGpu["cacheWidth en imágenes / reducir sombras saveLayer"]
```

1. **Medir siempre en `--profile` en teléfono real:** Nunca optimices mirando FPS en modo debug.
2. **Redimensionar imágenes al decodificar:** `Image.network(url, cacheWidth: 200)` ahorra decenas de megabytes de RAM en listas.
3. **Respetar `MediaQuery.disableAnimationsOf(context)`:** Si el usuario activó «Reducir movimiento» en su teléfono, acorta o desactiva animaciones intensas.

#### Glosario del tema
- **Jank:** Salto visual perceptible producido cuando un cuadro tarda más que el presupuesto de refresco (`16.6 ms` a 60 Hz).
- **Modo `--profile`:** Modo de compilación AOT de Flutter con rendimiento casi idéntico a `--release` pero con ganchos activos para DevTools.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/widgets/miniatura_optimizada.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/widgets
```

**Paso 2 — Escribe `aurora_app/lib/widgets/miniatura_optimizada.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';

class MiniaturaOptimizada extends StatelessWidget {
  final String url;
  const MiniaturaOptimizada({super.key, required this.url});

  @override
  Widget build(BuildContext context) {
    final px = (64 * MediaQuery.devicePixelRatioOf(context)).round();
    return ClipRRect(
      borderRadius: BorderRadius.circular(8),
      child: Image.network(
        url,
        width: 64,
        height: 64,
        cacheWidth: px,
        fit: BoxFit.cover,
        errorBuilder: (_, __, ___) => const ColoredBox(
          color: Color(0xFFE2E8F0),
          child: SizedBox(width: 64, height: 64, child: Icon(Icons.image_not_supported)),
        ),
      ),
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

Multiplicar `64` por `devicePixelRatioOf(context)` decodifica la imagen a la resolución exacta de la pantalla del dispositivo sin malgastar RAM en fotos de 12 megapíxeles.

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Envolver cada tarjeta con `Opacity` animado sobre widgets pesados con sombras o usar `BackdropFilter` en cada ítem de un `ListView`: dispara `saveLayer` costosos en GPU.

> **Si algo falla:**
> - **Error al correr `flutter run --profile` en emulador:** `--profile` está diseñado para dispositivos físicos reales (en simulador usa `--debug` solo para funcionalidad, nunca para medir FPS).

> **Dudas frecuentes:**
> - *¿Qué es Impeller?* Es el motor de renderizado moderno por defecto de Flutter en iOS y Android que precompila shaders eliminando el jank de primera animación.

#### Ejercicio verificable 3
¿Por qué nunca debes medir rendimiento ni FPS ejecutando Flutter en modo `debug`?

**Respuesta esperada:** Porque debug ejecuta en modo JIT con aserciones activas sin optimizaciones AOT; debes medir siempre en modo --profile en un dispositivo real

</details>

> **Hacia dónde vamos:** Ya tienes listo *Transiciones fluidas en aurora_app sin fugas de Ticker ni caídas de frames (jank)* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 10: Testing en Flutter](/curso/flutter/10) continuaremos sobre estos mismos archivos para avanzar a **Testing completo en Flutter: pruebas unitarias, testWidgets, mocktail e integración**.
