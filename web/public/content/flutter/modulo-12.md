# Módulo 12: Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Permisos de ubicación responsables y modelo de coordenadas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets**.

**Ficha conceptual (las 5 preguntas clave para Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets**. |


### Tema 1: Permisos de ubicación responsables y modelo de coordenadas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- manejar todos los estados de permiso GPS (`denied`, `deniedForever`, servicio apagado) sin bloquear al usuario
- explicar el propósito del permiso antes de lanzar el diálogo del sistema operativo
- modelar coordenadas geográficas y distancia entre tienda y cliente en Dart puro

**Problema real:** Un usuario rechaza el permiso GPS una vez y la pantalla se queda en un spinner eterno porque el código solo contemplaba el camino feliz.

**Modelo mental:** Pedir permisos es una máquina de 4 estados: concedido, denegado temporalmente (puedes explicar y reintentar), denegado permanentemente (ofrece abrir Ajustes) y GPS apagado (pide encenderlo).

#### Cómo funciona

```mermaid
flowchart TD
  Check["Comprobar permiso"] -->|"concedido"| GPS["Leer coordenadas"]
  Check -->|"denegado"| Ask["Explicar y pedir permiso"]
  Check -->|"denegado siempre"| Set["Botón Abrir Ajustes"]
```

1. **Declarar textos de permiso en `Info.plist` y `AndroidManifest.xml`:** iOS exige `NSLocationWhenInUseUsageDescription`; Android exige `ACCESS_FINE_LOCATION` o `ACCESS_COARSE_LOCATION`.
2. **Separar el estado del permiso como `enum` explícito:** La UI muestra el mensaje exacto para cada caso en lugar de una pantalla vacía.
3. **Ofrecer alternativa manual (buscar por código postal):** Un cliente sin GPS debe poder comprar igualmente.

#### Conceptos clave
- **`deniedForever`:** Estado en el que el sistema operativo ya no mostrará el diálogo emergente y el usuario debe habilitar el permiso en Ajustes.
- **Precisión aproximada vs fina:** Android 12+ e iOS 14+ permiten conceder ubicación aproximada; diseña tu UI para tolerar ambos casos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
flutter pub add flutter_map latlong2 web_socket_channel
mkdir -p lib/mapa
```

**Paso 2 — Escribe `lib/mapa/estado_ubicacion.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'dart:math' as math;

enum EstadoPermisoUbicacion {
  concedido,
  denegadoTemporal,
  denegadoPermanente,
  servicioDesactivado,
}

class PuntoGeo {
  const PuntoGeo(this.latitud, this.longitud);
  final double latitud;
  final double longitud;

  double distanciaKmHasta(PuntoGeo destino) {
    const radioTierraKm = 6371.0;
    final dLat = _aRadianes(destino.latitud - latitud);
    final dLon = _aRadianes(destino.longitud - longitud);
    final a = math.sin(dLat / 2) * math.sin(dLat / 2) +
        math.cos(_aRadianes(latitud)) *
            math.cos(_aRadianes(destino.latitud)) *
            math.sin(dLon / 2) *
            math.sin(dLon / 2);
    return radioTierraKm * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a));
  }

  double _aRadianes(double grados) => grados * math.pi / 180.0;
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

La fórmula de Haversine encapsulada en `PuntoGeo.distanciaKmHasta` calcula la distancia real en kilómetros sin depender de servicios de pago.

**Salida esperada:**
```text
No issues found!
```

> **Trampa común:** Pedir `ACCESS_BACKGROUND_LOCATION` cuando solo necesitas la ubicación con la app abierta: Google Play y App Store rechazan la app salvo justificación estricta.

**Si algo falla:**
- **iOS cierra la app al pedir ubicación:** Falta la clave `NSLocationWhenInUseUsageDescription` en `ios/Runner/Info.plist`.

#### Ejercicio verificable 1
¿Qué debe ofrecer la UI cuando el usuario marca un permiso como denegado permanentemente (`deniedForever`)?

**Respuesta esperada:** Un mensaje claro con un botón para abrir los Ajustes de la app y una alternativa manual para no bloquear al usuario

</details>

### Tema 2: Renderizar mapas interactivos y marcadores con flutter_map · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- renderizar teselas OpenStreetMap con `flutter_map` y configurar `userAgentPackageName`
- colocar marcadores de tienda y repartidor sobre `MarkerLayer`
- mover la cámara suavemente con `MapController`

**Problema real:** Cargar Google Maps SDK requiere configurar facturación y claves distintas en Android e iOS desde el primer minuto, frenando el desarrollo local.

**Modelo mental:** Un mapa en `flutter_map` es una pila de capas (`children`): primero las imágenes del mapa (`TileLayer`), encima las rutas (`PolylineLayer`) y arriba los marcadores (`MarkerLayer`).

#### Cómo funciona

```mermaid
flowchart TD
  FM["FlutterMap (MapController)"] --> TL["TileLayer (teselas mapa)"]
  FM --> PL["PolylineLayer (ruta envío)"]
  FM --> ML["MarkerLayer (tienda y repartidor)"]
```

1. **Configurar `userAgentPackageName` en `TileLayer`:** Es obligatorio para respetar la política de uso de los servidores de OpenStreetMap.
2. **Usar `MapController` para centrar cámara:** Permite saltar a la posición del repartidor cuando llegan nuevas coordenadas.
3. **Añadir atribución visible de OpenStreetMap:** Usa `RichAttributionWidget` en producción.

#### Conceptos clave
- **`MarkerLayer`:** Capa de `flutter_map` que posiciona widgets Flutter normales sobre coordenadas `LatLng`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/mapa
```

**Paso 2 — Escribe `lib/mapa/mapa_entrega_page.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';

class MapaEntregaPage extends StatelessWidget {
  const MapaEntregaPage({
    super.key,
    required this.posicionRepartidor,
  });

  final LatLng posicionRepartidor;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Seguimiento en vivo')),
      body: FlutterMap(
        options: MapOptions(
          initialCenter: posicionRepartidor,
          initialZoom: 15,
        ),
        children: [
          TileLayer(
            urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            userAgentPackageName: 'com.aurora.app',
          ),
          MarkerLayer(
            markers: [
              Marker(
                point: posicionRepartidor,
                width: 44,
                height: 44,
                child: const Icon(Icons.delivery_dining, size: 36, color: Colors.teal),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

Cada `Marker` acepta cualquier widget Flutter (iconos, avatares o etiquetas animadas), lo que facilita personalizar la experiencia de seguimiento.

**Salida esperada:**
```text
No issues found!
```

> **Trampa común:** Usar los servidores públicos de OpenStreetMap para tráfico alto en producción sin proveedor dedicado (MapTiler, Stadia, Mapbox o servidor propio): bloquearán tu `userAgentPackageName`.

**Si algo falla:**
- **El mapa aparece gris sin imágenes:** Verifica permisos de internet en `AndroidManifest.xml` (`android.permission.INTERNET`) y que `userAgentPackageName` esté definido.

#### Ejercicio verificable 2
¿Por qué es obligatorio configurar `userAgentPackageName` en `TileLayer` al usar teselas de OpenStreetMap?

**Respuesta esperada:** Para identificar la aplicación ante el servidor de teselas y evitar que rechace las peticiones por política de uso

</details>

### Tema 3: Seguimiento en tiempo real por WebSocket con reconexión exponencial · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- consumir eventos JSON en vivo con `web_socket_channel`
- reintentar la conexión automáticamente con espera exponencial (*backoff*) si el túnel móvil se cae
- cerrar el canal y el `StreamController` al salir de la pantalla

**Problema real:** Cuando el usuario entra al ascensor 10 segundos y vuelve a tener señal, el punto del repartidor nunca vuelve a moverse hasta reiniciar la app.

**Modelo mental:** El cliente WebSocket con backoff es un telefonista paciente: si se corta la llamada, espera 1 s, luego 2 s, luego 4 s (hasta un tope de 30 s) y vuelve a marcar automáticamente hasta reconectar.

#### Cómo funciona

```mermaid
flowchart LR
  WS["WebSocket conectado"] -->|"onDone / onError"| Wait["Backoff: 1s -> 2s -> 4s (máx 30s)"]
  Wait -->|"Reconectar"| WS
```

1. **Emitir eventos tipados en un `StreamController.broadcast()`:** La UI no necesita enterarse de cada reconexión interna.
2. **Duplicar el tiempo de espera tras cada fallo con techo:** `Duration(seconds: min(30, 1 << intento))` evita saturar el servidor si cae globalmente.
3. **Implementar `cerrar()` con bandera `_cerrado`:** Evita que un `Future.delayed` intente reconectar después de que el usuario ya cerró la pantalla.

#### Conceptos clave
- **WebSocket (`wss://`):** Conexión TCP persistente y bidireccional para enviar y recibir mensajes con latencia mínima.
- **Backoff exponencial:** Estrategia que multiplica el intervalo entre reintentos para no provocar tormentas de reconexión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/mapa
```

**Paso 2 — Escribe `lib/mapa/cliente_tracking_ws.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;
import 'package:web_socket_channel/web_socket_channel.dart';

class PosicionEnvio {
  const PosicionEnvio({required this.pedidoId, required this.lat, required this.lon});
  final String pedidoId;
  final double lat;
  final double lon;

  factory PosicionEnvio.fromJson(Map<String, dynamic> json) => PosicionEnvio(
        pedidoId: json['pedidoId'] as String,
        lat: (json['lat'] as num).toDouble(),
        lon: (json['lon'] as num).toDouble(),
      );
}

class ClienteTrackingWs {
  ClienteTrackingWs(this.url);
  final Uri url;

  final _controlador = StreamController<PosicionEnvio>.broadcast();
  WebSocketChannel? _canal;
  var _cerrado = false;
  var _intento = 0;

  Stream<PosicionEnvio> get posiciones => _controlador.stream;

  void conectar() {
    if (_cerrado) return;
    _canal = WebSocketChannel.connect(url);
    _canal!.stream.listen(
      (dato) {
        _intento = 0;
        final mapa = jsonDecode(dato as String) as Map<String, dynamic>;
        _controlador.add(PosicionEnvio.fromJson(mapa));
      },
      onError: (_) => _programarReconexion(),
      onDone: _programarReconexion,
    );
  }

  Future<void> _programarReconexion() async {
    if (_cerrado) return;
    final segundos = math.min(30, 1 << _intento);
    _intento++;
    await Future<void>.delayed(Duration(seconds: segundos));
    conectar();
  }

  Future<void> cerrar() async {
    _cerrado = true;
    await _canal?.sink.close();
    await _controlador.close();
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

En cuanto llega un mensaje válido, `_intento = 0` reinicia el backoff; si el usuario cierra la pantalla, `_cerrado = true` detiene cualquier reconexión pendiente.

**Salida esperada:**
```text
No issues found!
```

**Trampa común:** Reconectar en un bucle inmediato (`while (true)`) sin espera exponencial: si el backend se reinicia, miles de teléfonos lo derriban otra vez al mismo segundo.

**Si algo falla:**
- **Error de certificado en desarrollo local:** Usa `ws://` solo en `localhost`/emulador (`10.0.2.2` en Android) y exige `wss://` en producción.

#### Ejercicio verificable 3
¿Por qué es importante limitar el backoff exponencial con un techo (por ejemplo 30 segundos) y reiniciarlo a 0 tras recibir un mensaje válido?

**Respuesta esperada:** Para que la app no tarde horas en reconectar tras varios fallos y vuelva a responder rápido apenas la red se recupere

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Permisos de ubicación responsables y modelo de coordenadas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dentro del método `build()` de un `StatelessWidget` o `StatefulWidget` se dispara una llamada HTTP en cada reconstrucción de frame. ¿Dónde debe ir (`initState` / provider)?

#### Procedimiento recomendado antes de programar (Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/flutter/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 13](/curso/flutter/13).
