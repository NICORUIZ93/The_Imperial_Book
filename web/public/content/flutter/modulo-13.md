# Módulo 13: Generación de código (build_runner, freezed, json_serializable) y arquitectura por features

> **De dónde venimos:** En el [Módulo 12: Mapas, GPS y tiempo real](/curso/flutter/12) dejaste listo en `~/labs/flutter/aurora-app`: *Pantalla de seguimiento de pedidos con mapa, marcadores dinámicos y cliente WebSocket con backoff exponencial*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Generación de código (build_runner, freezed, json_serializable) y arquitectura por features**.

## Aprende construyendo

### Tema 1: Modelos inmutables, copyWith y estados sellados con freezed · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- generar igualdad por valor (`==`, `hashCode`), `copyWith` y `toString` sin escribir código repetitivo
- modelar estados de pantalla excluyentes (*union types* / `sealed class`) con `freezed`
- ejecutar `dart run build_runner build --delete-conflicting-outputs`

> **Antes de empezar:** En Riverpod el estado debe ser inmutable para que Flutter detecte cambios comparando instancias. Escribir `copyWith`, `==` y `hashCode` a mano en 30 modelos tarde o temprano introduce bugs por un campo olvidado.

> **Problema real:** Un desarrollador añade el campo `enOferta` a `Producto`, pero olvida agregarlo en `operator ==`: Riverpod cree que el producto no cambió y la UI jamás actualiza la etiqueta de oferta.

> **Modelo mental:** `freezed` es un escribano automático: tú declaras los campos una única vez y `build_runner` genera por ti `copyWith`, `==`, `hashCode`, `toString` y deserialización JSON sincronizados al 100 %.

#### Cómo funciona

```mermaid
flowchart LR
  Model["producto_modelo.dart (@freezed)"] -->|"dart run build_runner"| Gen["producto_modelo.freezed.dart + .g.dart"]
  Gen --> Safe["copyWith + == + fromJson garantizados"]
```

1. **Declarar los archivos `part` exactos:** `part "producto_modelo.freezed.dart";` y `part "producto_modelo.g.dart";`.
2. **Usar `const factory` con parámetros nombrados:** Asegura inmutabilidad profunda y colecciones constantes.
3. **Regenerar con `build_runner` o `watch`:** `dart run build_runner watch -d` regenera automáticamente al guardar.

#### Glosario del tema
- **`build_runner`:** Herramienta estándar de Dart para ejecutar generadores de código en tiempo de compilación.
- **`freezed`:** Generador de clases inmutables, uniones selladas y `copyWith` para Dart/Flutter.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/features/catalogo/domain/producto_modelo.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `dart run build_runner build --delete-conflicting-outputs`.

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

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
dart run build_runner build --delete-conflicting-outputs
```

Añadir `@Default(false)` garantiza que si la API aún no envía `enOferta`, el modelo no falla al deserializar y mantiene `false` por defecto.

> **Salida esperada:**
> ```text
> [INFO] Succeeded after 3.2s with 2 outputs
> ```

> **Trampa común:** Olvidar la directiva `part "archivo.freezed.dart";` o escribir mal el nombre del archivo: `build_runner` termina sin generar nada y el editor muestra errores rojos en `_$ProductoModelo`.

> **Si algo falla:**
> - **Conflicto de archivos generados tras cambiar de rama Git:** Ejecuta siempre con `--delete-conflicting-outputs` (abreviado `-d`).

> **Dudas frecuentes:**
> - *¿Debo subir los archivos `.freezed.dart` y `.g.dart` a Git?* En equipos pequeños suele ser más práctico subirlos (para que CI y otros desarrolladores abran el repo sin esperar `build_runner`); si decides ignorarlos, asegúrate de correr `build_runner` en CI.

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

> **Antes de empezar:** Las APIs REST suelen usar `snake_case` y añadir nuevos valores de `enum` (como un nuevo estado de envío `EN_ADUANA`) sin avisar al móvil. Tu parser debe tolerar eso sin crashear la app.

> **Problema real:** El backend añade un nuevo estado `REPROGRAMADO` en los pedidos y todas las apps instaladas se cierran con `ArgumentError` al abrir "Mis pedidos".

> **Modelo mental:** `unknownEnumValue` es un salvavidas de compatibilidad hacia adelante: si el servidor manda un estado que esta versión de la app aún no conoce, cae a `EstadoPedido.desconocido` en lugar de romper la pantalla.

#### Cómo funciona

```mermaid
flowchart LR
  JSON["JSON: {'estado': 'REPROGRAMADO'}"] --> Parser["json_serializable + unknownEnumValue"]
  Parser --> Safe["EstadoPedido.desconocido (sin crash)"]
```

1. **Anotar `fieldRename: FieldRename.snake` o `@JsonKey(name: ...)`:** Evita renombrar manualmente cada clave del JSON.
2. **Incluir siempre un valor `desconocido` en enums de red:** Combínalo con `@JsonKey(unknownEnumValue: EstadoPedido.desconocido)`.
3. **Probar `fromJson` con payloads reales y campos extra:** Garantiza compatibilidad con versiones futuras de la API.

#### Glosario del tema
- **`@JsonKey`:** Anotación de `json_annotation` para personalizar nombre, valor por defecto o conversor de un campo JSON.
- **`unknownEnumValue`:** Valor de respaldo cuando el JSON trae un texto de enum no contemplado en la app.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/features/pedidos/data/pedido_dto.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `dart run build_runner build --delete-conflicting-outputs`.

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

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
dart run build_runner build --delete-conflicting-outputs
```

`fieldRename: FieldRename.snake` mapea automáticamente `pedido_id` y `total_centavos` a `pedidoId` y `totalCentavos`, y `unknownEnumValue` blinda `estado`.

> **Salida esperada:**
> ```text
> [INFO] Succeeded with pedido_dto.g.dart generated
> ```

> **Trampa común:** Usar `json["total"] as int` cuando un backend a veces envía `1490.0` (double): en Dart `num` cubre `int` y `double`, así que usa un conversor o asegura enteros en el contrato.

> **Si algo falla:**
> - **`MissingRequiredKeysException` o `TypeError` al parsear JSON:** Revisa qué campo llegó `null` desde la API y decide si debe ser nullable (`String?`) o tener `@JsonKey(defaultValue: ...)`. 

> **Dudas frecuentes:**
> - *¿Puedo fijar `field_rename: snake` globalmente?* Sí, en un archivo `build.yaml` en la raíz del proyecto para no repetirlo en cada DTO.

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

> **Antes de empezar:** Al principio pones todas las pantallas en `screens/` y todos los modelos en `models/`. Cuando la app supera 30 archivos, arreglar un bug en "Carrito" te obliga a saltar por 7 carpetas distintas.

> **Problema real:** Un equipo de 4 personas edita los mismos archivos gigantes en `lib/providers/` y sufre conflictos de Git todos los días.

> **Modelo mental:** La arquitectura *feature-first* agrupa cada módulo del negocio en su propia caja (`features/catalogo/`), y dentro separa UI (`presentation`), estado (`application`), reglas puras (`domain`) e infraestructura (`data`).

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

#### Glosario del tema
- **Feature-first:** Organización de carpetas por funcionalidad de negocio en vez de por capa técnica global.
- **Inversión de dependencias:** La capa `domain` define la interfaz del repositorio y `data` la implementa, desacoplando reglas de negocio de Dio o SQLite.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/features/catalogo/domain/catalogo_repository.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter analyze`.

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

> **Salida esperada:**
> ```text
> No issues found!
> ```

> **Trampa común:** Crear 4 capas vacías y 6 archivos de indirección para una pantalla estática de "Acerca de": aplica capas donde exista lógica, red o persistencia real.

> **Si algo falla:**
> - **Importaciones circulares entre features:** Si `carrito` necesita un dato de `catalogo`, expón solo el modelo de `domain` o un provider público, nunca widgets internos.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre `core/` y `features/`?* `core/` contiene infraestructura compartida por toda la app (router, tema, cliente HTTP); `features/` contiene cada dominio funcional.

#### Ejercicio verificable 3
En la arquitectura feature-first, ¿por qué la capa `domain/` no debe importar `package:flutter/material.dart` ni `package:dio/dio.dart`?

**Respuesta esperada:** Para mantener las reglas de negocio desacopladas de la UI y la infraestructura, fáciles de probar y reutilizar

</details>

> **Hacia dónde vamos:** Ya tienes listo *Modelos inmutables con copyWith/igualdad/JSON generados y estructura feature-first para catálogo y carrito* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 14: i18n y análisis estático](/curso/flutter/14) continuaremos sobre estos mismos archivos para avanzar a **Internacionalización (ARB, plurales, formatos locales) y reglas estrictas con analysis_options.yaml**.
