# Módulo 2: Lambdas, Streams y Optional

Escribes transformaciones de datos declarativas: lambdas, interfaces funcionales, tuberías `Stream` y `Optional` para la ausencia de valor. Cierra con el **Taller 3**: el reporte de ventas por categoría.

## Aprende construyendo

### Tema 1: Lambdas e interfaces funcionales: Predicate, Function, Consumer y Supplier · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir expresiones lambda concisas para implementar interfaces funcionales
- identificar las cuatro interfaces funcionales base de `java.util.function`
- reemplazar clases anónimas verbosas por lambdas y referencias a métodos (`::`)

**Problema real:** Escribir una clase nueva de 15 líneas solo para filtrar productos activos o formatear un precio llena el proyecto de ruido innecesario.

**Modelo mental:** Las 4 interfaces estándar cubren casi cualquier pieza lógica: `Predicate<T>` pregunta sí/no (`T -> boolean`), `Function<T,R>` transforma (`T -> R`), `Consumer<T>` ejecuta una acción (`T -> void`) y `Supplier<T>` produce un valor (`() -> T`).

#### Cómo funciona

```mermaid
flowchart LR
  S["Supplier: () -> T"] --> P["Predicate: T -> boolean"]
  P --> F["Function: T -> R"]
  F --> C["Consumer: R -> void"]
```

1. **Elegir la forma correcta:** Validar -> `Predicate`; convertir -> `Function`; imprimir/guardar -> `Consumer`; generar bajo demanda -> `Supplier`.
2. **Escribir la lambda:** `Predicate<Long> esCaro = precio -> precio >= 5000L;` compila al mismo bytecode que una clase anónima pero más ligero.
3. **Simplificar con `::`:** Cuando la lambda solo reenvía a un método existente, `System.out::println` reemplaza a `x -> System.out.println(x)`.

#### Conceptos clave
- **Interfaz funcional (`@FunctionalInterface`):** Interfaz con exactamente un método abstracto, apta para expresiones lambda.
- **Referencia a método (`::`):** Atajo sintáctico para pasar un método existente como implementación de una interfaz funcional.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `CuatroFormasFuncionales.java` para ver las 4 interfaces funcionales trabajando juntas sobre pedidos:

```java
import java.util.function.*;

public class CuatroFormasFuncionales {
    public static void main(String[] args) {
        Supplier<Long> precioBase = () -> 14900L;
        Predicate<Long> calificaDescuento = monto -> monto >= 10000L;
        Function<Long, String> formatear = monto -> String.format("USD %.2f", monto / 100.0);
        Consumer<String> mostrar = System.out::println;

        long monto = precioBase.get();
        if (calificaDescuento.test(monto)) {
            monto = monto - (monto * 10) / 100;
        }
        mostrar.accept("Total a pagar: " + formatear.apply(monto));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac CuatroFormasFuncionales.java && java CuatroFormasFuncionales
```

Cada interfaz tiene su verbo propio: `Supplier.get()`, `Predicate.test()`, `Function.apply()` y `Consumer.accept()`.

**Salida esperada:**
```text
Total a pagar: USD 134.10
```

> **Trampa común:** Intentar modificar una variable local no `final` dentro de una lambda: Java exige que las variables locales capturadas sean *efectivamente finales*.

**Si algo falla:**
- **`local variables referenced from a lambda expression must be final or effectively final`:** No reasignes esa variable local fuera o dentro de la lambda; usa un parámetro o un retorno.

#### Ejercicio verificable 2
¿Qué interfaz funcional de `java.util.function` recibe un valor `T` y devuelve `boolean`?

**Respuesta esperada:** Predicate

</details>

### Tema 2: Composición funcional con and, negate y andThen · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- encadenar validaciones limpias con `Predicate.and()`, `or()` y `negate()`
- componer transformaciones paso a paso con `Function.andThen()` y `compose()`
- construir reglas de negocio declarativas sin anidamientos profundos

**Problema real:** Un validador mezcla cinco condiciones de fraude y negocio en un único bloque `if` críptico imposible de reutilizar en otros servicios.

**Modelo mental:** Componer funciones es ensamblar piezas de LEGO: creas piezas atómicas (`tieneStock`, `montoValido`, `aplicarIva`, `formatear`) y las conectas en línea sin duplicar lógica.

#### Cómo funciona

```mermaid
flowchart LR
  P1["montoPositivo"] -->|"and"| P2["dentroDeLimite"]
  F1["aplicarDescuento"] -->|"andThen"| F2["aplicarIva"]
```

1. **Combinar predicados:** `Predicate<Long> valido = montoPositivo.and(dentroDeLimite);` lee casi como español natural.
2. **Encadenar transformaciones:** `f1.andThen(f2)` ejecuta primero `f1` y pasa su resultado a `f2`.
3. **Evitar efectos secundarios:** Mantén tus funciones puras (misma entrada -> misma salida) para probarlas en milisegundos.

#### Conceptos clave
- **`andThen`:** Método de `Function` que crea una función nueva aplicando primero la función actual y luego la pasada como argumento.
- **Función pura:** Función que no modifica estado externo y siempre devuelve el mismo resultado para las mismas entradas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `ComposicionReglas.java` para combinar validadores y cálculos de precio en una tubería declarativa:

```java
import java.util.function.Function;
import java.util.function.Predicate;

public class ComposicionReglas {
    public static void main(String[] args) {
        Predicate<Long> montoPositivo = m -> m > 0;
        Predicate<Long> bajoTopeFraude = m -> m <= 500_000L;
        Predicate<Long> pedidoValido = montoPositivo.and(bajoTopeFraude);

        Function<Long, Long> descuento10 = m -> m - (m * 10) / 100;
        Function<Long, Long> sumarIva19 = m -> m + (m * 19) / 100;
        Function<Long, String> aTexto = m -> String.format("$%.2f", m / 100.0);

        Function<Long, String> pipelinePrecio = descuento10.andThen(sumarIva19).andThen(aTexto);

        long entrada = 20_000L; // 200.00
        if (pedidoValido.test(entrada)) {
            System.out.println("Pedido aprobado -> " + pipelinePrecio.apply(entrada));
        }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac ComposicionReglas.java && java ComposicionReglas
```

El flujo se lee de izquierda a derecha: `20000` -> menos 10 % (`18000`) -> más 19 % IVA (`21420`) -> `"$214.20"`.

**Salida esperada:**
```text
Pedido aprobado -> $214.20
```

**Trampa común:** Confundir `f1.andThen(f2)` (primero `f1`, luego `f2`) con `f1.compose(f2)` (primero `f2`, luego `f1`).

**Si algo falla:**
- **Número distinto al esperado:** Recuerda que la división entera trunca decimales; comprueba cada paso por separado si cambias montos.

#### Ejercicio verificable 3
En `f1.andThen(f2).apply(x)`, ¿qué función se ejecuta primero sobre `x`?

**Respuesta esperada:** f1

</details>

#### Detecta el error
Un método llama `optionalUsuario.get().getEmail()` sin verificar `isPresent()` ni usar `orElseThrow()`. ¿Qué excepción rompe la petición cuando no existe el registro?

### Tema 3: Tuberías Stream: filter, map, sorted y toList · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- encadenar operaciones intermedias perezosas (`filter`, `map`, `sorted`) y una operación terminal (`toList`, `sum`)
- entender que un `Stream` no modifica la colección original y solo se puede consumir una vez
- elegir entre bucle `for` y `Stream` según claridad y legibilidad

**Problema real:** Un código imperativo usa tres listas temporales y cuatro bucles `for` anidados solo para filtrar pedidos pagados, ordenarlos y extraer sus SKUs.

**Modelo mental:** Imagina una línea de ensamblaje: `filter` descarta piezas defectuosas, `map` pinta cada pieza, `sorted` las ordena y `toList()` las empaca en la caja final. Sin `toList()`, la cinta ni siquiera se enciende.

#### Cómo funciona

```mermaid
flowchart LR
  List["List<Venta>"] -->|"filter(pagada)"| F["Solo pagadas"]
  F -->|"map(Venta::sku)"| M["Strings SKU"]
  M -->|"distinct().sorted()"| S["Ordenados únicos"]
  S -->|"toList()"| Out["List<String> final"]
```

1. **Abrir el flujo:** `ventas.stream()` crea una vista de lectura sin tocar `ventas`.
2. **Encadenar pasos perezosos:** `filter`, `map`, `distinct` y `sorted` solo describen la tubería.
3. **Disparar con terminal:** `toList()` (Java 16+) devuelve una lista inmutable con el resultado.

#### Conceptos clave
- **Operación terminal:** Paso final que consume el Stream y produce un resultado (`toList`, `count`, `reduce`, `collect`).

[Laboratorio visual interactivo: List, Set y Map por dentro](/visuals/temas/java/modulo-2-colecciones.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `PipelineVentas.java` en `~/labs/java/tienda-aurora` para transformar y resumir ventas con Streams:

```java
import java.util.List;

record Venta(String sku, String categoria, boolean pagada, long montoCentavos) {}

public class PipelineVentas {
    public static void main(String[] args) {
        List<Venta> ventas = List.of(
            new Venta("CAF-001", "Bebidas", true, 1490L),
            new Venta("TAZ-002", "Hogar", false, 2990L),
            new Venta("MOL-003", "Equipos", true, 8990L),
            new Venta("CAF-001", "Bebidas", true, 1490L)
        );

        List<String> skusPagados = ventas.stream()
            .filter(Venta::pagada)
            .map(Venta::sku)
            .distinct()
            .sorted()
            .toList();

        long totalPagado = ventas.stream()
            .filter(Venta::pagada)
            .mapToLong(Venta::montoCentavos)
            .sum();

        System.out.println("SKUs pagados únicos: " + skusPagados);
        System.out.printf("Total pagado: %.2f%n", totalPagado / 100.0);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac PipelineVentas.java && java PipelineVentas
```

`mapToLong` evita envolver cada `long` en un objeto `Long` y habilita `.sum()` directo. La lista `ventas` original permanece intacta.

**Salida esperada:**
```text
SKUs pagados únicos: [CAF-001, MOL-003]
Total pagado: 119.70
```

> **Trampa común:** Guardar un `Stream` en una variable e intentar recorrerlo dos veces: el segundo uso lanza `IllegalStateException: stream has already been operated upon or closed`.

**Si algo falla:**
- **El Stream no imprime nada:** Te faltó una operación terminal (`toList()`, `forEach(...)`, `sum()`).

#### Ejercicio verificable 1
¿Qué ocurre si intentas reutilizar el mismo objeto `Stream` después de ejecutar una operación terminal como `toList()`?

**Respuesta esperada:** Lanza IllegalStateException porque un Stream solo puede consumirse una vez

</details>

### Tema 4: Agrupaciones y reportes con Collectors.groupingBy y summarizingLong · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- agrupar colecciones por clave con `Collectors.groupingBy`
- combinar `groupingBy` con colectores derivados (`summingLong`, `counting`)
- evitar colisiones de claves con `Collectors.toMap` usando función de mezcla

**Problema real:** Calcular el total vendido por cada categoría a mano obliga a escribir `if (!mapa.containsKey(cat))` y mutar acumuladores propensos a errores.

**Modelo mental:** `groupingBy(Venta::categoria, summingLong(Venta::montoCentavos))` es el equivalente exacto en memoria de `SELECT categoria, SUM(monto) FROM ventas GROUP BY categoria`.

#### Cómo funciona

```mermaid
flowchart LR
  S["Stream<Venta>"] --> G["groupingBy(categoria)"]
  G -->|"Bebidas"| B1["summingLong -> 2980"]
  G -->|"Equipos"| B2["summingLong -> 8990"]
```

1. **Agrupar por propiedad:** Pasas el clasificador (`Venta::categoria`) como primer argumento de `groupingBy`.
2. **Reducir cada grupo:** Pasas `Collectors.summingLong(...)` o `Collectors.counting()` como colector secundario (*downstream*).
3. **Proteger `toMap`:** Cuando conviertas a mapa con `Collectors.toMap(k, v, Long::sum)` el tercer argumento resuelve claves repetidas sin lanzar excepción.

#### Conceptos clave
- **`Collectors.groupingBy`:** Colector que agrupa los elementos del Stream en un `Map` indexado por una función clasificadora.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `ReportesCollectors.java` para agrupar ventas por categoría en un reporte claro:

```java
import java.util.*;
import java.util.stream.Collectors;

record ItemVenta(String categoria, long montoCentavos) {}

public class ReportesCollectors {
    public static void main(String[] args) {
        List<ItemVenta> items = List.of(
            new ItemVenta("Bebidas", 1490L),
            new ItemVenta("Equipos", 8990L),
            new ItemVenta("Bebidas", 2100L),
            new ItemVenta("Hogar", 3200L)
        );

        Map<String, Long> totalPorCategoria = items.stream()
            .collect(Collectors.groupingBy(
                ItemVenta::categoria,
                TreeMap::new,
                Collectors.summingLong(ItemVenta::montoCentavos)
            ));

        totalPorCategoria.forEach((cat, total) ->
            System.out.printf("%-8s -> %.2f%n", cat, total / 100.0));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac ReportesCollectors.java && java ReportesCollectors
```

Pasar `TreeMap::new` como fábrica de mapa ordena automáticamente las categorías alfabéticamente (`Bebidas`, `Equipos`, `Hogar`) haciendo la salida 100 % determinista.

**Salida esperada:**
```text
Bebidas  -> 35.90
Equipos  -> 89.90
Hogar    -> 32.00
```

> **Trampa común:** Usar `Collectors.toMap(k, v)` sin función de fusión cuando existen dos elementos con la misma clave: lanza `IllegalStateException: Duplicate key`.

**Si algo falla:**
- **Orden cambiante en cada ejecución:** `HashMap` no garantiza orden; usa `TreeMap::new` o `LinkedHashMap::new` cuando necesites orden fijo.

#### Ejercicio verificable 2
¿Qué tercer argumento evita que `Collectors.toMap` falle cuando aparecen dos claves iguales?

**Respuesta esperada:** Una función de fusión (merge function) como Long::sum o (a, b) -> b

</details>

### Tema 5: Optional sin abusos: ausencia explícita en retornos · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- devolver `Optional<T>` cuando una búsqueda puede legítimamente no encontrar resultado
- transformar y dar valores por defecto con `map`, `orElse` y `orElseGet`
- evitar los antipatrones `Optional.get()` sin chequeo y `Optional` como campo o parámetro

**Problema real:** Un método `buscarPorSku` devuelve `null`; quien lo llama olvida escribir `if (p != null)` y el programa falla con `NullPointerException` en producción.

**Modelo mental:** `Optional` es un sobre sellado con la advertencia «puede venir vacío»: te fuerza a usar `orElse`, `orElseThrow` o `map` antes de leer el contenido.

#### Cómo funciona

```mermaid
flowchart LR
  Find["buscarCupon(codigo)"] --> Opt{"Optional<Integer>"}
  Opt -->|"Presente"| Map["map(pct -> monto * pct / 100)"]
  Opt -->|"Vacío"| Def["orElse(0L)"]
```

1. **Retornar `Optional.ofNullable(...)`:** Convierte cualquier consulta a mapa en una ausencia explícita segura.
2. **Transformar con `map`:** Si el `Optional` está vacío, `map` no hace nada y propaga el vacío limpiamente.
3. **Diferenciar `orElse` vs `orElseGet`:** `orElse(valor)` evalúa su argumento SIEMPRE; `orElseGet(() -> calcular())` solo ejecuta la lambda si realmente está vacío.

#### Conceptos clave
- **`Optional<T>`:** Contenedor diseñado exclusivamente para tipos de retorno que pueden carecer de valor.
- **`orElseGet`:** Método perezoso que solo ejecuta el `Supplier` cuando el `Optional` está vacío.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoOptional.java` para buscar cupones sin usar `null` ni `Optional.get()`:

```java
import java.util.*;

public class DemoOptional {
    private static final Map<String, Integer> CUPONES = Map.of("AURORA10", 10, "VIP20", 20);

    static Optional<Integer> buscarPorcentaje(String codigo) {
        if (codigo == null) return Optional.empty();
        return Optional.ofNullable(CUPONES.get(codigo.trim().toUpperCase()));
    }

    public static void main(String[] args) {
        long subtotal = 10000L;
        long descValido = buscarPorcentaje("aurora10")
            .map(pct -> (subtotal * pct) / 100)
            .orElse(0L);
        long descInexistente = buscarPorcentaje("NOEXISTE")
            .map(pct -> (subtotal * pct) / 100)
            .orElse(0L);

        System.out.println("Descuento cupón válido     : " + descValido);
        System.out.println("Descuento cupón inexistente: " + descInexistente);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoOptional.java && java DemoOptional
```

Nunca tocamos `null` ni invocamos `.get()`. Si el cupón existe se calcula el porcentaje en `.map(...)`; si no existe, `.orElse(0L)` entrega `0` de forma segura.

**Salida esperada:**
```text
Descuento cupón válido     : 1000
Descuento cupón inexistente: 0
```

**Trampa común:** Usar `opt.orElse(consultarBaseDeDatos())`: ejecuta la consulta a base de datos INCLUSO cuando `opt` ya tenía valor; usa `opt.orElseGet(() -> consultarBaseDeDatos())`.

**Si algo falla:**
- **`NoSuchElementException: No value present`:** Llamaste a `.get()` sobre un `Optional` vacío; reemplázalo por `orElse`, `orElseGet` o `orElseThrow(...)`.

#### Ejercicio verificable 3
¿Qué diferencia de ejecución hay entre `opt.orElse(calcular())` y `opt.orElseGet(() -> calcular())` cuando `opt` sí tiene valor?

**Respuesta esperada:** orElse ejecuta calcular() siempre; orElseGet no ejecuta la lambda si opt ya tiene valor

</details>

#### Detecta el error
Mientras recorres una `List<Pedido>` con `for (Pedido p : pedidos)` llamas `pedidos.remove(p)` y salta `ConcurrentModificationException`. ¿Cómo eliminas de forma segura?

## Taller 3: Reporte de ventas con Streams

> **Qué vas a construir:** un reporte que responde cinco preguntas del negocio sobre una lista de ventas: cuánto se vendió en una ciudad, cuánto por categoría, cuáles fueron las 3 mayores ventas, estadísticas generales y si un producto se vendió. Cada respuesta es **una sola tubería** de Stream.
> **Tiempo:** 45–60 min · **Probado con:** JDK 25. Las salidas de este taller son reales.

```mermaid
flowchart LR
  L["List&lt;Venta&gt;"] --> F["filter<br/>(Predicate)"] --> M["map / sorted / limit"] --> C["collect / sum / toList"]
```

### Paso 0. Los datos

Crea `ReporteVentas.java` en `~/labs/java/tienda-aurora`. Una `Venta` es un record con un método de cálculo. El `Parlante` tiene 0 unidades a propósito: es una venta anulada que el reporte debe ignorar.

```java
import java.util.Comparator;
import java.util.List;
import java.util.LongSummaryStatistics;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.stream.Collectors;

record Venta(String producto, String categoria, String ciudad, int unidades, long precioCentavos) {
    long total() {
        return unidades * precioCentavos;
    }
}

public class ReporteVentas {

    static final List<Venta> VENTAS = List.of(
            new Venta("Teclado", "Periféricos", "Bogotá", 3, 4500),
            new Venta("Mouse", "Periféricos", "Medellín", 10, 1990),
            new Venta("Monitor", "Pantallas", "Bogotá", 2, 89900),
            new Venta("Audífonos", "Audio", "Cali", 4, 12950),
            new Venta("Monitor", "Pantallas", "Cali", 1, 89900),
            new Venta("Parlante", "Audio", "Bogotá", 0, 25000),
            new Venta("Mouse", "Periféricos", "Bogotá", 6, 1990));

    public static void main(String[] args) {
        // Pasos 1 a 5
    }

    static String pesos(long c) {
        return String.format("$%d.%02d", c / 100, c % 100);
    }
}
```

Todos los fragmentos de los pasos 1 a 5 van dentro de `main`, en orden.

### Paso 1. Filtros reutilizables con Predicate

Un `Predicate<Venta>` es una condición guardada en una variable. `and` las combina sin escribir `&&` en cada tubería.

```java
        Predicate<Venta> conUnidades = v -> v.unidades() > 0;
        Predicate<Venta> enBogota = v -> v.ciudad().equals("Bogotá");

        long totalBogota = VENTAS.stream()
                .filter(conUnidades.and(enBogota))
                .mapToLong(Venta::total)
                .sum();
        System.out.println("1) Total vendido en Bogotá: " + pesos(totalBogota));
```

`Venta::total` es una **referencia a método**: equivale a `v -> v.total()`. `mapToLong` produce un `LongStream`, que ya trae `sum()`.

### Paso 2. Agrupar por categoría

```java
        Map<String, Long> porCategoria = VENTAS.stream()
                .filter(conUnidades)
                .collect(Collectors.groupingBy(Venta::categoria, TreeMap::new,
                        Collectors.summingLong(Venta::total)));
        System.out.println("2) Ventas por categoría:");
        porCategoria.forEach((cat, total) -> System.out.printf("   %-12s %s%n", cat, pesos(total)));
```

`groupingBy` recibe tres cosas: la **clave** de cada grupo, el **mapa** donde guardarlo (`TreeMap::new` para que salga ordenado) y **qué hacer** con los elementos de cada grupo (sumar sus totales).

### Paso 3. Las 3 mayores ventas

```java
        List<String> top3 = VENTAS.stream()
                .filter(conUnidades)
                .sorted(Comparator.comparingLong(Venta::total).reversed())
                .limit(3)
                .map(v -> v.producto() + " (" + v.ciudad() + ") " + pesos(v.total()))
                .toList();
        System.out.println("3) Top 3 ventas: " + top3);
```

El orden de las operaciones importa: primero `sorted`, después `limit`. Al revés tomarías las 3 primeras de la lista y luego las ordenarías.

### Paso 4. Estadísticas en una sola pasada

```java
        LongSummaryStatistics stats = VENTAS.stream()
                .filter(conUnidades)
                .collect(Collectors.summarizingLong(Venta::total));
        System.out.printf("4) %d ventas | mínima %s | máxima %s | promedio %s%n",
                stats.getCount(), pesos(stats.getMin()), pesos(stats.getMax()),
                pesos(Math.round(stats.getAverage())));
```

### Paso 5. Buscar sin devolver null

Agrega este método **fuera** de `main`, dentro de la clase:

```java
    static Optional<Venta> buscar(String producto) {
        return VENTAS.stream()
                .filter(v -> v.producto().equals(producto) && v.unidades() > 0)
                .findFirst();
    }
```

Y úsalo en `main`. `Optional` obliga a quien llama a decidir qué hacer si no hay resultado (`orElse`), en lugar de recibir un `null` que explota más adelante.

```java
        Function<String, String> resumen = producto -> buscar(producto)
                .map(v -> producto + " vendido en " + v.ciudad())
                .orElse(producto + ": sin ventas");
        System.out.println("5) " + resumen.apply("Audífonos"));
        System.out.println("   " + resumen.apply("Parlante"));
        System.out.println("   " + resumen.apply("Webcam"));
```

### Paso 6. Ejecuta el reporte

```bash
java ReporteVentas.java
```

**Salida real:**
```text
1) Total vendido en Bogotá: $2052.40
2) Ventas por categoría:
   Audio        $518.00
   Pantallas    $2697.00
   Periféricos  $453.40
3) Top 3 ventas: [Monitor (Bogotá) $1798.00, Monitor (Cali) $899.00, Audífonos (Cali) $518.00]
4) 6 ventas | mínima $119.40 | máxima $1798.00 | promedio $611.40
5) Audífonos vendido en Cali
   Parlante: sin ventas
   Webcam: sin ventas
```

**Comprueba a mano el punto 1:** Teclado `3 × 45.00 = 135.00`, Monitor `2 × 899.00 = 1798.00`, Mouse `6 × 19.90 = 119.40`. Suma: `2052.40`. El Parlante de Bogotá no cuenta porque tiene 0 unidades.

### Si algo falla

| Síntoma | Causa | Solución |
|---|---|---|
| `IllegalStateException: stream has already been operated upon or closed` | Reutilizaste un mismo `Stream` en dos tuberías | Llama a `VENTAS.stream()` cada vez; un stream se consume una sola vez. |
| El Parlante aparece en el reporte | Olvidaste `.filter(conUnidades)` | Añádelo como primera operación. |
| Las categorías salen en otro orden | Usaste `groupingBy(Venta::categoria, summingLong(...))` sin `TreeMap::new` | Usa la versión de tres argumentos. |
| Tildes rotas (`Bogot?`) en Windows | La consola no está en UTF-8 | Ejecuta `chcp 65001` en la terminal antes de `java`. |

### Retos para afianzar

1. Calcula las ventas por **ciudad** y muestra solo las ciudades que superan `$1000.00`.
2. Obtén, con una sola tubería, la lista de productos distintos vendidos ordenada alfabéticamente (`distinct`, `sorted`).
3. Usa `Collectors.partitioningBy` para separar ventas mayores y menores a `$500.00`.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Implementa un método genérico `static <T> Optional<T> primeroSeguro(List<T> lista)` que devuelva `Optional.empty()` si la lista es nula o está vacía, y pruébalo con una `List<String>` y una `List<Integer>`.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Los genéricos aportan seguridad de tipos en tiempo de compilación sin duplicar métodos por cada tipo.
```java
import java.util.List;
import java.util.Optional;

public class GenericoPrimero {
    static <T> Optional<T> primeroSeguro(List<T> lista) {
        if (lista == null || lista.isEmpty()) return Optional.empty();
        return Optional.of(lista.get(0));
    }

    public static void main(String[] args) {
        System.out.println(primeroSeguro(List.of("CAF-001", "TAZ-002")).orElse("VACÍO"));
        System.out.println(primeroSeguro(List.<Integer>of()).orElse(-1));
    }
}
```
- **Comprobación:** Ejecuta `javac GenericoPrimero.java && java GenericoPrimero` y verifica `CAF-001` y `-1`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Combina dos `Predicate<String>` (`noVacio` y `esSku`) usando `.and(...)` para filtrar una lista de códigos sin escribir `if` manuales.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** `Predicate<T>` permite componer reglas pequeñas (`and`, `or`, `negate`) manteniendo cada regla fácil de probar por separado.
```java
import java.util.List;
import java.util.function.Predicate;

public class FiltroSkuFuncional {
    public static void main(String[] args) {
        Predicate<String> noVacio = s -> s != null && !s.isBlank();
        Predicate<String> tieneGuion = s -> s.contains("-");
        Predicate<String> valido = noVacio.and(tieneGuion);

        List<String> codigos = List.of("CAF-001", "", "SIN_GUION", "TAZ-002");
        codigos.stream().filter(valido).forEach(System.out::println);
    }
}
```
- **Comprobación:** Ejecuta `javac FiltroSkuFuncional.java && java FiltroSkuFuncional` y confirma que imprime `CAF-001` y `TAZ-002`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Usa `Function<Long, Long>` y `.andThen(...)` para encadenar un descuento del 10 % seguido de un cargo fijo de envío de `500L` centavos sobre `10000L`.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** `f.andThen(g)` aplica primero `f` y luego `g` sobre el resultado, haciendo explícito el flujo de transformación.
```java
import java.util.function.Function;

public class PipelinePrecio {
    public static void main(String[] args) {
        Function<Long, Long> descuento10 = total -> total - (total * 10) / 100;
        Function<Long, Long> sumarEnvio = total -> total + 500L;
        Function<Long, Long> pipeline = descuento10.andThen(sumarEnvio);

        System.out.println("Total final: " + pipeline.apply(10000L));
    }
}
```
- **Comprobación:** Ejecuta `javac PipelinePrecio.java && java PipelinePrecio` y verifica `Total final: 9500`.

</details>
