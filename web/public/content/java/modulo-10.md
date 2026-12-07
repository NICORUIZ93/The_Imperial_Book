# Módulo 10: Librería estándar profesional: java.time, BigDecimal y Regex

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Librería estándar profesional: java.time, BigDecimal y Regex**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Fechas y zonas horarias sin errores con java.time**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Librería estándar profesional: java.time, BigDecimal y Regex**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Librería estándar profesional: java.time, BigDecimal y Regex**.

**Ficha conceptual (las 5 preguntas clave para Librería estándar profesional: java.time, BigDecimal y Regex):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Librería estándar profesional: java.time, BigDecimal y Regex** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Librería estándar profesional: java.time, BigDecimal y Regex** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Librería estándar profesional: java.time, BigDecimal y Regex** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Librería estándar profesional: java.time, BigDecimal y Regex**. |


### Tema 1: Fechas y zonas horarias sin errores con java.time · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir entre `LocalDate`, `Instant` y `ZonedDateTime` según el dato de negocio
- sumar días laborables saltando sábados y domingos sin tocar las APIs obsoletas `Date`/`Calendar`
- almacenar eventos de auditoría siempre en UTC (`Instant`) y formatear a zona local solo al mostrar

**Problema real:** Un pedido hecho a las 23:30 en Bogotá se guarda como fecha local del servidor en UTC y aparece facturado al día siguiente rompiendo el cierre contable.

**Modelo mental:** `LocalDate` es un día en el calendario de pared (sin hora ni zona, ej. cumpleaños); `Instant` es un punto exacto universal en la línea del tiempo (UTC); `ZonedDateTime` es ese instante visto desde el reloj de una ciudad concreta (`America/Bogota`).

#### Cómo funciona

```mermaid
flowchart LR
  Ins["Instant (UTC universal)"] -->|"atZone(America/Bogota)"| Zon["ZonedDateTime local"]
  Loc["LocalDate (2026-12-04)"] -->|"sumarDiasHabiles(3)"| Ent["2026-12-09 (sin fin de semana)"]
```

1. **Escoger el tipo correcto:** Fecha de entrega -> `LocalDate`; momento de pago -> `Instant`; cita en ciudad -> `ZonedDateTime`.
2. **Sumar días hábiles:** Iteras avanzando `.plusDays(1)` y solo cuentas cuando el día no es `SATURDAY` ni `SUNDAY`.
3. **Inyectar `Clock` al testear:** En producción usas `Clock.systemUTC()` y en pruebas `Clock.fixed(...)` para resultados deterministas.

#### Conceptos clave
- **`Instant`:** Instante exacto en la escala UTC independiente de husos horarios, ideal para marcas de tiempo en BD.
- **`LocalDate`:** Fecha de calendario (año-mes-día) sin hora ni zona horaria.

[Laboratorio visual interactivo: Concurrencia, hilos y sincronización en Java](/visuals/temas/java/modulo-5-concurrencia.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `FechasEntrega.java` en `~/labs/java/tienda-aurora` para calcular entregas en días hábiles y convertir `Instant` a zona horaria:

```java
import java.time.*;

public class FechasEntrega {
    static LocalDate sumarDiasHabiles(LocalDate inicio, int diasHabiles) {
        LocalDate fecha = inicio;
        int sumados = 0;
        while (sumados < diasHabiles) {
            fecha = fecha.plusDays(1);
            DayOfWeek d = fecha.getDayOfWeek();
            if (d != DayOfWeek.SATURDAY && d != DayOfWeek.SUNDAY) sumados++;
        }
        return fecha;
    }

    public static void main(String[] args) {
        LocalDate compra = LocalDate.of(2026, 12, 4); // Viernes
        LocalDate entrega = sumarDiasHabiles(compra, 3);
        ZonedDateTime horaBogota = Instant.parse("2026-12-05T04:30:00Z")
            .atZone(ZoneId.of("America/Bogota"));

        System.out.println("Compra viernes -> entrega (+3 hábiles): " + entrega);
        System.out.println("UTC 04:30 en Bogotá                   : " + horaBogota.toLocalDateTime());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac FechasEntrega.java && java FechasEntrega
```

Del viernes 4 de diciembre sumando 3 días hábiles se salta sábado 5 y domingo 6, entregando el miércoles 9. Además `04:30Z` equivale a `23:30` del día anterior en Bogotá (UTC-5).

**Salida esperada:**
```text
Compra viernes -> entrega (+3 hábiles): 2026-12-09
UTC 04:30 en Bogotá                   : 2026-12-04T23:30
```

> **Trampa común:** Usar `LocalDateTime.now()` para guardar timestamps en base de datos: pierde la zona horaria y falla en cambios de horario de verano o servidores en distinta región.

**Si algo falla:**
- **`ZoneRulesException: Unknown time-zone ID`:** Usa identificadores IANA oficiales como `America/Bogota`, `America/Mexico_City` o `Europe/Madrid`, nunca abreviaturas ambiguas como `CST`.

#### Ejercicio verificable 1
¿Qué clase de `java.time` debes usar para guardar el instante exacto en UTC en que se procesó un pago?

**Respuesta esperada:** Instant

</details>

### Tema 2: Dinero y tasas exactas con BigDecimal y RoundingMode · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- construir `BigDecimal` desde `String` y nunca desde `double`
- especificar escala y `RoundingMode.HALF_EVEN` al dividir para evitar `ArithmeticException`
- comparar montos con `compareTo(...) == 0` en lugar de `equals(...)`

**Problema real:** Un desarrollador escribe `new BigDecimal(0.1)` (pasando `double`) y compara `new BigDecimal("10.0").equals(new BigDecimal("10.00"))` obteniendo `false` porque tienen diferente escala.

**Modelo mental:** `BigDecimal` recuerda tanto los dígitos como la cantidad de decimales (`scale`). Por eso `new BigDecimal("10.0")` y `new BigDecimal("10.00")` tienen distinto `equals()`, pero `compareTo` devuelve `0` (iguales numéricamente).

#### Cómo funciona

```mermaid
flowchart LR
  Str["new BigDecimal('100.00')"] --> Div["divide(3, 2, RoundingMode.HALF_EVEN)"]
  Div --> Res["33.33 exacto sin ArithmeticException"]
```

1. **Construir desde texto:** Usa siempre `new BigDecimal("19.99")` o `BigDecimal.valueOf(1999, 2)`.
2. **Fijar redondeo al dividir:** `monto.divide(cuotas, 2, RoundingMode.HALF_EVEN)` evita error por decimales periódicos (`10 / 3`).
3. **Comparar con `compareTo`:** `a.compareTo(b) == 0` compara valor numérico ignorando ceros a la derecha.

#### Conceptos clave
- **`RoundingMode.HALF_EVEN`:** Redondeo bancario que redondea mitades exactas hacia el número par más cercano, minimizando sesgo acumulado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `FinanzasBigDecimal.java` para calcular impuestos, cuotas con redondeo bancario y comparación segura:

```java
import java.math.BigDecimal;
import java.math.RoundingMode;

public class FinanzasBigDecimal {
    public static void main(String[] args) {
        BigDecimal subtotal = new BigDecimal("100.00");
        BigDecimal tasaIva = new BigDecimal("0.19");
        BigDecimal total = subtotal.add(subtotal.multiply(tasaIva)).setScale(2, RoundingMode.HALF_EVEN);
        BigDecimal cuota = total.divide(new BigDecimal("3"), 2, RoundingMode.HALF_EVEN);

        BigDecimal a = new BigDecimal("119.0");
        BigDecimal b = new BigDecimal("119.00");

        System.out.println("Total con IVA: " + total + " | Cuota (1/3): " + cuota);
        System.out.println("equals(119.0 vs 119.00)   : " + a.equals(b));
        System.out.println("compareTo == 0            : " + (a.compareTo(b) == 0));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac FinanzasBigDecimal.java && java FinanzasBigDecimal
```

Fíjate en la salida: `equals` devuelve `false` por diferencia de escala (`1` vs `2` decimales), mientras `compareTo == 0` confirma que ambos valen exactamente `119`.

**Salida esperada:**
```text
Total con IVA: 119.00 | Cuota (1/3): 39.67
equals(119.0 vs 119.00)   : false
compareTo == 0            : true
```

> **Trampa común:** Llamar `a.divide(b)` sin `RoundingMode` en divisiones inexactas como `10 / 3`: lanza `ArithmeticException: Non-terminating decimal expansion`.

**Si algo falla:**
- **`new BigDecimal(0.1)` imprime `0.10000000000000000555...`:** Pasa siempre `"0.1"` entre comillas como `String`.

#### Ejercicio verificable 2
¿Por qué `new BigDecimal("10.0").equals(new BigDecimal("10.00"))` devuelve `false` y cómo se comparan correctamente por valor numérico?

**Respuesta esperada:** Porque equals compara también la escala; por valor numérico se comparan con compareTo(...) == 0

</details>

### Tema 3: Expresiones regulares eficientes con Pattern precompilado · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- precompilar expresiones regulares en constantes `private static final Pattern`
- extraer grupos nombrados con `Matcher` de forma legible
- evitar expresiones con retroceso catastrófico (*ReDoS*) sobre entradas de usuario

**Problema real:** Un filtro valida SKUs y extrae prefijo + número usando `substring(0, 3)` y `substring(4)`, rompiéndose apenas un código cambia de longitud o llega mal formado.

**Modelo mental:** `Pattern` es el molde troquelado una sola vez (inmutable y seguro entre hilos) y `Matcher` es la inspección individual de cada cadena contra ese molde.

#### Cómo funciona

```mermaid
flowchart LR
  Pat["static final Pattern SKU = ^[A-Z]{3}-(?<num>\d{3,5})$"] --> Mat["SKU.matcher('CAF-0042')"]
  Mat -->|"matches() == true"| Grp["group('num') -> '0042'"]
```

1. **Precompilar como constante:** `private static final Pattern SKU = Pattern.compile("^(?<prefijo>[A-Z]{3})-(?<num>\\d{3,5})$");`
2. **Usar grupos con nombre:** `(?<prefijo>...)` evita depender de números mágicos como `group(1)`.
3. **Anclar y acotar longitudes:** Anclar con `^...$` y acotar `{3,5}` previene ataques ReDoS por backtracking exponencial.

#### Conceptos clave
- **`Pattern`:** Representación compilada e inmutable de una expresión regular en Java, segura para compartir entre hilos.
- **ReDoS:** Denegación de servicio causada por expresiones regulares ambiguas (`(a+)+`) que tardan segundos o minutos en evaluar una entrada maliciosa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `ValidadorRegex.java` para validar y desarmar SKUs usando un `Pattern` precompilado con grupos nombrados:

```java
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class ValidadorRegex {
    private static final Pattern SKU_PATTERN =
        Pattern.compile("^(?<prefijo>[A-Z]{3})-(?<numero>\d{3,5})$");

    static void inspeccionar(String candidato) {
        Matcher m = SKU_PATTERN.matcher(candidato);
        if (m.matches()) {
            System.out.println("Válido   -> prefijo=" + m.group("prefijo") + ", numero=" + m.group("numero"));
        } else {
            System.out.println("Inválido -> " + candidato);
        }
    }

    public static void main(String[] args) {
        inspeccionar("CAF-0042");
        inspeccionar("caf-42");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac ValidadorRegex.java && java ValidadorRegex
```

`SKU_PATTERN` se compila una única vez al cargar la clase. `m.matches()` exige que TODA la cadena cumpla el patrón y extrae `prefijo` y `numero` por nombre.

**Salida esperada:**
```text
Válido   -> prefijo=CAF, numero=0042
Inválido -> caf-42
```

**Trampa común:** Olvidar llamar a `m.matches()` o `m.find()` antes de invocar `m.group(...)`: lanza `IllegalStateException: No match found`.

**Si algo falla:**
- **`illegal escape character` al escribir `\d`:** Dentro de cadenas Java la barra invertida se escribe doble (`"\\d"`), salvo dentro de una clase compilada correctamente como en nuestro código.

#### Ejercicio verificable 3
¿Por qué conviene declarar un `Pattern` como `static final` en lugar de llamar a `String.matches(regex)` dentro de un bucle?

**Respuesta esperada:** Porque Pattern.compile compila la expresión una sola vez y es thread-safe, evitando recompilarla en cada iteración

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Fechas y zonas horarias sin errores con java.time**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Librería estándar profesional: java.time, BigDecimal y Regex** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un método llama `optionalUsuario.get().getEmail()` sin verificar `isPresent()` ni usar `orElseThrow()`. ¿Qué excepción rompe la petición cuando no existe el registro?

#### Procedimiento recomendado antes de programar (Librería estándar profesional: java.time, BigDecimal y Regex)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Librería estándar profesional: java.time, BigDecimal y Regex** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Librería estándar profesional: java.time, BigDecimal y Regex** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Librería estándar profesional: java.time, BigDecimal y Regex** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Librería estándar profesional: java.time, BigDecimal y Regex** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Librería estándar profesional: java.time, BigDecimal y Regex** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Librería estándar profesional: java.time, BigDecimal y Regex** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/java/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/java/11).
