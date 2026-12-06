# Módulo 2: Widgets y Layout responsive: restricciones, Row/Column y ListView

> **De dónde venimos:** En el [Módulo 1: POO, async y primera pantalla](/curso/flutter/1) dejaste listo en `~/labs/flutter/aurora-app`: *Proyecto aurora_app creado con flutter create mostrando el catálogo inicial en MaterialApp y Scaffold*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Widgets y Layout responsive: restricciones, Row/Column y ListView**.

## Aprende construyendo

### Tema 1: La regla de oro del layout: Constraints go down, Sizes go up · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- explicar por qué un `Container(width: 100)` a veces ignora su tamaño (cuando su padre le impone restricciones estrictas)
- evitar el famoso error `A RenderFlex overflowed by XX pixels` usando `Expanded` y `Flexible` dentro de `Row`/`Column`
- diagnosticar tamaños reales en el inspector de Flutter

> **Antes de empezar:** En Flutter un widget **no decide su tamaño solo**: recibe restricciones mínimas y máximas (`BoxConstraints`) de su padre, elige un tamaño dentro de esos límites y el padre decide su posición.

> **Problema real:** Colocas un texto largo dentro de un `Row` junto a un precio; en teléfonos pequeños aparece la franja amarilla y negra `BOTTOM/RIGHT OVERFLOWED BY 42 PIXELS`.

> **En palabras sencillas:** La regla en una frase: **«Las restricciones bajan, los tamaños suben, el padre posiciona»**. En un `Row`, envolver el texto largo en `Expanded` le dice «toma exactamente el espacio restante y salta de línea si hace falta».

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

#### Glosario del tema
- **`BoxConstraints`:** Rango de `minWidth`, `maxWidth`, `minHeight` y `maxHeight` que un widget padre impone a su hijo.
- **`Expanded`:** Widget que indica a un hijo de `Row` o `Column` ocupar todo el espacio disponible restante en el eje principal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/widgets/tarjeta_producto.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter analyze`.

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
            Text('$${(precioCentavos / 100).toStringAsFixed(2)}',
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

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Poner un `ListView` directamente como hijo de `Column` sin `Expanded`: lanza `Vertical viewport was given unbounded height`.

> **Si algo falla:**
> - **Franja amarilla/negra en un `Row`:** Envuelve el hijo flexible (generalmente el `Text` o `Column` del medio) en `Expanded`.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre `Expanded` y `Flexible`?* `Expanded` obliga al hijo a ocupar TODO el espacio restante (`FlexFit.tight`); `Flexible` le permite ocupar como máximo ese espacio pero puede ser más pequeño.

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

> **Antes de empezar:** `ListView(children: [...])` instancia TODOS los widgets de la lista de golpe; si tienes 1,000 productos, congela el arranque. **`ListView.builder`** construye solo los ~10 ítems visibles.

> **Problema real:** El catálogo crece a 500 productos construidos dentro de un `SingleChildScrollView -> Column` y la app empieza a dar tirones al abrir la pantalla.

> **En palabras sencillas:** `ListView.builder` es una ventana deslizante: aunque el catálogo tenga 10,000 artículos, Flutter solo mantiene en memoria los 10 que caben en tu pantalla y recicla el resto conforme haces scroll.

#### Cómo funciona

```mermaid
flowchart LR
  Data["List<Producto> (500 ítems)"] --> LV["ListView.builder (itemCount: 500)"]
  LV -->|"Construye solo índices visibles 0..9"| Screen["60 fps constantes"]
```

1. **Pasar `itemCount` y `itemBuilder`:** `ListView.builder(itemCount: productos.length, itemBuilder: (ctx, i) => ...)`
2. **Evitar `shrinkWrap: true` en listas largas:** `shrinkWrap: true` obliga a medir todos los ítems de golpe anulando el render perezoso.
3. **Usar `CustomScrollView` + `SliverList` si combinas cabecera y lista:** Mantiene 100 % render perezoso en pantallas complejas.

#### Glosario del tema
- **Render perezoso (*lazy building*):** Construcción bajo demanda de únicamente los widgets visibles dentro del viewport de scroll.
- **`shrinkWrap: true`:** Opción costosa que fuerza a calcular la altura total de todos los ítems; evitarla en listas grandes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/pages/catalogo_lista_page.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter analyze`.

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

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Anidar un `ListView.builder(shrinkWrap: true)` dentro de otro `ListView`: destruye el rendimiento porque instancia todos los hijos de golpe.

> **Si algo falla:**
> - **Error `RangeError (index)`:** Revisa que `itemCount` coincide exactamente con `lista.length`.

> **Dudas frecuentes:**
> - *¿Cómo pongo divisores entre ítems?* Usa `ListView.separated` pasando `separatorBuilder: (_, __) => const Divider(height: 1)`.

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

> **Antes de empezar:** Flutter corre en teléfonos, tablets, web y escritorio. Usar `LayoutBuilder` te permite adaptar cada sección al espacio exacto que recibe de su padre.

> **Problema real:** En tablet y web las tarjetas de producto se estiran a 1,200 píxeles de ancho quedando desproporcionadas y vacías.

> **En palabras sencillas:** `LayoutBuilder` mide la caja exacta donde vive tu widget (`constraints.maxWidth`): si mide `< 600 px` dibuja lista vertical (`ListView`); si mide `>= 600 px` dibuja cuadrícula (`GridView`).

#### Cómo funciona

```mermaid
flowchart LR
  LB["LayoutBuilder(constraints.maxWidth)"] -->|"maxWidth < 600"| Mob["ListView (1 columna móvil)"]
  LB -->|"maxWidth >= 600"| Tab["GridView (2-3 columnas tablet/web)"]
```

1. **Medir con `LayoutBuilder`:** Es más componible que `MediaQuery.sizeOf(context)` porque funciona incluso dentro de paneles laterales divididos.
2. **Definir puntos de quiebre (*breakpoints*) claros:** Compacto `< 600`, Mediano `600..840`, Expandido `>= 840` (guía Material 3).
3. **Probar redimensionando la ventana:** En web o desktop arrastra el borde de la ventana para ver el salto fluido sin errores de overflow.

#### Glosario del tema
- **`LayoutBuilder`:** Widget constructor que entrega las `BoxConstraints` reales de su padre para construir layouts adaptativos.
- **Breakpoint:** Ancho umbral (ej. `600 px`) a partir del cual cambia la disposición visual de columnas o navegación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/widgets/catalogo_responsive.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter analyze`.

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

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Llamar a `MediaQuery.of(context).size` cuando solo necesitas el ancho: suscribe el widget a cambios de teclado o densidad; usa `MediaQuery.sizeOf(context)` o `LayoutBuilder`.

> **Si algo falla:**
> - **Las tarjetas en `GridView` se ven cortadas verticalmente:** Ajusta `childAspectRatio` o usa `mainAxisExtent: 92` para fijar una altura cómoda en píxeles.

> **Dudas frecuentes:**
> - *¿Cómo sé qué ancho tiene mi dispositivo de prueba?* Imprime o revisa `constraints.maxWidth` en Flutter DevTools.

#### Ejercicio verificable 3
¿Por qué suele preferirse `LayoutBuilder` frente a `MediaQuery.of(context).size` para decidir columnas dentro de un componente reutilizable?

**Respuesta esperada:** Porque LayoutBuilder mide el espacio real asignado al componente por su padre y no reconstruye por cambios globales irrelevantes

</details>

> **Hacia dónde vamos:** Ya tienes listo *Pantalla de catálogo responsive en aurora_app sin overflows con tarjetas adaptativas en móvil y tablet* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 3: Estado local y formularios](/curso/flutter/3) continuaremos sobre estos mismos archivos para avanzar a **Estado local e interacción: StatefulWidget, setState y formularios**.
