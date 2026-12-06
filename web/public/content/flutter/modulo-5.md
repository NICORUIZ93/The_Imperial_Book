# Módulo 5: Gestión de estado escalable con ChangeNotifier y Riverpod

> **De dónde venimos:** En el [Módulo 4: Navegación con go_router](/curso/flutter/4) dejaste listo en `~/labs/flutter/aurora-app`: *Router go_router de aurora_app con rutas /catalogo, /producto/:sku y barra inferior persistente*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Gestión de estado escalable con ChangeNotifier y Riverpod**.

## Aprende construyendo

### Tema 1: Por qué Riverpod: ProviderScope, ref.watch vs ref.read · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- envolver la raíz de la app en `ProviderScope` sin depender de `BuildContext` para leer dependencias
- aplicar la regla de oro: `ref.watch` dentro de `build()` (se suscribe) y `ref.read` dentro de botones/callbacks (acción puntual)
- reemplazar `BuildContext` acoplados por providers seguros en compilación

> **Antes de empezar:** Cuando Catálogo, Carrito y el badge del menú superior necesitan compartir los mismos ítems, elevar estado hasta `MaterialApp` obliga a pasar parámetros por 10 capas. **Riverpod** resuelve esto con tipado estático.

> **Problema real:** Un principiante llama a `ref.watch(...)` dentro de `onPressed` de un botón (causando reconstrucciones erráticas) o usa `ref.read(...)` dentro de `build()` (y la UI nunca se actualiza al cambiar el carrito).

> **Modelo mental:** `ref.watch(carritoProvider)` es suscribirte a un canal de noticias (cada vez que cambia el carrito, `build` redibuja); `ref.read(carritoProvider.notifier)` es apretar un botón puntual (`agregar(sku)`).

#### Cómo funciona

```mermaid
flowchart LR
  Root["ProviderScope (en runApp)"] --> P["carritoProvider (Notifier)"]
  P -->|"ref.watch (dibuja badge)"| Badge["AppBar Badge"]
  Btn["Botón Agregar"] -->|"ref.read(.notifier).agregar()"| P
```

1. **Instalar `flutter_riverpod`:** `flutter pub add flutter_riverpod` y envolver `runApp(const ProviderScope(child: AuroraApp()))`.
2. **Usar `ConsumerWidget` en lugar de `StatelessWidget`:** Recibe `(BuildContext context, WidgetRef ref)` en `build`.
3. **Mantener el estado 100 % inmutable:** En `Notifier<Map<String, int>>`, siempre asignas una nueva copia `state = {...state, sku: n}` en vez de mutar `state[sku] = n`.

#### Glosario del tema
- **`ProviderScope`:** Widget raíz de Riverpod que almacena el estado de todos los providers y permite sobrescribirlos limpiamente en tests.
- **`ref.watch` vs `ref.read`:** `watch` escucha cambios reactivamente en `build`; `read` lee o invoca una acción una sola vez en eventos como `onPressed`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/state/carrito_notifier.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter pub add flutter_riverpod && flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
flutter pub add flutter_riverpod
mkdir -p aurora_app/lib/state
```

**Paso 2 — Escribe `aurora_app/lib/state/carrito_notifier.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';

class CarritoNotifier extends Notifier<Map<String, int>> {
  @override
  Map<String, int> build() => const {};

  void agregar(String sku) {
    final actual = state[sku] ?? 0;
    state = {...state, sku: actual + 1};
  }

  void quitar(String sku) {
    final actual = state[sku] ?? 0;
    if (actual <= 1) {
      final copia = Map<String, int>.from(state)..remove(sku);
      state = Map.unmodifiable(copia);
    } else {
      state = {...state, sku: actual - 1};
    }
  }
}

final carritoProvider = NotifierProvider<CarritoNotifier, Map<String, int>>(CarritoNotifier.new);

final totalArticulosProvider = Provider<int>((ref) {
  final carrito = ref.watch(carritoProvider);
  return carrito.values.fold(0, (suma, qty) => suma + qty);
});
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter pub add flutter_riverpod && flutter analyze
```

`totalArticulosProvider` es un **estado derivado**: se recalcula automáticamente cada vez que cambia `carritoProvider`, y cualquier widget que escuche solo el conteo no necesita duplicar lógica.

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Mutar `state[sku] = 2;` directamente en un `Notifier`: como la referencia del mapa no cambió, Riverpod NO notifica a los widgets y la pantalla no se actualiza.

> **Si algo falla:**
> - **`No ProviderScope found`:** Envuelve `AuroraApp` en `runApp(const ProviderScope(child: AuroraApp()))` en `lib/main.dart`.

> **Dudas frecuentes:**
> - *¿Riverpod sustituye por completo a `StatefulWidget`?* No: campos de formulario (`TextEditingController`) y animaciones locales siguen siendo mejores en `StatefulWidget`.

#### Ejercicio verificable 1
¿Por qué en `CarritoNotifier` asignamos `state = {...state, sku: actual + 1}` en lugar de hacer `state[sku] = actual + 1`?

**Respuesta esperada:** Porque Riverpod detecta cambios por nueva instancia inmutable; mutar el mismo mapa en sitio no notifica a los oyentes

</details>

### Tema 2: Datos asíncronos limpios con AsyncNotifier y AsyncValue.when · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- cargar datos remotos con `AsyncNotifier` exponiendo un `AsyncValue<List<Producto>>`
- renderizar los 3 estados obligatorios (`data`, `loading`, `error`) de forma exhaustiva con `.when(...)`
- refrescar datos bajo demanda con `ref.invalidate(catalogoProvider)` (pull-to-refresh)

> **Antes de empezar:** Manejar carga, error y reintento con `StatefulWidget` + 3 variables booleanas genera estados rotos; `AsyncValue<T>` de Riverpod lo resuelve de forma uniforme.

> **Problema real:** Una pantalla olvida manejar el caso de error de red y se queda mostrando un círculo de carga infinito cuando el usuario pierde señal.

> **Modelo mental:** `AsyncValue<T>` es una bandeja con 3 compartimentos obligatorios: `loading` (spinner), `error` (mensaje + botón Reintentar) y `data` (tu lista lista para dibujar).

#### Cómo funciona

```mermaid
flowchart LR
  Prov["catalogoProvider (AsyncNotifier)"] --> AV{"AsyncValue.when"}
  AV -->|"loading"| Spin["CircularProgressIndicator"]
  AV -->|"error"| Err["Error + botón Reintentar (ref.invalidate)"]
  AV -->|"data"| List["CatalogoResponsive"]
```

1. **Devolver `Future<T>` desde `AsyncNotifier.build()`:** Riverpod envuelve automáticamente el ciclo en `AsyncLoading`, `AsyncData` o `AsyncError`.
2. **Renderizar con `.when(data: ..., loading: ..., error: ...)`:** Nunca dejes al usuario atrapado sin botón de reintento.
3. **Reintentar con `ref.invalidate(provider)`:** Vuelve a disparar `build()` limpiamente sin reiniciar la app.

#### Glosario del tema
- **`AsyncValue<T>`:** Tipo sellado de Riverpod que representa los tres estados posibles de una operación asíncrona: carga, datos o error.
- **`ref.invalidate`:** Método de Riverpod que descarta el estado en caché de un provider y vuelve a ejecutarlo (ideal para pull-to-refresh).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/state/catalogo_async_provider.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/state
```

**Paso 2 — Escribe `aurora_app/lib/state/catalogo_async_provider.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';

class CatalogoAsyncNotifier extends AsyncNotifier<List<String>> {
  @override
  Future<List<String>> build() async {
    await Future<void>.delayed(const Duration(milliseconds: 120));
    return const ['CAF-001 · Café Aurora', 'TAZ-002 · Taza Cerámica'];
  }
}

final catalogoAsyncProvider = AsyncNotifierProvider<CatalogoAsyncNotifier, List<String>>(
  CatalogoAsyncNotifier.new,
);
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

En el Módulo 6 reemplazarás este retardo simulado por una llamada real con `Dio` sin cambiar ni una línea de la UI que consume `catalogoAsyncProvider`.

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Olvidar ofrecer un botón de reintento (`onPressed: () => ref.invalidate(catalogoAsyncProvider)`) dentro de la rama `error:` de `.when(...)`.

> **Si algo falla:**
> - **El spinner parpadea al refrescar:** Usa `skipLoadingOnRefresh: true` o lee `valueOrNull` para mantener los datos previos visibles mientras recarga en segundo plano.

> **Dudas frecuentes:**
> - *¿Cómo libero automáticamente un provider de una pantalla cuando el usuario sale de ella?* Usa `AutoDisposeAsyncNotifier` (o `.autoDispose`), que limpia la caché al quedarse sin oyentes.

#### Ejercicio verificable 2
¿Qué tres ramas te obliga a manejar `asyncValue.when(...)` en Riverpod?

**Respuesta esperada:** data, loading y error

</details>

### Tema 3: Evitar reconstrucciones innecesarias con ref.watch(...select(...)) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- limitar los rebuilds de una tarjeta para que solo escuche la cantidad de SU propio `sku` usando `.select(...)`
- comprobar en pruebas unitarias un `Notifier` puro con `ProviderContainer` sin levantar Flutter UI
- separar providers pequeños y enfocados en vez de un único «AppState gigante»

> **Antes de empezar:** Si 50 tarjetas de producto hacen `ref.watch(carritoProvider)`, agregar 1 unidad de `CAF-001` reconstruiría las 50 tarjetas aunque 49 no cambiaron.

> **Problema real:** Una lista de 100 productos se vuelve lenta al pulsar `+` porque cada clic reconstruye toda la pantalla entera.

> **Modelo mental:** `ref.watch(carritoProvider.select((m) => m[sku] ?? 0))` suscribe cada tarjeta únicamente a SU propio renglón del carrito: si cambia `CAF-001`, las otras 49 tarjetas ni se enteran.

#### Cómo funciona

```mermaid
flowchart LR
  Car["carritoProvider cambia CAF-001"] -->|"select(m => m['CAF-001'])"| T1["Tarjeta CAF-001: se redibuja"]
  Car -.->|"select(m => m['TAZ-002']) igual"| T2["Tarjeta TAZ-002: 0 rebuilds"]
```

1. **Aplicar `.select(...)` en widgets de lista:** Filtra el valor primitivo o subobjeto exacto que el widget necesita.
2. **Probar lógica con `ProviderContainer`:** Permite testear `CarritoNotifier` en 2 ms con `dart test` sin `WidgetTester`.
3. **Recordar `container.dispose()` en pruebas:** Limpia cualquier provider entre tests con `addTearDown(container.dispose)`.

#### Glosario del tema
- **`provider.select(...)`:** Selector de Riverpod que solo dispara reconstrucciones cuando el subvalor extraído cambia respecto al anterior.
- **`ProviderContainer`:** Contenedor independiente de Riverpod para probar lógica de providers en Dart puro sin UI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/widgets/boton_agregar_sku.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/widgets
```

**Paso 2 — Escribe `aurora_app/lib/widgets/boton_agregar_sku.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../state/carrito_notifier.dart';

class BotonAgregarSku extends ConsumerWidget {
  final String sku;
  const BotonAgregarSku({super.key, required this.sku});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final qty = ref.watch(carritoProvider.select((m) => m[sku] ?? 0));
    return FilledButton.tonal(
      onPressed: () => ref.read(carritoProvider.notifier).agregar(sku),
      child: Text(qty == 0 ? 'Agregar' : 'En carrito: $qty'),
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

Nota la combinación perfecta: `ref.watch(...select(...))` en `build` y `ref.read(carritoProvider.notifier).agregar(sku)` dentro de `onPressed`.

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Crear un nuevo objeto/lista dentro de `.select((s) => s.where(...).toList())`: como una nueva `List` nunca es `==` a la anterior en Dart, reconstruiría siempre.

> **Si algo falla:**
> - **El botón no actualiza su contador:** Verifica que usaste `ref.watch` para `qty` (y no `ref.read`).

> **Dudas frecuentes:**
> - *¿Riverpod o BLoC?* Ambos son excelentes y dominan el mercado Flutter; los principios (estado inmutable, flujos unidireccionales, inyección testeable) son los mismos.

#### Ejercicio verificable 3
¿Qué método de Riverpod permite que un widget escuche únicamente la cantidad de un SKU específico dentro de `carritoProvider` sin redibujarse cuando cambian otros SKUs?

**Respuesta esperada:** select (carritoProvider.select((m) => m[sku] ?? 0))

</details>

> **Hacia dónde vamos:** Ya tienes listo *CarritoNotifier inmutable en Riverpod compartido entre Catálogo y Carrito con rebuilds mínimos* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 6: Networking y Dio](/curso/flutter/6) continuaremos sobre estos mismos archivos para avanzar a **Networking y APIs REST con Dio, JSON seguro y errores tipados**.
