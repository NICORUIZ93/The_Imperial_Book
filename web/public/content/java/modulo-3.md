# Módulo 3: Colecciones (List, Set, Map) y manejo seguro de excepciones

> **De dónde venimos:** En el [Módulo 2: POO, records e interfaces](/curso/java/2) dejaste listo en `~/labs/java/tienda-aurora`: *Modelo de dominio de Tienda Aurora con clase Producto encapsulada, record LineaPedido e interfaz PoliticaDescuento*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Colecciones (List, Set, Map) y manejo seguro de excepciones**.

## Aprende construyendo

### Tema 1: Elegir entre List, Set y Map según el acceso real · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir cuándo usar `List` (orden y duplicados), `Set` (unicidad) y `Map` (búsqueda clave -> valor)
- programar contra la interfaz (`List<String>`) en lugar de la implementación (`ArrayList<String>`)
- evitar listas mutables expuestas usando `List.of(...)` o `List.copyOf(...)`

> **Antes de empezar:** Las colecciones de Java (`java.util`) reemplazan a los arreglos cuando el tamaño cambia dinámicamente. Usan genéricos (`<String>`) para asegurar en compilación qué tipo de elementos guardan.

> **Problema real:** Guardar 50,000 productos en un `ArrayList` y buscar por SKU con un bucle `for` en cada petición hace que cada consulta recorra miles de filas innecesarias en lugar de ir directo en $O(1)$.

> **En palabras sencillas:** `List` es una fila numerada (permite repetidos), `Set` es una lista de invitados sin duplicados y `Map` es un casillero con etiquetas (`"CAF-001" -> Producto`) donde vas directo a la llave.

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

#### Glosario del tema
- **`HashMap`:** Implementación de `Map` respaldada por tabla hash con inserción y búsqueda promedio en tiempo constante O(1).
- **`HashSet`:** Implementación de `Set` que impide elementos duplicados usando `hashCode()` y `equals()`.


[Laboratorio visual interactivo: Clases, objetos y referencias en memoria](/visuals/temas/java/modulo-1-poo.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `InventarioColecciones.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `DemoProducto.java`, `DemoRecord.java`, `DemoPolimorfismo.java`) · Comando para probarlo: `javac InventarioColecciones.java && java InventarioColecciones`.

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

> **Salida esperada:**
> ```text
> Pedidos (con duplicados): [CAF-001, TAZ-002, CAF-001]
> SKUs únicos             : [CAF-001, TAZ-002]
> Stock CAF-001           : 12
> Stock INEXISTENTE       : 0
> ```

> **Trampa común:** Intentar llamar `.add(...)` sobre una lista creada con `List.of(...)`: lanza `UnsupportedOperationException` porque es inmutable.

> **Si algo falla:**
> - **`NullPointerException` en `List.of`:** Las colecciones creadas con `List.of`/`Map.of` prohíben elementos `null` por diseño.

> **Dudas frecuentes:**
> - *¿Por qué `ArrayList<int>` no compila?* Los genéricos en Java solo aceptan objetos, así que usas el tipo envoltorio `Integer` (`List<Integer>`).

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

> **Antes de empezar:** `HashMap` y `HashSet` calculan primero `clave.hashCode()` para elegir la cubeta (*bucket*) donde guardar o buscar, y luego confirman la coincidencia con `equals()`.

> **Problema real:** Guardas un objeto cliente en un `HashMap`, cambias su campo `email` después de insertarlo y al buscarlo `map.get(cliente)` devuelve `null` aunque el objeto siga atrapado dentro del mapa.

> **En palabras sencillas:** Un `HashMap` es un archivador alfabético: si guardas la carpeta de «Ana» en el cajón A y luego le cambias el nombre a «Zoe» sin moverla, cuando busques en el cajón Z nunca la encontrarás.

#### Cómo funciona

```mermaid
flowchart LR
  Put["put(clave) -> hash=10 -> Cajón 10"] --> Mut["Mutas campo -> nuevo hash=42"]
  Mut --> Get["get(clave) busca en Cajón 42 -> null!"]
```

1. **Regla de oro:** Si `a.equals(b)` es `true`, entonces `a.hashCode()` DEBE ser igual a `b.hashCode()`.
2. **Nunca mutar claves:** Una clave de `HashMap` o elemento de `HashSet` debe basar su igualdad solo en campos `final` inmutables.
3. **Preferir `record` como clave:** Un `record ClaveSku(String codigo)` es inmutable por construcción e implementa `equals`/`hashCode` sin fallos.

#### Glosario del tema
- **Colisión de hash:** Situación válida donde dos objetos distintos producen el mismo `hashCode()`; `HashMap` los distingue usando `equals()`.
- **Clave inmutable:** Objeto cuyo estado relevante para `equals`/`hashCode` jamás cambia tras crearse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `ContratoHash.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `DemoRecord.java`, `DemoPolimorfismo.java`, `InventarioColecciones.java`) · Comando para probarlo: `javac ContratoHash.java && java ContratoHash`.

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

> **Salida esperada:**
> ```text
> Tarifa encontrada: 1490
> Tamaño del mapa  : 2
> ```

> **Trampa común:** Sobrescribir `equals` en una clase normal y olvidar sobrescribir `hashCode`: `map.get(otraInstanciaIgual)` devolverá `null` de forma silenciosa.

> **Si algo falla:**
> - **Dos objetos "iguales" se duplican en un `HashSet`:** Verifica que implementaste tanto `equals` como `hashCode` (o convierte la clase en `record`).

> **Dudas frecuentes:**
> - *¿Dos objetos con el mismo `hashCode` tienen que ser `equals`?* No; el contrato solo obliga la dirección contraria (`equals == true` implica mismo `hashCode`).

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

> **Antes de empezar:** Una **excepción** interrumpe el flujo normal cuando ocurre una condición excepcional (archivo ausente, saldo insuficiente) y propaga el contexto hacia quien sabe recuperarse.

> **Problema real:** Un `catch (Exception e) {}` vacío oculta un fallo de escritura en disco y el sistema responde «Pedido guardado» mientras pierde los datos del cliente.

> **En palabras sencillas:** `try-with-resources` es como una puerta con cierre automático hidráulico: salgas normalmente o salgas disparado por una excepción, el recurso (`BufferedReader`, conexión BD) siempre queda cerrado detrás de ti.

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

#### Glosario del tema
- **`try-with-resources`:** Bloque `try (...)` que invoca `close()` automáticamente sobre recursos `AutoCloseable` incluso si ocurre una excepción.
- **Excepción no verificada:** Subclase de `RuntimeException` usada para errores de programación o reglas de negocio sin obligar `throws` en cada firma intermedia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `ManejoExcepciones.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `DemoPolimorfismo.java`, `InventarioColecciones.java`, `ContratoHash.java`) · Comando para probarlo: `javac ManejoExcepciones.java && java ManejoExcepciones`.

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
        try (BufferedReader lector = new BufferedReader(new StringReader("CAF-001,10
TAZ-002,2"))) {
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

> **Salida esperada:**
> ```text
> Leído: CAF-001,10
> Leído: TAZ-002,2
> Regla de negocio activada: Stock insuficiente para TAZ-002: pedido=5, disponible=2
> ```

> **Trampa común:** Capturar `Exception` genérica y solo llamar `e.printStackTrace()` continuando como si nada hubiera fallado.

> **Si algo falla:**
> - **`unreported exception IOException; must be caught or declared to be thrown`:** `IOException` es *checked*; debes declararla en `throws` o capturarla explícitamente.

> **Dudas frecuentes:**
> - *¿Por qué `StringReader` en lugar de un archivo?* Permite ejecutar el ejemplo exactamente igual sin crear archivos extra; en el Módulo 6 usarás `Files.newBufferedReader(Path)`.

#### Ejercicio verificable 3
¿Qué interfaz debe implementar un recurso para poder usarse dentro de `try (...)` con cierre automático?

**Respuesta esperada:** AutoCloseable

</details>

> **Hacia dónde vamos:** Ya tienes listo *Inventario dinámico con búsqueda O(1) en Map, control de duplicados en Set y lectura segura con try-with-resources* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 4: Genéricos y Java funcional](/curso/java/4) continuaremos sobre estos mismos archivos para avanzar a **Genéricos y programación funcional en Java**.
