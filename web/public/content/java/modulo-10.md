# Módulo 10: Librería estándar profesional: java.time, BigDecimal y Regex

> **De dónde venimos:** En el [Módulo 9: Inmutabilidad y referencias](/curso/java/9) dejaste listo en `~/labs/java/tienda-aurora`: *Objeto Pedido inmutable de extremo a extremo protegido contra modificación externa de sus listas internas*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Librería estándar profesional: java.time, BigDecimal y Regex**.

## Aprende construyendo

### Tema 1: Fechas y zonas horarias sin errores con java.time · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir entre `LocalDate`, `Instant` y `ZonedDateTime` según el dato de negocio
- sumar días laborables saltando sábados y domingos sin tocar las APIs obsoletas `Date`/`Calendar`
- almacenar eventos de auditoría siempre en UTC (`Instant`) y formatear a zona local solo al mostrar

> **Antes de empezar:** Las viejas clases `java.util.Date` y `Calendar` eran mutables, contaban meses desde `0` y causaban bugs de zona horaria. `java.time` (Java 8+) es inmutable y precisa.

> **Problema real:** Un pedido hecho a las 23:30 en Bogotá se guarda como fecha local del servidor en UTC y aparece facturado al día siguiente rompiendo el cierre contable.

> **Modelo mental:** `LocalDate` es un día en el calendario de pared (sin hora ni zona, ej. cumpleaños); `Instant` es un punto exacto universal en la línea del tiempo (UTC); `ZonedDateTime` es ese instante visto desde el reloj de una ciudad concreta (`America/Bogota`).

#### Cómo funciona

```mermaid
flowchart LR
  Ins["Instant (UTC universal)"] -->|"atZone(America/Bogota)"| Zon["ZonedDateTime local"]
  Loc["LocalDate (2026-12-04)"] -->|"sumarDiasHabiles(3)"| Ent["2026-12-09 (sin fin de semana)"]
```

1. **Escoger el tipo correcto:** Fecha de entrega -> `LocalDate`; momento de pago -> `Instant`; cita en ciudad -> `ZonedDateTime`.
2. **Sumar días hábiles:** Iteras avanzando `.plusDays(1)` y solo cuentas cuando el día no es `SATURDAY` ni `SUNDAY`.
3. **Inyectar `Clock` al testear:** En producción usas `Clock.systemUTC()` y en pruebas `Clock.fixed(...)` para resultados deterministas.

#### Glosario del tema
- **`Instant`:** Instante exacto en la escala UTC independiente de husos horarios, ideal para marcas de tiempo en BD.
- **`LocalDate`:** Fecha de calendario (año-mes-día) sin hora ni zona horaria.


[Laboratorio visual interactivo: Concurrencia, hilos y sincronización en Java](/visuals/temas/java/modulo-5-concurrencia.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `FechasEntrega.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `PedidoInmutable.java`, `DemoWither.java`, `ClasesAnidadas.java`) · Comando para probarlo: `javac FechasEntrega.java && java FechasEntrega`.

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

> **Salida esperada:**
> ```text
> Compra viernes -> entrega (+3 hábiles): 2026-12-09
> UTC 04:30 en Bogotá                   : 2026-12-04T23:30
> ```

> **Trampa común:** Usar `LocalDateTime.now()` para guardar timestamps en base de datos: pierde la zona horaria y falla en cambios de horario de verano o servidores en distinta región.

> **Si algo falla:**
> - **`ZoneRulesException: Unknown time-zone ID`:** Usa identificadores IANA oficiales como `America/Bogota`, `America/Mexico_City` o `Europe/Madrid`, nunca abreviaturas ambiguas como `CST`.

> **Dudas frecuentes:**
> - *¿Por qué `LocalDate.of(2026, 12, 4)` usa 12 para diciembre?* En `java.time` los meses van de `1` (enero) a `12` (diciembre), corrigiendo el famoso error 0-11 de `Calendar`.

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

> **Antes de empezar:** Cuando necesitas porcentajes decimales complejos, tipos de cambio o intereses, `long` en centavos se queda corto y `BigDecimal` ofrece aritmética decimal arbitraria exacta.

> **Problema real:** Un desarrollador escribe `new BigDecimal(0.1)` (pasando `double`) y compara `new BigDecimal("10.0").equals(new BigDecimal("10.00"))` obteniendo `false` porque tienen diferente escala.

> **Modelo mental:** `BigDecimal` recuerda tanto los dígitos como la cantidad de decimales (`scale`). Por eso `new BigDecimal("10.0")` y `new BigDecimal("10.00")` tienen distinto `equals()`, pero `compareTo` devuelve `0` (iguales numéricamente).

#### Cómo funciona

```mermaid
flowchart LR
  Str["new BigDecimal('100.00')"] --> Div["divide(3, 2, RoundingMode.HALF_EVEN)"]
  Div --> Res["33.33 exacto sin ArithmeticException"]
```

1. **Construir desde texto:** Usa siempre `new BigDecimal("19.99")` o `BigDecimal.valueOf(1999, 2)`.
2. **Fijar redondeo al dividir:** `monto.divide(cuotas, 2, RoundingMode.HALF_EVEN)` evita error por decimales periódicos (`10 / 3`).
3. **Comparar con `compareTo`:** `a.compareTo(b) == 0` compara valor numérico ignorando ceros a la derecha.

#### Glosario del tema
- **`RoundingMode.HALF_EVEN`:** Redondeo bancario que redondea mitades exactas hacia el número par más cercano, minimizando sesgo acumulado.
- **Escala (*scale*):** Número de dígitos a la derecha del punto decimal almacenados por un `BigDecimal`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `FinanzasBigDecimal.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `DemoWither.java`, `ClasesAnidadas.java`, `FechasEntrega.java`) · Comando para probarlo: `javac FinanzasBigDecimal.java && java FinanzasBigDecimal`.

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

> **Salida esperada:**
> ```text
> Total con IVA: 119.00 | Cuota (1/3): 39.67
> equals(119.0 vs 119.00)   : false
> compareTo == 0            : true
> ```

> **Trampa común:** Llamar `a.divide(b)` sin `RoundingMode` en divisiones inexactas como `10 / 3`: lanza `ArithmeticException: Non-terminating decimal expansion`.

> **Si algo falla:**
> - **`new BigDecimal(0.1)` imprime `0.10000000000000000555...`:** Pasa siempre `"0.1"` entre comillas como `String`.

> **Dudas frecuentes:**
> - *¿`BigDecimal` es inmutable?* Sí: `subtotal.add(...)` devuelve un nuevo `BigDecimal`, jamás modifica `subtotal`.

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

> **Antes de empezar:** Llamar a `texto.matches(regex)` dentro de un bucle recompila el autómata de la expresión regular en cada vuelta; `Pattern.compile` lo hace una sola vez.

> **Problema real:** Un filtro valida SKUs y extrae prefijo + número usando `substring(0, 3)` y `substring(4)`, rompiéndose apenas un código cambia de longitud o llega mal formado.

> **Modelo mental:** `Pattern` es el molde troquelado una sola vez (inmutable y seguro entre hilos) y `Matcher` es la inspección individual de cada cadena contra ese molde.

#### Cómo funciona

```mermaid
flowchart LR
  Pat["static final Pattern SKU = ^[A-Z]{3}-(?<num>\d{3,5})$"] --> Mat["SKU.matcher('CAF-0042')"]
  Mat -->|"matches() == true"| Grp["group('num') -> '0042'"]
```

1. **Precompilar como constante:** `private static final Pattern SKU = Pattern.compile("^(?<prefijo>[A-Z]{3})-(?<num>\\d{3,5})$");`
2. **Usar grupos con nombre:** `(?<prefijo>...)` evita depender de números mágicos como `group(1)`.
3. **Anclar y acotar longitudes:** Anclar con `^...$` y acotar `{3,5}` previene ataques ReDoS por backtracking exponencial.

#### Glosario del tema
- **`Pattern`:** Representación compilada e inmutable de una expresión regular en Java, segura para compartir entre hilos.
- **ReDoS:** Denegación de servicio causada por expresiones regulares ambiguas (`(a+)+`) que tardan segundos o minutos en evaluar una entrada maliciosa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `ValidadorRegex.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `ClasesAnidadas.java`, `FechasEntrega.java`, `FinanzasBigDecimal.java`) · Comando para probarlo: `javac ValidadorRegex.java && java ValidadorRegex`.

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

> **Salida esperada:**
> ```text
> Válido   -> prefijo=CAF, numero=0042
> Inválido -> caf-42
> ```

> **Trampa común:** Olvidar llamar a `m.matches()` o `m.find()` antes de invocar `m.group(...)`: lanza `IllegalStateException: No match found`.

> **Si algo falla:**
> - **`illegal escape character` al escribir `\d`:** Dentro de cadenas Java la barra invertida se escribe doble (`"\\d"`), salvo dentro de una clase compilada correctamente como en nuestro código.

> **Dudas frecuentes:**
> - *¿`Pattern` es seguro para múltiples hilos?* Sí, `Pattern` es inmutable y thread-safe; `Matcher` NO lo es, así que creas un `Matcher` nuevo por llamada.

#### Ejercicio verificable 3
¿Por qué conviene declarar un `Pattern` como `static final` en lugar de llamar a `String.matches(regex)` dentro de un bucle?

**Respuesta esperada:** Porque Pattern.compile compila la expresión una sola vez y es thread-safe, evitando recompilarla en cada iteración

</details>

> **Hacia dónde vamos:** Ya tienes listo *Módulo utilitario con cálculo de fecha de entrega en días hábiles, aritmética financiera BigDecimal y validador regex precompilado* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 11: Gradle y Maven](/curso/java/11) continuaremos sobre estos mismos archivos para avanzar a **Builds profesionales con Gradle Kotlin DSL y Maven**.
