# Módulo 11: Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Arquitectura de Platform Channels y llamadas seguras con MethodChannel**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon**.

**Ficha conceptual (las 5 preguntas clave para Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon**. |


### Tema 1: Arquitectura de Platform Channels y llamadas seguras con MethodChannel · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender cómo Flutter envía mensajes binarios asíncronos entre el hilo de Dart y el hilo principal nativo
- invocar un método Kotlin/Swift con `MethodChannel.invokeMethod`
- capturar `PlatformException` y `MissingPluginException` sin colgar la app

**Problema real:** Una app de punto de venta de Tienda Aurora necesita leer el nivel de batería del lector portátil, y cuando el canal nativo no responde o lanza error la pantalla se queda congelada.

**Modelo mental:** `MethodChannel` es un tubo postal con nombre único (`com.aurora.app/dispositivo`): Dart mete un sobre con nombre de método y argumentos serializados; Android (Kotlin) o iOS (Swift) lo abre, hace el trabajo nativo y devuelve la respuesta por el mismo tubo.

#### Cómo funciona

```mermaid
flowchart LR
  Dart["Dart: MethodChannel.invokeMethod"] -->|"StandardMethodCodec"| Host["Android (Kotlin) / iOS (Swift)"]
  Host -->|"result.success / error"| Dart
```

1. **Definir un nombre de canal con dominio inverso:** Ejemplo: `"com.aurora.app/dispositivo"` para evitar colisiones con plugins.
2. **Manejar siempre `PlatformException` y `MissingPluginException`:** El segundo ocurre en tests o plataformas sin implementación (como web o desktop).
3. **Mantener los datos en tipos soportados por `StandardMessageCodec`:** `bool`, `int`, `double`, `String`, `Uint8List`, `List`, `Map`.

#### Conceptos clave
- **`MethodChannel`:** Canal bidireccional asíncrono petición-respuesta entre Dart y el código nativo anfitrión.
- **`MissingPluginException`:** Excepción lanzada cuando Dart llama a un canal que la plataforma actual no registró.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
No issues found!
```

> **Trampa común:** Escribir el nombre del canal distinto en Dart (`com.aurora/bateria`) y en Kotlin (`com.aurora.app/bateria`): todo compila, pero en ejecución lanza `MissingPluginException`.

**Si algo falla:**
- **`MissingPluginException` al añadir código nativo:** Detén por completo la app y haz un rebuild completo (`flutter run`); Hot Reload no recarga cambios de Kotlin ni Swift.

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

**Problema real:** Un equipo consulta el estado de conectividad cada segundo con un `Timer.periodic` sobre `MethodChannel`, drenando la batería del teléfono.

**Modelo mental:** `EventChannel` es una suscripción a radio nativa: cuando Dart escucha (`receiveBroadcastStream()`), Android/iOS enciende el listener (`onListen`); cuando Dart cancela, el sistema nativo apaga el sensor (`onCancel`).

#### Cómo funciona

```mermaid
flowchart LR
  Sensor["Sensor / Escáner nativo"] -->|"eventSink.success(sku)"| EC["EventChannel"]
  EC -->|"Stream<String>"| UI["StreamBuilder / StreamProvider"]
```

1. **Declarar `const EventChannel("com.aurora.app/escaner")`:** Usa el mismo esquema de nombres que `MethodChannel`.
2. **Mapear el flujo a tipos fuertes en Dart:** `receiveBroadcastStream().map((e) => e.toString())`.
3. **Liberar recursos en `onCancel` del lado nativo:** Anula el `eventSink` y desregistra el BroadcastReceiver/NotificationCenter para no filtrar memoria.

#### Conceptos clave
- **`EventChannel`:** Canal nativo que traduce eventos empujados desde Android/iOS en un `Stream` de Dart.
- **`StreamSink` / `EventSink`:** Objeto nativo al que Kotlin/Swift envía cada evento nuevo hacia Dart.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
No issues found!
```

> **Trampa común:** Olvidar cancelar la suscripción al `EventChannel` en `dispose()` de un `StatefulWidget`, dejando el listener nativo vivo y consumiendo batería en segundo plano.

**Si algo falla:**
- **`PlatformException` al emitir desde hilo secundario en Android:** En Kotlin, llama siempre a `eventSink.success(...)` en el hilo principal (`Handler(Looper.getMainLooper()).post { ... }`).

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

**Problema real:** En un proyecto con 15 llamadas nativas, cada cambio en un `Map<String, dynamic>` rompe Android o iOS silenciosamente hasta que alguien prueba en un teléfono físico.

**Modelo mental:** Pigeon es como OpenAPI/gRPC para Platform Channels: escribes un pequeño archivo de contrato en Dart y el generador produce interfaces tipadas exactas en Dart, Kotlin y Swift.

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

#### Conceptos clave
- **`Pigeon`:** Generador oficial de código para Platform Channels con seguridad de tipos en Dart, Kotlin/Java, Swift/Obj-C y C++.
- **`@HostApi()`:** Anotación de Pigeon para métodos definidos en Dart que se implementan en el sistema operativo anfitrión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Archivos DispositivoApi generados en Dart, Kotlin y Swift sin errores
```

**Trampa común:** Editar a mano los archivos `*.g.dart`, `*.g.kt` o `*.g.swift` generados por Pigeon: se sobrescribirán en la siguiente ejecución.

**Si algo falla:**
- **Error de tipo no soportado en Pigeon:** Usa solo tipos básicos, listas, mapas, enums y clases de datos definidas dentro del archivo de contrato.

#### Ejercicio verificable 3
¿Qué ventaja principal aporta Pigeon frente a escribir `MethodChannel.invokeMethod` manualmente con strings y mapas?

**Respuesta esperada:** Genera contratos tipados en compilación para Dart, Kotlin y Swift, evitando errores por nombres de métodos o tipos incompatibles en ejecución

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Arquitectura de Platform Channels y llamadas seguras con MethodChannel**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se modifica una lista dentro de un widget sin envolver el cambio en `setState()` (o estado reactivo), dejando la interfaz congelada.

#### Procedimiento recomendado antes de programar (Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Integración nativa: MethodChannel, EventChannel y contratos tipados con Pigeon** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/flutter/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 12](/curso/flutter/12).
