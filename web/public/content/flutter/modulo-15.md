# Módulo 15: Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Por qué Dart usa Isolates y cuándo delegar CPU con Isolate.run**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI**.

**Ficha conceptual (las 5 preguntas clave para Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI**. |


### Tema 1: Por qué Dart usa Isolates y cuándo delegar CPU con Isolate.run · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender que `async/await` NO crea hilos nuevos y que el cómputo pesado bloquea el isolate de UI
- mover el parseo de un catálogo JSON de 20 000 productos a un isolate secundario con `Isolate.run`
- verificar con un benchmark simple que el isolate principal sigue libre

**Problema real:** Al sincronizar el catálogo completo (5 MB de JSON) en Tienda Aurora, la animación de carga se congela durante 800 ms porque `jsonDecode` corre en el isolate principal.

**Modelo mental:** Un Isolate es un trabajador en otra oficina con su propia memoria privada (cero condiciones de carrera ni locks). Con `Isolate.run(() => ...)` le pasas una tarea pesada, la procesa en otro núcleo de CPU y te devuelve el resultado listo.

#### Cómo funciona

```mermaid
flowchart LR
  UI["Isolate Principal (UI 60/120 FPS)"] -->|"Isolate.run(jsonBruto)"| W["Isolate Trabajador (CPU paralela)"]
  W -->|"List<ProductoResumen>"| UI
```

1. **Medir primero en modo Profile (`flutter run --profile`):** Nunca optimices a ciegas en modo Debug.
2. **Usar `Isolate.run` para tareas puntuales de >16 ms:** Lanza un isolate, ejecuta el closure y lo cierra automáticamente al terminar.
3. **Pasar solo datos transferibles (sin capturar `BuildContext` ni widgets):** Los closures que capturan estado de UI no pueden enviarse a otro isolate.

#### Conceptos clave
- **Isolate:** Unidad de concurrencia de Dart con memoria propia aislada y su propio event loop.
- **`Isolate.run`:** API moderna de Dart 2.19+/3 para ejecutar una función intensiva en otro isolate en una sola línea.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Parseados en isolate: 1 (Cafe Origen)
```

> **Trampa común:** Crear un `Isolate.run` para sumar 10 elementos (tarda menos de 0,1 ms): el costo de levantar el isolate (~2–5 ms) es mayor que el trabajo mismo.

**Si algo falla:**
- **`Invalid argument(s): Illegal argument in isolate message`:** El closure dentro de `Isolate.run` capturó un objeto no transferible (como un `BuildContext`, `Socket` o `StreamController`). Extrae la lógica a una función `static` o de nivel superior.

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

**Problema real:** Un buscador local de inventario crea 15 isolates en 2 segundos mientras el usuario escribe, disparando el uso de RAM.

**Modelo mental:** Un worker persistente es un empleado de tiempo completo al que le envías solicitudes por un buzón (`SendPort`) y te responde por tu buzón (`ReceivePort`) sin tener que contratar y despedir un trabajador en cada búsqueda.

#### Cómo funciona

```mermaid
flowchart LR
  Main["Main Isolate (ReceivePort)"] -->|"SendPort trabajador"| Worker["Worker Isolate (índice en RAM)"]
  Worker -->|"Respuesta filtrada"| Main
```

1. **Crear un `ReceivePort` en el isolate principal:** Envía su `sendPort` inicial al worker en `Isolate.spawn`.
2. **Devolver el `SendPort` del worker en el primer mensaje:** Completa el apretón de manos (*handshake*) bidireccional.
3. **Llamar `receivePort.close()` e `isolate.kill()` en `dispose()`:** Sin esto, el isolate queda vivo indefinidamente.

#### Conceptos clave
- **`SendPort` / `ReceivePort`:** Par de puertos de paso de mensajes entre isolates de Dart.
- **`Isolate.spawn`:** Crea un isolate de larga duración ejecutando una función punto de entrada de nivel superior.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Resultados para: CAFE
```

> **Trampa común:** Olvidar cerrar el `ReceivePort`: el proceso de Dart nunca termina porque un puerto abierto mantiene vivo el event loop.

**Si algo falla:**
- **`Isolate.spawn` rechaza un método de instancia:** La función de entrada debe ser una función de nivel superior o un método `static`.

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

**Problema real:** Un cálculo criptográfico o motor de compresión en C llamado 10 000 veces por segundo por `MethodChannel` desperdicia todo el tiempo serializando mensajes.

**Modelo mental:** `dart:ffi` es un puente directo a la memoria de una biblioteca compartida (`.so` / `.dylib` / `.dll`): Dart llama a la función C casi a velocidad nativa sin copias ni serialización intermedia.

#### Cómo funciona

```mermaid
flowchart LR
  Dart["Código Dart"] -->|"dart:ffi (sin serialización)"| Lib["Librería nativa C / Rust (.so/.dylib)"]
  Lib -->|"Resultado inmediato"| Dart
```

1. **Definir la firma nativa (`NativeFunction`) y la firma Dart:** Ejemplo: `Int32 Function(Int32, Int32)` mapeado a `int Function(int, int)`.
2. **Cargar la librería con `DynamicLibrary.open(...)` o `DynamicLibrary.process()`:** En iOS con enlace estático se usa `process()`.
3. **Liberar toda memoria reservada con `calloc` dentro de `try / finally`:** El garbage collector de Dart NO libera punteros de C.

#### Conceptos clave
- **`dart:ffi`:** Interfaz oficial de Dart para invocar funciones C (o Rust compilado con ABI de C) directamente.
- **`ffigen`:** Herramienta oficial que lee archivos `.h` de C y genera automáticamente los bindings de `dart:ffi`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Analyzing ffi_contrato.dart... No issues found!
```

**Trampa común:** Reservar memoria con `calloc<Uint8>(size)` para pasar un string a C y olvidar `calloc.free(ptr)` en un bloque `finally`: produce una fuga de memoria nativa difícil de rastrear.

**Si algo falla:**
- **`Failed to lookup symbol`:** En C++ envuelve las funciones exportadas con `extern "C"` para evitar name mangling, y en Rust usa `#[no_mangle] pub extern "C"`.

#### Ejercicio verificable 3
¿Por qué cualquier puntero asignado con `calloc` en `dart:ffi` debe liberarse explícitamente dentro de un bloque `finally`?

**Respuesta esperada:** Porque el recolector de basura de Dart no gestiona la memoria nativa reservada en C y dejaría fugas de memoria

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Por qué Dart usa Isolates y cuándo delegar CPU con Isolate.run**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dentro del método `build()` de un `StatelessWidget` o `StatefulWidget` se dispara una llamada HTTP en cada reconstrucción de frame. ¿Dónde debe ir (`initState` / provider)?

#### Procedimiento recomendado antes de programar (Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Rendimiento nativo: Isolates para cómputo pesado sin trabar UI y Dart FFI** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 14](/curso/flutter/14) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 16](/curso/flutter/16).
