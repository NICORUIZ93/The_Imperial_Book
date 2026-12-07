# Módulo 5: Gestión de estado escalable con ChangeNotifier y Riverpod

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Gestión de estado escalable con ChangeNotifier y Riverpod**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Por qué Riverpod: ProviderScope, ref.watch vs ref.read**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Gestión de estado escalable con ChangeNotifier y Riverpod**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Gestión de estado escalable con ChangeNotifier y Riverpod**.

**Ficha conceptual (las 5 preguntas clave para Gestión de estado escalable con ChangeNotifier y Riverpod):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Gestión de estado escalable con ChangeNotifier y Riverpod** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Gestión de estado escalable con ChangeNotifier y Riverpod** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Gestión de estado escalable con ChangeNotifier y Riverpod** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Gestión de estado escalable con ChangeNotifier y Riverpod**. |


### Tema 1: Por qué Riverpod: ProviderScope, ref.watch vs ref.read · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- envolver la raíz de la app en `ProviderScope` sin depender de `BuildContext` para leer dependencias
- aplicar la regla de oro: `ref.watch` dentro de `build()` (se suscribe) y `ref.read` dentro de botones/callbacks (acción puntual)
- reemplazar `BuildContext` acoplados por providers seguros en compilación

**Problema real:** Un principiante llama a `ref.watch(...)` dentro de `onPressed` de un botón (causando reconstrucciones erráticas) o usa `ref.read(...)` dentro de `build()` (y la UI nunca se actualiza al cambiar el carrito).

**Modelo mental:** `ref.watch(carritoProvider)` es suscribirte a un canal de noticias (cada vez que cambia el carrito, `build` redibuja); `ref.read(carritoProvider.notifier)` es apretar un botón puntual (`agregar(sku)`).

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

#### Conceptos clave
- **`ProviderScope`:** Widget raíz de Riverpod que almacena el estado de todos los providers y permite sobrescribirlos limpiamente en tests.
- **`ref.watch` vs `ref.read`:** `watch` escucha cambios reactivamente en `build`; `read` lee o invoca una acción una sola vez en eventos como `onPressed`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Mutar `state[sku] = 2;` directamente en un `Notifier`: como la referencia del mapa no cambió, Riverpod NO notifica a los widgets y la pantalla no se actualiza.

**Si algo falla:**
- **`No ProviderScope found`:** Envuelve `AuroraApp` en `runApp(const ProviderScope(child: AuroraApp()))` en `lib/main.dart`.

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

**Problema real:** Una pantalla olvida manejar el caso de error de red y se queda mostrando un círculo de carga infinito cuando el usuario pierde señal.

**Modelo mental:** `AsyncValue<T>` es una bandeja con 3 compartimentos obligatorios: `loading` (spinner), `error` (mensaje + botón Reintentar) y `data` (tu lista lista para dibujar).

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

#### Conceptos clave
- **`AsyncValue<T>`:** Tipo sellado de Riverpod que representa los tres estados posibles de una operación asíncrona: carga, datos o error.
- **`ref.invalidate`:** Método de Riverpod que descarta el estado en caché de un provider y vuelve a ejecutarlo (ideal para pull-to-refresh).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Olvidar ofrecer un botón de reintento (`onPressed: () => ref.invalidate(catalogoAsyncProvider)`) dentro de la rama `error:` de `.when(...)`.

**Si algo falla:**
- **El spinner parpadea al refrescar:** Usa `skipLoadingOnRefresh: true` o lee `valueOrNull` para mantener los datos previos visibles mientras recarga en segundo plano.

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

**Problema real:** Una lista de 100 productos se vuelve lenta al pulsar `+` porque cada clic reconstruye toda la pantalla entera.

**Modelo mental:** `ref.watch(carritoProvider.select((m) => m[sku] ?? 0))` suscribe cada tarjeta únicamente a SU propio renglón del carrito: si cambia `CAF-001`, las otras 49 tarjetas ni se enteran.

#### Cómo funciona

```mermaid
flowchart LR
  Car["carritoProvider cambia CAF-001"] -->|"select(m => m['CAF-001'])"| T1["Tarjeta CAF-001: se redibuja"]
  Car -.->|"select(m => m['TAZ-002']) igual"| T2["Tarjeta TAZ-002: 0 rebuilds"]
```

1. **Aplicar `.select(...)` en widgets de lista:** Filtra el valor primitivo o subobjeto exacto que el widget necesita.
2. **Probar lógica con `ProviderContainer`:** Permite testear `CarritoNotifier` en 2 ms con `dart test` sin `WidgetTester`.
3. **Recordar `container.dispose()` en pruebas:** Limpia cualquier provider entre tests con `addTearDown(container.dispose)`.

#### Conceptos clave
- **`provider.select(...)`:** Selector de Riverpod que solo dispara reconstrucciones cuando el subvalor extraído cambia respecto al anterior.
- **`ProviderContainer`:** Contenedor independiente de Riverpod para probar lógica de providers en Dart puro sin UI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

**Trampa común:** Crear un nuevo objeto/lista dentro de `.select((s) => s.where(...).toList())`: como una nueva `List` nunca es `==` a la anterior en Dart, reconstruiría siempre.

**Si algo falla:**
- **El botón no actualiza su contador:** Verifica que usaste `ref.watch` para `qty` (y no `ref.read`).

#### Ejercicio verificable 3
¿Qué método de Riverpod permite que un widget escuche únicamente la cantidad de un SKU específico dentro de `carritoProvider` sin redibujarse cuando cambian otros SKUs?

**Respuesta esperada:** select (carritoProvider.select((m) => m[sku] ?? 0))

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Por qué Riverpod: ProviderScope, ref.watch vs ref.read**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Gestión de estado escalable con ChangeNotifier y Riverpod** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se modifica una lista dentro de un widget sin envolver el cambio en `setState()` (o estado reactivo), dejando la interfaz congelada.

#### Procedimiento recomendado antes de programar (Gestión de estado escalable con ChangeNotifier y Riverpod)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Gestión de estado escalable con ChangeNotifier y Riverpod** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Gestión de estado escalable con ChangeNotifier y Riverpod** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Gestión de estado escalable con ChangeNotifier y Riverpod** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Gestión de estado escalable con ChangeNotifier y Riverpod** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Gestión de estado escalable con ChangeNotifier y Riverpod** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Gestión de estado escalable con ChangeNotifier y Riverpod** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/flutter/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/flutter/6).
