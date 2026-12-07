# Módulo 0: Tu primer programa en Java: hablar con la computadora desde cero

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **java** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Tu primer programa en Java: hablar con la computadora desde cero**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué es un programa y tu primer saludo en pantalla**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Tu primer programa en Java: hablar con la computadora desde cero**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Tu primer programa en Java: hablar con la computadora desde cero**.

**Ficha conceptual (las 5 preguntas clave para Tu primer programa en Java: hablar con la computadora desde cero):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Tu primer programa en Java: hablar con la computadora desde cero** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Tu primer programa en Java: hablar con la computadora desde cero** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Tu primer programa en Java: hablar con la computadora desde cero** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Tu primer programa en Java: hablar con la computadora desde cero**. |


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

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué es un programa y tu primer saludo en pantalla**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Tu primer programa en Java: hablar con la computadora desde cero** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un endpoint compara tokens con `if (token == "secreto")` y devuelve `false` aunque el texto sea idéntico. ¿Qué compara `==` en objetos Java frente a `.equals()`?

#### Procedimiento recomendado antes de programar (Tu primer programa en Java: hablar con la computadora desde cero)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Crea `SaludoTienda.java` dentro de `~/labs/java/tienda-aurora` que imprima el nombre de tu tienda y el horario de atención en dos líneas usando `System.out.println`.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Crear un programa Java básico con `main` que imprima dos líneas en consola. **TE PIDEN:** El archivo `SaludoTienda.java` compilado y ejecutado con `javac` y `java`.
- **Regla aplicada y por qué (teoría):** El nombre del archivo debe coincidir exactamente (respetando mayúsculas) con el de la clase `public class SaludoTienda`, y cada sentencia dentro de `main` termina con `;`.
- **Paso 1 · Desarrollo paso a paso:**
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

- **Mapa de la pregunta:** **TE DAN:** Un precio unitario de `1490L` centavos y cantidad `2`. **TE PIDEN:** Calcular subtotal e IVA (`19%`) en centavos exactos y mostrar el total formateado.
- **Regla aplicada y por qué (teoría):** Guardar dinero en `long` (centavos) evita errores de redondeo binario de `double`, y `final` protege constantes de modificaciones accidentales.
- **Paso 1 · Desarrollo paso a paso:**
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

- **Mapa de la pregunta:** **TE DAN:** Una cadena `"  promo-10  "` con espacios y minúsculas. **TE PIDEN:** Limpiarla y compararla correctamente en Java sin usar `==`.
- **Regla aplicada y por qué (teoría):** `String` es inmutable (`.trim().toUpperCase()` devuelve una nueva cadena) y `.equals(...)` compara el contenido real carácter por carácter.
- **Paso 1 · Desarrollo paso a paso:**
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

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/java/1).
