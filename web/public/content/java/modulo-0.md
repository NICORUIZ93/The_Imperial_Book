# Módulo 0: Tus primeros programas: variables, decisiones, bucles y métodos

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

En este capítulo pasas de no haber programado nunca a escribir programas que deciden, repiten y se dividen en métodos. Cierra con el **Taller 0**: un cotizador de la Tienda Aurora que calcula el total de un pedido desde la terminal.

## Aprende construyendo

### Tema 1: Qué es un programa y tu primer saludo en pantalla · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender con palabras simples qué es programar (dar instrucciones claras paso a paso)
- comprobar que tienes Java instalado en tu computadora
- crear tu primer archivo `Hola.java` de 5 líneas y verlo responder en pantalla

**Problema real:** Quien abre un libro técnico tradicional se encuentra con 15 palabras raras antes de ver siquiera un «Hola» en su pantalla y se bloquea pensando que programar es imposible.

#### Cómo funciona

```mermaid
flowchart LR
  Nota["1. Escribes Hola.java (tu receta)"] -->|"javac Hola.java"| Trad["2. Java la revisa y traduce"]
  Trad -->|"java Hola"| Pantalla["3. Aparece el saludo en pantalla"]
```

1. **Comprobar Java:** Abre tu terminal y escribe `java --version`. Si muestra `21` o superior (por ejemplo `25`), ya estás listo; si no, instala JDK 25 LTS gratis desde adoptium.net.
2. **Crear un archivo con el mismo nombre que la clase:** Si dentro escribes `public class Hola`, el archivo debe llamarse exactamente `Hola.java` (con H mayúscula).
3. **Traducir y ejecutar:** Primero ejecutas `javac Hola.java` para comprobar que no hay errores de escritura, y luego `java Hola` para ver el resultado.

#### Conceptos clave
- **Programa:** Lista ordenada de instrucciones escritas en un archivo de texto que la computadora ejecuta paso a paso.
- **`System.out.println(...)`:** La instrucción de Java que significa simplemente «escribe este mensaje en la pantalla y pasa a la siguiente línea».

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **JDK 25 LTS (Eclipse Temurin), Git y Gradle/VS Code** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id EclipseAdoptium.Temurin.25.JDK Git.Git` |
| **macOS** (Terminal + Homebrew) | `brew install --cask temurin@25 && brew install git` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y curl zip git && curl -s "https://get.sdkman.io" | bash` |

**Verificación rápida en tu terminal:**
```bash
java --version && javac --version
```

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

#### Evolución moderna (Java 1.0 → Java 25 LTS) y Patrón Observer
- **Hoja de ruta de versiones:** de las clases básicas y colecciones (Java 1.0–5) a Lambdas/Streams (Java 8), `var` y HTTP Client (Java 11), `record`/`sealed` (Java 17), **Virtual Threads** y Pattern Matching (Java 21) hasta las mejoras de productividad, rendimiento y concurrencia estructurada de **Java 25 LTS**.
- **Patrón Observer en arquitectura Java:** desacopla un emisor de eventos (*Subject*) de múltiples suscriptores (*Listeners*) mediante una interfaz funcional (`Consumer<Evento>`), evitando dependencias circulares antes de saltar a eventos de Spring o Kafka.

[Laboratorio visual interactivo: Pipeline de compilación y ejecución en la JVM](/visuals/temas/java/modulo-0-jvm-pipeline.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea la carpeta del proyecto** (solo la primera vez):

```bash
mkdir -p ~/labs/java/tienda-aurora && cd ~/labs/java/tienda-aurora
```

**Paso 2 — Crea el archivo `Hola.java`** dentro de `~/labs/java/tienda-aurora`:

```java
public class Hola {
    public static void main(String[] args) {
        System.out.println("Hola, bienvenido a Tienda Aurora");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac Hola.java && java Hola
```

No te preocupes todavía por memorizar `public static void main`. Por ahora solo recuerda esto: todo lo que pongas dentro de las llaves `{ ... }` de `main` se ejecuta en orden cuando corres `java Hola`.

**Salida esperada:**
```text
Hola, bienvenido a Tienda Aurora
```

> **Trampa común:** Guardar el archivo como `hola.java` en minúscula cuando dentro dice `class Hola`: Java distingue mayúsculas de minúsculas y te pedirá que coincidan exactamente.

**Si algo falla:**
- **`javac: command not found`:** Descarga JDK 25 LTS (o 21+, Eclipse Temurin) en adoptium.net, instálalo y abre una terminal nueva.
- **Falta un punto y coma `;`:** En Java, cada orden dentro de `main` termina con `;`, igual que el punto final de una oración.

#### Ejercicio verificable 1
Si creas una clase llamada `Saludo`, ¿cómo debe llamarse exactamente su archivo en disco?

**Respuesta esperada:** Saludo.java

</details>

### Tema 2: Variables: guardar textos y números en cajas con etiqueta · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender qué es una variable usando la analogía de una caja con etiqueta
- guardar textos (`String`), números enteros (`int`) y respuestas de sí/no (`boolean`)
- mostrar los valores guardados combinando texto y números en pantalla

**Problema real:** Escribir los datos fijos en cada mensaje obliga a cambiar todo el programa cada vez que varía un precio o una cantidad.

#### Cómo funciona

```mermaid
flowchart LR
  C1["Caja String producto = 'Cafe'"] --> Mix["Imprimir resumen"]
  C2["Caja int cantidad = 2"] --> Mix
  C3["Caja int precio = 15"] --> Mix
  Mix --> Out["Total: 30"]
```

1. **Elegir el tipo de caja:** Escribe primero qué tipo de dato guardarás (`String`, `int`, `boolean`), luego el nombre de la caja y el signo `=` con su valor.
2. **Hacer cuentas simples:** Puedes sumar (`+`), restar (`-`), multiplicar (`*`) y dividir (`/`) el contenido de tus cajas numéricas.
3. **Proteger lo que no debe cambiar:** Si escribes `final` delante (`final int IVA = 19;`), cierras la caja con candado para no cambiarla por error.

#### Conceptos clave
- **Variable:** Espacio en memoria con nombre y tipo donde tu programa guarda un dato (como un precio o un nombre).
- **`String` / `int` / `boolean`:** Los tres tipos básicos más usados: texto (`"Cafe"`), número entero (`15`) y verdadero/falso (`true`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y crea el archivo `CajasProducto.java` guardando el primer producto de Tienda Aurora:

```java
public class CajasProducto {
    public static void main(String[] args) {
        String producto = "Cafe en grano";
        int precioDolares = 15;
        int cantidad = 2;
        boolean disponible = true;

        int total = precioDolares * cantidad;

        System.out.println("Producto: " + producto);
        System.out.println("Disponible: " + disponible);
        System.out.println("Total a pagar: $" + total);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac CajasProducto.java && java CajasProducto
```

Primero creamos 4 cajas (`producto`, `precioDolares`, `cantidad`, `disponible`). Luego creamos una quinta caja `total` multiplicando `precioDolares * cantidad` y mostramos todo en pantalla.

**Salida esperada:**
```text
Producto: Cafe en grano
Disponible: true
Total a pagar: $30
```

> **Trampa común:** Intentar guardar un texto dentro de una caja `int` (`int edad = "20";`): Java te detendrá antes de ejecutar para protegerte de errores.

**Si algo falla:**
- **`incompatible types: String cannot be converted to int`:** Quitale las comillas al número (`20` en lugar de `"20"`).

#### Ejercicio verificable 2
¿Qué tipo de variable usarías en Java para guardar si un producto está disponible (`true` o `false`)?

**Respuesta esperada:** boolean

</details>

### Tema 3: Centavos exactos, textos limpios y leer datos desde teclado · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender en lenguaje sencillo por qué las tiendas guardan dinero en centavos (`long`) en vez de decimales aproximados
- limpiar y transformar textos con `.trim()`, `.toUpperCase()` y `.length()`
- comparar textos correctamente usando `.equals(...)` en vez de `==`

**Problema real:** En computación, sumar `0.10 + 0.20` con decimales binarios (`double`) da `0.30000000000000004`; y comparar dos textos con `==` a veces dice que son distintos aunque tengan las mismas letras.

#### Cómo funciona

```mermaid
flowchart LR
  In["'  caf-001  '"] -->|"trim().toUpperCase()"| Clean["'CAF-001'"]
  Cent["1490 centavos * 2"] -->|"2980 centavos"| Show["$29.80 exacto"]
```

1. **Guardar dinero en centavos con `long`:** Por ejemplo, `$14.90` se guarda como `1490L` (la `L` indica número entero largo).
2. **Limpiar textos antes de compararlos:** `.trim()` quita espacios sobrantes a los lados y `.toUpperCase()` pasa todo a mayúsculas.
3. **Comparar textos con `.equals(...)`:** Escribe `codigo.equals("CAF-001")`, nunca `codigo == "CAF-001"`.

#### Conceptos clave
- **`long`:** Caja para números enteros muy grandes (perfecta para guardar dinero en centavos sin errores de decimal).
- **`.equals(...)`:** Método de `String` que compara el contenido real letra por letra entre dos textos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y crea `EtiquetaPrecio.java` limpiando un código de producto y calculando un total exacto en centavos:

```java
public class EtiquetaPrecio {
    public static void main(String[] args) {
        String codigoEscrito = "  caf-001  ";
        String codigoLimpio = codigoEscrito.trim().toUpperCase();

        long precioCentavos = 1490L; // $14.90
        int cantidad = 2;
        long totalCentavos = precioCentavos * cantidad;

        boolean esCafe = codigoLimpio.equals("CAF-001");
        System.out.println("Codigo limpio: " + codigoLimpio);
        System.out.println("Es el cafe principal?: " + esCafe);
        System.out.printf("Total exacto: $%d.%02d%n", totalCentavos / 100, totalCentavos % 100);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac EtiquetaPrecio.java && java EtiquetaPrecio
```

`totalCentavos / 100` obtiene los dólares enteros (`29`) y `totalCentavos % 100` obtiene los centavos restantes (`80`), logrando siempre `$29.80` exacto.

**Salida esperada:**
```text
Codigo limpio: CAF-001
Es el cafe principal?: true
Total exacto: $29.80
```

**Trampa común:** Comparar dos textos con `==`: en Java `==` pregunta si son la misma caja en memoria, no si tienen las mismas letras.

**Si algo falla:**
- **El código limpio no cambia la variable original:** En Java los textos no se modifican por dentro; siempre guarda el resultado en una variable (`String codigoLimpio = codigoEscrito.trim();`).

#### Ejercicio verificable 3
¿Qué método debes usar en Java para comparar si dos `String` contienen exactamente las mismas letras?

**Respuesta esperada:** .equals(...)

</details>

#### Detecta el error
Un endpoint compara tokens con `if (token == "secreto")` y devuelve `false` aunque el texto sea idéntico. ¿Qué compara `==` en objetos Java frente a `.equals()`?

### Tema 4: Decisiones claras con if/else y switch expresión · Básico · 40 min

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

### Tema 5: Bucles (for, while, for-each) y métodos reutilizables · Básico · 45 min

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
- **`non-static method cannot be referenced from a static context`:** Como `main` es `static`, los métodos auxiliares llamados directamente desde `main` en este módulo llevan `static` (en el Módulo 1 crearemos objetos con métodos de instancia).

#### Ejercicio verificable 2
Si llamas a un método que recibe `int x` y dentro hace `x = x + 10;`, ¿cambia la variable original en `main`?

**Respuesta esperada:** No, porque Java pasa los primitivos por valor (una copia)

</details>

### Tema 6: Arreglos (arrays): índices, recorrido seguro y copias defensivas · Básico · 40 min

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

#### Detecta el error
Un bucle recorre un arreglo de 3 elementos con `for (int i = 0; i <= precios.length; i++)` y falla en la última iteración. ¿Qué excepción lanza Java y cuál debe ser la condición correcta?

## Taller 0: Cotizador de la Tienda Aurora en la terminal

> **Qué vas a construir:** un programa que muestra el catálogo, te pide productos y cantidades, aplica el descuento del cliente y imprime el total. Usa todo lo del capítulo: variables en centavos, `Scanner`, `while`, `if`, `switch` expresión, arreglos y métodos.
> **Tiempo:** 45–60 min · **Probado con:** JDK 25. Las salidas de este taller son reales.

```mermaid
flowchart LR
  A["Mostrar catálogo"] --> B{"¿Código = 0?"}
  B -- "no" --> C["Pedir cantidad y sumar línea"] --> B
  B -- "sí" --> D["Pedir nivel del cliente"] --> E["Aplicar descuento e imprimir total"]
```

### Paso 0. Prepara la carpeta

Trabaja en tu carpeta viva del curso. Crea el archivo `Cotizador.java` dentro de ella:

```bash
mkdir -p ~/labs/java/tienda-aurora
cd ~/labs/java/tienda-aurora
java -version
```

`java -version` debe mostrar la versión 21 o superior. Si no aparece, vuelve a la guía de instalación del Tema 1.

### Paso 1. Muestra el catálogo

Los precios se guardan **en centavos** (`long`), nunca en `double`, para que `0.1 + 0.2` no te dé `0.30000000000000004`. Dos arreglos paralelos guardan nombres y precios: la posición `i` de uno corresponde a la posición `i` del otro.

**Archivo:** `Cotizador.java`

```java
public class Cotizador {

    static final String[] NOMBRES = {"Teclado", "Mouse", "Monitor"};
    static final long[] PRECIOS_CENTAVOS = {4500L, 1990L, 89900L};

    public static void main(String[] args) {
        mostrarCatalogo();
    }

    static void mostrarCatalogo() {
        System.out.println("=== Tienda Aurora ===");
        for (int i = 0; i < NOMBRES.length; i++) {
            System.out.printf("%d) %-8s %s%n", i + 1, NOMBRES[i], formatear(PRECIOS_CENTAVOS[i]));
        }
    }

    static String formatear(long centavos) {
        return String.format("$%d.%02d", centavos / 100, centavos % 100);
    }
}
```

| Pieza | Qué hace |
|---|---|
| `static final` | Constante de la clase: se crea una vez y no cambia. |
| `%-8s` | Imprime el texto alineado a la izquierda en 8 columnas, para que los precios queden en fila. |
| `centavos / 100` y `centavos % 100` | División entera para los pesos y resto para los centavos; `%02d` rellena con cero (`5` → `05`). |

Compila y ejecuta:

```bash
javac Cotizador.java && java Cotizador
```

**Salida real:**
```text
=== Tienda Aurora ===
1) Teclado  $45.00
2) Mouse    $19.90
3) Monitor  $899.00
```

### Paso 2. Pide productos en un bucle

Añade `import java.util.Scanner;` como **primera línea** del archivo y reemplaza el `main` por este. El bucle `while (true)` se repite hasta que el usuario escribe `0`; `break` sale del bucle y `continue` salta a la siguiente vuelta sin sumar nada.

```java
    public static void main(String[] args) {
        Scanner entrada = new Scanner(System.in);
        mostrarCatalogo();

        long subtotal = 0L;
        while (true) {
            System.out.print("Código de producto (0 para terminar): ");
            int codigo = entrada.nextInt();
            if (codigo == 0) {
                break;
            }
            if (codigo < 1 || codigo > NOMBRES.length) {
                System.out.println("  Código inválido, intenta de nuevo.");
                continue;
            }
            System.out.print("Cantidad: ");
            int cantidad = entrada.nextInt();
            if (cantidad <= 0) {
                System.out.println("  La cantidad debe ser mayor que cero.");
                continue;
            }
            long linea = calcularLinea(PRECIOS_CENTAVOS[codigo - 1], cantidad);
            subtotal += linea;
            System.out.printf("  + %d x %s = %s%n", cantidad, NOMBRES[codigo - 1], formatear(linea));
        }
        // El Paso 3 continúa aquí
    }
```

Y añade este método debajo de `mostrarCatalogo`:

```java
    static long calcularLinea(long precioCentavos, int cantidad) {
        return precioCentavos * cantidad;
    }
```

`codigo - 1` convierte el número que ve el usuario (1, 2, 3) en el índice del arreglo (0, 1, 2). Las dos validaciones (`codigo` fuera de rango y `cantidad <= 0`) van **antes** de usar el arreglo: así nunca lees una posición que no existe.

### Paso 3. Aplica el descuento y muestra el total

Reemplaza el comentario `// El Paso 3 continúa aquí` por:

```java
        System.out.print("Nivel del cliente (ORO, PLATA, BASE): ");
        String nivel = entrada.next().trim().toUpperCase();
        int porcentaje = porcentajeDescuento(nivel);
        long descuento = subtotal * porcentaje / 100;

        System.out.println("-----------------------------");
        System.out.println("Subtotal:  " + formatear(subtotal));
        System.out.println("Descuento: " + formatear(descuento) + " (" + porcentaje + " %)");
        System.out.println("Total:     " + formatear(subtotal - descuento));
```

Y el método que decide el porcentaje con `switch` expresión:

```java
    static int porcentajeDescuento(String nivel) {
        return switch (nivel) {
            case "ORO" -> 15;
            case "PLATA" -> 8;
            default -> 0;
        };
    }
```

`toUpperCase()` hace que `oro`, `Oro` y `ORO` den lo mismo. Fíjate en el orden de `subtotal * porcentaje / 100`: primero se multiplica y después se divide; al revés (`porcentaje / 100`) la división entera daría `0` y nunca habría descuento.

### Paso 4. Pruébalo con casos buenos y malos

```bash
javac Cotizador.java && java Cotizador
```

Escribe exactamente lo que aparece después de cada `:` para recorrer un caso normal, un código inválido y una cantidad inválida.

**Sesión real** (lo que escribes va al final de cada pregunta):
```text
=== Tienda Aurora ===
1) Teclado  $45.00
2) Mouse    $19.90
3) Monitor  $899.00
Código de producto (0 para terminar): 1
Cantidad: 2
  + 2 x Teclado = $90.00
Código de producto (0 para terminar): 4
  Código inválido, intenta de nuevo.
Código de producto (0 para terminar): 3
Cantidad: 1
  + 1 x Monitor = $899.00
Código de producto (0 para terminar): 2
Cantidad: 0
  La cantidad debe ser mayor que cero.
Código de producto (0 para terminar): 0
Nivel del cliente (ORO, PLATA, BASE): oro
-----------------------------
Subtotal:  $989.00
Descuento: $148.35 (15 %)
Total:     $840.65
```

**Comprueba:** `989.00 × 15 % = 148.35` y `989.00 − 148.35 = 840.65`. Si tus números coinciden, el taller está completo. Repite con un solo Mouse y nivel `plata`: debes obtener `Total: $18.31`.

### Si algo falla

| Síntoma | Causa | Solución |
|---|---|---|
| `error: cannot find symbol ... Scanner` | Falta el `import` | Añade `import java.util.Scanner;` en la primera línea. |
| `Exception ... InputMismatchException` | Escribiste letras donde se esperaba un número | Es normal en esta versión: `nextInt()` solo acepta enteros. En el Capítulo 2 aprenderás a capturar este error con excepciones. |
| `ArrayIndexOutOfBoundsException` | Usaste `codigo` en lugar de `codigo - 1`, o quitaste la validación de rango | Revisa el Paso 2: la validación va antes de leer el arreglo. |
| El descuento sale `$0.00` siempre | Escribiste `porcentaje / 100 * subtotal` | Multiplica primero: `subtotal * porcentaje / 100`. |
| `class Cotizador is public, should be declared in a file named Cotizador.java` | El archivo tiene otro nombre | El nombre del archivo debe ser idéntico al de la clase, con mayúsculas. |

### Retos para afianzar

1. Agrega un cuarto producto (`Audífonos`, `$129.50`) tocando **solo** los dos arreglos. Si el resto del programa sigue funcionando sin cambios, entendiste por qué el bucle usa `NOMBRES.length`.
2. Añade el nivel `DIAMANTE` con 20 % en `porcentajeDescuento`.
3. Si el subtotal supera `$500.00`, el envío es gratis; si no, suma `$12.00` de envío al total. Imprime una línea `Envío:`.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Crea `SaludoTienda.java` dentro de `~/labs/java/tienda-aurora` que imprima el nombre de tu tienda y el horario de atención en dos líneas usando `System.out.println`.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** El nombre del archivo debe coincidir exactamente (respetando mayúsculas) con el de la clase `public class SaludoTienda`, y cada sentencia dentro de `main` termina con `;`.
```java
public class SaludoTienda {
    public static void main(String[] args) {
        System.out.println("Bienvenido a Tienda Aurora");
        System.out.println("Horario: 09:00 a 19:00");
    }
}
```
- **Comprobación:** Ejecuta `javac SaludoTienda.java && java SaludoTienda` y verifica que ambas líneas aparezcan en pantalla con código de salida `0`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Partiendo de `EtiquetaPrecio.java`, añade una constante `final int IVA_PCT = 19;` y calcula el total con IVA en centavos usando aritmética entera (`long`) sin usar `double`.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Guardar dinero en `long` (centavos) evita errores de redondeo binario de `double`, y `final` protege constantes de modificaciones accidentales.
```java
public class EtiquetaConIva {
    public static void main(String[] args) {
        final int IVA_PCT = 19;
        long subtotal = 1490L * 2; // 2980 centavos
        long iva = (subtotal * IVA_PCT) / 100; // 566 centavos
        long total = subtotal + iva; // 3546 centavos
        System.out.printf("Total con IVA: $%d.%02d%n", total / 100, total % 100);
    }
}
```
- **Comprobación:** Ejecuta `javac EtiquetaConIva.java && java EtiquetaConIva` y confirma la salida `Total con IVA: $35.46`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Normaliza un código de cupón ingresado con espacios y minúsculas (`"  promo-10  "`) usando `.trim().toUpperCase()` y compáralo de forma segura con `.equals("PROMO-10")` para decidir si aplica descuento.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** `String` es inmutable (`.trim().toUpperCase()` devuelve una nueva cadena) y `.equals(...)` compara el contenido real carácter por carácter.
```java
public class ValidadorCupon {
    public static void main(String[] args) {
        String entrada = "  promo-10  ";
        String limpio = entrada.trim().toUpperCase();
        boolean valido = limpio.equals("PROMO-10");
        System.out.println("Cupón [" + limpio + "] válido: " + valido);
    }
}
```
- **Comprobación:** Ejecuta `javac ValidadorCupon.java && java ValidadorCupon` y confirma `Cupón [PROMO-10] válido: true`.

</details>

#### Ejercicio 4 (Nivel 1 · Básico)
Escribe un método `static int porcentajeEnvio(String zona)` usando `switch` expresión que devuelva `0` para `"LOCAL"`, `10` para `"NACIONAL"`, `25` para `"INTERNACIONAL"` y `-1` en `default`, y pruébalo desde `main`.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** `switch` como expresión obliga a cubrir todos los casos (`default`) y evita errores de *fall-through* al prescindir de `break`.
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

#### Ejercicio 5 (Nivel 2 · Intermedio)
Dado un arreglo `long[] precios = {1490L, 2990L, 890L};`, crea un método `static long maximo(long[] valores)` que valide que el arreglo no esté vacío (`IllegalArgumentException` si `valores.length == 0`) y devuelva el mayor precio.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Las cláusulas de guarda al inicio del método evitan `ArrayIndexOutOfBoundsException` al leer `valores[0]`.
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

#### Ejercicio 6 (Nivel 3 · Aplicación)
Crea una copia defensiva de `long[] precios` con `Arrays.copyOf`, aplica un incremento de `100L` solo a la copia y verifica con `Arrays.equals` que el arreglo original y la copia ahora son distintos.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** `Arrays.copyOf` reserva un nuevo arreglo en memoria; `Arrays.equals` compara el contenido elemento a elemento en lugar de las referencias.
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
