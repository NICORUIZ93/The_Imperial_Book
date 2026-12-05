# Módulo 0: Tu primer programa en Java: JDK, main, variables y String

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Tienda Aurora Java (aurora-java)**. Abre tu terminal y crea tu carpeta limpia con `mkdir -p ~/labs/java/aurora-java/m00 && cd ~/labs/java/aurora-java/m00`; no asumimos conocimientos previos ni otros cursos externos.

## Aprende construyendo

### Tema 1: Instalar el JDK y ejecutar tu primer programa con main · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- comprobar en terminal que tienes el JDK completo (`javac` y `java`) instalado;
- escribir, compilar a bytecode y ejecutar tu primer archivo `HolaAurora.java`;
- entender qué papel cumple el método `public static void main(String[] args)` al arrancar;

> **Antes de seguir:** Un archivo `.java` es texto plano que lees tú; el compilador `javac` lo traduce a bytecode `.class` y la máquina virtual `java` (JVM) ejecuta ese bytecode en tu sistema operativo.

> **Problema real:** Muchos principiantes instalan solo un runtime antiguo o copian un archivo sin que el nombre del archivo coincida con `public class`, obteniendo errores inmediatos de compilación antes de ver su primer mensaje en pantalla.

> **Modelo mental:** Piensa en `javac` como el traductor que convierte tu receta escrita en español (`.java`) a instrucciones universales de cocina (`.class`), y en la **JVM** (`java`) como el chef que ejecuta esas instrucciones en Windows, macOS o Linux. El método `main` es la puerta de entrada única donde el chef empieza a leer.

#### Cómo funciona

```mermaid
flowchart LR
  Src["HolaAurora.java (código fuente)"] -->|"javac HolaAurora.java"| Byte["HolaAurora.class (bytecode)"]
  Byte -->|"java HolaAurora"| JVM["JVM ejecuta main()"]
  JVM --> Out["Consola: Bienvenido a Tienda Aurora"]
```

1. **Escribir código fuente:** Creas un archivo cuyo nombre coincide exactamente (incluyendo mayúsculas) con el nombre de la clase pública: `HolaAurora.java`.
2. **Compilar a bytecode:** `javac HolaAurora.java` revisa la sintaxis y los tipos; si todo es válido genera `HolaAurora.class`.
3. **Ejecutar en la JVM:** `java HolaAurora` (sin `.class` ni `.java`) busca `public static void main(String[] args)` y ejecuta cada línea en orden.

#### Glosario del tema
- **JDK (Java Development Kit):** Paquete completo para programar en Java que incluye el compilador `javac`, herramientas y el entorno de ejecución `java`.
- **Bytecode (`.class`):** Código intermedio portable generado por `javac` que corre en cualquier máquina con una JVM.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (aurora-java)** · Carpeta `~/labs/java/aurora-java/m00` · Archivo `HolaAurora.java` · Estado previo: arrancas limpio en `~/labs/java/aurora-java/m00` con tu entorno verificado · Ejecución: `javac HolaAurora.java && java HolaAurora`.

Crea el archivo `HolaAurora.java` dentro de `~/labs/java/aurora-java/m00` con el punto de entrada clásico de Java:

```java
public class HolaAurora {
    public static void main(String[] args) {
        System.out.println("Bienvenido a Tienda Aurora");
        System.out.println("Java listo para compilar y ejecutar.");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/aurora-java/m00`:

```bash
javac HolaAurora.java && java HolaAurora
```

Observa tres detalles clave: `public class HolaAurora` obliga a llamar al archivo `HolaAurora.java`; cada instrucción termina en `;`; y `System.out.println(...)` imprime una línea completa en la consola.

> **Salida esperada:**
> ```text
> Bienvenido a Tienda Aurora
> Java listo para compilar y ejecutar.
> ```

> **Trampa común:** Escribir `java HolaAurora.class` en lugar de `java HolaAurora` produce `ClassNotFoundException`, porque `java` espera el nombre de la clase, no el del archivo.

> **Si algo falla:**
> - **`javac: command not found`:** Instala un JDK 21 LTS (como Eclipse Temurin) y abre una terminal nueva para refrescar el `PATH`.
> - **`class HolaAurora is public, should be declared in a file named HolaAurora.java`:** Revisa mayúsculas y minúsculas del nombre de archivo.

> **Dudas frecuentes:**
> - *¿En Java 21+ puedo ejecutar sin compilar aparte?* Sí, para pruebas rápidas de un solo archivo existe `java HolaAurora.java`, pero aprender `javac` + `java` te muestra qué pasa realmente antes de usar Gradle.

#### Ejercicio verificable 1
¿Qué comando compila `HolaAurora.java` a bytecode `.class` y cuál ejecuta la clase ya compilada?

**Respuesta esperada:** javac HolaAurora.java y java HolaAurora

</details>

### Tema 2: Variables, tipos primitivos y cálculo exacto de dinero · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- declarar variables con los tipos primitivos esenciales (`int`, `long`, `double`, `boolean`) y constantes con `final`;
- entender por qué `double` introduce errores de redondeo binario al sumar dinero;
- representar precios en centavos usando `long` para evitar pérdidas de precisión;

> **Antes de seguir:** En Java toda variable declara su **tipo** antes del nombre (`int unidades = 3;`). Ese contrato impide mezclar accidentalmente texto con números antes siquiera de ejecutar el programa.

> **Problema real:** Un programador guarda el precio `0.10 + 0.20` en `double` y al mostrar el recibo en pantalla aparece `0.30000000000000004`, rompiendo la caja diaria de Tienda Aurora.

> **Modelo mental:** Un tipo primitivo es una caja de tamaño fijo en memoria: `int` guarda enteros medianos, `long` guarda enteros grandes (ideal para centavos), `double` guarda decimales aproximados en binario y `boolean` solo acepta `true` o `false`.

#### Cómo funciona

```mermaid
flowchart LR
  P["precioCentavos = 1490 (long)"] --> Mul["subtotal = precioCentavos * 3"]
  Mul --> Iva["iva = subtotal * 19 / 100"]
  Iva --> Tot["totalCentavos = subtotal + iva (exacto)"]
```

1. **Elegir tipo exacto:** Usas `int` para cantidades pequeñas (`unidades`), `long` para dinero en centavos (`precioCentavos`) y `boolean` para estados binarios (`clienteFrecuente`).
2. **Proteger constantes con `final`:** Marcar `final int IVA_PORCENTAJE = 19;` impide reasignar el impuesto por accidente más abajo.
3. **Convertir al mostrar:** Solo al imprimir al usuario divides centavos con formato (`totalCentavos / 100` y `totalCentavos % 100`).

#### Glosario del tema
- **Tipo primitivo:** Dato elemental almacenado directamente por valor (`int`, `long`, `double`, `boolean`, `char`) sin sobrecarga de objeto.
- **`final`:** Modificador que convierte una variable en constante de una sola asignación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (aurora-java)** · Carpeta `~/labs/java/aurora-java/m00` · Archivo `CalculadoraPedido.java` · Estado previo: continúas sobre el trabajo probado en el **Tema 1** dentro de `~/labs/java/aurora-java/m00` · Ejecución: `javac CalculadoraPedido.java && java CalculadoraPedido`.

Crea `CalculadoraPedido.java` para comparar la imprecisión de `double` frente al cálculo exacto en centavos con `long`:

```java
public class CalculadoraPedido {
    public static void main(String[] args) {
        double sumaInexacta = 0.10 + 0.20;
        System.out.println("Con double: " + sumaInexacta);

        final int IVA_PCT = 19;
        long precioCentavos = 1490L; // 14.90 USD
        int cantidad = 3;
        boolean envioGratis = cantidad >= 3;

        long subtotal = precioCentavos * cantidad;
        long iva = (subtotal * IVA_PCT) / 100;
        long total = subtotal + iva;

        System.out.printf("Subtotal: %.2f | IVA: %.2f | Total: %.2f | Envío gratis: %b%n",
                subtotal / 100.0, iva / 100.0, total / 100.0, envioGratis);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/aurora-java/m00`:

```bash
javac CalculadoraPedido.java && java CalculadoraPedido
```

El sufijo `L` en `1490L` indica un literal `long`. `System.out.printf` formatea decimales a dos dígitos (`%.2f`) solo al imprimir, manteniendo el cálculo interno 100 % entero.

> **Salida esperada:**
> ```text
> Con double: 0.30000000000000004
> Subtotal: 44.70 | IVA: 8.49 | Total: 53.19 | Envío gratis: true
> ```

> **Trampa común:** Dividir dos enteros como `19 / 100` produce `0` porque Java trunca la parte decimal en división entera; por eso multiplicamos primero `(subtotal * 19)` y luego dividimos por `100`.

> **Si algo falla:**
> - **Coma decimal en vez de punto en `printf`:** Depende del idioma de tu sistema operativo; si quieres siempre punto, usa `Locale.US`.
> - **`possible lossy conversion from double to long`:** No asignes un decimal `double` a un `long` sin conversión explícita.

> **Dudas frecuentes:**
> - *¿Y si necesito tasas complejas o redondeo bancario?* En el Módulo 10 verás `BigDecimal` para finanzas complejas; para precios básicos en centavos, `long` es rápido y exacto.

#### Ejercicio verificable 2
¿Por qué `0.10 + 0.20` en `double` no da exactamente `0.3` y qué tipo entero evita ese error guardando centavos?

**Respuesta esperada:** Porque double usa binario de punto flotante aproximado; usar long en centavos evita el redondeo binario

</details>

### Tema 3: Cadenas con String: inmutabilidad, métodos útiles y equals · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- normalizar entradas de texto con `trim()`, `toUpperCase()` y `replace()`;
- comprender que `String` es inmutable y que sus métodos devuelven una nueva cadena;
- comparar textos siempre con `.equals(...)` y nunca con `==`;

> **Antes de seguir:** A diferencia de `int`, `String` es una **referencia a un objeto**. Dos objetos distintos pueden contener exactamente las mismas letras, pero ocupar direcciones diferentes en memoria.

> **Problema real:** Un cliente escribe `" caf_001 "` y el código compara `sku == "CAF-001"`; aunque normalices el texto, `==` devuelve `false` porque compara direcciones de memoria y no los caracteres.

> **Modelo mental:** Comparar `String` con `==` es preguntar si dos boletos impresos son el mismo pedazo físico de papel; comparar con `.equals()` es preguntar si ambos boletos tienen impreso el mismo código.

#### Cómo funciona

```mermaid
flowchart LR
  In["Entrada: '  caf_001  '"] --> Trim["trim() -> 'caf_001'"]
  Trim --> Up["toUpperCase().replace('_','-') -> 'CAF-001'"]
  Up --> Eq["normalizado.equals('CAF-001') -> true"]
```

1. **Limpiar espacios:** `trim()` (o `strip()` en Java 11+) elimina espacios sobrantes al inicio y al final devolviendo una cadena nueva.
2. **Unificar formato:** Encadenas `.toUpperCase().replace("_", "-")` para convertir cualquier variante en un SKU canónico.
3. **Comparar por contenido:** Usas `"CAF-001".equals(normalizado)` colocando primero la constante para evitar `NullPointerException` si la variable fuera `null`.

#### Glosario del tema
- **Inmutabilidad:** Propiedad por la cual un objeto `String` nunca cambia tras crearse; cada transformación devuelve una instancia nueva.
- **`equals`:** Método que compara el contenido lógico (los caracteres) de dos cadenas en lugar de su dirección en memoria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (aurora-java)** · Carpeta `~/labs/java/aurora-java/m00` · Archivo `NormalizadorSku.java` · Estado previo: continúas sobre el trabajo probado en el **Tema 2** dentro de `~/labs/java/aurora-java/m00` · Ejecución: `javac NormalizadorSku.java && java NormalizadorSku`.

Crea `NormalizadorSku.java` para limpiar códigos de producto y demostrar la diferencia real entre `==` y `.equals()`:

```java
public class NormalizadorSku {
    public static void main(String[] args) {
        String entradaUsuario = "  caf_001  ";
        String skuNormalizado = entradaUsuario.trim().toUpperCase().replace("_", "-");
        String esperado = "CAF-001";

        System.out.println("Original intacto: '" + entradaUsuario + "'");
        System.out.println("SKU normalizado : '" + skuNormalizado + "'");
        System.out.println("Comparación ==      : " + (skuNormalizado == esperado));
        System.out.println("Comparación equals(): " + esperado.equals(skuNormalizado));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/aurora-java/m00`:

```bash
javac NormalizadorSku.java && java NormalizadorSku
```

Fíjate en la primera salida: `entradaUsuario` sigue teniendo espacios porque `String` es inmutable. Además `skuNormalizado == esperado` da `false` aunque impriman lo mismo, mientras `esperado.equals(skuNormalizado)` da `true`.

> **Salida esperada:**
> ```text
> Original intacto: '  caf_001  '
> SKU normalizado : 'CAF-001'
> Comparación ==      : false
> Comparación equals(): true
> ```

> **Trampa común:** Llamar a `skuNormalizado.toUpperCase();` sin guardar el resultado en una variable y creer que la cadena cambió en sitio.

> **Si algo falla:**
> - **`NullPointerException` al comparar:** Coloca siempre el literal no nulo a la izquierda (`"CAF-001".equals(variable)`).

> **Dudas frecuentes:**
> - *¿Cuándo usar `StringBuilder`?* Solo cuando concatenes texto cientos o miles de veces dentro de un bucle; para 2 o 3 concatenaciones `+` es igual de claro y el compilador lo optimiza.

#### Ejercicio verificable 3
Si `a` y `b` son dos objetos `String` creados por separado con el texto `"AURORA"`, ¿qué devuelve `a.equals(b)` y por qué no debemos usar `a == b`?

**Respuesta esperada:** true, porque equals compara el contenido de caracteres mientras == compara direcciones de memoria

</details>

> **Hacia dónde vamos:** Ya tienes listo *Programa de consola HolaAurora.java y calculadora básica de pedido compilados con javac y ejecutados en la JVM* en `~/labs/java/aurora-java/m00`. En el [Módulo 1: Control de flujo y métodos](/curso/java/1) reutilizarás exactamente estos conceptos para construir **Control de flujo, métodos y arreglos**.
