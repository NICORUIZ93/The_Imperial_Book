# Módulo 1: Colecciones, genéricos y manejo de errores

Guardas muchos datos con `List`, `Set` y `Map`, escribes código genérico reutilizable y manejas los errores con excepciones propias del dominio. Cierra con el **Taller 2**: un inventario en memoria que rechaza operaciones inválidas.

## Aprende construyendo

### Tema 1: Elegir entre List, Set y Map según el acceso real · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir cuándo usar `List` (orden y duplicados), `Set` (unicidad) y `Map` (búsqueda clave -> valor)
- programar contra la interfaz (`List<String>`) en lugar de la implementación (`ArrayList<String>`)
- evitar listas mutables expuestas usando `List.of(...)` o `List.copyOf(...)`

**Problema real:** Guardar 50,000 productos en un `ArrayList` y buscar por SKU con un bucle `for` en cada petición hace que cada consulta recorra miles de filas innecesarias en lugar de ir directo en $O(1)$.

#### Cómo funciona

```mermaid
flowchart LR
  Need["¿Qué necesitas?"] -->|"Orden + repetidos"| L["List (ArrayList)"]
  Need -->|"Elementos únicos"| S["Set (HashSet / LinkedHashSet)"]
  Need -->|"Buscar por clave"| M["Map (HashMap)"]
```

1. **Declarar por interfaz:** Escribes `Map<String, Integer> inventario = new HashMap<>();` para poder cambiar de implementación sin romper llamadores.
2. **Evitar `null` al consultar `Map`:** Usa `inventario.getOrDefault(sku, 0)` para obtener un valor por defecto limpio cuando falta la clave.
3. **Crear listas inmutables rápidas:** `List.of("CAF-001", "TAZ-002")` crea una colección inmutable que rechaza `add` o `null`.

#### Conceptos clave
- **`HashMap`:** Implementación de `Map` respaldada por tabla hash con inserción y búsqueda promedio en tiempo constante O(1).
- **`HashSet`:** Implementación de `Set` que impide elementos duplicados usando `hashCode()` y `equals()`.

[Laboratorio visual interactivo: Clases, objetos y referencias en memoria](/visuals/temas/java/modulo-1-poo.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `InventarioColecciones.java` en `~/labs/java/tienda-aurora` usando `List`, `Set` y `Map` en conjunto:

```java
import java.util.*;

public class InventarioColecciones {
    public static void main(String[] args) {
        List<String> pedidosRecientes = List.of("CAF-001", "TAZ-002", "CAF-001");
        Set<String> skusUnicos = new LinkedHashSet<>(pedidosRecientes);

        Map<String, Integer> stockPorSku = new HashMap<>();
        stockPorSku.put("CAF-001", 12);
        stockPorSku.put("TAZ-002", 5);

        System.out.println("Pedidos (con duplicados): " + pedidosRecientes);
        System.out.println("SKUs únicos             : " + skusUnicos);
        System.out.println("Stock CAF-001           : " + stockPorSku.getOrDefault("CAF-001", 0));
        System.out.println("Stock INEXISTENTE       : " + stockPorSku.getOrDefault("XXX-999", 0));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac InventarioColecciones.java && java InventarioColecciones
```

`LinkedHashSet` elimina el duplicado `"CAF-001"` conservando el orden de llegada. `getOrDefault` devuelve `0` en vez de `null` para `"XXX-999"`.

**Salida esperada:**
```text
Pedidos (con duplicados): [CAF-001, TAZ-002, CAF-001]
SKUs únicos             : [CAF-001, TAZ-002]
Stock CAF-001           : 12
Stock INEXISTENTE       : 0
```

> **Trampa común:** Intentar llamar `.add(...)` sobre una lista creada con `List.of(...)`: lanza `UnsupportedOperationException` porque es inmutable.

**Si algo falla:**
- **`NullPointerException` en `List.of`:** Las colecciones creadas con `List.of`/`Map.of` prohíben elementos `null` por diseño.

#### Ejercicio verificable 1
¿Qué estructura de `java.util` elegirías para consultar el precio de un producto por su `sku` en tiempo promedio O(1)?

**Respuesta esperada:** HashMap

</details>

### Tema 2: El contrato equals y hashCode y el peligro de claves mutables · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- explicar la regla obligatoria entre `equals` y `hashCode` en tablas hash
- demostrar por qué mutar un campo usado en `hashCode` hace "desaparecer" una clave dentro de un `HashMap`
- usar objetos inmutables (`String`, `record`) como claves seguras de `Map` y `Set`

**Problema real:** Guardas un objeto cliente en un `HashMap`, cambias su campo `email` después de insertarlo y al buscarlo `map.get(cliente)` devuelve `null` aunque el objeto siga atrapado dentro del mapa.

#### Cómo funciona

```mermaid
flowchart LR
  Put["put(clave) -> hash=10 -> Cajón 10"] --> Mut["Mutas campo -> nuevo hash=42"]
  Mut --> Get["get(clave) busca en Cajón 42 -> null!"]
```

1. **Regla de oro:** Si `a.equals(b)` es `true`, entonces `a.hashCode()` DEBE ser igual a `b.hashCode()`.
2. **Nunca mutar claves:** Una clave de `HashMap` o elemento de `HashSet` debe basar su igualdad solo en campos `final` inmutables.
3. **Preferir `record` como clave:** Un `record ClaveSku(String codigo)` es inmutable por construcción e implementa `equals`/`hashCode` sin fallos.

#### Conceptos clave
- **Colisión de hash:** Situación válida donde dos objetos distintos producen el mismo `hashCode()`; `HashMap` los distingue usando `equals()`.
- **Clave inmutable:** Objeto cuyo estado relevante para `equals`/`hashCode` jamás cambia tras crearse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `ContratoHash.java` para comprobar cómo un `record` funciona como clave segura en `HashMap`:

```java
import java.util.*;

record ClaveProducto(String pais, String sku) {}

public class ContratoHash {
    public static void main(String[] args) {
        Map<ClaveProducto, Long> tarifas = new HashMap<>();
        tarifas.put(new ClaveProducto("CO", "CAF-001"), 1490L);
        tarifas.put(new ClaveProducto("MX", "CAF-001"), 1650L);

        ClaveProducto consulta = new ClaveProducto("CO", "CAF-001");
        System.out.println("Tarifa encontrada: " + tarifas.get(consulta));
        System.out.println("Tamaño del mapa  : " + tarifas.size());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac ContratoHash.java && java ContratoHash
```

Aunque `consulta` es una instancia nueva creada con `new`, `record` genera `hashCode()` y `equals()` consistentes con los valores `"CO"` y `"CAF-001"`, encontrando `1490` al instante.

**Salida esperada:**
```text
Tarifa encontrada: 1490
Tamaño del mapa  : 2
```

> **Trampa común:** Sobrescribir `equals` en una clase normal y olvidar sobrescribir `hashCode`: `map.get(otraInstanciaIgual)` devolverá `null` de forma silenciosa.

**Si algo falla:**
- **Dos objetos "iguales" se duplican en un `HashSet`:** Verifica que implementaste tanto `equals` como `hashCode` (o convierte la clase en `record`).

#### Ejercicio verificable 2
Si `a.equals(b)` devuelve `true`, ¿qué relación debe cumplirse obligatoriamente entre `a.hashCode()` y `b.hashCode()`?

**Respuesta esperada:** Deben devolver exactamente el mismo entero

</details>

### Tema 3: Excepciones, excepciones de dominio y try-with-resources · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir excepciones verificadas (*checked*, como `IOException`) de no verificadas (*unchecked*, `RuntimeException`)
- cerrar recursos automáticamente con `try-with-resources` sin fugas de descriptores
- crear una excepción de negocio clara sin tragar errores con `catch` vacíos

**Problema real:** Un `catch (Exception e) {}` vacío oculta un fallo de escritura en disco y el sistema responde «Pedido guardado» mientras pierde los datos del cliente.

#### Cómo funciona

```mermaid
flowchart TD
  Try["try (var r = abrirRecurso())"] --> Work["Procesar datos"]
  Work -->|"Éxito o Excepción"| Close["r.close() garantizado"]
  Close --> Catch["catch específico registra o traduce error"]
```

1. **Declarar recurso dentro de `try (...)`:** Cualquier clase que implemente `AutoCloseable` se cierra automáticamente al salir del bloque.
2. **Definir excepciones de dominio:** Creas `StockInsuficienteException extends RuntimeException` con mensaje útil (SKU y unidades).
3. **Nunca silenciar errores:** Solo captura una excepción si puedes recuperarte, traducirla o registrarla y relanzarla.

#### Conceptos clave
- **`try-with-resources`:** Bloque `try (...)` que invoca `close()` automáticamente sobre recursos `AutoCloseable` incluso si ocurre una excepción.
- **Excepción no verificada:** Subclase de `RuntimeException` usada para errores de programación o reglas de negocio sin obligar `throws` en cada firma intermedia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `ManejoExcepciones.java` para practicar una excepción de negocio y el cierre automático con `try-with-resources`:

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.StringReader;

class StockInsuficienteException extends RuntimeException {
    StockInsuficienteException(String sku, int pedido, int disponible) {
        super("Stock insuficiente para " + sku + ": pedido=" + pedido + ", disponible=" + disponible);
    }
}

public class ManejoExcepciones {
    static void reservar(String sku, int pedido, int disponible) {
        if (pedido > disponible) throw new StockInsuficienteException(sku, pedido, disponible);
    }

    public static void main(String[] args) throws IOException {
        try (BufferedReader lector = new BufferedReader(new StringReader("CAF-001,10\nTAZ-002,2"))) {
            String linea;
            while ((linea = lector.readLine()) != null) {
                System.out.println("Leído: " + linea);
            }
        }

        try {
            reservar("TAZ-002", 5, 2);
        } catch (StockInsuficienteException ex) {
            System.out.println("Regla de negocio activada: " + ex.getMessage());
        }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac ManejoExcepciones.java && java ManejoExcepciones
```

`BufferedReader` se declara dentro de `try (...)` y se cierra automáticamente al terminar el bloque. En el segundo bloque capturamos específicamente `StockInsuficienteException` y mostramos un diagnóstico accionable.

**Salida esperada:**
```text
Leído: CAF-001,10
Leído: TAZ-002,2
Regla de negocio activada: Stock insuficiente para TAZ-002: pedido=5, disponible=2
```

**Trampa común:** Capturar `Exception` genérica y solo llamar `e.printStackTrace()` continuando como si nada hubiera fallado.

**Si algo falla:**
- **`unreported exception IOException; must be caught or declared to be thrown`:** `IOException` es *checked*; debes declararla en `throws` o capturarla explícitamente.

#### Ejercicio verificable 3
¿Qué interfaz debe implementar un recurso para poder usarse dentro de `try (...)` con cierre automático?

**Respuesta esperada:** AutoCloseable

</details>

#### Detecta el error
Un endpoint compara tokens con `if (token == "secreto")` y devuelve `false` aunque el texto sea idéntico. ¿Qué compara `==` en objetos Java frente a `.equals()`?

### Tema 4: Genéricos seguros: clases, métodos y comodines (? extends / ? super) · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir clases y métodos genéricos (`<T>`) sin recurrir a casts inseguros sobre `Object`
- aplicar la regla PECS (*Producer Extends, Consumer Super*) al diseñar APIs con colecciones
- entender el borrado de tipos (*type erasure*) en tiempo de ejecución

**Problema real:** Un método antiguo devuelve `Object` para servir a cualquier tipo; un desarrollador hace `(Producto) respuesta` cuando venía un `String` y el servidor explota en producción con `ClassCastException`.

**Modelo mental:** Un genérico es una caja transparente etiquetada en fábrica: si creas `Resultado<Producto>`, el compilador te impide meter un `Integer` dentro y te entrega un `Producto` sin adivinar ni castear.

#### Cómo funciona

```mermaid
flowchart LR
  Res["Resultado<T>"] -->|"T = Producto"| P["Resultado<Producto> (sin cast)"]
  Res -->|"T = Long"| L["Resultado<Long> (sin cast)"]
```

1. **Declarar parámetro de tipo `<T>`:** `record Resultado<T>(boolean ok, T valor, String error)` sirve para cualquier tipo `T` con seguridad estática.
2. **Restringir con `extends`:** `static <T extends Number> double sumar(List<T> items)` garantiza que solo lleguen números.
3. **Aplicar PECS:** Si el método solo **lee** de una lista usa `List<? extends Number>`; si **escribe** en ella usa `List<? super Integer>`.

#### Conceptos clave
- **PECS:** Regla mnemotécnica *Producer Extends, Consumer Super* para elegir entre `? extends T` y `? super T`.
- **Type erasure:** Mecanismo de la JVM donde los parámetros genéricos se verifican en compilación y se borran en el bytecode.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoGenericos.java` en `~/labs/java/tienda-aurora` implementando `Resultado<T>` y un sumador con comodín `? extends Number`:

```java
import java.util.List;

record Resultado<T>(boolean ok, T valor, String error) {
    static <T> Resultado<T> exito(T valor) { return new Resultado<>(true, valor, null); }
    static <T> Resultado<T> fallo(String error) { return new Resultado<>(false, null, error); }
}

public class DemoGenericos {
    static double sumarTodos(List<? extends Number> numeros) {
        double suma = 0.0;
        for (Number n : numeros) suma += n.doubleValue();
        return suma;
    }

    public static void main(String[] args) {
        Resultado<String> r1 = Resultado.exito("PED-1001");
        Resultado<Long> r2 = Resultado.fallo("Cupón expirado");
        System.out.println("r1=" + r1 + " | r2=" + r2);
        System.out.println("Suma enteros: " + sumarTodos(List.of(10, 20, 30)));
        System.out.println("Suma doubles: " + sumarTodos(List.of(1.5, 2.5)));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoGenericos.java && java DemoGenericos
```

`sumarTodos` acepta tanto `List<Integer>` como `List<Double>` gracias a `List<? extends Number>`. Sin el comodín, `List<Integer>` no sería aceptado donde se pide `List<Number>`.

**Salida esperada:**
```text
r1=Resultado[ok=true, valor=PED-1001, error=null] | r2=Resultado[ok=false, valor=null, error=Cupón expirado]
Suma enteros: 60.0
Suma doubles: 4.0
```

> **Trampa común:** Intentar hacer `new T()` o `instanceof List<String>` dentro de un método genérico: falla por *type erasure*.

**Si algo falla:**
- **`incompatible types: List<Integer> cannot be converted to List<Number>`:** Cambia el parámetro a `List<? extends Number>`.

#### Ejercicio verificable 1
Según la regla PECS, ¿qué comodín usas si un método solo va a leer elementos numéricos de una lista?

**Respuesta esperada:** ? extends Number

</details>

## Taller 2: Inventario en memoria que rechaza operaciones inválidas

> **Qué vas a construir:** el inventario de la Tienda Aurora sobre un `Map`, con excepciones propias que explican **qué** salió mal, un historial genérico reutilizable y un turno de caja que se cierra siempre con `try-with-resources`.
> **Tiempo:** 45–60 min · **Probado con:** JDK 25. Las salidas de este taller son reales.

### Paso 0. Prepara el archivo

Crea `Inventario.java` en `~/labs/java/tienda-aurora`. Lo ejecutarás con `java Inventario.java`.

### Paso 1. Excepciones que hablan el idioma del negocio

Un `IllegalArgumentException("error")` no dice nada a quien lo atrapa. Una excepción propia lleva el nombre del problema y un mensaje con los datos exactos. Ambas extienden `RuntimeException` (no verificadas): el compilador no obliga a capturarlas, pero quien quiera reaccionar puede hacerlo por tipo.

```java
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

class ProductoNoExisteException extends RuntimeException {
    ProductoNoExisteException(String sku) {
        super("No existe el producto " + sku);
    }
}

class StockInsuficienteException extends RuntimeException {
    StockInsuficienteException(String sku, int pedido, int disponible) {
        super("Stock insuficiente de " + sku + ": pediste " + pedido + ", hay " + disponible);
    }
}
```

### Paso 2. Un historial genérico

`Historial<T>` funciona con **cualquier** tipo: hoy guarda movimientos, mañana puede guardar pedidos, sin copiar código. La `T` se fija al crearlo (`new Historial<Movimiento>()`) y desde ese momento el compilador impide meter otra cosa.

```java
record Movimiento(String sku, int cambio) {}

class Historial<T> {
    private final List<T> elementos = new ArrayList<>();

    void agregar(T elemento) {
        elementos.add(elemento);
    }

    List<T> ultimos(int n) {
        int desde = Math.max(0, elementos.size() - n);
        return List.copyOf(elementos.subList(desde, elementos.size()));
    }
}
```

### Paso 3. Un turno que se cierra solo

Cualquier clase que implemente `AutoCloseable` se puede usar en `try (...)`. Java llama a `close()` al salir del bloque **aunque haya una excepción**. Es el mismo mecanismo que cierra archivos y conexiones a bases de datos en los capítulos 4 y 6.

```java
class Turno implements AutoCloseable {
    private final String cajero;

    Turno(String cajero) {
        this.cajero = cajero;
        System.out.println("[turno abierto: " + cajero + "]");
    }

    @Override
    public void close() {
        System.out.println("[turno cerrado: " + cajero + "]");
    }
}
```

### Paso 4. El inventario

```java
public class Inventario {
    private final Map<String, Integer> stock = new TreeMap<>();
    private final Historial<Movimiento> historial = new Historial<>();

    void registrar(String sku, int unidades) {
        stock.merge(sku, unidades, Integer::sum);
        historial.agregar(new Movimiento(sku, unidades));
    }

    void retirar(String sku, int unidades) {
        Integer disponible = stock.get(sku);
        if (disponible == null) {
            throw new ProductoNoExisteException(sku);
        }
        if (unidades > disponible) {
            throw new StockInsuficienteException(sku, unidades, disponible);
        }
        stock.put(sku, disponible - unidades);
        historial.agregar(new Movimiento(sku, -unidades));
    }

    static <T extends Comparable<T>> T mayor(List<T> valores) {
        T max = valores.get(0);
        for (T v : valores) {
            if (v.compareTo(max) > 0) {
                max = v;
            }
        }
        return max;
    }

    // main en el Paso 5
}
```

| Decisión | Por qué |
|---|---|
| `TreeMap` en vez de `HashMap` | Mantiene las claves ordenadas: la salida siempre sale igual. `HashMap` es más rápido pero no garantiza orden. |
| `stock.merge(sku, unidades, Integer::sum)` | Si el SKU no existe lo crea con `unidades`; si existe, suma. Reemplaza un `if/else` completo. |
| Validar **antes** de `put` | Si la operación es inválida, el inventario queda intacto. |
| `<T extends Comparable<T>>` | Método genérico: acepta listas de cualquier tipo que se pueda comparar (`Integer`, `String`...). |

### Paso 5. Pruébalo con operaciones buenas y malas

Pega este `main` dentro de `Inventario`, en lugar del comentario:

```java
    public static void main(String[] args) {
        Inventario inv = new Inventario();
        inv.registrar("TEC-1042", 15);
        inv.registrar("MOU-0007", 40);
        inv.registrar("TEC-1042", 5);
        System.out.println("Stock inicial: " + inv.stock);

        try (Turno turno = new Turno("Ana")) {
            inv.retirar("TEC-1042", 3);
            inv.retirar("MON-3001", 1);
            System.out.println("Esta línea no se imprime");
        } catch (ProductoNoExisteException e) {
            System.out.println("Error: " + e.getMessage());
        }

        try {
            inv.retirar("MOU-0007", 100);
        } catch (StockInsuficienteException e) {
            System.out.println("Error: " + e.getMessage());
        }

        System.out.println("Stock final:   " + inv.stock);
        System.out.println("Últimos 3 movimientos: " + inv.historial.ultimos(3));
        System.out.println("Mayor existencia: " + mayor(List.copyOf(inv.stock.values())));
        System.out.println("SKU alfabéticamente mayor: " + mayor(List.copyOf(inv.stock.keySet())));
    }
```

```bash
java Inventario.java
```

**Salida real:**
```text
Stock inicial: {MOU-0007=40, TEC-1042=20}
[turno abierto: Ana]
[turno cerrado: Ana]
Error: No existe el producto MON-3001
Error: Stock insuficiente de MOU-0007: pediste 100, hay 40
Stock final:   {MOU-0007=40, TEC-1042=17}
Últimos 3 movimientos: [Movimiento[sku=MOU-0007, cambio=40], Movimiento[sku=TEC-1042, cambio=5], Movimiento[sku=TEC-1042, cambio=-3]]
Mayor existencia: 40
SKU alfabéticamente mayor: TEC-1042
```

**Comprueba tres cosas en la salida:**
1. `TEC-1042` empezó en 20 (15 + 5 gracias a `merge`) y terminó en 17: el retiro válido se aplicó.
2. `[turno cerrado: Ana]` aparece **antes** del mensaje de error: `close()` se ejecuta al salir del `try` y solo después entra al `catch`.
3. `MOU-0007` sigue en 40: el retiro inválido no dejó el inventario a medias.

### Si algo falla

| Síntoma | Causa | Solución |
|---|---|---|
| `NullPointerException` al retirar un SKU inexistente | Usaste `int disponible = stock.get(sku)` | Usa `Integer` (puede ser `null`) y compáralo con `null` antes de operar. |
| El stock queda negativo | Hiciste `put` antes de validar | Las dos validaciones van antes del `put`. |
| `incompatible types: String cannot be converted to Movimiento` | Intentaste `historial.agregar("texto")` | Es el compilador protegiéndote: el historial es de `Movimiento`. |
| No se imprime `[turno cerrado...]` | `Turno` no implementa `AutoCloseable` o lo creaste fuera de los paréntesis del `try` | Declara `Turno turno = new Turno(...)` **dentro** de `try ( ... )`. |

### Retos para afianzar

1. Haz que `retirar` lance `IllegalArgumentException` si `unidades <= 0` y pruébalo.
2. Añade `List<String> agotados()` que devuelva los SKU con stock cero.
3. Cambia `TreeMap` por `HashMap`, ejecuta varias veces y observa el orden de la salida. Explica por qué en una prueba automática conviene no depender de ese orden.
