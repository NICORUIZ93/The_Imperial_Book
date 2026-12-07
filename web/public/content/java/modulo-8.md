# Módulo 8: Modelado moderno de dominio: sealed, pattern matching y enum

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Modelado moderno de dominio: sealed, pattern matching y enum**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Jerarquías cerradas con sealed interface y record**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Modelado moderno de dominio: sealed, pattern matching y enum**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Modelado moderno de dominio: sealed, pattern matching y enum**.

**Ficha conceptual (las 5 preguntas clave para Modelado moderno de dominio: sealed, pattern matching y enum):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Modelado moderno de dominio: sealed, pattern matching y enum** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Modelado moderno de dominio: sealed, pattern matching y enum** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Modelado moderno de dominio: sealed, pattern matching y enum** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Modelado moderno de dominio: sealed, pattern matching y enum**. |


### Tema 1: Jerarquías cerradas con sealed interface y record · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- restringir exactamente qué subtipos pueden implementar una interfaz usando `sealed ... permits`
- combinar `sealed interface` + `record` para modelar estados con datos propios
- dejar que el compilador te avise si agregas un estado nuevo y olvidas manejarlo

**Problema real:** Un pedido guarda 5 campos opcionales (`fechaPago`, `motivoCancelacion`, `guiaEnvio`) que pueden quedar mezclados en estados imposibles como «pagado y cancelado sin motivo».

**Modelo mental:** Una `sealed interface` es un menú cerrado de estados mutuamente excluyentes: un pedido es `Pendiente`, O `Pagado(referencia)`, O `Cancelado(motivo)` — nunca dos a la vez.

#### Cómo funciona

```mermaid
flowchart TD
  Est["sealed interface EstadoPedido"] --> P["record Pendiente()"]
  Est --> Pa["record Pagado(String ref)"]
  Est --> Ca["record Cancelado(String motivo)"]
```

1. **Declarar la interfaz sellada:** `sealed interface EstadoPedido permits Pendiente, Pagado, Cancelado` cierra el conjunto.
2. **Definir cada variante como `record`:** Cada `record` es implícitamente `final` y lleva solo los datos válidos para ese estado.
3. **Evitar campos nulos innecesarios:** `Pendiente` no necesita `motivoCancelacion` en `null`: simplemente no existe en ese tipo.

#### Conceptos clave
- **Tipo sellado (`sealed`):** Clase o interfaz que restringe explícitamente qué subtipos pueden extenderla o implementarla.

[Laboratorio visual interactivo: Pipeline funcional de Java Streams](/visuals/temas/java/modulo-4-streams.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `EstadosSellados.java` en `~/labs/java/tienda-aurora` modelando el ciclo de un pedido sin estados imposibles:

```java
sealed interface EstadoPedido permits Pendiente, Pagado, Cancelado {}
record Pendiente() implements EstadoPedido {}
record Pagado(String referencia) implements EstadoPedido {}
record Cancelado(String motivo) implements EstadoPedido {}

public class EstadosSellados {
    static String describir(EstadoPedido estado) {
        return switch (estado) {
            case Pendiente() -> "Esperando pago";
            case Pagado(String ref) -> "Pagado con ref " + ref;
            case Cancelado(String motivo) -> "Cancelado: " + motivo;
        };
    }

    public static void main(String[] args) {
        System.out.println(describir(new Pendiente()));
        System.out.println(describir(new Pagado("TRX-901")));
        System.out.println(describir(new Cancelado("Sin stock")));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac EstadosSellados.java && java EstadosSellados
```

Observa que el `switch` NO tiene `default`: como `EstadoPedido` es `sealed`, el compilador sabe que solo existen 3 variantes y verifica exhaustividad automáticamente.

**Salida esperada:**
```text
Esperando pago
Pagado con ref TRX-901
Cancelado: Sin stock
```

> **Trampa común:** Añadir un `default` "por si acaso" en un `switch` sobre una jerarquía `sealed`: pierdes la alerta automática del compilador cuando añadas una cuarta variante (`Enviado`) en el futuro.

**Si algo falla:**
- **Error con `case Pagado(String ref)`:** Los *record patterns* y *pattern matching for switch* son estándar desde Java 21 LTS.

#### Ejercicio verificable 1
¿Por qué es mejor omitir la rama `default` en un `switch` sobre una `sealed interface`?

**Respuesta esperada:** Para que el compilador obligue a actualizar el switch si en el futuro se agrega una nueva variante permitida

</details>

### Tema 2: Pattern matching con guardas (when) y desestructuración de records · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- extraer campos directamente en `instanceof` y `case` sin casts manuales
- refinar casos usando cláusulas `when` en `switch`
- evitar cadenas frágiles de `instanceof` + castings repetitivos

**Problema real:** Revisar montos altos dentro de eventos `Pagado` solía requerir `if (e instanceof Pagado) { Pagado p = (Pagado) e; if (p.monto() > ...) }`.

**Modelo mental:** Un patrón en `switch` funciona como un molde con lupa: primero verifica si encaja la forma (`PagoTarjeta(monto)`), extrae `monto` y luego revisa la guarda `when monto >= 50000`.

#### Cómo funciona

```mermaid
flowchart LR
  Ev["EventoPago"] --> Sw{"switch + when"}
  Sw -->|"PagoTarjeta(m) when m >= 50000"| Rev["Revisión antifraude"]
  Sw -->|"PagoTarjeta(m)"| Ok["Aprobado automático"]
  Sw -->|"PagoEfectivo(m)"| Ef["Cobro en entrega"]
```

1. **Desestructurar en el `case`:** `case PagoTarjeta(long m) when m >= 50_000L -> ...` extrae `m` y aplica la regla en un paso.
2. **Ordenar de específico a general:** El caso con guarda `when` siempre va ANTES del caso general `PagoTarjeta(long m)` sin guarda.
3. **Usar `_` si ignoras un campo (Java 22+):** Cuando un campo no se usa en la rama, las variables sin nombre (`_`) documentan esa intención.

#### Conceptos clave
- **Guarda `when`:** Condición booleana adicional dentro de una rama `case` de `switch` en Java 21+.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `PatternMatchingPagos.java` para clasificar pagos aplicando guardas `when`:

```java
sealed interface MedioPago permits PagoTarjeta, PagoEfectivo {}
record PagoTarjeta(long montoCentavos) implements MedioPago {}
record PagoEfectivo(long montoCentavos) implements MedioPago {}

public class PatternMatchingPagos {
    static String evaluar(MedioPago pago) {
        return switch (pago) {
            case PagoTarjeta(long m) when m >= 50_000L -> "Tarjeta monto alto (" + m + "): requiere 3DS";
            case PagoTarjeta(long m) -> "Tarjeta aprobada (" + m + ")";
            case PagoEfectivo(long m) -> "Efectivo contra entrega (" + m + ")";
        };
    }

    public static void main(String[] args) {
        System.out.println(evaluar(new PagoTarjeta(12_000L)));
        System.out.println(evaluar(new PagoTarjeta(75_000L)));
        System.out.println(evaluar(new PagoEfectivo(8_500L)));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac PatternMatchingPagos.java && java PatternMatchingPagos
```

El caso con `when m >= 50_000L` captura `75000` antes de caer en el caso general `PagoTarjeta(long m)`, manteniendo la exhaustividad completa.

**Salida esperada:**
```text
Tarjeta aprobada (12000)
Tarjeta monto alto (75000): requiere 3DS
Efectivo contra entrega (8500)
```

> **Trampa común:** Colocar el `case PagoTarjeta(long m)` general ANTES del caso con `when`: Java lo rechaza en compilación porque el segundo caso queda dominado (inalcanzable).

**Si algo falla:**
- **`this case label is dominated by a preceding case label`:** Sube siempre el caso más específico (con `when`) arriba del caso general.

#### Ejercicio verificable 2
¿En qué orden deben ir `case PagoTarjeta(long m) when m >= 50000` y `case PagoTarjeta(long m)` dentro de un `switch`?

**Respuesta esperada:** Primero el caso específico con la guarda when y después el caso general sin guarda

</details>

### Tema 3: Enums enriquecidos con atributos y reglas de negocio · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reemplazar constantes mágicas de texto (`"EXPRESS"`, `"ESTANDAR"`) por `enum` seguros
- asociar datos y métodos directamente a cada constante de un `enum`
- usar `EnumSet` y `EnumMap` cuando trabajes con colecciones de enums

**Problema real:** Un desarrollador escribe `"EXPRES"` con una sola `S` en un `String`; el programa compila bien y cobra tarifa equivocada en producción.

**Modelo mental:** Un `enum` es un interruptor con posiciones físicas fijas (`ESTANDAR`, `EXPRESS`, `PRIORITARIO`): no existe posición intermedia ni falta de ortografía posible.

#### Cómo funciona

```mermaid
flowchart LR
  E["TipoEnvio.EXPRESS"] --> A1["diasHabiles = 2"]
  E --> A2["recargoCentavos = 900"]
  E --> A3["calcularTotal(subtotal)"]
```

1. **Declarar constantes con sus datos:** `ESTANDAR(5, 0), EXPRESS(2, 900)` une código y tarifas en un único lugar.
2. **Encapsular cálculo en el `enum`:** El método `long recargo()` elimina `switch` repetidos por todo el sistema.
3. **Convertir desde texto con cuidado:** Si recibes texto externo, valida o mapea en un método `fromCodigo` que devuelva `Optional<TipoEnvio>`.

#### Conceptos clave
- **`enum`:** Tipo de dato con un conjunto fijo de constantes que en Java puede encapsular campos y métodos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoEnumEnvio.java` para modelar tarifas y tiempos de envío sin `String` mágicos:

```java
enum TipoEnvio {
    ESTANDAR(5, 0L),
    EXPRESS(2, 900L),
    PRIORITARIO(1, 1800L);

    private final int diasHabiles;
    private final long recargoCentavos;

    TipoEnvio(int diasHabiles, long recargoCentavos) {
        this.diasHabiles = diasHabiles;
        this.recargoCentavos = recargoCentavos;
    }

    public int diasHabiles() { return diasHabiles; }
    public long totalConEnvio(long subtotal) { return subtotal + recargoCentavos; }
}

public class DemoEnumEnvio {
    public static void main(String[] args) {
        for (TipoEnvio tipo : TipoEnvio.values()) {
            System.out.printf("%-11s -> %d días | Total: %.2f%n",
                    tipo.name(), tipo.diasHabiles(), tipo.totalConEnvio(5000L) / 100.0);
        }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoEnumEnvio.java && java DemoEnumEnvio
```

El constructor de un `enum` es siempre privado. `TipoEnvio.values()` devuelve todas las constantes en su orden de declaración.

**Salida esperada:**
```text
ESTANDAR    -> 5 días | Total: 50.00
EXPRESS     -> 2 días | Total: 59.00
PRIORITARIO -> 1 días | Total: 68.00
```

**Trampa común:** Guardar `enum.ordinal()` (0, 1, 2) en una base de datos: si alguien reordena las constantes en el código, todos los registros viejos cambian de significado; persiste siempre `name()`.

**Si algo falla:**
- **`IllegalArgumentException: No enum constant` en `valueOf`:** `TipoEnvio.valueOf` distingue mayúsculas y falla si llega texto desconocido; normaliza y valida primero.

#### Ejercicio verificable 3
¿Por qué nunca debes persistir `enum.ordinal()` en base de datos y qué debes guardar en su lugar?

**Respuesta esperada:** Porque reordenar las constantes corrompe los datos históricos; guarda siempre name() o un código explícito

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Jerarquías cerradas con sealed interface y record**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Modelado moderno de dominio: sealed, pattern matching y enum** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Mientras recorres una `List<Pedido>` con `for (Pedido p : pedidos)` llamas `pedidos.remove(p)` y salta `ConcurrentModificationException`. ¿Cómo eliminas de forma segura?

#### Procedimiento recomendado antes de programar (Modelado moderno de dominio: sealed, pattern matching y enum)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Modelado moderno de dominio: sealed, pattern matching y enum** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Modelado moderno de dominio: sealed, pattern matching y enum** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Modelado moderno de dominio: sealed, pattern matching y enum** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Modelado moderno de dominio: sealed, pattern matching y enum** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Modelado moderno de dominio: sealed, pattern matching y enum** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Modelado moderno de dominio: sealed, pattern matching y enum** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/java/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/java/9).
