# Módulo 3: Colecciones (List, Set, Map) y manejo seguro de excepciones

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Colecciones (List, Set, Map) y manejo seguro de excepciones**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Elegir entre List, Set y Map según el acceso real**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Colecciones (List, Set, Map) y manejo seguro de excepciones**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Colecciones (List, Set, Map) y manejo seguro de excepciones**.

**Ficha conceptual (las 5 preguntas clave para Colecciones (List, Set, Map) y manejo seguro de excepciones):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Colecciones (List, Set, Map) y manejo seguro de excepciones** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Colecciones (List, Set, Map) y manejo seguro de excepciones** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Colecciones (List, Set, Map) y manejo seguro de excepciones** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Colecciones (List, Set, Map) y manejo seguro de excepciones**. |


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

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Elegir entre List, Set y Map según el acceso real**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Colecciones (List, Set, Map) y manejo seguro de excepciones** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un endpoint compara tokens con `if (token == "secreto")` y devuelve `false` aunque el texto sea idéntico. ¿Qué compara `==` en objetos Java frente a `.equals()`?

#### Procedimiento recomendado antes de programar (Colecciones (List, Set, Map) y manejo seguro de excepciones)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Colecciones (List, Set, Map) y manejo seguro de excepciones** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Colecciones (List, Set, Map) y manejo seguro de excepciones** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Colecciones (List, Set, Map) y manejo seguro de excepciones** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Colecciones (List, Set, Map) y manejo seguro de excepciones** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Colecciones (List, Set, Map) y manejo seguro de excepciones** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Colecciones (List, Set, Map) y manejo seguro de excepciones** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/java/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/java/4).
