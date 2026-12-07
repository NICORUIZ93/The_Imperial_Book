# Módulo 6: Archivos con NIO.2 (Path, Files) y serialización JSON

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Archivos con NIO.2 (Path, Files) y serialización JSON**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **NIO.2 moderno: Path, Files y UTF-8 explícito**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Archivos con NIO.2 (Path, Files) y serialización JSON**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Archivos con NIO.2 (Path, Files) y serialización JSON**.

**Ficha conceptual (las 5 preguntas clave para Archivos con NIO.2 (Path, Files) y serialización JSON):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Archivos con NIO.2 (Path, Files) y serialización JSON** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Archivos con NIO.2 (Path, Files) y serialización JSON** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Archivos con NIO.2 (Path, Files) y serialización JSON** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Archivos con NIO.2 (Path, Files) y serialización JSON**. |


### Tema 1: NIO.2 moderno: Path, Files y UTF-8 explícito · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- construir rutas portables entre Windows, macOS y Linux con `Path.of(...)`
- leer y escribir texto con `Files.writeString` y `Files.readString` especificando `StandardCharsets.UTF_8`
- crear directorios seguros con `Files.createDirectories` sin depender de separadores manuales

**Problema real:** Un archivo CSV con tildes (`Café`) se guarda en Windows con codificación local y al abrirlo en un servidor Linux aparece corrupto (`CafÃ©`).

**Modelo mental:** `Path` es la dirección postal de un archivo (solo texto estructurado, no abre nada) y `Files` es el mensajero que realmente lee, crea, copia o borra en el disco usando siempre UTF-8.

#### Cómo funciona

```mermaid
flowchart LR
  Path["Path.of('datos', 'catalogo.csv')"] --> Dir["Files.createDirectories(parent)"]
  Dir --> Write["Files.writeString(..., UTF_8)"]
  Write --> Read["Files.readString(..., UTF_8)"]
```

1. **Construir rutas sin `/` fijos:** `Path.of("datos", "catalogo.csv")` funciona igual en Windows y Linux.
2. **Asegurar carpetas padres:** `Files.createDirectories(ruta.getParent())` evita `NoSuchFileException` si la carpeta aún no existe.
3. **Fijar UTF-8 siempre:** Pasar `StandardCharsets.UTF_8` garantiza tildes y `ñ` consistentes en cualquier máquina.

#### Conceptos clave
- **NIO.2 (`java.nio.file`):** API moderna de sistema de archivos en Java centrada en `Path` y métodos estáticos de `Files`.
- **UTF-8:** Codificación universal de texto recomendada para todo archivo, API y base de datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `ExportadorCatalogo.java` en `~/labs/java/tienda-aurora` para escribir y volver a leer un CSV con UTF-8:

```java
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

public class ExportadorCatalogo {
    public static void main(String[] args) throws IOException {
        Path archivo = Path.of("datos", "catalogo.csv");
        Files.createDirectories(archivo.getParent());

        String contenido = """
                sku,nombre,precio_centavos
                CAF-001,Café de origen,1490
                TAZ-002,Taza cerámica,2990
                """;

        Files.writeString(archivo, contenido, StandardCharsets.UTF_8);
        String leido = Files.readString(archivo, StandardCharsets.UTF_8);
        System.out.println("Archivo guardado en: " + archivo.toAbsolutePath().getFileName());
        System.out.print(leido);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac ExportadorCatalogo.java && java ExportadorCatalogo
```

Usamos un *text block* (`"""`) para escribir el CSV sin `
` manuales, creamos la subcarpeta `datos` si no existe y fijamos `StandardCharsets.UTF_8` al escribir y leer.

**Salida esperada:**
```text
Archivo guardado en: catalogo.csv
sku,nombre,precio_centavos
CAF-001,Café de origen,1490
TAZ-002,Taza cerámica,2990
```

> **Trampa común:** Concatenar rutas manualmente con `"datos\" + nombre` rompe la ejecución en Linux y macOS; usa siempre `Path.of(...)` o `ruta.resolve(...)`.

**Si algo falla:**
- **`AccessDeniedException`:** Comprueba que estás ejecutando dentro de tu carpeta de usuario `~/labs/java/tienda-aurora` y no en una carpeta del sistema.

#### Ejercicio verificable 1
¿Por qué es buena práctica pasar `StandardCharsets.UTF_8` al leer y escribir archivos de texto en Java?

**Respuesta esperada:** Para garantizar que tildes y caracteres especiales se codifiquen igual en cualquier sistema operativo

</details>

### Tema 2: Procesar archivos grandes en streaming con Files.lines · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- leer archivos línea a línea con `Files.lines(path)` dentro de `try-with-resources`
- evitar `OutOfMemoryError` causado por cargar gigabytes completos con `Files.readAllLines`
- combinar `Files.lines` con `Stream` para filtrar y resumir registros en memoria constante

**Problema real:** Un proceso nocturno carga un log de 4 GB con `Files.readAllLines` en un contenedor de 512 MB y el servidor muere instantáneamente con `OutOfMemoryError: Java heap space`.

**Modelo mental:** `readAllLines` intenta meter todo el río en una piscina; `Files.lines` coloca un molino en la orilla y procesa el agua conforme pasa, usando casi la misma memoria para 10 líneas que para 10 millones.

#### Cómo funciona

```mermaid
flowchart LR
  Disk["datos/catalogo.csv"] -->|"try (Stream<String> lineas = Files.lines(...))"| Pipe["skip(1) -> parsear -> sumar"]
  Pipe --> Close["Cierre automático del archivo"]
```

1. **Abrir `Files.lines` dentro de `try (...)`:** Un `Stream` respaldado por disco mantiene un descriptor abierto, así que SIEMPRE va en `try-with-resources`.
2. **Saltar cabecera:** `.skip(1)` ignora la fila `sku,nombre,precio_centavos` sin índices manuales.
3. **Reducir al vuelo:** Parseas cada línea y sumas con `mapToLong(...).sum()` sin construir listas intermedias.

#### Conceptos clave
- **Streaming de I/O:** Procesamiento incremental de datos conforme se leen, con consumo de memoria acotado O(1).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `LectorStreaming.java` para procesar en streaming el archivo `datos/catalogo.csv` creado en el Tema 1:

```java
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;

public class LectorStreaming {
    public static void main(String[] args) throws IOException {
        Path archivo = Path.of("datos", "catalogo.csv");
        try (Stream<String> lineas = Files.lines(archivo, StandardCharsets.UTF_8)) {
            long sumaPrecios = lineas
                .skip(1)
                .filter(l -> !l.isBlank())
                .map(l -> l.split(","))
                .mapToLong(cols -> Long.parseLong(cols[2].trim()))
                .sum();
            System.out.printf("Suma del catálogo leído en streaming: %.2f%n", sumaPrecios / 100.0);
        }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac LectorStreaming.java && java LectorStreaming
```

El bloque `try (Stream<String> lineas = ...)` cierra el archivo al salir aunque ocurra un `NumberFormatException`. Solo existe una línea en RAM a la vez.

**Salida esperada:**
```text
Suma del catálogo leído en streaming: 44.80
```

> **Trampa común:** Llamar a `Files.lines(archivo)` sin `try-with-resources`: deja descriptores abiertos hasta que falle el sistema con `Too many open files`.

**Si algo falla:**
- **`NoSuchFileException: datos/catalogo.csv`:** Ejecuta primero `java ExportadorCatalogo` del Tema 1 en la misma carpeta `~/labs/java/tienda-aurora`.

#### Ejercicio verificable 2
¿Por qué `Files.lines(path)` debe envolverse obligatoriamente en un bloque `try-with-resources`?

**Respuesta esperada:** Porque mantiene abierto un descriptor de archivo del sistema operativo que debe cerrarse al terminar el Stream

</details>

### Tema 3: Contratos JSON seguros: mapeo limpio y escape de caracteres · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- diseñar contratos JSON limpios separados del estado interno de dominio
- entender cómo Jackson serializa `record`s en proyectos Gradle/Spring y cómo escapar caracteres en JSON puro
- evitar inyección de JSON al construir respuestas estructuradas

**Problema real:** Un código concatena `"{"nombre":"" + nombre + ""}"`; un cliente escribe `Taza "Pro"` con comillas dobles y rompe el JSON de toda la respuesta HTTP.

**Modelo mental:** Serializar a JSON no es pegar texto: es traducir tipos estructurados (`String`, números, booleanos) respetando reglas estrictas de comillas y escapes (`"`, `\`, `\n`), trabajo que delegamos a un serializador bien diseñado.

#### Cómo funciona

```mermaid
flowchart LR
  Rec["record ProductoDto(sku, nombre, precio)"] --> Esc["Serializador / Jackson ObjectMapper"]
  Esc --> Json["{"sku":"CAF-001","nombre":"Taza \"Pro\"","precio":2990}"]
```

1. **Usar DTOs inmutables:** Un `record ProductoDto` define exactamente qué campos salen al exterior sin filtrar campos internos.
2. **Escapar caracteres especiales:** Las comillas `"` y barras `\` dentro de textos deben escaparse siempre (`\"` y `\\`).
3. **Adoptar Jackson en proyectos Gradle:** En cuanto uses Gradle (Módulo 11) `new ObjectMapper().writeValueAsString(dto)` maneja mapas, fechas ISO-8601 y `record`s automáticamente.

#### Conceptos clave
- **DTO (Data Transfer Object):** Objeto inmutable (`record`) que define el contrato exacto enviado o recibido en formato JSON.
- **Serialización:** Conversión de un objeto en memoria a una secuencia de texto o bytes (como JSON) para guardarlo o transmitirlo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `SerializadorJson.java` para comprobar cómo escapar correctamente comillas y saltos de línea al serializar un DTO sin dependencias externas:

```java
record ProductoDto(String sku, String nombre, long precioCentavos) {}

public class SerializadorJson {
    static String escapar(String texto) {
        return texto.replace("\\", "\\\\")
                    .replace("\"", "\\\"")
                    .replace("\n", "\\n");
    }

    static String aJson(ProductoDto dto) {
        return "{\"sku\":\"" + escapar(dto.sku())
             + "\",\"nombre\":\"" + escapar(dto.nombre())
             + "\",\"precioCentavos\":" + dto.precioCentavos() + "}";
    }

    public static void main(String[] args) {
        ProductoDto taza = new ProductoDto("TAZ-002", "Taza \"Aurora\" Pro", 2990L);
        System.out.println(aJson(taza));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac SerializadorJson.java && java SerializadorJson
```

La función `escapar` protege `\`, `"` y `\n` para que el JSON generado sea siempre sintácticamente válido. En el Módulo 11 sustituirás esta función manual por Jackson (`com.fasterxml.jackson.databind.ObjectMapper`).

**Salida esperada:**
```text
{"sku":"TAZ-002","nombre":"Taza \"Aurora\" Pro","precioCentavos":2990}
```

**Trampa común:** Serializar directamente entidades de base de datos o usar `ObjectMapper` en producción sin registrar `JavaTimeModule` para `LocalDate`/`Instant`.

**Si algo falla:**
- **Comillas mal escapadas al compilar:** Recuerda que dentro de una cadena Java `"` produce una comilla literal y `\` produce una barra literal.

#### Ejercicio verificable 3
¿Por qué es peligroso construir JSON concatenando cadenas sin escapar los textos que provienen del usuario?

**Respuesta esperada:** Porque comillas o saltos de línea en la entrada rompen la sintaxis JSON o permiten inyectar campos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **NIO.2 moderno: Path, Files y UTF-8 explícito**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Archivos con NIO.2 (Path, Files) y serialización JSON** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un endpoint compara tokens con `if (token == "secreto")` y devuelve `false` aunque el texto sea idéntico. ¿Qué compara `==` en objetos Java frente a `.equals()`?

#### Procedimiento recomendado antes de programar (Archivos con NIO.2 (Path, Files) y serialización JSON)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Archivos con NIO.2 (Path, Files) y serialización JSON** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Archivos con NIO.2 (Path, Files) y serialización JSON** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Archivos con NIO.2 (Path, Files) y serialización JSON** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Archivos con NIO.2 (Path, Files) y serialización JSON** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Archivos con NIO.2 (Path, Files) y serialización JSON** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Archivos con NIO.2 (Path, Files) y serialización JSON** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/java/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/java/7).
