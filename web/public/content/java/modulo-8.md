# Módulo 8: Modelado moderno de dominio: sealed, pattern matching y enum

> **De dónde venimos:** En el [Módulo 7: Concurrencia práctica](/curso/java/7) dejaste listo en `~/labs/java/tienda-aurora`: *Cotizador paralelo que consulta stock y tarifa simultáneamente con CompletableFuture y Virtual Threads cerrados limpiamente*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Modelado moderno de dominio: sealed, pattern matching y enum**.

## Aprende construyendo

### Tema 1: Jerarquías cerradas con sealed interface y record · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- restringir exactamente qué subtipos pueden implementar una interfaz usando `sealed ... permits`
- combinar `sealed interface` + `record` para modelar estados con datos propios
- dejar que el compilador te avise si agregas un estado nuevo y olvidas manejarlo

> **Antes de empezar:** En una interfaz normal cualquiera puede crear una implementación desconocida; una `sealed interface` enumera explícitamente todos sus subtipos permitidos.

> **Problema real:** Un pedido guarda 5 campos opcionales (`fechaPago`, `motivoCancelacion`, `guiaEnvio`) que pueden quedar mezclados en estados imposibles como «pagado y cancelado sin motivo».

> **Modelo mental:** Una `sealed interface` es un menú cerrado de estados mutuamente excluyentes: un pedido es `Pendiente`, O `Pagado(referencia)`, O `Cancelado(motivo)` — nunca dos a la vez.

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

#### Glosario del tema
- **Tipo sellado (`sealed`):** Clase o interfaz que restringe explícitamente qué subtipos pueden extenderla o implementarla.
- **Tipo suma (*sum type*):** Modelo algebraico donde un valor pertenece exactamente a una de varias variantes finitas.


[Laboratorio visual interactivo: Pipeline funcional de Java Streams](/visuals/temas/java/modulo-4-streams.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `EstadosSellados.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `DemoExecutor.java`, `DemoCompletableFuture.java`, `DemoVirtualThreads.java`) · Comando para probarlo: `javac EstadosSellados.java && java EstadosSellados`.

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

> **Salida esperada:**
> ```text
> Esperando pago
> Pagado con ref TRX-901
> Cancelado: Sin stock
> ```

> **Trampa común:** Añadir un `default` "por si acaso" en un `switch` sobre una jerarquía `sealed`: pierdes la alerta automática del compilador cuando añadas una cuarta variante (`Enviado`) en el futuro.

> **Si algo falla:**
> - **Error con `case Pagado(String ref)`:** Los *record patterns* y *pattern matching for switch* son estándar desde Java 21 LTS.

> **Dudas frecuentes:**
> - *¿Debo escribir `permits` si todos los subtipos están en el mismo archivo?* Java permite omitir `permits` cuando están en el mismo archivo, aunque escribirlo hace la intención aún más legible.

#### Ejercicio verificable 1
¿Por qué es mejor omitir la rama `default` en un `switch` sobre una `sealed interface`?

**Respuesta esperada:** Para que el compilador obligue a actualizar el switch si en el futuro se agrega una nueva variante permitida

</details>

### Tema 2: Pattern matching con guardas (when) y desestructuración de records · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- extraer campos directamente en `instanceof` y `case` sin casts manuales
- refinar casos usando cláusulas `when` en `switch`
- evitar cadenas frágiles de `instanceof` + castings repetitivos

> **Antes de empezar:** Con *pattern matching* puedes comprobar el tipo de un objeto, abrir sus campos y aplicar una condición `when` en una sola línea segura.

> **Problema real:** Revisar montos altos dentro de eventos `Pagado` solía requerir `if (e instanceof Pagado) { Pagado p = (Pagado) e; if (p.monto() > ...) }`.

> **Modelo mental:** Un patrón en `switch` funciona como un molde con lupa: primero verifica si encaja la forma (`PagoTarjeta(monto)`), extrae `monto` y luego revisa la guarda `when monto >= 50000`.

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

#### Glosario del tema
- **Guarda `when`:** Condición booleana adicional dentro de una rama `case` de `switch` en Java 21+.
- **Desestructuración (*record pattern*):** Extracción directa de los componentes de un `record` en el mismo patrón que comprueba su tipo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `PatternMatchingPagos.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `DemoCompletableFuture.java`, `DemoVirtualThreads.java`, `EstadosSellados.java`) · Comando para probarlo: `javac PatternMatchingPagos.java && java PatternMatchingPagos`.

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

> **Salida esperada:**
> ```text
> Tarjeta aprobada (12000)
> Tarjeta monto alto (75000): requiere 3DS
> Efectivo contra entrega (8500)
> ```

> **Trampa común:** Colocar el `case PagoTarjeta(long m)` general ANTES del caso con `when`: Java lo rechaza en compilación porque el segundo caso queda dominado (inalcanzable).

> **Si algo falla:**
> - **`this case label is dominated by a preceding case label`:** Sube siempre el caso más específico (con `when`) arriba del caso general.

> **Dudas frecuentes:**
> - *¿Cómo maneja `switch` un valor `null`?* Puedes añadir `case null -> ...` explícitamente en Java 21+ para no lanzar `NullPointerException`.

#### Ejercicio verificable 2
¿En qué orden deben ir `case PagoTarjeta(long m) when m >= 50000` y `case PagoTarjeta(long m)` dentro de un `switch`?

**Respuesta esperada:** Primero el caso específico con la guarda when y después el caso general sin guarda

</details>

### Tema 3: Enums enriquecidos con atributos y reglas de negocio · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reemplazar constantes mágicas de texto (`"EXPRESS"`, `"ESTANDAR"`) por `enum` seguros
- asociar datos y métodos directamente a cada constante de un `enum`
- usar `EnumSet` y `EnumMap` cuando trabajes con colecciones de enums

> **Antes de empezar:** Un `enum` en Java es una clase completa con un conjunto fijo de instancias conocidas en compilación: puede tener campos `final`, constructor privado y métodos propios.

> **Problema real:** Un desarrollador escribe `"EXPRES"` con una sola `S` en un `String`; el programa compila bien y cobra tarifa equivocada en producción.

> **Modelo mental:** Un `enum` es un interruptor con posiciones físicas fijas (`ESTANDAR`, `EXPRESS`, `PRIORITARIO`): no existe posición intermedia ni falta de ortografía posible.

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

#### Glosario del tema
- **`enum`:** Tipo de dato con un conjunto fijo de constantes que en Java puede encapsular campos y métodos.
- **Constante mágica (*magic string*):** Literal repetido sin validación de compilador (`"EXPRESS"`) propenso a errores tipográficos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `DemoEnumEnvio.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `DemoVirtualThreads.java`, `EstadosSellados.java`, `PatternMatchingPagos.java`) · Comando para probarlo: `javac DemoEnumEnvio.java && java DemoEnumEnvio`.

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

> **Salida esperada:**
> ```text
> ESTANDAR    -> 5 días | Total: 50.00
> EXPRESS     -> 2 días | Total: 59.00
> PRIORITARIO -> 1 días | Total: 68.00
> ```

> **Trampa común:** Guardar `enum.ordinal()` (0, 1, 2) en una base de datos: si alguien reordena las constantes en el código, todos los registros viejos cambian de significado; persiste siempre `name()`.

> **Si algo falla:**
> - **`IllegalArgumentException: No enum constant` en `valueOf`:** `TipoEnvio.valueOf` distingue mayúsculas y falla si llega texto desconocido; normaliza y valida primero.

> **Dudas frecuentes:**
> - *¿Puedo usar `==` para comparar dos `enum`?* Sí: cada constante existe una única vez en la JVM, así que `tipo == TipoEnvio.EXPRESS` es seguro incluso ante `null`.

#### Ejercicio verificable 3
¿Por qué nunca debes persistir `enum.ordinal()` en base de datos y qué debes guardar en su lugar?

**Respuesta esperada:** Porque reordenar las constantes corrompe los datos históricos; guarda siempre name() o un código explícito

</details>

> **Hacia dónde vamos:** Ya tienes listo *Máquina de estados de Pedido (Pendiente, Pagado, Cancelado) verificada exhaustivamente en compilación* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 9: Inmutabilidad y referencias](/curso/java/9) continuaremos sobre estos mismos archivos para avanzar a **Inmutabilidad profunda, copias defensivas y memoria de referencias**.
