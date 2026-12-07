# Módulo 5: Stream API y Optional para datos reales

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Stream API y Optional para datos reales**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Tuberías Stream: filter, map, sorted y toList**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Stream API y Optional para datos reales**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Stream API y Optional para datos reales**.

**Ficha conceptual (las 5 preguntas clave para Stream API y Optional para datos reales):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Stream API y Optional para datos reales** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Stream API y Optional para datos reales** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Stream API y Optional para datos reales** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Stream API y Optional para datos reales**. |


### Tema 1: Tuberías Stream: filter, map, sorted y toList · Intermedio · 45 min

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

### Tema 2: Agrupaciones y reportes con Collectors.groupingBy y summarizingLong · Intermedio · 45 min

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

### Tema 3: Optional sin abusos: ausencia explícita en retornos · Básico · 40 min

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

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Tuberías Stream: filter, map, sorted y toList**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Stream API y Optional para datos reales** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Mientras recorres una `List<Pedido>` con `for (Pedido p : pedidos)` llamas `pedidos.remove(p)` y salta `ConcurrentModificationException`. ¿Cómo eliminas de forma segura?

#### Procedimiento recomendado antes de programar (Stream API y Optional para datos reales)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Stream API y Optional para datos reales** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Stream API y Optional para datos reales** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Stream API y Optional para datos reales** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Stream API y Optional para datos reales** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Stream API y Optional para datos reales** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Stream API y Optional para datos reales** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/java/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/java/6).
