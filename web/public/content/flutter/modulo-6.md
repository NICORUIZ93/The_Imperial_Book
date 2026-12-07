# Módulo 6: Networking y APIs REST con Dio, JSON seguro y errores tipados

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Networking y APIs REST con Dio, JSON seguro y errores tipados**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Configurar Dio con BaseOptions, timeouts reales e interceptores**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Networking y APIs REST con Dio, JSON seguro y errores tipados**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Networking y APIs REST con Dio, JSON seguro y errores tipados**.

**Ficha conceptual (las 5 preguntas clave para Networking y APIs REST con Dio, JSON seguro y errores tipados):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Networking y APIs REST con Dio, JSON seguro y errores tipados** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Networking y APIs REST con Dio, JSON seguro y errores tipados** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Networking y APIs REST con Dio, JSON seguro y errores tipados** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Networking y APIs REST con Dio, JSON seguro y errores tipados**. |


### Tema 1: Configurar Dio con BaseOptions, timeouts reales e interceptores · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar una única instancia `Dio` con `baseUrl`, `connectTimeout` y `receiveTimeout`
- inyectar cabeceras comunes (como `Authorization: Bearer ...`) mediante un `Interceptor`
- cancelar peticiones obsoletas al cerrar una pantalla con `CancelToken`

**Problema real:** Un usuario busca `"café"` escribiendo 4 letras seguidas; las 4 peticiones HTTP regresan en desorden y la búsqueda vieja de `"c"` sobrescribe los resultados de `"café"`.

**Modelo mental:** `Dio` con `CancelToken` es un mensajero con radio: si el usuario ya cerró la pantalla o escribió una nueva letra, le avisas por radio (`cancelToken.cancel()`) para abortar la petición vieja al instante.

#### Cómo funciona

```mermaid
flowchart LR
  Repo["CatalogoRepository"] --> Dio["Dio (connectTimeout 5s, receiveTimeout 8s)"]
  Dio --> Int["Interceptor (Bearer JWT + Logs seguros)"]
  Int --> Api["aurora-api /api/v1/productos"]
```

1. **Instalar `dio` con `flutter pub add dio`:** Provee interceptores, cancelación, FormData y manejo estructurado de `DioException`.
2. **Fijar timeouts explícitos en `BaseOptions`:** Nunca dejes timeouts infinitos en una app móvil.
3. **Usar `CancelToken` en búsquedas y pantallas desechables:** Evita fugas y carreras de respuestas fuera de orden.

#### Conceptos clave
- **`CancelToken`:** Objeto de Dio que permite cancelar una o varias peticiones HTTP en vuelo cuando ya no se necesitan.
- **`DioException`:** Excepción tipada de Dio que distingue timeouts (`connectionTimeout`), errores de red (`connectionError`) y respuestas HTTP `4xx`/`5xx` (`badResponse`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
flutter pub add dio
mkdir -p aurora_app/lib/data
```

**Paso 2 — Escribe `aurora_app/lib/data/dio_client.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:dio/dio.dart';

Dio crearDioAurora({String baseUrl = 'http://localhost:8080'}) {
  final dio = Dio(BaseOptions(
    baseUrl: baseUrl,
    connectTimeout: const Duration(seconds: 5),
    receiveTimeout: const Duration(seconds: 8),
    headers: const {'Accept': 'application/json'},
  ));
  return dio;
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter pub add dio && flutter analyze
```

Centralizar `crearDioAurora` permite inyectarlo mediante un `Provider<Dio>` en Riverpod y sustituirlo por un adaptador simulado en tests.

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Usar `http://localhost:8080` en un emulador Android esperando alcanzar tu PC: en el emulador Android, el host de tu computadora es `http://10.0.2.2:8080` (en simulador iOS sí es `localhost`).

**Si algo falla:**
- **`Connection refused` desde emulador Android hacia tu backend local:** Cambia `localhost` por `10.0.2.2` o pasa `--dart-define=API_URL=http://10.0.2.2:8080`.

#### Ejercicio verificable 1
¿Qué dirección IP especial debe usar una app Flutter corriendo en el emulador de Android para conectarse al puerto `8080` de tu computadora host?

**Respuesta esperada:** 10.0.2.2 (http://10.0.2.2:8080)

</details>

### Tema 2: Deserialización JSON segura con factory fromJson y validación de tipos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- convertir `Map<String, dynamic>` a modelos tipados mediante `factory ProductoDto.fromJson(...)`
- proteger el parseo contra campos faltantes o tipos inesperados (`(json["precioCentavos"] as num).toInt()`)
- entender cómo en el Módulo 13 automatizarás esto con `json_serializable` y `freezed`

**Problema real:** Un backend envía `1490.0` (decimal) donde tu app esperaba `int`; un cast directo `as int` crashea toda la pantalla del catálogo.

**Modelo mental:** `fromJson` es la aduana en el borde de la capa de datos: convierte JSON crudo en objetos Dart inmutables con tipos exactos una sola vez, para que el resto de la app nunca vuelva a tocar `dynamic`.

#### Cómo funciona

```mermaid
flowchart LR
  Json["Map<String, dynamic> crudo"] -->|"ProductoDto.fromJson"| Dto["ProductoDto tipado e inmutable"]
  Dto --> UI["UI libre de dynamic y crashes"]
```

1. **Usar `(json["campo"] as num).toInt()` para enteros JSON:** Tolera tanto `1490` como `1490.0` sin fallar.
2. **Validar campos obligatorios:** Si falta `sku`, lanzar `FormatException` clara capturada en el repositorio.
3. **Mantener el modelo inmutable:** Todos los campos `final` y constructor `const`.

#### Conceptos clave
- **`factory fromJson`:** Constructor fábrica idiomático de Dart que construye un objeto tipado a partir de un `Map<String, dynamic>`.
- **`dynamic`:** Tipo dinámico que desactiva la comprobación estática; debe quedar confinado estrictamente a `fromJson`/`toJson`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/data
```

**Paso 2 — Escribe `aurora_app/lib/data/producto_dto.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
class ProductoDto {
  final String sku;
  final String nombre;
  final int precioCentavos;

  const ProductoDto({required this.sku, required this.nombre, required this.precioCentavos});

  factory ProductoDto.fromJson(Map<String, dynamic> json) {
    final sku = json['sku'];
    final nombre = json['nombre'];
    final precio = json['precioCentavos'];
    if (sku is! String || nombre is! String || precio is! num) {
      throw const FormatException('Payload de producto inválido');
    }
    return ProductoDto(sku: sku, nombre: nombre, precioCentavos: precio.toInt());
  }

  Map<String, dynamic> toJson() => {
    'sku': sku,
    'nombre': nombre,
    'precioCentavos': precioCentavos,
  };
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

Verificar `sku is! String || precio is! num` convierte un payload corrupto en una `FormatException` controlada en vez de un `TypeError` opaco.

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Dejar `List<dynamic>` o `Map<String, dynamic>` viajando hasta tus widgets en vez de mapearlos dentro del repositorio.

**Si algo falla:**
- **`type 'List<dynamic>' is not a subtype of type 'List<ProductoDto>'`:** Usa `(data as List).map((e) => ProductoDto.fromJson(e as Map<String, dynamic>)).toList()`.

#### Ejercicio verificable 2
¿Por qué comprobar `precio is num` y llamar `precio.toInt()` es más seguro que hacer `json["precio"] as int`?

**Respuesta esperada:** Porque en JSON un número entero puede llegar como double (ej. 1490.0) y as int lanzaría un TypeError

</details>

### Tema 3: Traducir DioException a errores de dominio amigables para el usuario · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mapear `DioExceptionType` a una jerarquía `sealed class ErrorRed` legible (sin internet, timeout, servidor, datos inválidos)
- no mostrar jamás trazas técnicas (`DioException [connection error]: SocketException...`) al usuario final
- combinar `CatalogoRepository` con `AsyncNotifier` para mostrar mensajes claros + botón Reintentar

**Problema real:** La pantalla imprime `error.toString()` mostrando URLs internas y excepciones crudas de Dio al usuario.

**Modelo mental:** El repositorio traduce el idioma técnico de Dio (`connectionTimeout`, `badResponse 503`) al idioma humano de `sealed class FalloRed`, manteniendo tus pantallas desacopladas de Dio.

#### Cómo funciona

```mermaid
flowchart LR
  Dio["DioException"] -->|"switch(e.type)"| Dom["sealed class FalloRed"]
  Dom --> M1["SinConexion -> 'Sin internet'"]
  Dom --> M2["Timeout -> 'Tardó demasiado'"]
  Dom --> M3["ErrorServidor(code) -> 'Servicio temporalmente ocupado'"]
```

1. **Crear `sealed class FalloRed`:** Cubre sin red, timeout, error HTTP y formato inválido.
2. **Traducir dentro del repositorio:** Las pantallas nunca importan `package:dio/dio.dart`.
3. **Permitir reintento en un toque:** Cada mensaje de error en UI ofrece un botón claro que llama `ref.invalidate(...)`.

#### Conceptos clave
- **Frontera de repositorio:** Capa que traduce protocolos externos (Dio/HTTP/SQLite) en modelos y errores limpios del dominio de la app.
- **`DioExceptionType`:** Enum de Dio que clasifica el origen exacto de un fallo de red (`connectionError`, `receiveTimeout`, `badResponse`, `cancel`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/data
```

**Paso 2 — Escribe `aurora_app/lib/data/fallo_red.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:dio/dio.dart';

sealed class FalloRed implements Exception {
  String get mensajeUsuario;
}

class SinConexion extends FalloRed {
  @override String get mensajeUsuario => 'Sin conexión a internet. Verifica tu red e intenta de nuevo.';
}

class TiempoAgotado extends FalloRed {
  @override String get mensajeUsuario => 'El servidor tardó demasiado en responder. Intenta nuevamente.';
}

class ErrorHttp extends FalloRed {
  final int? statusCode;
  ErrorHttp(this.statusCode);
  @override String get mensajeUsuario => 'No pudimos completar la solicitud (HTTP ${statusCode ?? "?"}).';
}

FalloRed traducirErrorDio(DioException e) => switch (e.type) {
  DioExceptionType.connectionError => SinConexion(),
  DioExceptionType.connectionTimeout || DioExceptionType.receiveTimeout || DioExceptionType.sendTimeout => TiempoAgotado(),
  _ => ErrorHttp(e.response?.statusCode),
};
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

El `switch` de Dart 3 convierte cualquier fallo de Dio en una subclase de `FalloRed` con `mensajeUsuario` limpio, listo para mostrarse en UI.

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

**Trampa común:** Atrapar `DioExceptionType.cancel` como un error visible al usuario: una cancelación intencional (`CancelToken`) nunca debe mostrar un aviso rojo de error.

**Si algo falla:**
- **Todos los errores caen en `ErrorHttp(null)`:** Inspecciona `e.type` y asegúrate de contemplar `DioExceptionType.connectionError` (común sin Wi-Fi/datos).

#### Ejercicio verificable 3
¿Por qué un `DioExceptionType.cancel` provocado por `CancelToken` NO debe mostrarse como un banner de error al usuario?

**Respuesta esperada:** Porque fue una cancelación intencional de la app (al cambiar de pantalla o nueva búsqueda), no un fallo real

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Configurar Dio con BaseOptions, timeouts reales e interceptores**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Networking y APIs REST con Dio, JSON seguro y errores tipados** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dentro del método `build()` de un `StatelessWidget` o `StatefulWidget` se dispara una llamada HTTP en cada reconstrucción de frame. ¿Dónde debe ir (`initState` / provider)?

#### Procedimiento recomendado antes de programar (Networking y APIs REST con Dio, JSON seguro y errores tipados)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Networking y APIs REST con Dio, JSON seguro y errores tipados** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Networking y APIs REST con Dio, JSON seguro y errores tipados** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Networking y APIs REST con Dio, JSON seguro y errores tipados** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Networking y APIs REST con Dio, JSON seguro y errores tipados** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Networking y APIs REST con Dio, JSON seguro y errores tipados** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Networking y APIs REST con Dio, JSON seguro y errores tipados** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/flutter/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/flutter/7).
