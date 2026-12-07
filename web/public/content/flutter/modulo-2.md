# Módulo 2: Widgets y Layout responsive: restricciones, Row/Column y ListView

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Widgets y Layout responsive: restricciones, Row/Column y ListView**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **La regla de oro del layout: Constraints go down, Sizes go up**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Widgets y Layout responsive: restricciones, Row/Column y ListView**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Widgets y Layout responsive: restricciones, Row/Column y ListView**.

**Ficha conceptual (las 5 preguntas clave para Widgets y Layout responsive: restricciones, Row/Column y ListView):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Widgets y Layout responsive: restricciones, Row/Column y ListView** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Widgets y Layout responsive: restricciones, Row/Column y ListView** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Widgets y Layout responsive: restricciones, Row/Column y ListView** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Widgets y Layout responsive: restricciones, Row/Column y ListView**. |


### Tema 1: La regla de oro del layout: Constraints go down, Sizes go up · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- explicar por qué un `Container(width: 100)` a veces ignora su tamaño (cuando su padre le impone restricciones estrictas)
- evitar el famoso error `A RenderFlex overflowed by XX pixels` usando `Expanded` y `Flexible` dentro de `Row`/`Column`
- diagnosticar tamaños reales en el inspector de Flutter

**Problema real:** Colocas un texto largo dentro de un `Row` junto a un precio; en teléfonos pequeños aparece la franja amarilla y negra `BOTTOM/RIGHT OVERFLOWED BY 42 PIXELS`.

#### Cómo funciona

```mermaid
flowchart TD
  P["Padre (ej. pantalla 390px)"] -->|"1. Constraints go down (0..390px)"| C["Hijo (Row / Card)"]
  C -->|"2. Size goes up (elige 358 x 72px)"| P
  P -->|"3. Padre coloca al hijo en (x, y)"| Pos["Dibujado sin overflow"]
```

1. **Envolver textos variables en `Expanded` dentro de `Row`:** Impide que nombres largos empujen al precio fuera de la pantalla.
2. **Usar `SizedBox` para espaciado:** `const SizedBox(width: 12)` es más ligero y explícito que un `Container` vacío.
3. **Evitar `ListView` sin límite dentro de `Column`:** Si pones un `ListView` dentro de una `Column`, envuélvelo en `Expanded` para darle altura finita.

#### Conceptos clave
- **`BoxConstraints`:** Rango de `minWidth`, `maxWidth`, `minHeight` y `maxHeight` que un widget padre impone a su hijo.
- **`Expanded`:** Widget que indica a un hijo de `Row` o `Column` ocupar todo el espacio disponible restante en el eje principal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/widgets
```

**Paso 2 — Escribe `aurora_app/lib/widgets/tarjeta_producto.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';

class TarjetaProducto extends StatelessWidget {
  final String nombre;
  final String sku;
  final int precioCentavos;
  const TarjetaProducto({super.key, required this.nombre, required this.sku, required this.precioCentavos});

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Row(
          children: [
            const CircleAvatar(child: Icon(Icons.coffee)),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(nombre, maxLines: 1, overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.titleMedium),
                  Text(sku, style: Theme.of(context).textTheme.bodySmall),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Text('\$${(precioCentavos / 100).toStringAsFixed(2)}',
                style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold)),
          ],
        ),
      ),
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

Combinar `Expanded` + `maxLines: 1` + `TextOverflow.ellipsis` garantiza que incluso un nombre de 80 caracteres jamás produzca overflow en pantallas angostas.

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Poner un `ListView` directamente como hijo de `Column` sin `Expanded`: lanza `Vertical viewport was given unbounded height`.

**Si algo falla:**
- **Franja amarilla/negra en un `Row`:** Envuelve el hijo flexible (generalmente el `Text` o `Column` del medio) en `Expanded`.

#### Ejercicio verificable 1
¿Cuál es la regla fundamental de layout de Flutter sobre restricciones, tamaños y posiciones?

**Respuesta esperada:** Las restricciones bajan (constraints go down), los tamaños suben (sizes go up) y el padre posiciona al hijo

</details>

### Tema 2: Listas de alto rendimiento con ListView.builder (render perezoso) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- construir listas largas con `ListView.builder` creando únicamente los elementos visibles en pantalla
- evitar `Column` dentro de `SingleChildScrollView` para catálogos de cientos de productos
- añadir separadores o cabeceras limpias sin afectar los 60 fps

**Problema real:** El catálogo crece a 500 productos construidos dentro de un `SingleChildScrollView -> Column` y la app empieza a dar tirones al abrir la pantalla.

#### Cómo funciona

```mermaid
flowchart LR
  Data["List<Producto> (500 ítems)"] --> LV["ListView.builder (itemCount: 500)"]
  LV -->|"Construye solo índices visibles 0..9"| Screen["60 fps constantes"]
```

1. **Pasar `itemCount` y `itemBuilder`:** `ListView.builder(itemCount: productos.length, itemBuilder: (ctx, i) => ...)`
2. **Evitar `shrinkWrap: true` en listas largas:** `shrinkWrap: true` obliga a medir todos los ítems de golpe anulando el render perezoso.
3. **Usar `CustomScrollView` + `SliverList` si combinas cabecera y lista:** Mantiene 100 % render perezoso en pantallas complejas.

#### Conceptos clave
- **`shrinkWrap: true`:** Opción costosa que fuerza a calcular la altura total de todos los ítems; evitarla en listas grandes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/pages
```

**Paso 2 — Escribe `aurora_app/lib/pages/catalogo_lista_page.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';
import '../widgets/tarjeta_producto.dart';

class CatalogoListaPage extends StatelessWidget {
  const CatalogoListaPage({super.key});

  static const _items = [
    ('CAF-001', 'Café Aurora 500g', 1490),
    ('TAZ-002', 'Taza Cerámica Mate', 2990),
    ('MOL-003', 'Molinillo Manual Acero', 8990),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Catálogo Aurora')),
      body: ListView.builder(
        itemCount: _items.length,
        itemBuilder: (context, index) {
          final (sku, nombre, precio) = _items[index];
          return TarjetaProducto(sku: sku, nombre: nombre, precioCentavos: precio);
        },
      ),
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

Usamos un *Record* de Dart 3 (`final (sku, nombre, precio) = _items[index];`) para desestructurar cada producto y pasarlo limpio a `TarjetaProducto`.

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Anidar un `ListView.builder(shrinkWrap: true)` dentro de otro `ListView`: destruye el rendimiento porque instancia todos los hijos de golpe.

**Si algo falla:**
- **Error `RangeError (index)`:** Revisa que `itemCount` coincide exactamente con `lista.length`.

#### Ejercicio verificable 2
¿Por qué `ListView.builder` rinde mucho mejor que `SingleChildScrollView` + `Column` en un catálogo de 500 productos?

**Respuesta esperada:** Porque construye de forma perezosa solo los widgets visibles en pantalla en lugar de instanciar los 500 de golpe

</details>

### Tema 3: Diseño adaptativo con LayoutBuilder (móvil vs tablet/web) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir entre `LayoutBuilder` (ancho disponible del componente) y `MediaQuery` (tamaño total de ventana)
- cambiar automáticamente de 1 columna en teléfono a cuadrícula de 2–3 columnas en tablet o escritorio
- reutilizar los mismos widgets de negocio sin duplicar pantallas

**Problema real:** En tablet y web las tarjetas de producto se estiran a 1,200 píxeles de ancho quedando desproporcionadas y vacías.

#### Cómo funciona

```mermaid
flowchart LR
  LB["LayoutBuilder(constraints.maxWidth)"] -->|"maxWidth < 600"| Mob["ListView (1 columna móvil)"]
  LB -->|"maxWidth >= 600"| Tab["GridView (2-3 columnas tablet/web)"]
```

1. **Medir con `LayoutBuilder`:** Es más componible que `MediaQuery.sizeOf(context)` porque funciona incluso dentro de paneles laterales divididos.
2. **Definir puntos de quiebre (*breakpoints*) claros:** Compacto `< 600`, Mediano `600..840`, Expandido `>= 840` (guía Material 3).
3. **Probar redimensionando la ventana:** En web o desktop arrastra el borde de la ventana para ver el salto fluido sin errores de overflow.

#### Conceptos clave
- **`LayoutBuilder`:** Widget constructor que entrega las `BoxConstraints` reales de su padre para construir layouts adaptativos.
- **Breakpoint:** Ancho umbral (ej. `600 px`) a partir del cual cambia la disposición visual de columnas o navegación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/widgets
```

**Paso 2 — Escribe `aurora_app/lib/widgets/catalogo_responsive.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';

class CatalogoResponsive extends StatelessWidget {
  final int itemCount;
  final IndexedWidgetBuilder itemBuilder;
  const CatalogoResponsive({super.key, required this.itemCount, required this.itemBuilder});

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        if (constraints.maxWidth < 600) {
          return ListView.builder(itemCount: itemCount, itemBuilder: itemBuilder);
        }
        final columnas = constraints.maxWidth >= 960 ? 3 : 2;
        return GridView.builder(
          padding: const EdgeInsets.all(12),
          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: columnas,
            childAspectRatio: 3.2,
          ),
          itemCount: itemCount,
          itemBuilder: itemBuilder,
        );
      },
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

El mismo `itemBuilder` alimenta tanto `ListView.builder` en móvil (`< 600 px`) como `GridView.builder` de 2 o 3 columnas en tablet y escritorio.

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

**Trampa común:** Llamar a `MediaQuery.of(context).size` cuando solo necesitas el ancho: suscribe el widget a cambios de teclado o densidad; usa `MediaQuery.sizeOf(context)` o `LayoutBuilder`.

**Si algo falla:**
- **Las tarjetas en `GridView` se ven cortadas verticalmente:** Ajusta `childAspectRatio` o usa `mainAxisExtent: 92` para fijar una altura cómoda en píxeles.

#### Ejercicio verificable 3
¿Por qué suele preferirse `LayoutBuilder` frente a `MediaQuery.of(context).size` para decidir columnas dentro de un componente reutilizable?

**Respuesta esperada:** Porque LayoutBuilder mide el espacio real asignado al componente por su padre y no reconstruye por cambios globales irrelevantes

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **La regla de oro del layout: Constraints go down, Sizes go up**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Widgets y Layout responsive: restricciones, Row/Column y ListView** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se modifica una lista dentro de un widget sin envolver el cambio en `setState()` (o estado reactivo), dejando la interfaz congelada.

#### Procedimiento recomendado antes de programar (Widgets y Layout responsive: restricciones, Row/Column y ListView)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Widgets y Layout responsive: restricciones, Row/Column y ListView** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Widgets y Layout responsive: restricciones, Row/Column y ListView** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Widgets y Layout responsive: restricciones, Row/Column y ListView** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Widgets y Layout responsive: restricciones, Row/Column y ListView** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Widgets y Layout responsive: restricciones, Row/Column y ListView** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Widgets y Layout responsive: restricciones, Row/Column y ListView** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/flutter/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/flutter/3).
