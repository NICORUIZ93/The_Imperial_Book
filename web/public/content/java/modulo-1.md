# Módulo 1: Control de flujo, métodos y arreglos

> **De dónde venimos:** En el [Módulo 0: Primer programa en Java](/curso/java/0) dejaste listo en `~/labs/java/tienda-aurora`: *Tu carpeta ~/labs/java/tienda-aurora creada con tus primeros 3 programas Java funcionando*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Control de flujo, métodos y arreglos**.

## Aprende construyendo

### Tema 1: Decisiones claras con if/else y switch expresión · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir reglas condicionales legibles sin `if` anidados innecesarios
- usar `switch` como expresión moderna (`->`) que devuelve un valor sin olvidar `break`
- aplicar operadores lógicos (`&&`, `||`, `!`) con cortocircuito seguro

> **Antes de empezar:** Una expresión `switch` con flechas (`->`) introducida en Java 14+ reemplaza el viejo `switch` con `break` y garantiza que solo se ejecute una rama.

> **Problema real:** Un cálculo de descuentos usa un `switch` clásico y olvida un `break`, haciendo que los clientes estándar reciban por error el descuento VIP del 20 %.

> **En palabras sencillas:** Un `if/else` decide por rangos (`subtotal >= 10000`), mientras una expresión `switch` funciona como una tabla de equivalencias exacta donde cada entrada mapea a un único resultado garantizado.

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

#### Glosario del tema
- **Switch expresión:** Forma moderna de `switch` que retorna un valor directamente con `->` y no necesita `break`.
- **Cortocircuito lógico:** Evaluación perezosa de `&&` y `||` que detiene la comprobación apenas conoce el resultado final.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `ReglasDescuento.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `Hola.java`, `CajasProducto.java`, `EtiquetaPrecio.java`) · Comando para probarlo: `javac ReglasDescuento.java && java ReglasDescuento`.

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

> **Salida esperada:**
> ```text
> Nivel ORO -> descuento 15% | Total: 102.00
> ```

> **Trampa común:** Olvidar `default` en un `switch` expresión sobre `String`: el compilador exige cubrir todos los casos posibles para poder devolver un valor.

> **Si algo falla:**
> - **`the switch expression does not cover all possible input values`:** Añade `default -> 0;` al final del `switch`.

> **Dudas frecuentes:**
> - *¿Puedo agrupar varios valores en un mismo `case`?* Sí, separados por coma: `case "ORO", "VIP" -> 15;`.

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

> **Antes de empezar:** Un **método** es un bloque con nombre que recibe datos de entrada (parámetros), hace una sola tarea bien definida y devuelve un resultado con `return`.

> **Problema real:** Copiar y pegar la fórmula de IVA en cinco lugares del programa hace que, cuando cambia el impuesto, actualices cuatro sitios y olvides el quinto.

> **En palabras sencillas:** Un método es una herramienta especializada en tu mesa de trabajo: le entregas ingredientes (`subtotal`, `porcentaje`) y te devuelve el plato terminado (`long`) sin ensuciar el resto del programa.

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

#### Glosario del tema
- **Firma de método:** Combinación del nombre del método y los tipos de sus parámetros.
- **Paso por valor:** Java siempre copia el valor del argumento al parámetro; cambiar un `int` dentro del método no altera la variable del llamador.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `MetodosCotizador.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `CajasProducto.java`, `EtiquetaPrecio.java`, `ReglasDescuento.java`) · Comando para probarlo: `javac MetodosCotizador.java && java MetodosCotizador`.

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

> **Salida esperada:**
> ```text
> Cuota 1 de 3: 39.66
> Cuota 2 de 3: 39.66
> Cuota 3 de 3: 39.66
> ```

> **Trampa común:** Olvidar incrementar el contador en un bucle `while` genera un bucle infinito que congela la terminal (pulsa `Ctrl+C` para detenerlo).

> **Si algo falla:**
> - **`non-static method cannot be referenced from a static context`:** Como `main` es `static`, los métodos auxiliares llamados directamente desde `main` en este módulo llevan `static` (en el Módulo 2 crearemos objetos con métodos de instancia).

> **Dudas frecuentes:**
> - *¿Qué pasa con el centavo sobrante en 11900 / 3?* `11900 % 3` vale `2` centavos; en sistemas financieros reales el resto se suma a la primera o última cuota.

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

> **Antes de empezar:** Un **arreglo** (`long[] precios = {1490, 2990};`) guarda varios elementos del mismo tipo en posiciones numeradas empezando siempre en **`0`**.

> **Problema real:** Alguien recorre un arreglo de 3 elementos usando `i <= precios.length` y el programa estalla en el último paso intentando leer la posición `3` que no existe.

> **En palabras sencillas:** Un arreglo es una caja de huevos con exactamente `N` huecos numerados del `0` al `N-1`: su tamaño no puede crecer después de crearlo, pero leer cualquier posición por índice es instantáneo.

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

#### Glosario del tema
- **`ArrayIndexOutOfBoundsException`:** Excepción lanzada al acceder a un índice negativo o mayor/igual que `array.length`.
- **Copia defensiva:** Duplicado independiente de una estructura mutable para evitar modificaciones accidentales desde fuera.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `CatalogoArreglos.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `EtiquetaPrecio.java`, `ReglasDescuento.java`, `MetodosCotizador.java`) · Comando para probarlo: `javac CatalogoArreglos.java && java CatalogoArreglos`.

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

> **Salida esperada:**
> ```text
> Productos: [Café, Taza, Filtro]
> Total carrito: 53.70
> Original[0]=1490 | Copia[0]=9999
> ```

> **Trampa común:** Imprimir un arreglo con `System.out.println(precios)` o compararlo con `precios.equals(copia)` (eso compara referencias; usa siempre `Arrays.toString` y `Arrays.equals`).

> **Si algo falla:**
> - **`cannot find symbol: variable Arrays`:** Asegúrate de incluir `import java.util.Arrays;` en la primera línea.

> **Dudas frecuentes:**
> - *¿Y si necesito agregar o quitar productos dinámicamente?* Para listas de tamaño variable usarás `ArrayList`, que aprenderás en el Módulo 3.

#### Ejercicio verificable 3
En un arreglo `int[] notas = new int[5];`, ¿cuál es el primer índice válido y cuál es el último?

**Respuesta esperada:** 0 y 4

</details>

> **Hacia dónde vamos:** Ya tienes listo *Cotizador modular con reglas de descuento por tramo, métodos puros y recorrido de catálogo en arreglos* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 2: POO, records e interfaces](/curso/java/2) continuaremos sobre estos mismos archivos para avanzar a **Programación orientada a objetos: clases, records e interfaces**.
