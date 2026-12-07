# Módulo 4: Genéricos y programación funcional en Java

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Genéricos y programación funcional en Java**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Genéricos seguros: clases, métodos y comodines (? extends / ? super)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Genéricos y programación funcional en Java**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Genéricos y programación funcional en Java**.

**Ficha conceptual (las 5 preguntas clave para Genéricos y programación funcional en Java):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Genéricos y programación funcional en Java** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Genéricos y programación funcional en Java** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Genéricos y programación funcional en Java** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Genéricos y programación funcional en Java**. |


### Tema 1: Genéricos seguros: clases, métodos y comodines (? extends / ? super) · Intermedio · 50 min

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

### Tema 2: Lambdas e interfaces funcionales: Predicate, Function, Consumer y Supplier · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir expresiones lambda concisas para implementar interfaces funcionales
- identificar las cuatro interfaces funcionales base de `java.util.function`
- reemplazar clases anónimas verbosas por lambdas y referencias a métodos (`::`)

**Problema real:** Escribir una clase nueva de 15 líneas solo para filtrar productos activos o formatear un precio llena el proyecto de ruido innecesario.

**Modelo mental:** Las 4 interfaces estándar cubren casi cualquier pieza lógica: `Predicate<T>` pregunta sí/no (`T -> boolean`), `Function<T,R>` transforma (`T -> R`), `Consumer<T>` ejecuta una acción (`T -> void`) y `Supplier<T>` produce un valor (`() -> T`).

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

#### Conceptos clave
- **Interfaz funcional (`@FunctionalInterface`):** Interfaz con exactamente un método abstracto, apta para expresiones lambda.
- **Referencia a método (`::`):** Atajo sintáctico para pasar un método existente como implementación de una interfaz funcional.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Total a pagar: USD 134.10
```

> **Trampa común:** Intentar modificar una variable local no `final` dentro de una lambda: Java exige que las variables locales capturadas sean *efectivamente finales*.

**Si algo falla:**
- **`local variables referenced from a lambda expression must be final or effectively final`:** No reasignes esa variable local fuera o dentro de la lambda; usa un parámetro o un retorno.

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

**Problema real:** Un validador mezcla cinco condiciones de fraude y negocio en un único bloque `if` críptico imposible de reutilizar en otros servicios.

**Modelo mental:** Componer funciones es ensamblar piezas de LEGO: creas piezas atómicas (`tieneStock`, `montoValido`, `aplicarIva`, `formatear`) y las conectas en línea sin duplicar lógica.

#### Cómo funciona

```mermaid
flowchart LR
  P1["montoPositivo"] -->|"and"| P2["dentroDeLimite"]
  F1["aplicarDescuento"] -->|"andThen"| F2["aplicarIva"]
```

1. **Combinar predicados:** `Predicate<Long> valido = montoPositivo.and(dentroDeLimite);` lee casi como español natural.
2. **Encadenar transformaciones:** `f1.andThen(f2)` ejecuta primero `f1` y pasa su resultado a `f2`.
3. **Evitar efectos secundarios:** Mantén tus funciones puras (misma entrada -> misma salida) para probarlas en milisegundos.

#### Conceptos clave
- **`andThen`:** Método de `Function` que crea una función nueva aplicando primero la función actual y luego la pasada como argumento.
- **Función pura:** Función que no modifica estado externo y siempre devuelve el mismo resultado para las mismas entradas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Pedido aprobado -> $214.20
```

**Trampa común:** Confundir `f1.andThen(f2)` (primero `f1`, luego `f2`) con `f1.compose(f2)` (primero `f2`, luego `f1`).

**Si algo falla:**
- **Número distinto al esperado:** Recuerda que la división entera trunca decimales; comprueba cada paso por separado si cambias montos.

#### Ejercicio verificable 3
En `f1.andThen(f2).apply(x)`, ¿qué función se ejecuta primero sobre `x`?

**Respuesta esperada:** f1

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Genéricos seguros: clases, métodos y comodines (? extends / ? super)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Genéricos y programación funcional en Java** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un método llama `optionalUsuario.get().getEmail()` sin verificar `isPresent()` ni usar `orElseThrow()`. ¿Qué excepción rompe la petición cuando no existe el registro?

#### Procedimiento recomendado antes de programar (Genéricos y programación funcional en Java)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Genéricos y programación funcional en Java** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Genéricos y programación funcional en Java** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Genéricos y programación funcional en Java** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Genéricos y programación funcional en Java** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Genéricos y programación funcional en Java** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Genéricos y programación funcional en Java** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/java/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/java/5).
