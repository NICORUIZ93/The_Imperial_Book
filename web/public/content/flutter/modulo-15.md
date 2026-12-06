# Módulo 15: Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI

> **De dónde venimos:** En el [Módulo 14: i18n y análisis estático](/curso/flutter/14) dejaste listo en `~/labs/flutter/aurora-app`: *Archivos app_es.arb y app_en.arb con plurales/fechas locales y analysis_options.yaml estricto en cero avisos*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI**.

## Aprende construyendo

### Tema 1: Por qué Dart usa Isolates y cuándo delegar CPU con Isolate.run · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender que `async/await` NO crea hilos nuevos y que el cómputo pesado bloquea el isolate de UI
- mover el parseo de un catálogo JSON de 20 000 productos a un isolate secundario con `Isolate.run`
- verificar con un benchmark simple que el isolate principal sigue libre

> **Antes de empezar:** Un error muy común en Dart es creer que poner `async` delante de una función hace que corra en paralelo. `async/await` solo espera E/S (red/disco); cualquier bucle pesado de CPU bloquea los frames de Flutter.

> **Problema real:** Al sincronizar el catálogo completo (5 MB de JSON) en Tienda Aurora, la animación de carga se congela durante 800 ms porque `jsonDecode` corre en el isolate principal.

> **Modelo mental:** Un Isolate es un trabajador en otra oficina con su propia memoria privada (cero condiciones de carrera ni locks). Con `Isolate.run(() => ...)` le pasas una tarea pesada, la procesa en otro núcleo de CPU y te devuelve el resultado listo.

#### Cómo funciona

```mermaid
flowchart LR
  UI["Isolate Principal (UI 60/120 FPS)"] -->|"Isolate.run(jsonBruto)"| W["Isolate Trabajador (CPU paralela)"]
  W -->|"List<ProductoResumen>"| UI
```

1. **Medir primero en modo Profile (`flutter run --profile`):** Nunca optimices a ciegas en modo Debug.
2. **Usar `Isolate.run` para tareas puntuales de >16 ms:** Lanza un isolate, ejecuta el closure y lo cierra automáticamente al terminar.
3. **Pasar solo datos transferibles (sin capturar `BuildContext` ni widgets):** Los closures que capturan estado de UI no pueden enviarse a otro isolate.

#### Glosario del tema
- **Isolate:** Unidad de concurrencia de Dart con memoria propia aislada y su propio event loop.
- **`Isolate.run`:** API moderna de Dart 2.19+/3 para ejecutar una función intensiva en otro isolate en una sola línea.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/core/parser_catalogo_isolate.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `dart run lib/core/parser_catalogo_isolate.dart`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/core
```

**Paso 2 — Escribe `lib/core/parser_catalogo_isolate.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'dart:convert';
import 'dart:isolate';

class ProductoResumen {
  const ProductoResumen(this.sku, this.nombre, this.precioCentavos);
  final String sku;
  final String nombre;
  final int precioCentavos;
}

Future<List<ProductoResumen>> parsearCatalogoEnSegundoPlano(String jsonBruto) {
  return Isolate.run(() {
    final lista = jsonDecode(jsonBruto) as List<dynamic>;
    return lista.map((item) {
      final mapa = item as Map<String, dynamic>;
      return ProductoResumen(
        mapa['sku'] as String,
        mapa['nombre'] as String,
        mapa['precioCentavos'] as int,
      );
    }).toList(growable: false);
  });
}

Future<void> main() async {
  const muestra = '[{"sku":"CAF-001","nombre":"Cafe Origen","precioCentavos":1490}]';
  final productos = await parsearCatalogoEnSegundoPlano(muestra);
  print('Parseados en isolate: ${productos.length} (${productos.first.nombre})');
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
dart run lib/core/parser_catalogo_isolate.dart
```

La función `parsearCatalogoEnSegundoPlano` no captura variables externas no enviables y usa `toList(growable: false)` para minimizar asignaciones en memoria.

> **Salida esperada:**
> ```text
> Parseados en isolate: 1 (Cafe Origen)
> ```

> **Trampa común:** Crear un `Isolate.run` para sumar 10 elementos (tarda menos de 0,1 ms): el costo de levantar el isolate (~2–5 ms) es mayor que el trabajo mismo.

> **Si algo falla:**
> - **`Invalid argument(s): Illegal argument in isolate message`:** El closure dentro de `Isolate.run` capturó un objeto no transferible (como un `BuildContext`, `Socket` o `StreamController`). Extrae la lógica a una función `static` o de nivel superior.

> **Dudas frecuentes:**
> - *¿Qué pasa con `Isolate.run` en Flutter Web?* En web no existen isolates de Dart nativos; usa el helper `compute()` de Flutter (que degrada limpiamente en web) o Web Workers si el target web es prioritario.

#### Ejercicio verificable 1
¿Por qué marcar una función pesada de parseo JSON como `async` NO evita que se congele la UI de Flutter?

**Respuesta esperada:** Porque async/await sigue ejecutándose en el mismo isolate de UI y no crea un hilo paralelo para trabajo intensivo de CPU

</details>

### Tema 2: Workers persistentes con Isolate.spawn, SendPort y ReceivePort · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender cuándo conviene un isolate persistente frente a `Isolate.run`
- establecer un canal bidireccional con `ReceivePort` y `SendPort`
- cerrar el worker ordenadamente (`kill` y `close`) al dejar de necesitarlo

> **Antes de empezar:** `Isolate.run` es ideal para una operación grande ocasional. Pero si tu app aplica filtros en vivo sobre 50 000 productos cada vez que el usuario teclea, crear un isolate nuevo en cada tecla añade latencia innecesaria.

> **Problema real:** Un buscador local de inventario crea 15 isolates en 2 segundos mientras el usuario escribe, disparando el uso de RAM.

> **Modelo mental:** Un worker persistente es un empleado de tiempo completo al que le envías solicitudes por un buzón (`SendPort`) y te responde por tu buzón (`ReceivePort`) sin tener que contratar y despedir un trabajador en cada búsqueda.

#### Cómo funciona

```mermaid
flowchart LR
  Main["Main Isolate (ReceivePort)"] -->|"SendPort trabajador"| Worker["Worker Isolate (índice en RAM)"]
  Worker -->|"Respuesta filtrada"| Main
```

1. **Crear un `ReceivePort` en el isolate principal:** Envía su `sendPort` inicial al worker en `Isolate.spawn`.
2. **Devolver el `SendPort` del worker en el primer mensaje:** Completa el apretón de manos (*handshake*) bidireccional.
3. **Llamar `receivePort.close()` e `isolate.kill()` en `dispose()`:** Sin esto, el isolate queda vivo indefinidamente.

#### Glosario del tema
- **`SendPort` / `ReceivePort`:** Par de puertos de paso de mensajes entre isolates de Dart.
- **`Isolate.spawn`:** Crea un isolate de larga duración ejecutando una función punto de entrada de nivel superior.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/core/worker_busqueda.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `dart run lib/core/worker_busqueda.dart`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/core
```

**Paso 2 — Escribe `lib/core/worker_busqueda.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'dart:async';
import 'dart:isolate';

void _puntoEntradaWorker(SendPort puertoPrincipal) {
  final bandejaWorker = ReceivePort();
  puertoPrincipal.send(bandejaWorker.sendPort);

  bandejaWorker.listen((mensaje) {
    if (mensaje case (String consulta, SendPort responderA)) {
      responderA.send('Resultados para: ${consulta.trim().toUpperCase()}');
    }
  });
}

Future<void> main() async {
  final bandejaInicio = ReceivePort();
  final isolate = await Isolate.spawn(_puntoEntradaWorker, bandejaInicio.sendPort);
  final puertoWorker = await bandejaInicio.first as SendPort;

  final respuestaPort = ReceivePort();
  puertoWorker.send(('cafe', respuestaPort.sendPort));
  print(await respuestaPort.first);

  respuestaPort.close();
  bandejaInicio.close();
  isolate.kill(priority: Isolate.immediate);
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
dart run lib/core/worker_busqueda.dart
```

El patrón de record `(String consulta, SendPort responderA)` (Dart 3) permite emparejar cada solicitud con su canal de respuesta sin crear clases envoltorio.

> **Salida esperada:**
> ```text
> Resultados para: CAFE
> ```

> **Trampa común:** Olvidar cerrar el `ReceivePort`: el proceso de Dart nunca termina porque un puerto abierto mantiene vivo el event loop.

> **Si algo falla:**
> - **`Isolate.spawn` rechaza un método de instancia:** La función de entrada debe ser una función de nivel superior o un método `static`.

> **Dudas frecuentes:**
> - *¿Cómo envío grandes buffers de bytes sin copiarlos?* Usa `TransferableTypedData.fromList([bytes])` para transferir memoria casi en tiempo constante.

#### Ejercicio verificable 2
¿Cuándo conviene usar un worker persistente con `Isolate.spawn` en lugar de `Isolate.run`?

**Respuesta esperada:** Cuando recibes muchas peticiones frecuentes o necesitas mantener un estado pesado en memoria (como un índice de búsqueda) entre peticiones

</details>

### Tema 3: Enlace directo con bibliotecas C y Rust usando Dart FFI · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender qué resuelve `dart:ffi` frente a `MethodChannel` (llamadas síncronas sin serialización a librerías C/C++/Rust)
- mapear tipos nativos (`Int32`, `Pointer<Utf8>`) y liberar memoria nativa con `calloc.free`
- conocer `ffigen` para generar bindings seguros desde cabeceras `.h`

> **Antes de empezar:** `MethodChannel` serializa mensajes de forma asíncrona hacia Kotlin/Swift. Cuando necesitas máximo rendimiento con librerías en C, C++ o Rust (SQLite, criptografía, procesamiento de audio/imagen), Dart ofrece **FFI** (*Foreign Function Interface*).

> **Problema real:** Un cálculo criptográfico o motor de compresión en C llamado 10 000 veces por segundo por `MethodChannel` desperdicia todo el tiempo serializando mensajes.

> **Modelo mental:** `dart:ffi` es un puente directo a la memoria de una biblioteca compartida (`.so` / `.dylib` / `.dll`): Dart llama a la función C casi a velocidad nativa sin copias ni serialización intermedia.

#### Cómo funciona

```mermaid
flowchart LR
  Dart["Código Dart"] -->|"dart:ffi (sin serialización)"| Lib["Librería nativa C / Rust (.so/.dylib)"]
  Lib -->|"Resultado inmediato"| Dart
```

1. **Definir la firma nativa (`NativeFunction`) y la firma Dart:** Ejemplo: `Int32 Function(Int32, Int32)` mapeado a `int Function(int, int)`.
2. **Cargar la librería con `DynamicLibrary.open(...)` o `DynamicLibrary.process()`:** En iOS con enlace estático se usa `process()`.
3. **Liberar toda memoria reservada con `calloc` dentro de `try / finally`:** El garbage collector de Dart NO libera punteros de C.

#### Glosario del tema
- **`dart:ffi`:** Interfaz oficial de Dart para invocar funciones C (o Rust compilado con ABI de C) directamente.
- **`ffigen`:** Herramienta oficial que lee archivos `.h` de C y genera automáticamente los bindings de `dart:ffi`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/nativo/ffi_contrato.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `dart analyze lib/nativo/ffi_contrato.dart`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/nativo
```

**Paso 2 — Escribe `lib/nativo/ffi_contrato.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'dart:ffi' as ffi;

typedef _SumarNativo = ffi.Int32 Function(ffi.Int32 a, ffi.Int32 b);
typedef SumarDart = int Function(int a, int b);

class MotorCalculoFfi {
  MotorCalculoFfi(ffi.DynamicLibrary lib)
      : _sumar = lib.lookupFunction<_SumarNativo, SumarDart>('aurora_sumar');

  final SumarDart _sumar;

  int sumarCentavos(int a, int b) => _sumar(a, b);
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
dart analyze lib/nativo/ffi_contrato.dart
```

`lookupFunction<_SumarNativo, SumarDart>` vincula el símbolo C `aurora_sumar` con una función Dart fuertemente tipada.

> **Salida esperada:**
> ```text
> Analyzing ffi_contrato.dart... No issues found!
> ```

> **Trampa común:** Reservar memoria con `calloc<Uint8>(size)` para pasar un string a C y olvidar `calloc.free(ptr)` en un bloque `finally`: produce una fuga de memoria nativa difícil de rastrear.

> **Si algo falla:**
> - **`Failed to lookup symbol`:** En C++ envuelve las funciones exportadas con `extern "C"` para evitar name mangling, y en Rust usa `#[no_mangle] pub extern "C"`.

> **Dudas frecuentes:**
> - *¿Qué es `flutter_rust_bridge`?* Una herramienta popular que automatiza el enlace entre Rust y Flutter sobre `dart:ffi` con soporte asíncrono.

#### Ejercicio verificable 3
¿Por qué cualquier puntero asignado con `calloc` en `dart:ffi` debe liberarse explícitamente dentro de un bloque `finally`?

**Respuesta esperada:** Porque el recolector de basura de Dart no gestiona la memoria nativa reservada en C y dejaría fugas de memoria

</details>

> **Hacia dónde vamos:** Ya tienes listo *Parser JSON masivo en segundo plano con Isolate.run y ejemplo tipado de enlace nativo con dart:ffi* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 16: Compras y suscripciones](/curso/flutter/16) continuaremos sobre estos mismos archivos para avanzar a **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor**.
