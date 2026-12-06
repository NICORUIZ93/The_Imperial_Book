# Módulo 0: Tu primer programa en Java: hablar con la computadora desde cero

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/java/tienda-aurora` construyendo paso a paso **Tienda Aurora Java (tienda-aurora)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Qué es un programa y tu primer saludo en pantalla · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender con palabras simples qué es programar (dar instrucciones claras paso a paso)
- comprobar que tienes Java instalado en tu computadora
- crear tu primer archivo `Hola.java` de 5 líneas y verlo responder en pantalla

> **Antes de empezar:** Nunca has programado y está perfecto. Una computadora es muy rápida, pero no adivina nada: solo hace exactamente lo que le escribes línea por línea, como una receta de cocina.

> **Problema real:** Quien abre un libro técnico tradicional se encuentra con 15 palabras raras antes de ver siquiera un «Hola» en su pantalla y se bloquea pensando que programar es imposible.

> **En palabras sencillas:** Imagina que le escribes una nota a un robot cocinero. Tu archivo `Hola.java` es esa nota en texto normal; `javac` la traduce a idioma de robot y `java` le dice al robot: «¡empieza a leer desde el punto de inicio (`main`)!».

#### Cómo funciona

```mermaid
flowchart LR
  Nota["1. Escribes Hola.java (tu receta)"] -->|"javac Hola.java"| Trad["2. Java la revisa y traduce"]
  Trad -->|"java Hola"| Pantalla["3. Aparece el saludo en pantalla"]
```

1. **Comprobar Java:** Abre tu terminal y escribe `java -version`. Si muestra un número como `21`, ya estás listo; si no, instala Java 21 gratis desde adoptium.net.
2. **Crear un archivo con el mismo nombre que la clase:** Si dentro escribes `public class Hola`, el archivo debe llamarse exactamente `Hola.java` (con H mayúscula).
3. **Traducir y ejecutar:** Primero ejecutas `javac Hola.java` para comprobar que no hay errores de escritura, y luego `java Hola` para ver el resultado.

#### Glosario del tema
- **Programa:** Lista ordenada de instrucciones escritas en un archivo de texto que la computadora ejecuta paso a paso.
- **`System.out.println(...)`:** La instrucción de Java que significa simplemente «escribe este mensaje en la pantalla y pasa a la siguiente línea».


[Laboratorio visual interactivo: Pipeline de compilación y ejecución en la JVM](/visuals/temas/java/modulo-0-jvm-pipeline.html)


> **En 60 segundos:** **Qué resuelve:** construir sistemas backend robustos, tipados y de altísimo rendimiento sobre la JVM. **Úsalo** en banca, e-commerce, APIs críticas y microservicios. **Evita** aprender Java copiando boilerplate viejo de Java 8 cuando Java 21+ tiene `record`, pattern matching y Virtual Threads.

> **Sí vs No:**
> - Sí — Empieza con programas mínimos de 5 líneas, usa `record` para datos inmutables, `BigDecimal`/centavos para dinero y `equals()` para comparar `String`.
> - No — Comparar textos con `==` (`"hola" == input`), tragar excepciones con `catch (Exception e) {}` vacío o mezclar 10 librerías antes de dominar POO.

> **Predice antes de ejecutar:** En Java, si haces `String a = new String("aurora"); String b = new String("aurora");`, ¿qué imprime `System.out.println(a == b)`?
>
> Respuesta: `false`. Porque `==` compara si apuntan a la **misma dirección de memoria**, no si tienen el mismo texto. Para contenido usa siempre `a.equals(b)`.

> **Consejo de comunidad y producción:** Creadores como **Amigoscode** y seniors de Java en Reddit insisten en dos hábitos de oro desde el día 1: escribe pruebas pequeñas con JUnit apenas aprendas métodos, y domina colecciones (`List`, `Map`, `Set`) + `Optional` antes de saltar a Spring Boot. Referentes en YouTube: [Amigoscode](https://www.youtube.com/@amigoscode) · [MoureDev](https://www.youtube.com/@mouredev).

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

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.


#### Evolución moderna (Java 1.0 → Java 25 LTS) y Patrón Observer
- **Hoja de ruta de versiones:** de las clases básicas y colecciones (Java 1.0–5) a Lambdas/Streams (Java 8), `var` y HTTP Client (Java 11), `record`/`sealed` (Java 17), **Virtual Threads** y Pattern Matching (Java 21) hasta las mejoras de productividad, rendimiento y concurrencia estructurada de **Java 25 LTS**.
- **Patrón Observer en arquitectura Java:** desacopla un emisor de eventos (*Subject*) de múltiples suscriptores (*Listeners*) mediante una interfaz funcional (`Consumer<Evento>`), evitando dependencias circulares antes de saltar a eventos de Spring o Kafka.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `Hola.java` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/java/tienda-aurora` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `javac Hola.java && java Hola`.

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

> **Salida esperada:**
> ```text
> Hola, bienvenido a Tienda Aurora
> ```

> **Trampa común:** Guardar el archivo como `hola.java` en minúscula cuando dentro dice `class Hola`: Java distingue mayúsculas de minúsculas y te pedirá que coincidan exactamente.

> **Si algo falla:**
> - **`javac: command not found`:** Descarga Java 21 LTS (Eclipse Temurin) en adoptium.net, instálalo y abre una terminal nueva.
> - **Falta un punto y coma `;`:** En Java, cada orden dentro de `main` termina con `;`, igual que el punto final de una oración.

> **Dudas frecuentes:**
> - *¿Necesito un editor caro para empezar?* No, puedes usar VS Code o IntelliJ IDEA Community (ambos gratis) o cualquier editor de texto.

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

> **Antes de empezar:** Si quieres que tu programa recuerde el nombre de un producto o cuántas unidades compró alguien, necesitas lugares donde guardar esos datos mientras el programa corre.

> **Problema real:** Escribir los datos fijos en cada mensaje obliga a cambiar todo el programa cada vez que varía un precio o una cantidad.

> **En palabras sencillas:** Una **variable** es una caja con una etiqueta pegada afuera (su nombre) y una regla de qué puede entrar dentro (su tipo): en una caja `String` solo entran textos entre comillas, en una caja `int` solo entran números enteros y en una caja `boolean` solo entra `true` (sí) o `false` (no).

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

#### Glosario del tema
- **Variable:** Espacio en memoria con nombre y tipo donde tu programa guarda un dato (como un precio o un nombre).
- **`String` / `int` / `boolean`:** Los tres tipos básicos más usados: texto (`"Cafe"`), número entero (`15`) y verdadero/falso (`true`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `CajasProducto.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `Hola.java`) · Comando para probarlo: `javac CajasProducto.java && java CajasProducto`.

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

> **Salida esperada:**
> ```text
> Producto: Cafe en grano
> Disponible: true
> Total a pagar: $30
> ```

> **Trampa común:** Intentar guardar un texto dentro de una caja `int` (`int edad = "20";`): Java te detendrá antes de ejecutar para protegerte de errores.

> **Si algo falla:**
> - **`incompatible types: String cannot be converted to int`:** Quitale las comillas al número (`20` en lugar de `"20"`).

> **Dudas frecuentes:**
> - *¿Puedo usar decimales como `14.90`?* Sí, existe `double`, y en el siguiente tema verás un truco profesional muy sencillo para manejar centavos sin que fallen los redondeos.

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

> **Antes de empezar:** Ya sabes guardar palabras y números. Ahora darás un pequeño paso muy útil: trabajar bien con textos (como nombres que el usuario escribió con espacios de más) y con precios con centavos.

> **Problema real:** En computación, sumar `0.10 + 0.20` con decimales binarios (`double`) da `0.30000000000000004`; y comparar dos textos con `==` a veces dice que son distintos aunque tengan las mismas letras.

> **En palabras sencillas:** Piensa en pagar con monedas de 1 centavo: `14.90` dólares son exactamente `1490` centavos (un número entero que nunca pierde redondeo). Y para comparar dos palabras en Java, pregúntale a una palabra si tiene las mismas letras que la otra con `.equals(...)`.

#### Cómo funciona

```mermaid
flowchart LR
  In["'  caf-001  '"] -->|"trim().toUpperCase()"| Clean["'CAF-001'"]
  Cent["1490 centavos * 2"] -->|"2980 centavos"| Show["$29.80 exacto"]
```

1. **Guardar dinero en centavos con `long`:** Por ejemplo, `$14.90` se guarda como `1490L` (la `L` indica número entero largo).
2. **Limpiar textos antes de compararlos:** `.trim()` quita espacios sobrantes a los lados y `.toUpperCase()` pasa todo a mayúsculas.
3. **Comparar textos con `.equals(...)`:** Escribe `codigo.equals("CAF-001")`, nunca `codigo == "CAF-001"`.

#### Glosario del tema
- **`long`:** Caja para números enteros muy grandes (perfecta para guardar dinero en centavos sin errores de decimal).
- **`.equals(...)`:** Método de `String` que compara el contenido real letra por letra entre dos textos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `EtiquetaPrecio.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `Hola.java`, `CajasProducto.java`) · Comando para probarlo: `javac EtiquetaPrecio.java && java EtiquetaPrecio`.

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

> **Salida esperada:**
> ```text
> Codigo limpio: CAF-001
> Es el cafe principal?: true
> Total exacto: $29.80
> ```

> **Trampa común:** Comparar dos textos con `==`: en Java `==` pregunta si son la misma caja en memoria, no si tienen las mismas letras.

> **Si algo falla:**
> - **El código limpio no cambia la variable original:** En Java los textos no se modifican por dentro; siempre guarda el resultado en una variable (`String codigoLimpio = codigoEscrito.trim();`).

> **Dudas frecuentes:**
> - *¿Qué hace `%02d` en `printf`?* Imprime un número entero siempre con 2 dígitos rellenando con cero a la izquierda (por ejemplo `5` centavos sale como `05`).

#### Ejercicio verificable 3
¿Qué método debes usar en Java para comparar si dos `String` contienen exactamente las mismas letras?

**Respuesta esperada:** .equals(...)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Tu carpeta ~/labs/java/tienda-aurora creada con tus primeros 3 programas Java funcionando* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 1: Control de flujo y métodos](/curso/java/1) continuaremos sobre estos mismos archivos para avanzar a **Control de flujo, métodos y arreglos**.
