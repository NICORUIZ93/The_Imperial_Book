# Módulo 0: Objetos y modelado del dominio: clases, records, interfaces, sealed y enum

Aquí aprendes a representar el negocio con tipos: clases que protegen sus reglas, records inmutables, interfaces, jerarquías cerradas con `sealed` y enums con comportamiento. Cierra con el **Taller 1**: el modelo de pedidos de la Tienda Aurora.

## Aprende construyendo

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

#### Detecta el error
Mientras recorres una `List<Pedido>` con `for (Pedido p : pedidos)` llamas `pedidos.remove(p)` y salta `ConcurrentModificationException`. ¿Cómo eliminas de forma segura?

### Tema 4: Jerarquías cerradas con sealed interface y record · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- restringir exactamente qué subtipos pueden implementar una interfaz usando `sealed ... permits`
- combinar `sealed interface` + `record` para modelar estados con datos propios
- dejar que el compilador te avise si agregas un estado nuevo y olvidas manejarlo

**Problema real:** Un pedido guarda 5 campos opcionales (`fechaPago`, `motivoCancelacion`, `guiaEnvio`) que pueden quedar mezclados en estados imposibles como «pagado y cancelado sin motivo».

**Modelo mental:** Una `sealed interface` es un menú cerrado de estados mutuamente excluyentes: un pedido es `Pendiente`, O `Pagado(referencia)`, O `Cancelado(motivo)` — nunca dos a la vez.

#### Cómo funciona

```mermaid
flowchart TD
  Est["sealed interface EstadoPedido"] --> P["record Pendiente()"]
  Est --> Pa["record Pagado(String ref)"]
  Est --> Ca["record Cancelado(String motivo)"]
```

1. **Declarar la interfaz sellada:** `sealed interface EstadoPedido permits Pendiente, Pagado, Cancelado` cierra el conjunto.
2. **Definir cada variante como `record`:** Cada `record` es implícitamente `final` y lleva solo los datos válidos para ese estado.
3. **Evitar campos nulos innecesarios:** `Pendiente` no necesita `motivoCancelacion` en `null`: simplemente no existe en ese tipo.

#### Conceptos clave
- **Tipo sellado (`sealed`):** Clase o interfaz que restringe explícitamente qué subtipos pueden extenderla o implementarla.

[Laboratorio visual interactivo: Pipeline funcional de Java Streams](/visuals/temas/java/modulo-4-streams.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `EstadosSellados.java` en `~/labs/java/tienda-aurora` modelando el ciclo de un pedido sin estados imposibles:

```java
sealed interface EstadoPedido permits Pendiente, Pagado, Cancelado {}
record Pendiente() implements EstadoPedido {}
record Pagado(String referencia) implements EstadoPedido {}
record Cancelado(String motivo) implements EstadoPedido {}

public class EstadosSellados {
    static String describir(EstadoPedido estado) {
        return switch (estado) {
            case Pendiente() -> "Esperando pago";
            case Pagado(String ref) -> "Pagado con ref " + ref;
            case Cancelado(String motivo) -> "Cancelado: " + motivo;
        };
    }

    public static void main(String[] args) {
        System.out.println(describir(new Pendiente()));
        System.out.println(describir(new Pagado("TRX-901")));
        System.out.println(describir(new Cancelado("Sin stock")));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac EstadosSellados.java && java EstadosSellados
```

Observa que el `switch` NO tiene `default`: como `EstadoPedido` es `sealed`, el compilador sabe que solo existen 3 variantes y verifica exhaustividad automáticamente.

**Salida esperada:**
```text
Esperando pago
Pagado con ref TRX-901
Cancelado: Sin stock
```

> **Trampa común:** Añadir un `default` "por si acaso" en un `switch` sobre una jerarquía `sealed`: pierdes la alerta automática del compilador cuando añadas una cuarta variante (`Enviado`) en el futuro.

**Si algo falla:**
- **Error con `case Pagado(String ref)`:** Los *record patterns* y *pattern matching for switch* son estándar desde Java 21 LTS.

#### Ejercicio verificable 1
¿Por qué es mejor omitir la rama `default` en un `switch` sobre una `sealed interface`?

**Respuesta esperada:** Para que el compilador obligue a actualizar el switch si en el futuro se agrega una nueva variante permitida

</details>

### Tema 5: Pattern matching con guardas (when) y desestructuración de records · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- extraer campos directamente en `instanceof` y `case` sin casts manuales
- refinar casos usando cláusulas `when` en `switch`
- evitar cadenas frágiles de `instanceof` + castings repetitivos

**Problema real:** Revisar montos altos dentro de eventos `Pagado` solía requerir `if (e instanceof Pagado) { Pagado p = (Pagado) e; if (p.monto() > ...) }`.

**Modelo mental:** Un patrón en `switch` funciona como un molde con lupa: primero verifica si encaja la forma (`PagoTarjeta(monto)`), extrae `monto` y luego revisa la guarda `when monto >= 50000`.

#### Cómo funciona

```mermaid
flowchart LR
  Ev["EventoPago"] --> Sw{"switch + when"}
  Sw -->|"PagoTarjeta(m) when m >= 50000"| Rev["Revisión antifraude"]
  Sw -->|"PagoTarjeta(m)"| Ok["Aprobado automático"]
  Sw -->|"PagoEfectivo(m)"| Ef["Cobro en entrega"]
```

1. **Desestructurar en el `case`:** `case PagoTarjeta(long m) when m >= 50_000L -> ...` extrae `m` y aplica la regla en un paso.
2. **Ordenar de específico a general:** El caso con guarda `when` siempre va ANTES del caso general `PagoTarjeta(long m)` sin guarda.
3. **Usar `_` si ignoras un campo (Java 22+):** Cuando un campo no se usa en la rama, las variables sin nombre (`_`) documentan esa intención.

#### Conceptos clave
- **Guarda `when`:** Condición booleana adicional dentro de una rama `case` de `switch` en Java 21+.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `PatternMatchingPagos.java` para clasificar pagos aplicando guardas `when`:

```java
sealed interface MedioPago permits PagoTarjeta, PagoEfectivo {}
record PagoTarjeta(long montoCentavos) implements MedioPago {}
record PagoEfectivo(long montoCentavos) implements MedioPago {}

public class PatternMatchingPagos {
    static String evaluar(MedioPago pago) {
        return switch (pago) {
            case PagoTarjeta(long m) when m >= 50_000L -> "Tarjeta monto alto (" + m + "): requiere 3DS";
            case PagoTarjeta(long m) -> "Tarjeta aprobada (" + m + ")";
            case PagoEfectivo(long m) -> "Efectivo contra entrega (" + m + ")";
        };
    }

    public static void main(String[] args) {
        System.out.println(evaluar(new PagoTarjeta(12_000L)));
        System.out.println(evaluar(new PagoTarjeta(75_000L)));
        System.out.println(evaluar(new PagoEfectivo(8_500L)));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac PatternMatchingPagos.java && java PatternMatchingPagos
```

El caso con `when m >= 50_000L` captura `75000` antes de caer en el caso general `PagoTarjeta(long m)`, manteniendo la exhaustividad completa.

**Salida esperada:**
```text
Tarjeta aprobada (12000)
Tarjeta monto alto (75000): requiere 3DS
Efectivo contra entrega (8500)
```

> **Trampa común:** Colocar el `case PagoTarjeta(long m)` general ANTES del caso con `when`: Java lo rechaza en compilación porque el segundo caso queda dominado (inalcanzable).

**Si algo falla:**
- **`this case label is dominated by a preceding case label`:** Sube siempre el caso más específico (con `when`) arriba del caso general.

#### Ejercicio verificable 2
¿En qué orden deben ir `case PagoTarjeta(long m) when m >= 50000` y `case PagoTarjeta(long m)` dentro de un `switch`?

**Respuesta esperada:** Primero el caso específico con la guarda when y después el caso general sin guarda

</details>

### Tema 6: Enums enriquecidos con atributos y reglas de negocio · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reemplazar constantes mágicas de texto (`"EXPRESS"`, `"ESTANDAR"`) por `enum` seguros
- asociar datos y métodos directamente a cada constante de un `enum`
- usar `EnumSet` y `EnumMap` cuando trabajes con colecciones de enums

**Problema real:** Un desarrollador escribe `"EXPRES"` con una sola `S` en un `String`; el programa compila bien y cobra tarifa equivocada en producción.

**Modelo mental:** Un `enum` es un interruptor con posiciones físicas fijas (`ESTANDAR`, `EXPRESS`, `PRIORITARIO`): no existe posición intermedia ni falta de ortografía posible.

#### Cómo funciona

```mermaid
flowchart LR
  E["TipoEnvio.EXPRESS"] --> A1["diasHabiles = 2"]
  E --> A2["recargoCentavos = 900"]
  E --> A3["calcularTotal(subtotal)"]
```

1. **Declarar constantes con sus datos:** `ESTANDAR(5, 0), EXPRESS(2, 900)` une código y tarifas en un único lugar.
2. **Encapsular cálculo en el `enum`:** El método `long recargo()` elimina `switch` repetidos por todo el sistema.
3. **Convertir desde texto con cuidado:** Si recibes texto externo, valida o mapea en un método `fromCodigo` que devuelva `Optional<TipoEnvio>`.

#### Conceptos clave
- **`enum`:** Tipo de dato con un conjunto fijo de constantes que en Java puede encapsular campos y métodos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoEnumEnvio.java` para modelar tarifas y tiempos de envío sin `String` mágicos:

```java
enum TipoEnvio {
    ESTANDAR(5, 0L),
    EXPRESS(2, 900L),
    PRIORITARIO(1, 1800L);

    private final int diasHabiles;
    private final long recargoCentavos;

    TipoEnvio(int diasHabiles, long recargoCentavos) {
        this.diasHabiles = diasHabiles;
        this.recargoCentavos = recargoCentavos;
    }

    public int diasHabiles() { return diasHabiles; }
    public long totalConEnvio(long subtotal) { return subtotal + recargoCentavos; }
}

public class DemoEnumEnvio {
    public static void main(String[] args) {
        for (TipoEnvio tipo : TipoEnvio.values()) {
            System.out.printf("%-11s -> %d días | Total: %.2f%n",
                    tipo.name(), tipo.diasHabiles(), tipo.totalConEnvio(5000L) / 100.0);
        }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoEnumEnvio.java && java DemoEnumEnvio
```

El constructor de un `enum` es siempre privado. `TipoEnvio.values()` devuelve todas las constantes en su orden de declaración.

**Salida esperada:**
```text
ESTANDAR    -> 5 días | Total: 50.00
EXPRESS     -> 2 días | Total: 59.00
PRIORITARIO -> 1 días | Total: 68.00
```

**Trampa común:** Guardar `enum.ordinal()` (0, 1, 2) en una base de datos: si alguien reordena las constantes en el código, todos los registros viejos cambian de significado; persiste siempre `name()`.

**Si algo falla:**
- **`IllegalArgumentException: No enum constant` en `valueOf`:** `TipoEnvio.valueOf` distingue mayúsculas y falla si llega texto desconocido; normaliza y valida primero.

#### Ejercicio verificable 3
¿Por qué nunca debes persistir `enum.ordinal()` en base de datos y qué debes guardar en su lugar?

**Respuesta esperada:** Porque reordenar las constantes corrompe los datos históricos; guarda siempre name() o un código explícito

</details>

#### Detecta el error
Mientras recorres una `List<Pedido>` con `for (Pedido p : pedidos)` llamas `pedidos.remove(p)` y salta `ConcurrentModificationException`. ¿Cómo eliminas de forma segura?

### Tema 7: Inmutabilidad real en records que contienen colecciones · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- descubrir por qué un `record` con una `List` mutable NO es inmutable por sí solo
- blindar colecciones en el constructor compacto usando `List.copyOf(...)`
- garantizar que modificar la lista original del llamador nunca corrompa un pedido ya creado

**Problema real:** Creas un `Pedido` con una `ArrayList` de líneas, apruebas el cobro y luego otro método hace `listaOriginal.clear()`, dejando el pedido cobrado vacío.

**Modelo mental:** Declarar un campo `final` es atornillar la carpeta al escritorio, pero si dejas hojas sueltas mutables dentro, cualquiera puede arrancarlas; `List.copyOf` plastifica una copia propia de las hojas al entrar.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["ArrayList externa"] -->|"List.copyOf(lineas)"| Int["Lista inmutable interna"]
  Ext -->|"ext.add('extra')"| NoEff["Pedido permanece 100% intacto"]
```

1. **Blindar en el constructor compacto:** `lineas = List.copyOf(lineas);` crea una copia inmutable independiente (y si ya era inmutable, reutiliza sin copiar extra).
2. **Comprobar que nadie puede mutar la salida:** Intentar `pedido.lineas().add(...)` lanza `UnsupportedOperationException`.
3. **Combinar con elementos inmutables:** Si los elementos dentro de la lista también son `record`s inmutables, logras inmutabilidad profunda real.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `PedidoInmutable.java` en `~/labs/java/tienda-aurora` para blindar un `record` frente a mutaciones externas:

```java
import java.util.*;

record PedidoSeguro(String id, List<String> skus) {
    PedidoSeguro {
        skus = List.copyOf(skus);
    }
}

public class PedidoInmutable {
    public static void main(String[] args) {
        List<String> carritoTemporal = new ArrayList<>();
        carritoTemporal.add("CAF-001");
        PedidoSeguro pedido = new PedidoSeguro("PED-500", carritoTemporal);

        carritoTemporal.add("HACK-999"); // mutamos la lista original
        System.out.println("Carrito temporal : " + carritoTemporal);
        System.out.println("Pedido blindado  : " + pedido.skus());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac PedidoInmutable.java && java PedidoInmutable
```

Al añadir `"HACK-999"` a `carritoTemporal`, `pedido.skus()` sigue teniendo solo `["CAF-001"]` gracias a `List.copyOf(skus)` en el constructor compacto.

**Salida esperada:**
```text
Carrito temporal : [CAF-001, HACK-999]
Pedido blindado  : [CAF-001]
```

> **Trampa común:** Usar `Collections.unmodifiableList(skus)` en el constructor: eso solo crea una vista de solo lectura sobre la MISMA lista externa, así que mutar `carritoTemporal` SÍ corrompe el pedido.

**Si algo falla:**
- **`NullPointerException` en `List.copyOf`:** `List.copyOf` rechaza listas `null` o con elementos `null`; valida antes si necesitas mensaje personalizado.

#### Ejercicio verificable 1
¿Por qué `List.copyOf(lista)` protege mejor un constructor que `Collections.unmodifiableList(lista)`?

**Respuesta esperada:** Porque List.copyOf desvincula la copia de la lista externa mutable, mientras unmodifiableList solo crea una vista sobre la lista original

</details>

### Tema 8: Clases anidadas estáticas frente a internas (fuga de this$0) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir una clase anidada `static` de una clase interna no estática
- entender la referencia oculta `this$0` que retiene a la clase contenedora en memoria
- aplicar la regla de declarar siempre `static class` salvo que realmente necesites el estado de la instancia externa

**Problema real:** Un objeto grande de 50 MB (caché temporal) crea una clase interna pequeña y la devuelve a un listener de larga vida; los 50 MB jamás pueden ser liberados por el recolector de basura.

**Modelo mental:** Una clase interna no estática lleva una cuerda invisible atada al edificio entero; marcarla `static` corta esa cuerda para que viaje liviana y sola.

#### Cómo funciona

```mermaid
flowchart LR
  Inner["class Interna (sin static)"] -->|"retiene this$0"| Big["ObjetoPadre (50 MB atrapados)"]
  Static["static class Anidada"] -.->|"sin referencia oculta"| Free["ObjetoPadre liberado por GC"]
```

1. **Añadir `static` por defecto:** `static class Resumen { ... }` no guarda referencia a la instancia externa.
2. **Usar `record` anidado:** Todo `record` declarado dentro de otra clase es implícitamente `static` en Java.
3. **Inspeccionar el efecto:** Una clase `static` se instancia directo (`new Contenedor.Resumen(...)`) sin necesitar un `new Contenedor()`.

#### Conceptos clave
- **`this$0`:** Campo sintético generado por `javac` dentro de clases internas no estáticas apuntando a la instancia externa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `ClasesAnidadas.java` para comprobar cómo una clase `static` anidada vive independiente de la instancia padre:

```java
public class ClasesAnidadas {
    private final String etiqueta = "ContenedorPesado";

    static class ResumenLiviano {
        private final String texto;
        ResumenLiviano(String texto) { this.texto = texto; }
        String texto() { return texto; }
    }

    public static void main(String[] args) {
        ResumenLiviano resumen = new ClasesAnidadas.ResumenLiviano("Pedido PED-502 listo");
        System.out.println("Instanciado sin retener padre: " + resumen.texto());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac ClasesAnidadas.java && java ClasesAnidadas
```

`ResumenLiviano` puede instanciarse sin crear un `ClasesAnidadas` y no mantiene ningún puntero `this$0` hacia `etiqueta`.

**Salida esperada:**
```text
Instanciado sin retener padre: Pedido PED-502 listo
```

**Trampa común:** Crear clases internas no estáticas para Builders, nodos de lista o DTOs dentro de servicios pesados: retienen la instancia del servicio entero.

**Si algo falla:**
- **`non-static variable cannot be referenced from a static context`:** Si tu clase anidada `static` necesita un dato del padre, pásalo explícitamente por constructor en vez de quitar `static`.

#### Ejercicio verificable 3
¿Por qué una clase interna no estática puede provocar fugas de memoria si sobrevive más que su clase externa?

**Respuesta esperada:** Porque guarda una referencia oculta (this$0) hacia la instancia externa que impide al recolector de basura liberarla

</details>

#### Detecta el error
Un endpoint compara tokens con `if (token == "secreto")` y devuelve `false` aunque el texto sea idéntico. ¿Qué compara `==` en objetos Java frente a `.equals()`?

## Taller 1: El modelo de pedidos de la Tienda Aurora

> **Qué vas a construir:** los tipos que representan un pedido real: `Producto` y `LineaPedido` como records que se validan solos, `NivelCliente` como enum con su regla de descuento, un `Pedido` que protege sus líneas y los métodos de pago como jerarquía `sealed` que el compilador revisa por ti.
> **Tiempo:** 60–75 min · **Probado con:** JDK 25. Las salidas de este taller son reales.

```mermaid
classDiagram
  class Pedido { -nivel: NivelCliente; -lineas: List; +agregar(); +total(pago) }
  Pedido --> "*" LineaPedido
  LineaPedido --> Producto
  Pedido --> NivelCliente
  MetodoPago <|.. Tarjeta
  MetodoPago <|.. Transferencia
  MetodoPago <|.. ContraEntrega
```

### Paso 0. Prepara el archivo

Todo el taller vive en un solo archivo, `Pedidos.java`, dentro de `~/labs/java/tienda-aurora`. Java permite varias clases en un archivo siempre que **solo una** sea `public` y se llame como el archivo. Lo ejecutarás sin compilar aparte, con el lanzador de código fuente:

```bash
cd ~/labs/java/tienda-aurora
java Pedidos.java
```

### Paso 1. Productos y líneas que se validan solos

Un `record` genera constructor, getters, `equals`, `hashCode` y `toString`. El **constructor compacto** (sin paréntesis) se ejecuta antes de asignar los campos: es el sitio para rechazar datos inválidos, de modo que **no pueda existir** un producto con precio cero.

```java
import java.util.ArrayList;
import java.util.List;

record Producto(String sku, String nombre, long precioCentavos) {
    Producto {
        if (sku == null || sku.isBlank()) {
            throw new IllegalArgumentException("El SKU es obligatorio");
        }
        if (precioCentavos <= 0) {
            throw new IllegalArgumentException("Precio inválido para " + sku + ": " + precioCentavos);
        }
    }
}

record LineaPedido(Producto producto, int cantidad) {
    LineaPedido {
        if (cantidad <= 0) {
            throw new IllegalArgumentException("Cantidad inválida: " + cantidad);
        }
    }

    long subtotal() {
        return producto.precioCentavos() * cantidad;
    }
}
```

### Paso 2. El nivel del cliente como enum con comportamiento

En el Taller 0 el descuento era un `switch` sobre texto: un error de tipeo (`"0RO"` con cero) pasaba sin aviso. Con un enum, cada nivel **lleva** su porcentaje y el compilador no acepta valores que no existen.

```java
enum NivelCliente {
    ORO(15), PLATA(8), BASE(0);

    private final int porcentaje;

    NivelCliente(int porcentaje) {
        this.porcentaje = porcentaje;
    }

    long descuentoSobre(long centavos) {
        return centavos * porcentaje / 100;
    }
}
```

### Paso 3. Métodos de pago como jerarquía sellada

`sealed ... permits` fija la lista completa de tipos posibles. A cambio, un `switch` sobre `MetodoPago` puede comprobar que cubriste **todos** los casos, sin `default`.

```java
sealed interface MetodoPago permits Tarjeta, Transferencia, ContraEntrega {}
record Tarjeta(String ultimos4, int cuotas) implements MetodoPago {}
record Transferencia(String banco) implements MetodoPago {}
record ContraEntrega() implements MetodoPago {}
```

### Paso 4. El Pedido protege sus líneas

`Pedido` es una clase normal porque **cambia** (se le agregan líneas). La lista es `private` y `lineas()` devuelve una copia inmodificable con `List.copyOf`: desde fuera se puede leer, pero no alterar.

```java
class Pedido {
    private final NivelCliente nivel;
    private final List<LineaPedido> lineas = new ArrayList<>();

    Pedido(NivelCliente nivel) {
        this.nivel = nivel;
    }

    void agregar(Producto producto, int cantidad) {
        lineas.add(new LineaPedido(producto, cantidad));
    }

    List<LineaPedido> lineas() {
        return List.copyOf(lineas);
    }

    long subtotal() {
        long suma = 0;
        for (LineaPedido linea : lineas) {
            suma += linea.subtotal();
        }
        return suma;
    }

    long total(MetodoPago pago) {
        long conDescuento = subtotal() - nivel.descuentoSobre(subtotal());
        return conDescuento + comision(pago, conDescuento);
    }

    static long comision(MetodoPago pago, long base) {
        return switch (pago) {
            case Tarjeta t when t.cuotas() > 1 -> base * 3 / 100;
            case Tarjeta t -> 0;
            case Transferencia tr -> 0;
            case ContraEntrega ce -> 500;
        };
    }
}
```

| Regla de negocio | Dónde vive |
|---|---|
| Tarjeta a cuotas cobra 3 % | `case Tarjeta t when t.cuotas() > 1` (patrón con guarda) |
| Contra entrega cobra $5.00 fijos | `case ContraEntrega ce -> 500` |
| El orden importa | El caso con `when` va **antes** del caso general `Tarjeta t`; al revés, el compilador marca el segundo como inalcanzable. |

### Paso 5. Úsalo todo desde main

```java
public class Pedidos {
    public static void main(String[] args) {
        Producto teclado = new Producto("TEC-1042", "Teclado", 4500);
        Producto monitor = new Producto("MON-3001", "Monitor", 89900);

        Pedido pedido = new Pedido(NivelCliente.ORO);
        pedido.agregar(teclado, 2);
        pedido.agregar(monitor, 1);

        for (LineaPedido l : pedido.lineas()) {
            System.out.printf("%-8s x%d = %s%n", l.producto().nombre(), l.cantidad(), pesos(l.subtotal()));
        }
        System.out.println("Subtotal: " + pesos(pedido.subtotal()));

        List<MetodoPago> pagos = List.of(
                new Tarjeta("4242", 1),
                new Tarjeta("4242", 6),
                new Transferencia("Banco Aurora"),
                new ContraEntrega());
        for (MetodoPago pago : pagos) {
            System.out.printf("%-45s -> total %s%n", pago, pesos(pedido.total(pago)));
        }

        try {
            pedido.lineas().add(new LineaPedido(teclado, 1));
        } catch (UnsupportedOperationException e) {
            System.out.println("Bloqueado: nadie puede modificar las líneas desde fuera del Pedido");
        }
        try {
            new Producto("ERR-0", "Gratis", 0);
        } catch (IllegalArgumentException e) {
            System.out.println("Rechazado: " + e.getMessage());
        }
    }

    static String pesos(long c) {
        return String.format("$%d.%02d", c / 100, c % 100);
    }
}
```

```bash
java Pedidos.java
```

**Salida real:**
```text
Teclado  x2 = $90.00
Monitor  x1 = $899.00
Subtotal: $989.00
Tarjeta[ultimos4=4242, cuotas=1]              -> total $840.65
Tarjeta[ultimos4=4242, cuotas=6]              -> total $865.86
Transferencia[banco=Banco Aurora]             -> total $840.65
ContraEntrega[]                               -> total $845.65
Bloqueado: nadie puede modificar las líneas desde fuera del Pedido
Rechazado: Precio inválido para ERR-0: 0
```

**Comprueba:** el total con tarjeta a 1 cuota (`$840.65`) es el mismo del Taller 0, porque las reglas no cambiaron: solo cambió dónde viven. A 6 cuotas se suma 3 % de `840.65` = `25.21`.

### Paso 6. Deja que el compilador te avise

Añade un medio de pago nuevo **sin** tocar el `switch`:

```java
sealed interface MetodoPago permits Tarjeta, Transferencia, ContraEntrega, Cripto {}
record Cripto(String red) implements MetodoPago {}
```

```bash
javac Pedidos.java
```

**Salida real:**
```text
Pedidos.java:77: error: the switch expression does not cover all possible input values
        return switch (pago) {
               ^
1 error
```

Este error es la razón de usar `sealed`: en un sistema grande, el compilador te muestra **cada** sitio que debes actualizar. Añade `case Cripto c -> base * 1 / 100;` y vuelve a ejecutar.

### Si algo falla

| Síntoma | Causa | Solución |
|---|---|---|
| `class Producto is public, should be declared in a file named Producto.java` | Pusiste `public` a un tipo que no es `Pedidos` | Solo `Pedidos` lleva `public`. |
| `error: this case label is dominated by a preceding case label` | `case Tarjeta t` está antes que `case Tarjeta t when ...` | Pon primero el caso más específico (con `when`). |
| `class is not allowed to extend sealed class` | Implementaste `MetodoPago` en un tipo que no está en `permits` | Añádelo a la lista `permits`. |
| `java: invalid source release` o `patterns in switch are a preview feature` | Tu JDK es menor que 21 | Instala JDK 21 o superior. |

### Retos para afianzar

1. Haz que `Pedido.agregar` sume la cantidad si el mismo SKU ya existe, en lugar de crear otra línea.
2. Agrega el nivel `DIAMANTE(20)` y comprueba que no tienes que tocar `Pedido`.
3. Crea `record Cupon(String codigo, int porcentaje)` y un método `total(MetodoPago, Cupon)` que aplique el cupón **antes** de la comisión.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Crea un `record Cliente(String id, String nombre)` con constructor compacto que rechace `id` o `nombre` en blanco (`isBlank()`) y verifica en `main` que dos instancias con los mismos datos son iguales con `.equals()`.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Los `record` generan automáticamente `equals`, `hashCode`, `toString` y getters inmutables; el constructor compacto valida antes de asignar campos.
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

- **Regla aplicada y por qué (teoría):** La encapsulación protege invariantes ocultando los campos `private` y exponiendo únicamente métodos de dominio con validaciones explícitas.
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

- **Regla aplicada y por qué (teoría):** Programar contra interfaces permite extender comportamiento agregando clases nuevas (Principio Abierto/Cerrado).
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
