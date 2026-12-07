# Módulo 17: Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Consentimiento de privacidad (UMP / ATT) e inicialización segura del SDK**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento**.

**Ficha conceptual (las 5 preguntas clave para Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento**. |


### Tema 1: Consentimiento de privacidad (UMP / ATT) e inicialización segura del SDK · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender el flujo obligatorio de consentimiento (UMP para Europa/UK y ATT en iOS) antes de cargar anuncios personalizados
- usar exclusivamente **IDs de prueba oficiales** durante desarrollo y testing
- inicializar `MobileAds.instance.initialize()` sin bloquear la primera pantalla

**Problema real:** Un desarrollador prueba su app con el ID real de producción y hace clic varias veces para comprobar que funciona: AdMob detecta tráfico inválido y bloquea la cuenta.

**Modelo mental:** La regla de oro en anuncios es doble: privacidad primero (pide consentimiento antes de inicializar anuncios personalizados) e IDs de prueba siempre en modo Debug (`kDebugMode`).

#### Cómo funciona

```mermaid
flowchart LR
  Start["Arranque app"] --> UMP["ConsentInformation (UMP)"]
  UMP -->|"Consentimiento resuelto"| Init["MobileAds.instance.initialize()"]
  Init --> Ads["Cargar anuncios (IDs test en Debug)"]
```

1. **Separar IDs de prueba y producción con `kDebugMode`:** En Debug usa siempre los IDs oficiales de Google Test Ads.
2. **Respetar a usuarios de pago:** Si `derechoMembresia.estaVigenteEn(ahora)` es `true`, ni siquiera solicites anuncios.
3. **Declarar `GADApplicationIdentifier` en `Info.plist` y `AndroidManifest.xml`:** Sin él la app se cierra inmediatamente al arrancar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
flutter pub add google_mobile_ads
mkdir -p lib/features/anuncios
```

**Paso 2 — Escribe `lib/features/anuncios/config_anuncios.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/foundation.dart';

class ConfigAnuncios {
  const ConfigAnuncios({
    required this.bannerAndroidProd,
    required this.bannerIosProd,
  });

  static const String _testBannerAndroid = 'ca-app-pub-3940256099942544/6300978111';
  static const String _testBannerIos = 'ca-app-pub-3940256099942544/2934735716';

  final String bannerAndroidProd;
  final String bannerIosProd;

  String bannerUnitId({required TargetPlatform plataforma}) {
    if (kDebugMode) {
      return plataforma == TargetPlatform.iOS ? _testBannerIos : _testBannerAndroid;
    }
    return plataforma == TargetPlatform.iOS ? bannerIosProd : bannerAndroidProd;
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

Al evaluar `kDebugMode` dentro de un helper centralizado, es imposible que un desarrollador lance anuncios reales por accidente mientras depura.

**Salida esperada:**
```text
No issues found!
```

> **Trampa común:** Hacer clic en anuncios reales de tu propia app para probar el flujo: viola las políticas de AdMob y puede cerrar tu cuenta.

**Si algo falla:**
- **Crash inmediato al abrir la app tras agregar `google_mobile_ads`:** Verifica la etiqueta `<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" .../>` en `AndroidManifest.xml` y `GADApplicationIdentifier` en `Info.plist`.

#### Ejercicio verificable 1
¿Por qué debemos usar siempre los IDs oficiales de prueba de Google mientras `kDebugMode` es verdadero?

**Respuesta esperada:** Para evitar generar tráfico o clics inválidos en producción que pueden provocar la suspensión de la cuenta publicitaria

</details>

### Tema 2: Banners con espacio reservado sin saltos de layout y ciclo de vida limpio · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reservar la altura fija del contenedor del banner para evitar saltos repentinos (*layout shift*) que causan clics accidentales
- liberar siempre el `BannerAd` en `dispose()` para evitar fugas de vistas nativas
- ocultar el espacio completamente si el usuario tiene membresía Aurora Club activa

**Problema real:** Una pantalla inserta el banner dinámicamente cuando termina de cargar: toda la lista salta 50 px y los usuarios se quejan en las reseñas.

**Modelo mental:** Un contenedor de banner bien diseñado reserva su hueco fijo (`SizedBox(height: 50)`) cuando corresponde mostrar anuncios, y desaparece limpiamente (`SizedBox.shrink()`) para usuarios premium o en caso de fallo permanente.

#### Cómo funciona

```mermaid
flowchart LR
  Sub{"¿Usuario Aurora Club?"} -->|"Sí"| Hide["SizedBox.shrink() (0 peticiones)"]
  Sub -->|"No"| Box["SizedBox(height: 50) reservado"]
  Box --> Ad["AdWidget cargado sin salto"]
```

1. **Cargar el `BannerAd` en `initState` o tras conocer el ancho en `didChangeDependencies`:** Usa banners adaptativos para ajustarse al ancho real del dispositivo.
2. **Mantener el `SizedBox` de altura fija mientras carga:** Evita que el resto de la pantalla brinque cuando llega el anuncio.
3. **Ejecutar `_banner?.dispose()` en `dispose()`:** Los anuncios usan `PlatformView` nativos que consumen mucha RAM si no se liberan.

#### Conceptos clave
- **Layout shift:** Desplazamiento inesperado de controles en pantalla cuando aparece contenido tardío.
- **`BannerAd.dispose()`:** Método obligatorio para liberar la vista nativa asociada al anuncio cuando se destruye el widget.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/features/anuncios
```

**Paso 2 — Escribe `lib/features/anuncios/espacio_banner_widget.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';

class EspacioBannerWidget extends StatelessWidget {
  const EspacioBannerWidget({
    super.key,
    required this.esUsuarioPremium,
    required this.anuncioWidget,
    this.alturaReservada = 50,
  });

  final bool esUsuarioPremium;
  final Widget? anuncioWidget;
  final double alturaReservada;

  @override
  Widget build(BuildContext context) {
    if (esUsuarioPremium) {
      return const SizedBox.shrink();
    }
    return SafeArea(
      top: false,
      child: SizedBox(
        height: alturaReservada,
        width: double.infinity,
        child: Center(
          child: anuncioWidget ?? const SizedBox.shrink(),
        ),
      ),
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

Envolver el espacio inferior en `SafeArea(top: false)` impide que el banner se solape con la barra de gestos de iOS o Android.

**Salida esperada:**
```text
No issues found!
```

> **Trampa común:** Poner anuncios intersticiales (pantalla completa) justo antes de pagar o en mitad de una tarea crítica: hunde la conversión y las valoraciones de la app.

**Si algo falla:**
- **El banner se recorta en pantallas pequeñas:** Usa `AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(width)` en vez de un ancho fijo.

#### Ejercicio verificable 2
¿Por qué es importante reservar una altura fija para el banner y liberar el `BannerAd` en `dispose()`?

**Respuesta esperada:** Para evitar saltos de layout que provocan clics accidentales y para liberar la memoria de la vista nativa cuando el widget se destruye

</details>

### Tema 3: Frecuencia controlada de intersticiales y anuncios recompensados · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- implementar un controlador de frecuencia (*frequency capping*) que impide mostrar anuncios invasivos seguidos
- entender cuándo un anuncio recompensado (*rewarded ad*) aporta valor real al usuario
- separar la política de frecuencia en una clase pura y testeable

**Problema real:** Cada vez que el usuario entra y sale de un producto aparece un anuncio a pantalla completa, provocando un 40 % de desinstalaciones en la primera semana.

**Modelo mental:** Un controlador de frecuencia es un semáforo con reloj: garantiza que pasen al menos N minutos y M interacciones naturales antes de permitir otro anuncio.

#### Cómo funciona

```mermaid
flowchart LR
  Event["Evento pausa natural"] --> Cap{"¿Pasaron >= 5 min y no es Premium?"}
  Cap -->|"Sí"| Show["Mostrar anuncio y guardar timestamp"]
  Cap -->|"No"| Skip["Continuar sin interrumpir"]
```

1. **Definir un intervalo mínimo (ej. 5 minutos) y nunca mostrarlo al primer abrir:** Respeta la primera sesión del usuario.
2. **Precargar el anuncio antes de mostrarlo:** Si aún no está listo cuando llega la pausa, sigue sin bloquear la navegación.
3. **Probar la regla de cooldown con pruebas unitarias:** Inyecta `DateTime` para verificar límites exactos.

#### Conceptos clave
- **Frequency capping:** Límite máximo de anuncios mostrados a un usuario dentro de una ventana de tiempo.
- **Rewarded ad:** Anuncio opcional que el usuario elige ver voluntariamente a cambio de una recompensa clara.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/features/anuncios
```

**Paso 2 — Escribe `lib/features/anuncios/politica_frecuencia_anuncios.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
class PoliticaFrecuenciaAnuncios {
  PoliticaFrecuenciaAnuncios({
    this.intervaloMinimo = const Duration(minutes: 5),
  });

  final Duration intervaloMinimo;
  DateTime? _ultimoMostradoUtc;

  bool puedeMostrar({
    required bool esUsuarioPremium,
    required DateTime ahoraUtc,
  }) {
    if (esUsuarioPremium) return false;
    final ultimo = _ultimoMostradoUtc;
    if (ultimo == null) return true;
    return ahoraUtc.difference(ultimo) >= intervaloMinimo;
  }

  void registrarMostrado(DateTime ahoraUtc) {
    _ultimoMostradoUtc = ahoraUtc;
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

La clase no depende del SDK publicitario, de modo que puedes probar cada ventana de tiempo en menos de 1 milisegundo.

**Salida esperada:**
```text
No issues found!
```

**Trampa común:** Mostrar un spinner bloqueando la pantalla mientras descargas un anuncio intersticial: si no estaba precargado, déjalo pasar sin hacer esperar al usuario.

**Si algo falla:**
- **El anuncio tarda en cargar en conexiones lentas:** Precárgalo en segundo plano tras cerrar el anuncio anterior y verifica `anuncio != null` antes de mostrarlo.

#### Ejercicio verificable 3
¿Qué debe hacer la app si llega un punto donde pensaba mostrar un anuncio intersticial pero aún no se terminó de precargar?

**Respuesta esperada:** Continuar la navegación normalmente sin bloquear al usuario con una pantalla de carga

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Consentimiento de privacidad (UMP / ATT) e inicialización segura del SDK**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se modifica una lista dentro de un widget sin envolver el cambio en `setState()` (o estado reactivo), dejando la interfaz congelada.

#### Procedimiento recomendado antes de programar (Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 16](/curso/flutter/16) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 18](/curso/flutter/18).
