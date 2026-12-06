# Módulo 4: Genéricos y programación funcional en Java

> **De dónde venimos:** En el [Módulo 3: Colecciones y excepciones](/curso/java/3) dejaste listo en `~/labs/java/tienda-aurora`: *Inventario dinámico con búsqueda O(1) en Map, control de duplicados en Set y lectura segura con try-with-resources*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Genéricos y programación funcional en Java**.

## Aprende construyendo

### Tema 1: Genéricos seguros: clases, métodos y comodines (? extends / ? super) · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir clases y métodos genéricos (`<T>`) sin recurrir a casts inseguros sobre `Object`
- aplicar la regla PECS (*Producer Extends, Consumer Super*) al diseñar APIs con colecciones
- entender el borrado de tipos (*type erasure*) en tiempo de ejecución

> **Antes de empezar:** Ya usaste `List<String>`; ahora aprenderás a crear tus propios tipos parametrizados (`Resultado<T>`) para que el compilador detecte errores de tipo antes de ejecutar.

> **Problema real:** Un método antiguo devuelve `Object` para servir a cualquier tipo; un desarrollador hace `(Producto) respuesta` cuando venía un `String` y el servidor explota en producción con `ClassCastException`.

> **Modelo mental:** Un genérico es una caja transparente etiquetada en fábrica: si creas `Resultado<Producto>`, el compilador te impide meter un `Integer` dentro y te entrega un `Producto` sin adivinar ni castear.

#### Cómo funciona

```mermaid
flowchart LR
  Res["Resultado<T>"] -->|"T = Producto"| P["Resultado<Producto> (sin cast)"]
  Res -->|"T = Long"| L["Resultado<Long> (sin cast)"]
```

1. **Declarar parámetro de tipo `<T>`:** `record Resultado<T>(boolean ok, T valor, String error)` sirve para cualquier tipo `T` con seguridad estática.
2. **Restringir con `extends`:** `static <T extends Number> double sumar(List<T> items)` garantiza que solo lleguen números.
3. **Aplicar PECS:** Si el método solo **lee** de una lista usa `List<? extends Number>`; si **escribe** en ella usa `List<? super Integer>`.

#### Glosario del tema
- **PECS:** Regla mnemotécnica *Producer Extends, Consumer Super* para elegir entre `? extends T` y `? super T`.
- **Type erasure:** Mecanismo de la JVM donde los parámetros genéricos se verifican en compilación y se borran en el bytecode.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `DemoGenericos.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `InventarioColecciones.java`, `ContratoHash.java`, `ManejoExcepciones.java`) · Comando para probarlo: `javac DemoGenericos.java && java DemoGenericos`.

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

> **Salida esperada:**
> ```text
> r1=Resultado[ok=true, valor=PED-1001, error=null] | r2=Resultado[ok=false, valor=null, error=Cupón expirado]
> Suma enteros: 60.0
> Suma doubles: 4.0
> ```

> **Trampa común:** Intentar hacer `new T()` o `instanceof List<String>` dentro de un método genérico: falla por *type erasure*.

> **Si algo falla:**
> - **`incompatible types: List<Integer> cannot be converted to List<Number>`:** Cambia el parámetro a `List<? extends Number>`.

> **Dudas frecuentes:**
> - *¿Por qué `List<Integer>` no es subtipo de `List<Number>`?* Porque si lo fuera, podrías añadir un `Double` a una lista que en realidad era de `Integer`, corrompiendo la seguridad de tipos.

#### Ejercicio verificable 1
Según la regla PECS, ¿qué comodín usas si un método solo va a leer elementos numéricos de una lista?

**Respuesta esperada:** ? extends Number

</details>

### Tema 2: Lambdas e interfaces funcionales: Predicate, Function, Consumer y Supplier · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir expresiones lambda concisas para implementar interfaces funcionales
- identificar las cuatro interfaces funcionales base de `java.util.function`
- reemplazar clases anónimas verbosas por lambdas y referencias a métodos (`::`)

> **Antes de empezar:** Una **interfaz funcional** es una interfaz con un único método abstracto (como `PoliticaDescuento` del Módulo 2). Java permite implementarla al vuelo con `x -> ...`.

> **Problema real:** Escribir una clase nueva de 15 líneas solo para filtrar productos activos o formatear un precio llena el proyecto de ruido innecesario.

> **Modelo mental:** Las 4 interfaces estándar cubren casi cualquier pieza lógica: `Predicate<T>` pregunta sí/no (`T -> boolean`), `Function<T,R>` transforma (`T -> R`), `Consumer<T>` ejecuta una acción (`T -> void`) y `Supplier<T>` produce un valor (`() -> T`).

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

#### Glosario del tema
- **Interfaz funcional (`@FunctionalInterface`):** Interfaz con exactamente un método abstracto, apta para expresiones lambda.
- **Referencia a método (`::`):** Atajo sintáctico para pasar un método existente como implementación de una interfaz funcional.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `CuatroFormasFuncionales.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `ContratoHash.java`, `ManejoExcepciones.java`, `DemoGenericos.java`) · Comando para probarlo: `javac CuatroFormasFuncionales.java && java CuatroFormasFuncionales`.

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

> **Salida esperada:**
> ```text
> Total a pagar: USD 134.10
> ```

> **Trampa común:** Intentar modificar una variable local no `final` dentro de una lambda: Java exige que las variables locales capturadas sean *efectivamente finales*.

> **Si algo falla:**
> - **`local variables referenced from a lambda expression must be final or effectively final`:** No reasignes esa variable local fuera o dentro de la lambda; usa un parámetro o un retorno.

> **Dudas frecuentes:**
> - *¿Cómo evito autoboxing innecesario con primitivos?* Existen versiones primitivas especializadas como `IntPredicate`, `LongFunction` o `ToLongFunction`.

#### Ejercicio verificable 2
¿Qué interfaz funcional de `java.util.function` recibe un valor `T` y devuelve `boolean`?

**Respuesta esperada:** Predicate

</details>

### Tema 3: Composición funcional con and, negate y andThen · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- encadenar validaciones limpias con `Predicate.and()`, `or()` y `negate()`
- componer transformaciones paso a paso con `Function.andThen()` y `compose()`
- construir reglas de negocio declarativas sin anidamientos profundos

> **Antes de empezar:** Las interfaces funcionales de Java incluyen métodos `default` (`and`, `or`, `andThen`) para combinar piezas pequeñas en reglas más ricas.

> **Problema real:** Un validador mezcla cinco condiciones de fraude y negocio en un único bloque `if` críptico imposible de reutilizar en otros servicios.

> **Modelo mental:** Componer funciones es ensamblar piezas de LEGO: creas piezas atómicas (`tieneStock`, `montoValido`, `aplicarIva`, `formatear`) y las conectas en línea sin duplicar lógica.

#### Cómo funciona

```mermaid
flowchart LR
  P1["montoPositivo"] -->|"and"| P2["dentroDeLimite"]
  F1["aplicarDescuento"] -->|"andThen"| F2["aplicarIva"]
```

1. **Combinar predicados:** `Predicate<Long> valido = montoPositivo.and(dentroDeLimite);` lee casi como español natural.
2. **Encadenar transformaciones:** `f1.andThen(f2)` ejecuta primero `f1` y pasa su resultado a `f2`.
3. **Evitar efectos secundarios:** Mantén tus funciones puras (misma entrada -> misma salida) para probarlas en milisegundos.

#### Glosario del tema
- **`andThen`:** Método de `Function` que crea una función nueva aplicando primero la función actual y luego la pasada como argumento.
- **Función pura:** Función que no modifica estado externo y siempre devuelve el mismo resultado para las mismas entradas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `ComposicionReglas.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `ManejoExcepciones.java`, `DemoGenericos.java`, `CuatroFormasFuncionales.java`) · Comando para probarlo: `javac ComposicionReglas.java && java ComposicionReglas`.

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

> **Salida esperada:**
> ```text
> Pedido aprobado -> $214.20
> ```

> **Trampa común:** Confundir `f1.andThen(f2)` (primero `f1`, luego `f2`) con `f1.compose(f2)` (primero `f2`, luego `f1`).

> **Si algo falla:**
> - **Número distinto al esperado:** Recuerda que la división entera trunca decimales; comprueba cada paso por separado si cambias montos.

> **Dudas frecuentes:**
> - *¿El guion bajo en `500_000L` afecta al valor?* No, Java permite `_` como separador visual de miles para leer números grandes con claridad.

#### Ejercicio verificable 3
En `f1.andThen(f2).apply(x)`, ¿qué función se ejecuta primero sobre `x`?

**Respuesta esperada:** f1

</details>

> **Hacia dónde vamos:** Ya tienes listo *Contenedor genérico Resultado<T> y pipeline de reglas funcionales reutilizable para validar y transformar pedidos* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 5: Streams y Optional](/curso/java/5) continuaremos sobre estos mismos archivos para avanzar a **Stream API y Optional para datos reales**.
