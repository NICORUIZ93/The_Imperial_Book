# Módulo 11: Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon

> **De dónde venimos:** En el [Módulo 10: Testing en Flutter](/curso/flutter/10) dejaste listo en `~/labs/flutter/aurora-app`: *Suite de pruebas unitarias, de widgets con Riverpod sobreescrito y flujo end-to-end para Tienda Aurora App*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon**.

## Aprende construyendo

### Tema 1: Arquitectura de Platform Channels y llamadas seguras con MethodChannel · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender cómo Flutter envía mensajes binarios asíncronos entre el hilo de Dart y el hilo principal nativo
- invocar un método Kotlin/Swift con `MethodChannel.invokeMethod`
- capturar `PlatformException` y `MissingPluginException` sin colgar la app

> **Antes de empezar:** El 95 % de las veces usarás un paquete de `pub.dev`. Pero si tu empresa necesita hablar con un lector NFC propietario, una impresora térmica Bluetooth o una API nueva de iOS/Android, usarás Platform Channels.

> **Problema real:** Una app de punto de venta de Tienda Aurora necesita leer el nivel de batería del lector portátil, y cuando el canal nativo no responde o lanza error la pantalla se queda congelada.

> **Modelo mental:** `MethodChannel` es un tubo postal con nombre único (`com.aurora.app/dispositivo`): Dart mete un sobre con nombre de método y argumentos serializados; Android (Kotlin) o iOS (Swift) lo abre, hace el trabajo nativo y devuelve la respuesta por el mismo tubo.

#### Cómo funciona

```mermaid
flowchart LR
  Dart["Dart: MethodChannel.invokeMethod"] -->|"StandardMethodCodec"| Host["Android (Kotlin) / iOS (Swift)"]
  Host -->|"result.success / error"| Dart
```

1. **Definir un nombre de canal con dominio inverso:** Ejemplo: `"com.aurora.app/dispositivo"` para evitar colisiones con plugins.
2. **Manejar siempre `PlatformException` y `MissingPluginException`:** El segundo ocurre en tests o plataformas sin implementación (como web o desktop).
3. **Mantener los datos en tipos soportados por `StandardMessageCodec`:** `bool`, `int`, `double`, `String`, `Uint8List`, `List`, `Map`.

#### Glosario del tema
- **`MethodChannel`:** Canal bidireccional asíncrono petición-respuesta entre Dart y el código nativo anfitrión.
- **`MissingPluginException`:** Excepción lanzada cuando Dart llama a un canal que la plataforma actual no registró.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/nativo/dispositivo_channel.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
flutter pub add dev:pigeon
mkdir -p lib/nativo
```

**Paso 2 — Escribe `lib/nativo/dispositivo_channel.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/services.dart';

class DispositivoChannel {
  DispositivoChannel({MethodChannel? canal})
      : _canal = canal ?? const MethodChannel('com.aurora.app/dispositivo');

  final MethodChannel _canal;

  Future<int?> obtenerNivelBateria() async {
    try {
      final nivel = await _canal.invokeMethod<int>('nivelBateria');
      return nivel;
    } on PlatformException {
      return null;
    } on MissingPluginException {
      return null;
    }
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

Al inyectar `MethodChannel? canal` en el constructor, puedes sustituir el canal en tests unitarios con `TestDefaultBinaryMessengerBinding` sin necesitar un dispositivo Android/iOS.

> **Salida esperada:**
> ```text
> No issues found!
> ```

> **Trampa común:** Escribir el nombre del canal distinto en Dart (`com.aurora/bateria`) y en Kotlin (`com.aurora.app/bateria`): todo compila, pero en ejecución lanza `MissingPluginException`.

> **Si algo falla:**
> - **`MissingPluginException` al añadir código nativo:** Detén por completo la app y haz un rebuild completo (`flutter run`); Hot Reload no recarga cambios de Kotlin ni Swift.

> **Dudas frecuentes:**
> - *¿Las llamadas a `MethodChannel` bloquean la UI de Dart?* No en Dart porque son `Future`, pero en Android/iOS el handler corre por defecto en el hilo principal nativo: mueve trabajo nativo pesado a un hilo de fondo en Kotlin/Swift.

#### Ejercicio verificable 1
¿Por qué Hot Reload no basta cuando modificas código nativo en Kotlin o Swift detrás de un `MethodChannel`?

**Respuesta esperada:** Porque Hot Reload solo recarga código Dart y el código nativo requiere una recompilación completa de la app

</details>

### Tema 2: Flujos continuos desde código nativo con EventChannel · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- exponer sensores o eventos nativos continuos (ej. conectividad o escáner de códigos) como un `Stream<T>` en Dart
- entender los callbacks `onListen` y `onCancel` en el lado nativo para evitar fugas de memoria
- cancelar la `StreamSubscription` al destruir el widget o provider

> **Antes de empezar:** `MethodChannel` sirve para una pregunta y una respuesta. Cuando el sistema operativo emite eventos continuamente (un escáner de barras leyendo etiquetas o cambios de conectividad), necesitas `EventChannel`.

> **Problema real:** Un equipo consulta el estado de conectividad cada segundo con un `Timer.periodic` sobre `MethodChannel`, drenando la batería del teléfono.

> **Modelo mental:** `EventChannel` es una suscripción a radio nativa: cuando Dart escucha (`receiveBroadcastStream()`), Android/iOS enciende el listener (`onListen`); cuando Dart cancela, el sistema nativo apaga el sensor (`onCancel`).

#### Cómo funciona

```mermaid
flowchart LR
  Sensor["Sensor / Escáner nativo"] -->|"eventSink.success(sku)"| EC["EventChannel"]
  EC -->|"Stream<String>"| UI["StreamBuilder / StreamProvider"]
```

1. **Declarar `const EventChannel("com.aurora.app/escaner")`:** Usa el mismo esquema de nombres que `MethodChannel`.
2. **Mapear el flujo a tipos fuertes en Dart:** `receiveBroadcastStream().map((e) => e.toString())`.
3. **Liberar recursos en `onCancel` del lado nativo:** Anula el `eventSink` y desregistra el BroadcastReceiver/NotificationCenter para no filtrar memoria.

#### Glosario del tema
- **`EventChannel`:** Canal nativo que traduce eventos empujados desde Android/iOS en un `Stream` de Dart.
- **`StreamSink` / `EventSink`:** Objeto nativo al que Kotlin/Swift envía cada evento nuevo hacia Dart.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/nativo/escaner_channel.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/nativo
```

**Paso 2 — Escribe `lib/nativo/escaner_channel.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/services.dart';

class EscanerChannel {
  const EscanerChannel([
    this._canal = const EventChannel('com.aurora.app/escaner'),
  ]);

  final EventChannel _canal;

  Stream<String> lecturasSku() {
    return _canal
        .receiveBroadcastStream()
        .where((evento) => evento is String && evento.isNotEmpty)
        .cast<String>();
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

Filtrar con `.where(...)` antes de `.cast<String>()` protege a la app frente a valores nulos o malformados provenientes del hardware.

> **Salida esperada:**
> ```text
> No issues found!
> ```

> **Trampa común:** Olvidar cancelar la suscripción al `EventChannel` en `dispose()` de un `StatefulWidget`, dejando el listener nativo vivo y consumiendo batería en segundo plano.

> **Si algo falla:**
> - **`PlatformException` al emitir desde hilo secundario en Android:** En Kotlin, llama siempre a `eventSink.success(...)` en el hilo principal (`Handler(Looper.getMainLooper()).post { ... }`).

> **Dudas frecuentes:**
> - *¿Riverpod puede escuchar un `EventChannel` automáticamente?* Sí, un `StreamProvider.autoDispose` escucha el stream al abrir la pantalla y cancela la suscripción automáticamente al cerrarla.

#### Ejercicio verificable 2
¿Qué diferencia principal existe entre `MethodChannel` y `EventChannel`?

**Respuesta esperada:** MethodChannel sirve para llamadas petición-respuesta puntuales (Future) y EventChannel para flujos continuos de eventos (Stream)

</details>

### Tema 3: Contratos nativos con tipado seguro en compilación usando Pigeon · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- eliminar cadenas mágicas (`"nivelBateria"`) y casts manuales generando código Dart, Kotlin y Swift desde un único contrato
- definir una interfaz `@HostApi()` de Pigeon con DTOs tipados
- regenerar el puente con `dart run pigeon` cada vez que cambia el contrato

> **Antes de empezar:** Con `MethodChannel` puro, cambiar el nombre de un parámetro en Kotlin pero olvidarlo en Dart solo se descubre al ejecutar la app. **Pigeon** (oficial del equipo Flutter) genera el código tipado en ambos lados.

> **Problema real:** En un proyecto con 15 llamadas nativas, cada cambio en un `Map<String, dynamic>` rompe Android o iOS silenciosamente hasta que alguien prueba en un teléfono físico.

> **Modelo mental:** Pigeon es como OpenAPI/gRPC para Platform Channels: escribes un pequeño archivo de contrato en Dart y el generador produce interfaces tipadas exactas en Dart, Kotlin y Swift.

#### Cómo funciona

```mermaid
flowchart LR
  Spec["pigeons/dispositivo_api.dart"] -->|"dart run pigeon"| D["lib/nativo/dispositivo_api.g.dart"]
  Spec -->|"dart run pigeon"| K["android/.../DispositivoApi.g.kt"]
  Spec -->|"dart run pigeon"| S["ios/.../DispositivoApi.g.swift"]
```

1. **Declarar el contrato en `pigeons/dispositivo_api.dart`:** Define clases de datos simples y la clase abstracta `@HostApi()`.
2. **Configurar `@ConfigurePigeon(...)`:** Indica las rutas de salida para Dart, Kotlin y Swift.
3. **Ejecutar `dart run pigeon --input pigeons/dispositivo_api.dart`:** El compilador de Kotlin y Swift avisará al instante si falta implementar un método nuevo.

#### Glosario del tema
- **`Pigeon`:** Generador oficial de código para Platform Channels con seguridad de tipos en Dart, Kotlin/Java, Swift/Obj-C y C++.
- **`@HostApi()`:** Anotación de Pigeon para métodos definidos en Dart que se implementan en el sistema operativo anfitrión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `pigeons/dispositivo_api.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `dart run pigeon --input pigeons/dispositivo_api.dart`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pigeons
```

**Paso 2 — Escribe `pigeons/dispositivo_api.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:pigeon/pigeon.dart';

@ConfigurePigeon(
  PigeonOptions(
    dartOut: 'lib/nativo/dispositivo_api.g.dart',
    kotlinOut: 'android/app/src/main/kotlin/com/aurora/app/DispositivoApi.g.kt',
    swiftOut: 'ios/Runner/DispositivoApi.g.swift',
  ),
)
class EstadoHardware {
  EstadoHardware({required this.bateriaPct, required this.enCarga});
  final int bateriaPct;
  final bool enCarga;
}

@HostApi()
abstract class DispositivoHostApi {
  EstadoHardware obtenerEstado();
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
dart run pigeon --input pigeons/dispositivo_api.dart
```

Si mañana añades un campo `String? modelo` a `EstadoHardware`, al regenerar Pigeon el compilador de Kotlin y Swift te obligará a rellenarlo antes de poder compilar.

> **Salida esperada:**
> ```text
> Archivos DispositivoApi generados en Dart, Kotlin y Swift sin errores
> ```

> **Trampa común:** Editar a mano los archivos `*.g.dart`, `*.g.kt` o `*.g.swift` generados por Pigeon: se sobrescribirán en la siguiente ejecución.

> **Si algo falla:**
> - **Error de tipo no soportado en Pigeon:** Usa solo tipos básicos, listas, mapas, enums y clases de datos definidas dentro del archivo de contrato.

> **Dudas frecuentes:**
> - *¿Cuándo usar `@FlutterApi()` en lugar de `@HostApi()`?* Cuando es el código nativo (Android/iOS) quien llama hacia Dart (por ejemplo, una notificación push que avisa a Dart).

#### Ejercicio verificable 3
¿Qué ventaja principal aporta Pigeon frente a escribir `MethodChannel.invokeMethod` manualmente con strings y mapas?

**Respuesta esperada:** Genera contratos tipados en compilación para Dart, Kotlin y Swift, evitando errores por nombres de métodos o tipos incompatibles en ejecución

</details>

> **Hacia dónde vamos:** Ya tienes listo *Puente nativo tipado para consultar estado de batería/hardware y flujo de eventos en Tienda Aurora App* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 12: Mapas, GPS y tiempo real](/curso/flutter/12) continuaremos sobre estos mismos archivos para avanzar a **Mapas interactivos (flutter_map), permisos GPS y tiempo real con WebSockets**.
