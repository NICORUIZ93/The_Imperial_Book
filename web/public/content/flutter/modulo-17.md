# Módulo 17: Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento

> **De dónde venimos:** En el [Módulo 16: Compras y suscripciones](/curso/flutter/16) dejaste listo en `~/labs/flutter/aurora-app`: *Servicio de compras y suscripciones con listener desde el arranque, restauración y validación server-side*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento**.

## Aprende construyendo

### Tema 1: Consentimiento de privacidad (UMP / ATT) e inicialización segura del SDK · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender el flujo obligatorio de consentimiento (UMP para Europa/UK y ATT en iOS) antes de cargar anuncios personalizados
- usar exclusivamente **IDs de prueba oficiales** durante desarrollo y testing
- inicializar `MobileAds.instance.initialize()` sin bloquear la primera pantalla

> **Antes de empezar:** Cargar anuncios reales en tu teléfono de desarrollo o ignorar el consentimiento de privacidad puede suspender tu cuenta de AdMob permanentemente.

> **Problema real:** Un desarrollador prueba su app con el ID real de producción y hace clic varias veces para comprobar que funciona: AdMob detecta tráfico inválido y bloquea la cuenta.

> **Modelo mental:** La regla de oro en anuncios es doble: privacidad primero (pide consentimiento antes de inicializar anuncios personalizados) e IDs de prueba siempre en modo Debug (`kDebugMode`).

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

#### Glosario del tema
- **UMP (*User Messaging Platform*):** SDK oficial de Google para recabar consentimiento GDPR/CCPA antes de servir anuncios personalizados.
- **ATT (*App Tracking Transparency*):** Diálogo obligatorio de iOS antes de acceder al identificador publicitario (`IDFA`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/features/anuncios/config_anuncios.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter analyze`.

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

> **Salida esperada:**
> ```text
> No issues found!
> ```

> **Trampa común:** Hacer clic en anuncios reales de tu propia app para probar el flujo: viola las políticas de AdMob y puede cerrar tu cuenta.

> **Si algo falla:**
> - **Crash inmediato al abrir la app tras agregar `google_mobile_ads`:** Verifica la etiqueta `<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" .../>` en `AndroidManifest.xml` y `GADApplicationIdentifier` en `Info.plist`.

> **Dudas frecuentes:**
> - *¿Qué pasa si el usuario rechaza el seguimiento personalizado?* Todavía puedes mostrar anuncios no personalizados o simplemente mostrar tu invitación a Aurora Club.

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

> **Antes de empezar:** Nada molesta más a un usuario que ir a pulsar "Ver carrito" y que justo en ese milisegundo aparezca un banner empujando el botón hacia arriba y provocando un clic accidental.

> **Problema real:** Una pantalla inserta el banner dinámicamente cuando termina de cargar: toda la lista salta 50 px y los usuarios se quejan en las reseñas.

> **Modelo mental:** Un contenedor de banner bien diseñado reserva su hueco fijo (`SizedBox(height: 50)`) cuando corresponde mostrar anuncios, y desaparece limpiamente (`SizedBox.shrink()`) para usuarios premium o en caso de fallo permanente.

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

#### Glosario del tema
- **Layout shift:** Desplazamiento inesperado de controles en pantalla cuando aparece contenido tardío.
- **`BannerAd.dispose()`:** Método obligatorio para liberar la vista nativa asociada al anuncio cuando se destruye el widget.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/features/anuncios/espacio_banner_widget.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter analyze`.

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

> **Salida esperada:**
> ```text
> No issues found!
> ```

> **Trampa común:** Poner anuncios intersticiales (pantalla completa) justo antes de pagar o en mitad de una tarea crítica: hunde la conversión y las valoraciones de la app.

> **Si algo falla:**
> - **El banner se recorta en pantallas pequeñas:** Usa `AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(width)` en vez de un ancho fijo.

> **Dudas frecuentes:**
> - *¿Dónde conviene ubicar un anuncio sin dañar la experiencia?* En pausas naturales (por ejemplo, pie de pantalla de exploración o tras completar un flujo secundario), jamás interrumpiendo el checkout.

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

> **Antes de empezar:** Si decides usar anuncios de pantalla completa o recompensados (por ejemplo, ver un anuncio voluntario para desbloquear un tema visual extra), debes controlar con rigor la frecuencia para no expulsar a tus usuarios.

> **Problema real:** Cada vez que el usuario entra y sale de un producto aparece un anuncio a pantalla completa, provocando un 40 % de desinstalaciones en la primera semana.

> **Modelo mental:** Un controlador de frecuencia es un semáforo con reloj: garantiza que pasen al menos N minutos y M interacciones naturales antes de permitir otro anuncio.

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

#### Glosario del tema
- **Frequency capping:** Límite máximo de anuncios mostrados a un usuario dentro de una ventana de tiempo.
- **Rewarded ad:** Anuncio opcional que el usuario elige ver voluntariamente a cambio de una recompensa clara.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/features/anuncios/politica_frecuencia_anuncios.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter analyze`.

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

> **Salida esperada:**
> ```text
> No issues found!
> ```

> **Trampa común:** Mostrar un spinner bloqueando la pantalla mientras descargas un anuncio intersticial: si no estaba precargado, déjalo pasar sin hacer esperar al usuario.

> **Si algo falla:**
> - **El anuncio tarda en cargar en conexiones lentas:** Precárgalo en segundo plano tras cerrar el anuncio anterior y verifica `anuncio != null` antes de mostrarlo.

> **Dudas frecuentes:**
> - *¿Qué ofrece mejor experiencia: intersticiales o recompensados?* Los anuncios recompensados suelen tener mejor aceptación y retención porque el usuario elige verlos voluntariamente.

#### Ejercicio verificable 3
¿Qué debe hacer la app si llega un punto donde pensaba mostrar un anuncio intersticial pero aún no se terminó de precargar?

**Respuesta esperada:** Continuar la navegación normalmente sin bloquear al usuario con una pantalla de carga

</details>

> **Hacia dónde vamos:** Ya tienes listo *Contenedor de banner con altura reservada, conmutador sin anuncios para Aurora Club y flujo de consentimiento* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 18: Producción y publicación](/curso/flutter/18) continuaremos sobre estos mismos archivos para avanzar a **Producción y publicación: entornos (--dart-define-from-file), ofuscación, Sentry, firma y tiendas**.
