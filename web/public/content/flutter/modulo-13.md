# Módulo 13: Generación de código (build_runner, freezed, json_serializable) y arquitectura por features

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Modelos inmutables, copyWith y estados sellados con freezed**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features**.

**Ficha conceptual (las 5 preguntas clave para Generación de código (build_runner, freezed, json_serializable) y arquitectura por features):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features**. |


### Tema 1: Modelos inmutables, copyWith y estados sellados con freezed · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- generar igualdad por valor (`==`, `hashCode`), `copyWith` y `toString` sin escribir código repetitivo
- modelar estados de pantalla excluyentes (*union types* / `sealed class`) con `freezed`
- ejecutar `dart run build_runner build --delete-conflicting-outputs`

**Problema real:** Un desarrollador añade el campo `enOferta` a `Producto`, pero olvida agregarlo en `operator ==`: Riverpod cree que el producto no cambió y la UI jamás actualiza la etiqueta de oferta.

**Modelo mental:** `freezed` es un escribano automático: tú declaras los campos una única vez y `build_runner` genera por ti `copyWith`, `==`, `hashCode`, `toString` y deserialización JSON sincronizados al 100 %.

#### Cómo funciona

```mermaid
flowchart LR
  Model["producto_modelo.dart (@freezed)"] -->|"dart run build_runner"| Gen["producto_modelo.freezed.dart + .g.dart"]
  Gen --> Safe["copyWith + == + fromJson garantizados"]
```

1. **Declarar los archivos `part` exactos:** `part "producto_modelo.freezed.dart";` y `part "producto_modelo.g.dart";`.
2. **Usar `const factory` con parámetros nombrados:** Asegura inmutabilidad profunda y colecciones constantes.
3. **Regenerar con `build_runner` o `watch`:** `dart run build_runner watch -d` regenera automáticamente al guardar.

#### Conceptos clave
- **`build_runner`:** Herramienta estándar de Dart para ejecutar generadores de código en tiempo de compilación.
- **`freezed`:** Generador de clases inmutables, uniones selladas y `copyWith` para Dart/Flutter.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
flutter pub add freezed_annotation json_annotation dev:build_runner dev:freezed dev:json_serializable
mkdir -p lib/features/catalogo/domain
```

**Paso 2 — Escribe `lib/features/catalogo/domain/producto_modelo.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:freezed_annotation/freezed_annotation.dart';

part 'producto_modelo.freezed.dart';
part 'producto_modelo.g.dart';

@freezed
sealed class ProductoModelo with _$ProductoModelo {
  const factory ProductoModelo({
    required String sku,
    required String nombre,
    required int precioCentavos,
    @Default(false) bool enOferta,
  }) = _ProductoModelo;

  factory ProductoModelo.fromJson(Map<String, dynamic> json) =>
      _$ProductoModeloFromJson(json);
}
```

Ejecuta en tu terminal dentro de la raíz de `aurora_app`:

```bash
dart run build_runner build
```

> **Nota de versión:** En `build_runner` 2.x reciente ya no es necesario pasar `--delete-conflicting-outputs` (si usas una versión anterior y ves conflictos, puedes añadir `-d` / `--delete-conflicting-outputs`).

Añadir `@Default(false)` garantiza que si la API aún no envía `enOferta`, el modelo no falla al deserializar y mantiene `false` por defecto.

**Salida esperada:**
```text
[INFO] Succeeded after 3.2s with 2 outputs
```

> **Trampa común:** Olvidar la directiva `part "archivo.freezed.dart";` o escribir mal el nombre del archivo: `build_runner` termina sin generar nada y el editor muestra errores rojos en `_$ProductoModelo`.

**Si algo falla:**
- **Conflicto de archivos generados tras cambiar de rama Git:** Ejecuta siempre con `--delete-conflicting-outputs` (abreviado `-d`).

#### Ejercicio verificable 1
¿Qué tres piezas clave genera `freezed` automáticamente para evitar bugs silenciosos en Riverpod?

**Respuesta esperada:** copyWith, igualdad por valor (== y hashCode) y toString (además de integración con fromJson/toJson)

</details>

### Tema 2: Deserialización segura con json_serializable y @JsonKey · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mapear nombres `snake_case` del backend (`precio_centavos`) a `camelCase` en Dart (`precioCentavos`) con `@JsonKey`
- validar valores desconocidos de `enum` con `@JsonEnum` y `unknownEnumValue`
- escribir un test unitario que verifique la ida y vuelta `fromJson`/`toJson`

**Problema real:** El backend añade un nuevo estado `REPROGRAMADO` en los pedidos y todas las apps instaladas se cierran con `ArgumentError` al abrir "Mis pedidos".

**Modelo mental:** `unknownEnumValue` es un salvavidas de compatibilidad hacia adelante: si el servidor manda un estado que esta versión de la app aún no conoce, cae a `EstadoPedido.desconocido` en lugar de romper la pantalla.

#### Cómo funciona

```mermaid
flowchart LR
  JSON["JSON: {'estado': 'REPROGRAMADO'}"] --> Parser["json_serializable + unknownEnumValue"]
  Parser --> Safe["EstadoPedido.desconocido (sin crash)"]
```

1. **Anotar `fieldRename: FieldRename.snake` o `@JsonKey(name: ...)`:** Evita renombrar manualmente cada clave del JSON.
2. **Incluir siempre un valor `desconocido` en enums de red:** Combínalo con `@JsonKey(unknownEnumValue: EstadoPedido.desconocido)`.
3. **Probar `fromJson` con payloads reales y campos extra:** Garantiza compatibilidad con versiones futuras de la API.

#### Conceptos clave
- **`@JsonKey`:** Anotación de `json_annotation` para personalizar nombre, valor por defecto o conversor de un campo JSON.
- **`unknownEnumValue`:** Valor de respaldo cuando el JSON trae un texto de enum no contemplado en la app.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/features/pedidos/data
```

**Paso 2 — Escribe `lib/features/pedidos/data/pedido_dto.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:json_annotation/json_annotation.dart';

part 'pedido_dto.g.dart';

enum EstadoPedido { pendiente, enviado, entregado, desconocido }

@JsonSerializable(fieldRename: FieldRename.snake)
class PedidoDto {
  const PedidoDto({
    required this.pedidoId,
    required this.totalCentavos,
    required this.estado,
  });

  final String pedidoId;
  final int totalCentavos;

  @JsonKey(unknownEnumValue: EstadoPedido.desconocido)
  final EstadoPedido estado;

  factory PedidoDto.fromJson(Map<String, dynamic> json) =>
      _$PedidoDtoFromJson(json);

  Map<String, dynamic> toJson() => _$PedidoDtoToJson(this);
}
```

Ejecuta en tu terminal dentro de la raíz de `aurora_app`:

```bash
dart run build_runner build
```

> **Nota de versión:** En `build_runner` 2.x reciente ya no es necesario pasar `--delete-conflicting-outputs` (si usas una versión anterior y ves conflictos, puedes añadir `-d` / `--delete-conflicting-outputs`).

`fieldRename: FieldRename.snake` mapea automáticamente `pedido_id` y `total_centavos` a `pedidoId` y `totalCentavos`, y `unknownEnumValue` blinda `estado`.

**Salida esperada:**
```text
[INFO] Succeeded with pedido_dto.g.dart generated
```

> **Trampa común:** Usar `json["total"] as int` cuando un backend a veces envía `1490.0` (double): en Dart `num` cubre `int` y `double`, así que usa un conversor o asegura enteros en el contrato.

**Si algo falla:**
- **`MissingRequiredKeysException` o `TypeError` al parsear JSON:** Revisa qué campo llegó `null` desde la API y decide si debe ser nullable (`String?`) o tener `@JsonKey(defaultValue: ...)`. 

#### Ejercicio verificable 2
¿Qué opción de `@JsonKey` evita que la app lance una excepción si el backend devuelve un valor de `enum` nuevo que el cliente todavía no conoce?

**Respuesta esperada:** unknownEnumValue

</details>

### Tema 3: Arquitectura feature-first (presentation, application, domain, data) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- organizar `lib/` por funcionalidades (`features/catalogo`, `features/carrito`, `features/pedidos`) en lugar de carpetas gigantes por tipo de archivo
- respetar la regla de dependencias: `presentation -> application -> domain <- data`
- evitar importar widgets de Flutter o clientes Dio dentro de `domain/`

**Problema real:** Un equipo de 4 personas edita los mismos archivos gigantes en `lib/providers/` y sufre conflictos de Git todos los días.

**Modelo mental:** La arquitectura *feature-first* agrupa cada módulo del negocio en su propia caja (`features/catalogo/`), y dentro separa UI (`presentation`), estado (`application`), reglas puras (`domain`) e infraestructura (`data`).

#### Cómo funciona

```mermaid
flowchart LR
  P["presentation (Widgets)"] --> A["application (Riverpod Notifiers)"]
  A --> D["domain (Entidades y Repositorio abstracto)"]
  Data["data (Dio / SQLite)"] -->|"implementa"| D
```

1. **Crear `lib/features/<feature>/{presentation,application,domain,data}`:** Mantiene juntos los archivos que cambian juntos.
2. **Dejar `domain/` libre de Flutter y Dio:** Así puedes probar las reglas de negocio en milisegundos con `dart test`.
3. **Compartir solo lo transversal en `lib/core/`:** Tema, configuración de Dio, router y utilidades de formato viven en `core/`.

#### Conceptos clave
- **Feature-first:** Organización de carpetas por funcionalidad de negocio en vez de por capa técnica global.
- **Inversión de dependencias:** La capa `domain` define la interfaz del repositorio y `data` la implementa, desacoplando reglas de negocio de Dio o SQLite.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/features/catalogo/domain
```

**Paso 2 — Escribe `lib/features/catalogo/domain/catalogo_repository.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'producto_modelo.dart';

abstract interface class CatalogoRepository {
  Future<List<ProductoModelo>> listarProductos({String? filtroTexto});
  Future<ProductoModelo?> buscarPorSku(String sku);
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

`abstract interface class` (Dart 3) garantiza que otras clases solo puedan `implements CatalogoRepository`, no heredar accidentalmente de ella.

**Salida esperada:**
```text
No issues found!
```

**Trampa común:** Crear 4 capas vacías y 6 archivos de indirección para una pantalla estática de "Acerca de": aplica capas donde exista lógica, red o persistencia real.

**Si algo falla:**
- **Importaciones circulares entre features:** Si `carrito` necesita un dato de `catalogo`, expón solo el modelo de `domain` o un provider público, nunca widgets internos.

#### Ejercicio verificable 3
En la arquitectura feature-first, ¿por qué la capa `domain/` no debe importar `package:flutter/material.dart` ni `package:dio/dio.dart`?

**Respuesta esperada:** Para mantener las reglas de negocio desacopladas de la UI y la infraestructura, fáciles de probar y reutilizar

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Modelos inmutables, copyWith y estados sellados con freezed**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `TextEditingController` o `AnimationController` no se libera en `dispose()`, acumulando listeners en memoria al navegar entre pantallas.

#### Procedimiento recomendado antes de programar (Generación de código (build_runner, freezed, json_serializable) y arquitectura por features)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 12](/curso/flutter/12) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 14](/curso/flutter/14).
