# Módulo 2: Programación orientada a objetos: clases, records e interfaces

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Programación orientada a objetos: clases, records e interfaces**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Clases, objetos, constructores y encapsulación real**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Programación orientada a objetos: clases, records e interfaces**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Programación orientada a objetos: clases, records e interfaces**.

**Ficha conceptual (las 5 preguntas clave para Programación orientada a objetos: clases, records e interfaces):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Programación orientada a objetos: clases, records e interfaces** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Programación orientada a objetos: clases, records e interfaces** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Programación orientada a objetos: clases, records e interfaces** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Programación orientada a objetos: clases, records e interfaces**. |


### Tema 1: Clases, objetos, constructores y encapsulación real · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir una clase con campos `private` protegidos contra estados inválidos
- validar invariantes directamente en el constructor antes de crear el objeto
- exponer métodos de negocio claros en lugar de dejar campos públicos editables

**Problema real:** Con campos `public`, cualquier parte del código puede escribir `producto.stock = -50;` y vender inventario inexistente sin que nadie lo detenga.

#### Cómo funciona

```mermaid
flowchart LR
  Call["cliente.descontarStock(2)"] --> Val{"cantidad > 0 && cantidad <= stock?"}
  Val -->|"Sí"| Ok["stock -= 2 (estado válido)"]
  Val -->|"No"| Err["IllegalArgumentException"]
```

1. **Ocultar el estado:** Declaras los campos `private` para controlar quién y cómo los lee o modifica.
2. **Validar al nacer:** En el constructor rechazas precios negativos o nombres vacíos lanzando `IllegalArgumentException`.
3. **Operar por comportamiento:** En vez de `setStock(-5)`, expones `descontarStock(int unidades)` que garantiza las reglas de negocio.

#### Conceptos clave
- **Encapsulación:** Principio de ocultar los detalles internos de un objeto y permitir cambios solo a través de métodos que preservan invariantes.
- **Invariante:** Regla que un objeto debe cumplir siempre durante toda su vida (por ejemplo, `stock >= 0`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoProducto.java` en `~/labs/java/tienda-aurora` con la clase `Producto` encapsulada:

```java
class Producto {
    private final String sku;
    private final long precioCentavos;
    private int stock;

    Producto(String sku, long precioCentavos, int stockInicial) {
        if (sku == null || sku.isBlank()) throw new IllegalArgumentException("SKU obligatorio");
        if (precioCentavos <= 0) throw new IllegalArgumentException("Precio debe ser positivo");
        if (stockInicial < 0) throw new IllegalArgumentException("Stock no puede ser negativo");
        this.sku = sku;
        this.precioCentavos = precioCentavos;
        this.stock = stockInicial;
    }

    public void descontarStock(int unidades) {
        if (unidades <= 0 || unidades > stock) {
            throw new IllegalArgumentException("Unidades inválidas o sin stock suficiente");
        }
        this.stock -= unidades;
    }

    public String getSku() { return sku; }
    public long getPrecioCentavos() { return precioCentavos; }
    public int getStock() { return stock; }
}

public class DemoProducto {
    public static void main(String[] args) {
        Producto cafe = new Producto("CAF-001", 1490L, 10);
        cafe.descontarStock(3);
        System.out.println(cafe.getSku() + " -> stock restante: " + cafe.getStock());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoProducto.java && java DemoProducto
```

`sku` y `precioCentavos` son `private final` (inmutables); solo `stock` cambia, y únicamente a través de `descontarStock`, haciendo imposible un stock negativo.

**Salida esperada:**
```text
CAF-001 -> stock restante: 7
```

> **Trampa común:** Generar automáticamente getters y setters públicos para todos los campos destruye la encapsulación y convierte la clase en una simple bolsa de variables mutables.

**Si algo falla:**
- **Dos clases en un archivo:** Solo la clase que coincide con el nombre del archivo (`DemoProducto`) puede declararse `public`; `Producto` queda con visibilidad de paquete en este ejercicio.

#### Ejercicio verificable 1
¿Qué impide que un objeto `Producto` termine con `stock` negativo en nuestro ejemplo?

**Respuesta esperada:** Que stock es private y tanto el constructor como descontarStock validan el rango antes de modificarlo

</details>

### Tema 2: Modelos inmutables sin boilerplate con record · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar tipos de datos inmutables en una sola línea con `record` (Java 16+)
- añadir validación en el constructor compacto de un `record`
- comprobar que `record` genera automáticamente `equals`, `hashCode`, `toString` y accesores

**Problema real:** Dos objetos `LineaPedido` con el mismo SKU y cantidad devuelven `false` al compararlos con `.equals()` porque olvidaste sobrescribir `equals` y `hashCode`.

#### Cómo funciona

```mermaid
flowchart LR
  Rec["record LineaPedido(sku, cantidad, precio)"] --> Auto1["Constructor + validación compacta"]
  Rec --> Auto2["equals() y hashCode() por valor"]
  Rec --> Auto3["toString() legible + subtotal()"]
```

1. **Declarar el record:** `record LineaPedido(String sku, int cantidad, long precioCentavos)` define los campos `private final` de golpe.
2. **Validar con constructor compacto:** Escribes `LineaPedido { if (cantidad <= 0) throw ...; }` sin repetir la lista de parámetros.
3. **Añadir métodos derivados:** Puedes incluir métodos puros como `long subtotal() { return cantidad * precioCentavos; }`.

#### Conceptos clave
- **`record`:** Clase especial inmutable de Java diseñada para portar datos con igualdad por valor generada automáticamente por el compilador.
- **Constructor compacto:** Bloque de validación dentro de un `record` que se ejecuta antes de asignar los campos finales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoRecord.java` para modelar líneas de pedido inmutables y comprobar su igualdad por valor:

```java
record LineaPedido(String sku, int cantidad, long precioCentavos) {
    LineaPedido {
        if (sku == null || sku.isBlank()) throw new IllegalArgumentException("SKU vacío");
        if (cantidad <= 0) throw new IllegalArgumentException("Cantidad debe ser > 0");
        if (precioCentavos <= 0) throw new IllegalArgumentException("Precio debe ser > 0");
        sku = sku.trim().toUpperCase();
    }

    long subtotal() {
        return cantidad * precioCentavos;
    }
}

public class DemoRecord {
    public static void main(String[] args) {
        LineaPedido a = new LineaPedido(" caf-001 ", 2, 1490L);
        LineaPedido b = new LineaPedido("CAF-001", 2, 1490L);

        System.out.println("Línea: " + a);
        System.out.println("Subtotal: " + a.subtotal() + " centavos");
        System.out.println("¿Son iguales por valor?: " + a.equals(b));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoRecord.java && java DemoRecord
```

Nota cómo `sku = sku.trim().toUpperCase();` normaliza el parámetro antes de guardarse en el campo final, de modo que `a.equals(b)` resulta `true`. Además los accesores son `a.sku()`, no `getSku()`.

**Salida esperada:**
```text
Línea: LineaPedido[sku=CAF-001, cantidad=2, precioCentavos=1490]
Subtotal: 2980 centavos
¿Son iguales por valor?: true
```

> **Trampa común:** Intentar reasignar un campo de un `record` o esperar métodos `getSku()`: en records el accesor lleva el nombre exacto del componente (`sku()`).

**Si algo falla:**
- **Error de compilación en `record`:** Verifica que tu `javac -version` sea Java 16 o superior (recomendado Java 21+).

#### Ejercicio verificable 2
¿Qué tres métodos clave de `Object` genera automáticamente el compilador para un `record`?

**Respuesta esperada:** equals, hashCode y toString

</details>

### Tema 3: Interfaces, polimorfismo y composición sobre herencia · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir contratos de comportamiento con `interface`
- aplicar polimorfismo pasando distintas implementaciones al mismo método sin `if` gigantes
- preferir composición (inyectar una interfaz) frente a cadenas rígidas de herencia (`extends`)

**Problema real:** Cada vez que marketing inventa una nueva promoción (Black Friday, Cupón 2x1, Cliente VIP), terminas modificando un `if/else` de 200 líneas que rompe descuentos anteriores.

#### Cómo funciona

```mermaid
flowchart LR
  Cot["Cotizador"] --> Int["interface PoliticaDescuento"]
  Int -.->|"implements"| P1["DescuentoPorcentaje"]
  Int -.->|"implements"| P2["DescuentoFijo"]
```

1. **Declarar el contrato:** `interface PoliticaDescuento { long aplicar(long subtotal); }` define una capacidad clara.
2. **Crear implementaciones independientes:** Cada regla (`DescuentoPorcentaje`, `DescuentoFijo`) vive en su propia clase pequeña y fácil de probar.
3. **Componer en lugar de heredar:** Recibes `PoliticaDescuento` por parámetro o constructor y llamas a `politica.aplicar(subtotal)` sin preguntar qué clase concreta llegó.

#### Conceptos clave
- **Polimorfismo:** Capacidad de tratar distintas implementaciones a través de una interfaz común ejecutando el comportamiento real de cada una.
- **Composición:** Construir comportamientos combinando objetos colaboradores a través de interfaces en lugar de heredar de una clase base rígida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoPolimorfismo.java` para intercambiar políticas de descuento sin tocar la lógica del cotizador:

```java
interface PoliticaDescuento {
    long calcularDescuento(long subtotalCentavos);
}

class DescuentoPorcentaje implements PoliticaDescuento {
    private final int porcentaje;
    DescuentoPorcentaje(int porcentaje) { this.porcentaje = porcentaje; }

    @Override
    public long calcularDescuento(long subtotalCentavos) {
        return (subtotalCentavos * porcentaje) / 100;
    }
}

class DescuentoFijo implements PoliticaDescuento {
    private final long montoCentavos;
    DescuentoFijo(long montoCentavos) { this.montoCentavos = montoCentavos; }

    @Override
    public long calcularDescuento(long subtotalCentavos) {
        return Math.min(montoCentavos, subtotalCentavos);
    }
}

public class DemoPolimorfismo {
    static long totalFinal(long subtotal, PoliticaDescuento politica) {
        return subtotal - politica.calcularDescuento(subtotal);
    }

    public static void main(String[] args) {
        long subtotal = 10000L; // 100.00 USD
        System.out.println("Con 15%: " + totalFinal(subtotal, new DescuentoPorcentaje(15)));
        System.out.println("Con cupón 25.00: " + totalFinal(subtotal, new DescuentoFijo(2500L)));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoPolimorfismo.java && java DemoPolimorfismo
```

El método `totalFinal` nunca usa `if` ni `instanceof`: funciona igual con cualquier nueva política futura que implemente `PoliticaDescuento`. `@Override` le pide al compilador verificar que realmente sobrescribes el método del contrato.

**Salida esperada:**
```text
Con 15%: 8500
Con cupón 25.00: 7500
```

**Trampa común:** Usar herencia (`extends`) solo para reutilizar dos métodos utilitarios; termina acoplando subclases frágiles que se rompen al cambiar la clase padre.

**Si algo falla:**
- **`attempting to assign weaker access privileges`:** Los métodos de una interfaz son implícitamente `public`, así que al implementarlos debes escribir `public`.

#### Ejercicio verificable 3
¿Por qué es recomendable anotar siempre con `@Override` los métodos que implementan una interfaz?

**Respuesta esperada:** Porque el compilador avisa de inmediato si escribes mal el nombre o los parámetros del método del contrato

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Clases, objetos, constructores y encapsulación real**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Programación orientada a objetos: clases, records e interfaces** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Mientras recorres una `List<Pedido>` con `for (Pedido p : pedidos)` llamas `pedidos.remove(p)` y salta `ConcurrentModificationException`. ¿Cómo eliminas de forma segura?

#### Procedimiento recomendado antes de programar (Programación orientada a objetos: clases, records e interfaces)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Crea un `record Cliente(String id, String nombre)` con constructor compacto que rechace `id` o `nombre` en blanco (`isBlank()`) y verifica en `main` que dos instancias con los mismos datos son iguales con `.equals()`.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un DTO inmutable `Cliente(id, nombre)`. **TE PIDEN:** Validar invariantes en el constructor compacto y verificar igualdad por valor.
- **Regla aplicada y por qué (teoría):** Los `record` generan automáticamente `equals`, `hashCode`, `toString` y getters inmutables; el constructor compacto valida antes de asignar campos.
- **Paso 1 · Desarrollo paso a paso:**
```java
record Cliente(String id, String nombre) {
    Cliente {
        if (id == null || id.isBlank()) throw new IllegalArgumentException("id requerido");
        if (nombre == null || nombre.isBlank()) throw new IllegalArgumentException("nombre requerido");
    }
}

public class PruebaCliente {
    public static void main(String[] args) {
        Cliente a = new Cliente("C-01", "Ana");
        Cliente b = new Cliente("C-01", "Ana");
        System.out.println("Iguales: " + a.equals(b) + " -> " + a);
    }
}
```
- **Comprobación:** Ejecuta `javac PruebaCliente.java && java PruebaCliente` y confirma `Iguales: true -> Cliente[id=C-01, nombre=Ana]`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Define una clase `CuentaPuntos` con saldo privado (`int puntos`) que solo permita `acumular(int p)` y `canjear(int p)` validando que `p > 0` y que nunca quede saldo negativo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reglas de negocio para puntos de fidelidad. **TE PIDEN:** Encapsular el estado `puntos` impidiendo mutaciones inválidas desde fuera.
- **Regla aplicada y por qué (teoría):** La encapsulación protege invariantes ocultando los campos `private` y exponiendo únicamente métodos de dominio con validaciones explícitas.
- **Paso 1 · Desarrollo paso a paso:**
```java
public class CuentaPuntos {
    private int puntos;

    public void acumular(int p) {
        if (p <= 0) throw new IllegalArgumentException("Puntos positivos requeridos");
        puntos += p;
    }

    public void canjear(int p) {
        if (p <= 0 || p > puntos) throw new IllegalArgumentException("Saldo insuficiente");
        puntos -= p;
    }

    public int saldo() { return puntos; }

    public static void main(String[] args) {
        CuentaPuntos c = new CuentaPuntos();
        c.acumular(100);
        c.canjear(40);
        System.out.println("Saldo final: " + c.saldo());
    }
}
```
- **Comprobación:** Ejecuta `javac CuentaPuntos.java && java CuentaPuntos` y verifica `Saldo final: 60`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Implementa una nueva política `DescuentoTope(int pct, long topeCentavos)` que implemente `PoliticaDescuento` y verifique en `main` que un descuento del 50 % sobre `10000L` con tope `2000L` devuelve `8000L`.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** La interfaz `PoliticaDescuento` de `DemoPolimorfismo.java`. **TE PIDEN:** Añadir una nueva implementación polimórfica sin modificar el código cliente.
- **Regla aplicada y por qué (teoría):** Programar contra interfaces permite extender comportamiento agregando clases nuevas (Principio Abierto/Cerrado).
- **Paso 1 · Desarrollo paso a paso:**
```java
interface PoliticaDescuento {
    long aplicar(long subtotalCentavos);
}

class DescuentoConTope implements PoliticaDescuento {
    private final int pct;
    private final long topeCentavos;
    DescuentoConTope(int pct, long topeCentavos) {
        this.pct = pct;
        this.topeCentavos = topeCentavos;
    }
    @Override
    public long aplicar(long subtotalCentavos) {
        long rebaja = Math.min((subtotalCentavos * pct) / 100, topeCentavos);
        return subtotalCentavos - rebaja;
    }
}

public class PruebaDescuentoTope {
    public static void main(String[] args) {
        PoliticaDescuento p = new DescuentoConTope(50, 2000L);
        System.out.println("Total con tope: " + p.aplicar(10000L));
    }
}
```
- **Comprobación:** Ejecuta `javac PruebaDescuentoTope.java && java PruebaDescuentoTope` y confirma `Total con tope: 8000`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/java/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/java/3).
