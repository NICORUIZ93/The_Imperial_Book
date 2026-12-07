# Módulo 1: Control de flujo, métodos y arreglos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Control de flujo, métodos y arreglos**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Decisiones claras con if/else y switch expresión**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Control de flujo, métodos y arreglos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Control de flujo, métodos y arreglos**.

**Ficha conceptual (las 5 preguntas clave para Control de flujo, métodos y arreglos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Control de flujo, métodos y arreglos** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Control de flujo, métodos y arreglos** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Control de flujo, métodos y arreglos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Control de flujo, métodos y arreglos**. |


### Tema 1: Decisiones claras con if/else y switch expresión · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir reglas condicionales legibles sin `if` anidados innecesarios
- usar `switch` como expresión moderna (`->`) que devuelve un valor sin olvidar `break`
- aplicar operadores lógicos (`&&`, `||`, `!`) con cortocircuito seguro

**Problema real:** Un cálculo de descuentos usa un `switch` clásico y olvida un `break`, haciendo que los clientes estándar reciban por error el descuento VIP del 20 %.

#### Cómo funciona

```mermaid
flowchart TD
  Nivel["Nivel cliente: ORO / PLATA / BASE"] --> Sw{"switch expresión"}
  Sw -->|"ORO"| D15["15 % descuento"]
  Sw -->|"PLATA"| D08["8 % descuento"]
  Sw -->|"default"| D00["0 % descuento"]
```

1. **Evaluar condiciones de guarda:** Descartas primero entradas inválidas (`if (subtotal <= 0)`) para mantener el flujo principal plano.
2. **Mapear categorías con `switch ->`:** Asignas directamente `int pct = switch (nivel) { case "ORO" -> 15; ... };` sin riesgo de caída entre casos.
3. **Combinar reglas con `&&`:** Si el lado izquierdo de `&&` es `false`, Java ni siquiera evalúa el derecho (cortocircuito).

#### Conceptos clave
- **Switch expresión:** Forma moderna de `switch` que retorna un valor directamente con `->` y no necesita `break`.
- **Cortocircuito lógico:** Evaluación perezosa de `&&` y `||` que detiene la comprobación apenas conoce el resultado final.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `ReglasDescuento.java` en `~/labs/java/tienda-aurora` para aplicar descuentos según categoría de cliente:

```java
public class ReglasDescuento {
    public static void main(String[] args) {
        String nivelCliente = "ORO";
        long subtotalCentavos = 12000L; // 120.00 USD

        int porcentaje = switch (nivelCliente) {
            case "ORO" -> 15;
            case "PLATA" -> 8;
            default -> 0;
        };

        if (subtotalCentavos >= 10000L && porcentaje < 10) {
            porcentaje = 10; // bono por pedido alto
        }

        long descuento = (subtotalCentavos * porcentaje) / 100;
        long total = subtotalCentavos - descuento;
        System.out.printf("Nivel %s -> descuento %d%% | Total: %.2f%n",
                nivelCliente, porcentaje, total / 100.0);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac ReglasDescuento.java && java ReglasDescuento
```

La expresión `switch` devuelve `15` directamente a `porcentaje`. Como `15` no es menor que `10`, el `if` posterior no sobreescribe el beneficio ORO.

**Salida esperada:**
```text
Nivel ORO -> descuento 15% | Total: 102.00
```

> **Trampa común:** Olvidar `default` en un `switch` expresión sobre `String`: el compilador exige cubrir todos los casos posibles para poder devolver un valor.

**Si algo falla:**
- **`the switch expression does not cover all possible input values`:** Añade `default -> 0;` al final del `switch`.

#### Ejercicio verificable 1
¿Qué ventaja clave ofrece `switch` con flechas (`->`) frente al `switch` clásico con `:`?

**Respuesta esperada:** Devuelve un valor directamente y elimina el riesgo de fall-through por olvidar break

</details>

### Tema 2: Bucles (for, while, for-each) y métodos reutilizables · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- extraer cálculos repetidos a métodos pequeños con firma clara (parámetros y tipo de retorno)
- elegir entre `for` con índice, `for-each` y `while` según la tarea
- entender que Java pasa argumentos siempre **por valor**

**Problema real:** Copiar y pegar la fórmula de IVA en cinco lugares del programa hace que, cuando cambia el impuesto, actualices cuatro sitios y olvides el quinto.

#### Cómo funciona

```mermaid
flowchart LR
  Main["main()"] -->|"calcularTotal(1490, 3)"| M1["calcularTotal()"]
  M1 -->|"aplicarIva(4470, 19)"| M2["aplicarIva()"]
  M2 -->|"5319"| Main
```

1. **Definir contrato del método:** `static long aplicarIva(long subtotal, int pct)` declara qué recibe y qué devuelve.
2. **Iterar con `for` cuando conoces el límite:** Ideal para contar de `1` a `N` cuotas o índices exactos.
3. **Iterar con `while` cuando dependes de una condición:** Repite mientras la condición sea verdadera, asegurando siempre actualizar la variable de control para evitar bucles infinitos.

#### Conceptos clave
- **Firma de método:** Combinación del nombre del método y los tipos de sus parámetros.
- **Paso por valor:** Java siempre copia el valor del argumento al parámetro; cambiar un `int` dentro del método no altera la variable del llamador.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `MetodosCotizador.java` para descomponer el cálculo de cuotas en métodos pequeños y probarlos con un bucle `for`:

```java
public class MetodosCotizador {
    static long calcularSubtotal(long precioUnitario, int unidades) {
        return precioUnitario * unidades;
    }

    static long aplicarIva(long subtotal, int pctIva) {
        return subtotal + (subtotal * pctIva) / 100;
    }

    public static void main(String[] args) {
        long subtotal = calcularSubtotal(2500L, 4); // 100.00 USD
        long totalConIva = aplicarIva(subtotal, 19); // 119.00 USD
        int cuotas = 3;
        long valorCuota = totalConIva / cuotas;

        for (int i = 1; i <= cuotas; i++) {
            System.out.printf("Cuota %d de %d: %.2f%n", i, cuotas, valorCuota / 100.0);
        }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac MetodosCotizador.java && java MetodosCotizador
```

`main` queda limpio como un índice de pasos: primero llama a `calcularSubtotal`, luego a `aplicarIva`, y finalmente usa un bucle `for` del `1` al `3` para imprimir cada cuota.

**Salida esperada:**
```text
Cuota 1 de 3: 39.66
Cuota 2 de 3: 39.66
Cuota 3 de 3: 39.66
```

> **Trampa común:** Olvidar incrementar el contador en un bucle `while` genera un bucle infinito que congela la terminal (pulsa `Ctrl+C` para detenerlo).

**Si algo falla:**
- **`non-static method cannot be referenced from a static context`:** Como `main` es `static`, los métodos auxiliares llamados directamente desde `main` en este módulo llevan `static` (en el Módulo 2 crearemos objetos con métodos de instancia).

#### Ejercicio verificable 2
Si llamas a un método que recibe `int x` y dentro hace `x = x + 10;`, ¿cambia la variable original en `main`?

**Respuesta esperada:** No, porque Java pasa los primitivos por valor (una copia)

</details>

### Tema 3: Arreglos (arrays): índices, recorrido seguro y copias defensivas · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear y recorrer arreglos de longitud fija con `for-each` y `.length`
- evitar el clásico error `ArrayIndexOutOfBoundsException` al usar índices `0 .. length - 1`
- copiar y comparar arreglos correctamente con `Arrays.copyOf` y `Arrays.equals`

**Problema real:** Alguien recorre un arreglo de 3 elementos usando `i <= precios.length` y el programa estalla en el último paso intentando leer la posición `3` que no existe.

#### Cómo funciona

```mermaid
flowchart LR
  A["precios = [1490, 2990, 890]"] -->|"índice 0"| E0["1490"]
  A -->|"índice 1"| E1["2990"]
  A -->|"índice 2 (length-1)"| E2["890"]
```

1. **Declarar e inicializar:** `long[] precios = {1490L, 2990L, 890L};` fija `precios.length` en `3`.
2. **Recorrer sin errores de índice:** Cuando solo necesitas leer cada valor usa `for (long precio : precios)` (`for-each`).
3. **Copiar antes de compartir:** `Arrays.copyOf(precios, precios.length)` crea una copia independiente para que nadie modifique tu arreglo interno.

#### Conceptos clave
- **`ArrayIndexOutOfBoundsException`:** Excepción lanzada al acceder a un índice negativo o mayor/igual que `array.length`.
- **Copia defensiva:** Duplicado independiente de una estructura mutable para evitar modificaciones accidentales desde fuera.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `CatalogoArreglos.java` para sumar precios de un carrito con `for-each` y demostrar la copia segura con `Arrays.copyOf`:

```java
import java.util.Arrays;

public class CatalogoArreglos {
    public static void main(String[] args) {
        String[] productos = {"Café", "Taza", "Filtro"};
        long[] precios = {1490L, 2990L, 890L};

        long total = 0L;
        for (long precio : precios) {
            total += precio;
        }

        long[] copiaSegura = Arrays.copyOf(precios, precios.length);
        copiaSegura[0] = 9999L; // no altera precios[0]

        System.out.println("Productos: " + Arrays.toString(productos));
        System.out.printf("Total carrito: %.2f%n", total / 100.0);
        System.out.println("Original[0]=" + precios[0] + " | Copia[0]=" + copiaSegura[0]);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac CatalogoArreglos.java && java CatalogoArreglos
```

`Arrays.toString(productos)` imprime el contenido legible del arreglo (imprimir `productos` directo mostraría algo ilegible como `[Ljava.lang.String;@...`). Modificar `copiaSegura[0]` deja intacto a `precios[0]`.

**Salida esperada:**
```text
Productos: [Café, Taza, Filtro]
Total carrito: 53.70
Original[0]=1490 | Copia[0]=9999
```

**Trampa común:** Imprimir un arreglo con `System.out.println(precios)` o compararlo con `precios.equals(copia)` (eso compara referencias; usa siempre `Arrays.toString` y `Arrays.equals`).

**Si algo falla:**
- **`cannot find symbol: variable Arrays`:** Asegúrate de incluir `import java.util.Arrays;` en la primera línea.

#### Ejercicio verificable 3
En un arreglo `int[] notas = new int[5];`, ¿cuál es el primer índice válido y cuál es el último?

**Respuesta esperada:** 0 y 4

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Decisiones claras con if/else y switch expresión**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Control de flujo, métodos y arreglos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucle recorre un arreglo de 3 elementos con `for (int i = 0; i <= precios.length; i++)` y falla en la última iteración. ¿Qué excepción lanza Java y cuál debe ser la condición correcta?

#### Procedimiento recomendado antes de programar (Control de flujo, métodos y arreglos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Escribe un método `static int porcentajeEnvio(String zona)` usando `switch` expresión que devuelva `0` para `"LOCAL"`, `10` para `"NACIONAL"`, `25` para `"INTERNACIONAL"` y `-1` en `default`, y pruébalo desde `main`.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Tres zonas de envío (`LOCAL`, `NACIONAL`, `INTERNACIONAL`) y un caso por defecto. **TE PIDEN:** Implementar `porcentajeEnvio` con `switch ->` y comprobarlo en consola.
- **Regla aplicada y por qué (teoría):** `switch` como expresión obliga a cubrir todos los casos (`default`) y evita errores de *fall-through* al prescindir de `break`.
- **Paso 1 · Desarrollo paso a paso:**
```java
public class TarifaEnvio {
    static int porcentajeEnvio(String zona) {
        return switch (zona) {
            case "LOCAL" -> 0;
            case "NACIONAL" -> 10;
            case "INTERNACIONAL" -> 25;
            default -> -1;
        };
    }

    public static void main(String[] args) {
        System.out.println("NACIONAL -> " + porcentajeEnvio("NACIONAL") + "%");
        System.out.println("OTRA -> " + porcentajeEnvio("OTRA"));
    }
}
```
- **Comprobación:** Ejecuta `javac TarifaEnvio.java && java TarifaEnvio` y verifica `NACIONAL -> 10%` y `OTRA -> -1`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Dado un arreglo `long[] precios = {1490L, 2990L, 890L};`, crea un método `static long maximo(long[] valores)` que valide que el arreglo no esté vacío (`IllegalArgumentException` si `valores.length == 0`) y devuelva el mayor precio.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un arreglo de precios en centavos. **TE PIDEN:** Encontrar el máximo validando primero el caso borde de arreglo vacío.
- **Regla aplicada y por qué (teoría):** Las cláusulas de guarda al inicio del método evitan `ArrayIndexOutOfBoundsException` al leer `valores[0]`.
- **Paso 1 · Desarrollo paso a paso:**
```java
public class MaximoPrecio {
    static long maximo(long[] valores) {
        if (valores == null || valores.length == 0) {
            throw new IllegalArgumentException("El arreglo no puede estar vacío");
        }
        long mayor = valores[0];
        for (long v : valores) {
            if (v > mayor) mayor = v;
        }
        return mayor;
    }

    public static void main(String[] args) {
        long[] precios = {1490L, 2990L, 890L};
        System.out.println("Máximo: " + maximo(precios));
    }
}
```
- **Comprobación:** Ejecuta `javac MaximoPrecio.java && java MaximoPrecio` y verifica `Máximo: 2990`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Crea una copia defensiva de `long[] precios` con `Arrays.copyOf`, aplica un incremento de `100L` solo a la copia y verifica con `Arrays.equals` que el arreglo original y la copia ahora son distintos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un arreglo `precios`. **TE PIDEN:** Copiarlo de forma independiente, modificar la copia y comprobar que el original permanece intacto.
- **Regla aplicada y por qué (teoría):** `Arrays.copyOf` reserva un nuevo arreglo en memoria; `Arrays.equals` compara el contenido elemento a elemento en lugar de las referencias.
- **Paso 1 · Desarrollo paso a paso:**
```java
import java.util.Arrays;

public class VerificarCopiaArreglo {
    public static void main(String[] args) {
        long[] original = {1490L, 2990L, 890L};
        long[] copia = Arrays.copyOf(original, original.length);
        copia[0] += 100L;
        System.out.println("Iguales?: " + Arrays.equals(original, copia));
        System.out.println("Original[0]=" + original[0] + " | Copia[0]=" + copia[0]);
    }
}
```
- **Comprobación:** Ejecuta `javac VerificarCopiaArreglo.java && java VerificarCopiaArreglo` y confirma `Iguales?: false` y `Original[0]=1490 | Copia[0]=1590`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/java/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/java/2).
