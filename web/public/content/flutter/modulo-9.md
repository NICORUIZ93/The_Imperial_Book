# Módulo 9: Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Animaciones implícitas: AnimatedContainer, AnimatedSwitcher y Hero**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps**.

**Ficha conceptual (las 5 preguntas clave para Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps**. |


### Tema 1: Animaciones implícitas: AnimatedContainer, AnimatedSwitcher y Hero · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- animar cambios de estado en 3 líneas usando widgets implícitos (`AnimatedContainer`, `AnimatedOpacity`, `AnimatedSwitcher`)
- conectar la foto del producto entre Catálogo y Detalle con el widget `Hero(tag: sku)`
- elegir animaciones implícitas primero antes de escribir un `AnimationController` manual

**Problema real:** Un desarrollador escribe 90 líneas de `AnimationController`, `Tween` y `SingleTickerProviderStateMixin` solo para animar el cambio de color de un botón.

**Modelo mental:** Las animaciones implícitas son como piloto automático: solo cambias el destino (`seleccionado ? 1.0 : 0.6`) y das una duración (`200 ms`) + curva (`Curves.easeOut`), y Flutter calcula cada cuadro intermedio.

#### Cómo funciona

```mermaid
flowchart LR
  St["Estado cambia (qty: 1 -> 2)"] --> AS["AnimatedSwitcher(duration: 200ms)"]
  AS --> Frame["Interpola escala/opacidad a 60/120 fps"]
```

1. **Empezar con `AnimatedContainer` / `AnimatedSwitcher`:** Cero `Ticker` ni `dispose()` manuales.
2. **Dar `ValueKey(qty)` dentro de `AnimatedSwitcher`:** Sin una `Key` distinta, `AnimatedSwitcher` cree que es el mismo `Text` y no anima el cambio.
3. **Emparejar `Hero(tag: "producto-$sku")`:** Asegura que el `tag` sea único en cada pantalla para evitar colisiones.

#### Conceptos clave
- **Animación implícita:** Animación declarativa (`AnimatedContainer`, `AnimatedOpacity`, `AnimatedSwitcher`) que se dispara automáticamente al cambiar una propiedad.
- **`Hero`:** Widget que anima suavemente un elemento visual (como la imagen de un producto) al navegar de una pantalla a otra compartiendo el mismo `tag`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Olvidar `key: ValueKey(cantidad)` en el hijo de `AnimatedSwitcher`: el texto cambia de golpe sin ninguna animación.

**Si algo falla:**
- **Error `There are multiple heroes that share the same tag`:** Dos ítems en la misma lista comparten el mismo `Hero.tag`; usa un identificador único (`"hero-$sku"`).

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

**Problema real:** Un desarrollador añade un listener que llama a `setState(() {})` 60 veces por segundo en la raíz de la pantalla entera, provocando tirones (*jank*) y olvidando `dispose()`.

**Modelo mental:** `AnimatedBuilder` con `child` aísla el movimiento: la parte estática (`child`) se construye **una sola vez**, y solo la transformación (`Transform.scale` u `Opacity`) corre cada cuadro.

#### Cómo funciona

```mermaid
flowchart LR
  Ctrl["AnimationController (0.0 -> 1.0)"] --> AB["AnimatedBuilder(child: widgetEstatico)"]
  AB -->|"Solo transforma, no reconstruye child"| Smooth["60 fps estables"]
```

1. **Mezclar `SingleTickerProviderStateMixin`:** Entrega `vsync: this` para pausar la animación automáticamente cuando la pantalla no está visible (ahorrando batería).
2. **Pasar el subárbol estático en `child:` de `AnimatedBuilder`:** Evita reconstruir textos o iconos 60 veces por segundo.
3. **Llamar `_controller.dispose()` en `dispose()`:** Previene fugas de Ticker y excepciones en pruebas.

#### Conceptos clave
- **`vsync` (`TickerProvider`):** Sincronización con el refresco de pantalla que además detiene la animación cuando la ruta queda oculta.
- **`AnimatedBuilder`:** Widget eficiente que reconstruye solo la envoltura animada conservando intacto su parámetro `child`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Olvidar `_ctrl.dispose()` antes de `super.dispose()`: lanza `Ticker was not disposed` y falla tus pruebas de widgets.

**Si algo falla:**
- **Tienes dos `AnimationController` en el mismo `State`:** Cambia `SingleTickerProviderStateMixin` por `TickerProviderStateMixin`.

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

**Problema real:** Un listado carga fotos de 4000x3000 píxeles dentro de miniaturas de 64x64 sin `cacheWidth`, disparando el consumo de RAM y causando tirones al hacer scroll.

**Modelo mental:** Cada cuadro tiene una ventana de 16.6 ms repartida entre **UI** (tu código Dart) y **Raster** (dibujado en GPU). Medir en `--profile` en un dispositivo real te muestra al instante cuál de las dos barras se pasó de rojo.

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

#### Conceptos clave
- **Jank:** Salto visual perceptible producido cuando un cuadro tarda más que el presupuesto de refresco (`16.6 ms` a 60 Hz).
- **Modo `--profile`:** Modo de compilación AOT de Flutter con rendimiento casi idéntico a `--release` pero con ganchos activos para DevTools.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

**Trampa común:** Envolver cada tarjeta con `Opacity` animado sobre widgets pesados con sombras o usar `BackdropFilter` en cada ítem de un `ListView`: dispara `saveLayer` costosos en GPU.

**Si algo falla:**
- **Error al correr `flutter run --profile` en emulador:** `--profile` está diseñado para dispositivos físicos reales (en simulador usa `--debug` solo para funcionalidad, nunca para medir FPS).

#### Ejercicio verificable 3
¿Por qué nunca debes medir rendimiento ni FPS ejecutando Flutter en modo `debug`?

**Respuesta esperada:** Porque debug ejecuta en modo JIT con aserciones activas sin optimizaciones AOT; debes medir siempre en modo --profile en un dispositivo real

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Animaciones implícitas: AnimatedContainer, AnimatedSwitcher y Hero**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dentro del método `build()` de un `StatelessWidget` o `StatefulWidget` se dispara una llamada HTTP en cada reconstrucción de frame. ¿Dónde debe ir (`initState` / provider)?

#### Procedimiento recomendado antes de programar (Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Animaciones fluidas (implícitas, Hero, explícitas) y rendimiento a 60 fps** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/flutter/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/flutter/10).
