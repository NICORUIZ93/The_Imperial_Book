# Módulo 2: Programación orientada a objetos: clases, records e interfaces

> **De dónde venimos:** En el [Módulo 1: Control de flujo y métodos](/curso/java/1) dejaste listo en `~/labs/java/tienda-aurora`: *Cotizador modular con reglas de descuento por tramo, métodos puros y recorrido de catálogo en arreglos*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Programación orientada a objetos: clases, records e interfaces**.

## Aprende construyendo

### Tema 1: Clases, objetos, constructores y encapsulación real · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir una clase con campos `private` protegidos contra estados inválidos
- validar invariantes directamente en el constructor antes de crear el objeto
- exponer métodos de negocio claros en lugar de dejar campos públicos editables

> **Antes de empezar:** Una **clase** es el plano o molde; un **objeto** es cada instancia concreta creada en memoria con `new Producto(...)`.

> **Problema real:** Con campos `public`, cualquier parte del código puede escribir `producto.stock = -50;` y vender inventario inexistente sin que nadie lo detenga.

> **En palabras sencillas:** Encapsular es poner un mostrador de seguridad alrededor del estado interno: nadie mete la mano a cambiar `stock` directamente; debe pedir `descontarStock(cantidad)` y el objeto valida si hay existencias suficientes.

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

#### Glosario del tema
- **Encapsulación:** Principio de ocultar los detalles internos de un objeto y permitir cambios solo a través de métodos que preservan invariantes.
- **Invariante:** Regla que un objeto debe cumplir siempre durante toda su vida (por ejemplo, `stock >= 0`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `DemoProducto.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `ReglasDescuento.java`, `MetodosCotizador.java`, `CatalogoArreglos.java`) · Comando para probarlo: `javac DemoProducto.java && java DemoProducto`.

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

> **Salida esperada:**
> ```text
> CAF-001 -> stock restante: 7
> ```

> **Trampa común:** Generar automáticamente getters y setters públicos para todos los campos destruye la encapsulación y convierte la clase en una simple bolsa de variables mutables.

> **Si algo falla:**
> - **Dos clases en un archivo:** Solo la clase que coincide con el nombre del archivo (`DemoProducto`) puede declararse `public`; `Producto` queda con visibilidad de paquete en este ejercicio.

> **Dudas frecuentes:**
> - *¿En proyectos reales van en archivos separados?* Sí, desde el Módulo 11 (Gradle) cada clase pública vive en su propio archivo `.java` dentro de su paquete.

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

> **Antes de empezar:** Muchos objetos solo transportan valores (una línea de pedido, una dirección, un dinero). Escribir 60 líneas de getters, `equals`, `hashCode` y `toString` a mano genera errores y ruido.

> **Problema real:** Dos objetos `LineaPedido` con el mismo SKU y cantidad devuelven `false` al compararlos con `.equals()` porque olvidaste sobrescribir `equals` y `hashCode`.

> **En palabras sencillas:** Un `record` es una ficha plastificada: una vez impresa con sus datos (`sku`, `cantidad`, `precioCentavos`), nadie puede borrarla ni alterarla, y dos fichas con los mismos datos se consideran iguales automáticamente.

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

#### Glosario del tema
- **`record`:** Clase especial inmutable de Java diseñada para portar datos con igualdad por valor generada automáticamente por el compilador.
- **Constructor compacto:** Bloque de validación dentro de un `record` que se ejecuta antes de asignar los campos finales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `DemoRecord.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `MetodosCotizador.java`, `CatalogoArreglos.java`, `DemoProducto.java`) · Comando para probarlo: `javac DemoRecord.java && java DemoRecord`.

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

> **Salida esperada:**
> ```text
> Línea: LineaPedido[sku=CAF-001, cantidad=2, precioCentavos=1490]
> Subtotal: 2980 centavos
> ¿Son iguales por valor?: true
> ```

> **Trampa común:** Intentar reasignar un campo de un `record` o esperar métodos `getSku()`: en records el accesor lleva el nombre exacto del componente (`sku()`).

> **Si algo falla:**
> - **Error de compilación en `record`:** Verifica que tu `javac -version` sea Java 16 o superior (recomendado Java 21+).

> **Dudas frecuentes:**
> - *¿Cuándo NO usar `record`?* Cuando el objeto tiene identidad mutable que evoluciona en el tiempo (como una entidad JPA o un inventario que cambia de stock).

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

> **Antes de empezar:** Una **interfaz** describe *qué* sabe hacer un componente (un contrato), sin decir *cómo* lo hace por dentro. Varias clases distintas pueden implementar el mismo contrato.

> **Problema real:** Cada vez que marketing inventa una nueva promoción (Black Friday, Cupón 2x1, Cliente VIP), terminas modificando un `if/else` de 200 líneas que rompe descuentos anteriores.

> **En palabras sencillas:** Una interfaz es un enchufe eléctrico estándar: la pared no necesita saber si conectas una lámpara, un cargador o una cafetera; mientras cumplan el contrato del enchufe, todos funcionan igual.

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

#### Glosario del tema
- **Polimorfismo:** Capacidad de tratar distintas implementaciones a través de una interfaz común ejecutando el comportamiento real de cada una.
- **Composición:** Construir comportamientos combinando objetos colaboradores a través de interfaces en lugar de heredar de una clase base rígida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `DemoPolimorfismo.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `CatalogoArreglos.java`, `DemoProducto.java`, `DemoRecord.java`) · Comando para probarlo: `javac DemoPolimorfismo.java && java DemoPolimorfismo`.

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

> **Salida esperada:**
> ```text
> Con 15%: 8500
> Con cupón 25.00: 7500
> ```

> **Trampa común:** Usar herencia (`extends`) solo para reutilizar dos métodos utilitarios; termina acoplando subclases frágiles que se rompen al cambiar la clase padre.

> **Si algo falla:**
> - **`attempting to assign weaker access privileges`:** Los métodos de una interfaz son implícitamente `public`, así que al implementarlos debes escribir `public`.

> **Dudas frecuentes:**
> - *¿Cuándo usar clase abstracta en vez de interfaz?* Solo cuando varias clases comparten estado mutable común y una relación estricta «es un tipo de». En el 90 % de los casos una interfaz + composición es más limpia.

#### Ejercicio verificable 3
¿Por qué es recomendable anotar siempre con `@Override` los métodos que implementan una interfaz?

**Respuesta esperada:** Porque el compilador avisa de inmediato si escribes mal el nombre o los parámetros del método del contrato

</details>

> **Hacia dónde vamos:** Ya tienes listo *Modelo de dominio de Tienda Aurora con clase Producto encapsulada, record LineaPedido e interfaz PoliticaDescuento* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 3: Colecciones y excepciones](/curso/java/3) continuaremos sobre estos mismos archivos para avanzar a **Colecciones (List, Set, Map) y manejo seguro de excepciones**.
