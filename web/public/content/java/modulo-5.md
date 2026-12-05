# Módulo 5: Stream API y Optional para datos reales

> **De dónde venimos:** En el [Módulo 4: Genéricos y Java funcional](/curso/java/4) dejaste funcionando *Contenedor genérico Resultado<T> y pipeline de reglas funcionales reutilizable para validar y transformar pedidos*. Ahora abres `~/labs/java/aurora-java/m05` dentro de **Tienda Aurora Java (aurora-java)** para dar el siguiente paso natural: **Stream API y Optional para datos reales**.

## Aprende construyendo

### Tema 1: Tuberías Stream: filter, map, sorted y toList · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- encadenar operaciones intermedias perezosas (`filter`, `map`, `sorted`) y una operación terminal (`toList`, `sum`);
- entender que un `Stream` no modifica la colección original y solo se puede consumir una vez;
- elegir entre bucle `for` y `Stream` según claridad y legibilidad;

> **Antes de seguir:** Un **Stream** no almacena datos: es una cinta transportadora que toma elementos de una colección, los transforma paso a paso y solo empieza a trabajar cuando invocas una operación terminal.

> **Problema real:** Un código imperativo usa tres listas temporales y cuatro bucles `for` anidados solo para filtrar pedidos pagados, ordenarlos y extraer sus SKUs.

> **Modelo mental:** Imagina una línea de ensamblaje: `filter` descarta piezas defectuosas, `map` pinta cada pieza, `sorted` las ordena y `toList()` las empaca en la caja final. Sin `toList()`, la cinta ni siquiera se enciende.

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

#### Glosario del tema
- **Evaluación perezosa (*lazy*):** Las operaciones intermedias de un Stream no ejecutan nada hasta que se invoca una operación terminal.
- **Operación terminal:** Paso final que consume el Stream y produce un resultado (`toList`, `count`, `reduce`, `collect`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (aurora-java)** · Carpeta `~/labs/java/aurora-java/m05` · Archivo `PipelineVentas.java` · Estado previo: arrancas limpio en `~/labs/java/aurora-java/m05` con tu entorno verificado · Ejecución: `javac PipelineVentas.java && java PipelineVentas`.

Crea `PipelineVentas.java` en `~/labs/java/aurora-java/m05` para transformar y resumir ventas con Streams:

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

Ejecuta en tu terminal dentro de `~/labs/java/aurora-java/m05`:

```bash
javac PipelineVentas.java && java PipelineVentas
```

`mapToLong` evita envolver cada `long` en un objeto `Long` y habilita `.sum()` directo. La lista `ventas` original permanece intacta.

> **Salida esperada:**
> ```text
> SKUs pagados únicos: [CAF-001, MOL-003]
> Total pagado: 119.70
> ```

> **Trampa común:** Guardar un `Stream` en una variable e intentar recorrerlo dos veces: el segundo uso lanza `IllegalStateException: stream has already been operated upon or closed`.

> **Si algo falla:**
> - **El Stream no imprime nada:** Te faltó una operación terminal (`toList()`, `forEach(...)`, `sum()`).

> **Dudas frecuentes:**
> - *¿Debo usar `parallelStream()` siempre para ir más rápido?* No: para colecciones pequeñas o con operaciones de red/disco suele ser más lento y peligroso; úsalo solo tras medir con miles de elementos de CPU puro.

#### Ejercicio verificable 1
¿Qué ocurre si intentas reutilizar el mismo objeto `Stream` después de ejecutar una operación terminal como `toList()`?

**Respuesta esperada:** Lanza IllegalStateException porque un Stream solo puede consumirse una vez

</details>

### Tema 2: Agrupaciones y reportes con Collectors.groupingBy y summarizingLong · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- agrupar colecciones por clave con `Collectors.groupingBy`;
- combinar `groupingBy` con colectores derivados (`summingLong`, `counting`);
- evitar colisiones de claves con `Collectors.toMap` usando función de mezcla;

> **Antes de seguir:** `Collectors` es la caja de herramientas de `java.util.stream` que permite resumir un Stream en un `Map`, estadísticas o cadenas unidas.

> **Problema real:** Calcular el total vendido por cada categoría a mano obliga a escribir `if (!mapa.containsKey(cat))` y mutar acumuladores propensos a errores.

> **Modelo mental:** `groupingBy(Venta::categoria, summingLong(Venta::montoCentavos))` es el equivalente exacto en memoria de `SELECT categoria, SUM(monto) FROM ventas GROUP BY categoria`.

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

#### Glosario del tema
- **`Collectors.groupingBy`:** Colector que agrupa los elementos del Stream en un `Map` indexado por una función clasificadora.
- **Colector *downstream*:** Segundo colector aplicado a los elementos que cayeron dentro de cada grupo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (aurora-java)** · Carpeta `~/labs/java/aurora-java/m05` · Archivo `ReportesCollectors.java` · Estado previo: continúas sobre el trabajo probado en el **Tema 1** dentro de `~/labs/java/aurora-java/m05` · Ejecución: `javac ReportesCollectors.java && java ReportesCollectors`.

Crea `ReportesCollectors.java` para agrupar ventas por categoría en un reporte claro:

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

Ejecuta en tu terminal dentro de `~/labs/java/aurora-java/m05`:

```bash
javac ReportesCollectors.java && java ReportesCollectors
```

Pasar `TreeMap::new` como fábrica de mapa ordena automáticamente las categorías alfabéticamente (`Bebidas`, `Equipos`, `Hogar`) haciendo la salida 100 % determinista.

> **Salida esperada:**
> ```text
> Bebidas  -> 35.90
> Equipos  -> 89.90
> Hogar    -> 32.00
> ```

> **Trampa común:** Usar `Collectors.toMap(k, v)` sin función de fusión cuando existen dos elementos con la misma clave: lanza `IllegalStateException: Duplicate key`.

> **Si algo falla:**
> - **Orden cambiante en cada ejecución:** `HashMap` no garantiza orden; usa `TreeMap::new` o `LinkedHashMap::new` cuando necesites orden fijo.

> **Dudas frecuentes:**
> - *¿Cómo uno todos los SKUs en un texto separado por coma?* Con `.collect(Collectors.joining(", "))`.

#### Ejercicio verificable 2
¿Qué tercer argumento evita que `Collectors.toMap` falle cuando aparecen dos claves iguales?

**Respuesta esperada:** Una función de fusión (merge function) como Long::sum o (a, b) -> b

</details>

### Tema 3: Optional sin abusos: ausencia explícita en retornos · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- devolver `Optional<T>` cuando una búsqueda puede legítimamente no encontrar resultado;
- transformar y dar valores por defecto con `map`, `orElse` y `orElseGet`;
- evitar los antipatrones `Optional.get()` sin chequeo y `Optional` como campo o parámetro;

> **Antes de seguir:** `Optional<T>` es una caja que contiene **0 o 1 elemento** y obliga en compilación a pensar qué hacer cuando el dato no existe.

> **Problema real:** Un método `buscarPorSku` devuelve `null`; quien lo llama olvida escribir `if (p != null)` y el programa falla con `NullPointerException` en producción.

> **Modelo mental:** `Optional` es un sobre sellado con la advertencia «puede venir vacío»: te fuerza a usar `orElse`, `orElseThrow` o `map` antes de leer el contenido.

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

#### Glosario del tema
- **`Optional<T>`:** Contenedor diseñado exclusivamente para tipos de retorno que pueden carecer de valor.
- **`orElseGet`:** Método perezoso que solo ejecuta el `Supplier` cuando el `Optional` está vacío.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (aurora-java)** · Carpeta `~/labs/java/aurora-java/m05` · Archivo `DemoOptional.java` · Estado previo: continúas sobre el trabajo probado en el **Tema 2** dentro de `~/labs/java/aurora-java/m05` · Ejecución: `javac DemoOptional.java && java DemoOptional`.

Crea `DemoOptional.java` para buscar cupones sin usar `null` ni `Optional.get()`:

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

Ejecuta en tu terminal dentro de `~/labs/java/aurora-java/m05`:

```bash
javac DemoOptional.java && java DemoOptional
```

Nunca tocamos `null` ni invocamos `.get()`. Si el cupón existe se calcula el porcentaje en `.map(...)`; si no existe, `.orElse(0L)` entrega `0` de forma segura.

> **Salida esperada:**
> ```text
> Descuento cupón válido     : 1000
> Descuento cupón inexistente: 0
> ```

> **Trampa común:** Usar `opt.orElse(consultarBaseDeDatos())`: ejecuta la consulta a base de datos INCLUSO cuando `opt` ya tenía valor; usa `opt.orElseGet(() -> consultarBaseDeDatos())`.

> **Si algo falla:**
> - **`NoSuchElementException: No value present`:** Llamaste a `.get()` sobre un `Optional` vacío; reemplázalo por `orElse`, `orElseGet` o `orElseThrow(...)`.

> **Dudas frecuentes:**
> - *¿Debo poner `Optional<String>` como campo en un `record` o entidad?* No: `Optional` no es `Serializable` y añade indirección; úsalo principalmente como tipo de retorno de métodos.

#### Ejercicio verificable 3
¿Qué diferencia de ejecución hay entre `opt.orElse(calcular())` y `opt.orElseGet(() -> calcular())` cuando `opt` sí tiene valor?

**Respuesta esperada:** orElse ejecuta calcular() siempre; orElseGet no ejecuta la lambda si opt ya tiene valor

</details>

> **Hacia dónde vamos:** Ya tienes listo *Analizador de ventas con filter/map/groupingBy y consultas seguras con Optional sin nulos ocultos* en `~/labs/java/aurora-java/m05`. En el [Módulo 6: Archivos NIO.2 y JSON](/curso/java/6) reutilizarás exactamente estos conceptos para construir **Archivos con NIO.2 (Path, Files) y serialización JSON**.
