# Módulo 15: Patrones de diseño en Java moderno

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Patrones de diseño en Java moderno**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Builder fluido para configuraciones con múltiples parámetros opcionales**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Patrones de diseño en Java moderno**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Patrones de diseño en Java moderno**.

**Ficha conceptual (las 5 preguntas clave para Patrones de diseño en Java moderno):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Patrones de diseño en Java moderno** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Patrones de diseño en Java moderno** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Patrones de diseño en Java moderno** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Patrones de diseño en Java moderno**. |


### Tema 1: Builder fluido para configuraciones con múltiples parámetros opcionales · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reemplazar constructores telescópicos ilegibles de 7 argumentos por un `Builder` con nombres claros
- validar todas las reglas de consistencia dentro de `.build()` antes de devolver un objeto inmutable
- saber cuándo un `record` simple basta y cuándo realmente conviene un `Builder`

**Problema real:** Alguien llama `new Envio(true, false, 500, 1200, "CO", "BOG")` y confunde el primer `boolean` (`asegurado`) con el segundo (`fragil`).

**Modelo mental:** Un `Builder` es un formulario por pasos que vas llenando con etiquetas claras (`.asegurado(true).ciudad("BOG")`) y que al pulsar `.build()` revisa todo y te entrega una copia inmutable sellada.

#### Cómo funciona

```mermaid
flowchart LR
  B["ConfigEnvio.builder('CAF-001')"] --> S1[".prioritario(true)"]
  S1 --> S2[".seguroCentavos(400)"]
  S2 --> Build[".build() -> valida e inmutabiliza"]
```

1. **Exigir obligatorios en `builder(sku)`:** Así es imposible construir el objeto sin los campos mínimos requeridos.
2. **Usar `static class Builder`:** Recuerda el Módulo 9: `static` evita referencias ocultas.
3. **Validar en `build()`:** Todas las invariantes cruzadas se comprueban en un único punto antes de instanciar el `record`.

#### Conceptos clave
- **Constructor telescópico:** Antipatrón de sobrecargar muchos constructores con largas listas de parámetros difíciles de leer.
- **Patrón Builder:** Objeto auxiliar fluido que construye paso a paso una instancia compleja e inmutable.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoBuilder.java` en `~/labs/java/tienda-aurora` implementando un Builder limpio sobre un `record`:

```java
record ConfigEnvio(String sku, boolean prioritario, long seguroCentavos, String destino) {
    static Builder builder(String sku) { return new Builder(sku); }

    static final class Builder {
        private final String sku;
        private boolean prioritario = false;
        private long seguroCentavos = 0L;
        private String destino = "LOCAL";

        private Builder(String sku) { this.sku = sku; }
        Builder prioritario(boolean v) { this.prioritario = v; return this; }
        Builder seguroCentavos(long v) { this.seguroCentavos = v; return this; }
        Builder destino(String v) { this.destino = v; return this; }

        ConfigEnvio build() {
            if (sku == null || sku.isBlank()) throw new IllegalArgumentException("SKU obligatorio");
            if (seguroCentavos < 0) throw new IllegalArgumentException("Seguro inválido");
            return new ConfigEnvio(sku, prioritario, seguroCentavos, destino);
        }
    }
}

public class DemoBuilder {
    public static void main(String[] args) {
        ConfigEnvio envio = ConfigEnvio.builder("CAF-001")
            .prioritario(true)
            .seguroCentavos(450L)
            .destino("BOGOTA")
            .build();
        System.out.println(envio);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoBuilder.java && java DemoBuilder
```

El código que construye `ConfigEnvio` se lee como una frase, no permite olvidar `sku` ni poner un seguro negativo, y devuelve un `record` inmutable.

**Salida esperada:**
```text
ConfigEnvio[sku=CAF-001, prioritario=true, seguroCentavos=450, destino=BOGOTA]
```

> **Trampa común:** Crear un Builder para un `record` de 2 campos: solo añade código inútil donde `new Dinero(1490, "USD")` ya es cristalino.

**Si algo falla:**
- **Campos obligatorios quedaron en `null`:** Muévelos como parámetros del método estático `builder(obligatorio1, obligatorio2)`.

#### Ejercicio verificable 1
¿Dónde deben ubicarse las validaciones de consistencia entre campos dentro del patrón Builder?

**Respuesta esperada:** Dentro del método build() antes de construir y devolver la instancia inmutable

</details>

### Tema 2: Strategy y Factory idiomáticos con lambdas y Map · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- implementar el patrón Strategy con interfaces funcionales sin crear decenas de archivos innecesarios
- seleccionar implementaciones dinámicamente mediante una Factory respaldada por `Map`
- abrir el diseño a nuevas estrategias sin modificar el despachador central (principio Open/Closed)

**Problema real:** Un `switch` gigante de 150 líneas decide cómo calcular impuestos para 12 países y se duplica en facturación y cotización.

**Modelo mental:** La Factory es un tablero de fichas: le das la clave `"CO"` o `"MX"` y te entrega la estrategia exacta (`UnaryOperator<Long>`) lista para aplicar.

#### Cómo funciona

```mermaid
flowchart LR
  Key["Código país: 'CO'"] --> Fac["Map<String, ReglaImpuesto> (Factory)"]
  Fac --> Strat["Estrategia IVA 19%"]
  Strat --> Out["Total con impuesto"]
```

1. **Definir la estrategia como `@FunctionalInterface`:** `interface ReglaImpuesto { long calcular(long base); }` acepta lambdas o clases completas.
2. **Registrar estrategias en un `Map.of(...)`:** Evita `if/else` en cascada y permite consultar en O(1).
3. **Fallar rápido ante clave desconocida:** Si el país no existe en el mapa, lanza `IllegalArgumentException` clara en vez de devolver `null`.

#### Conceptos clave
- **Patrón Strategy:** Patrón que encapsula algoritmos intercambiables detrás de una interfaz común para elegirlos en tiempo de ejecución.
- **Patrón Factory:** Componente encargado de instanciar o devolver la implementación adecuada según un parámetro de entrada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `StrategyFactory.java` combinando Strategy funcional y Factory basada en `Map`:

```java
import java.util.Map;

@FunctionalInterface
interface ReglaImpuesto {
    long calcular(long subtotalCentavos);
}

public class StrategyFactory {
    private static final Map<String, ReglaImpuesto> POR_PAIS = Map.of(
        "CO", base -> (base * 19) / 100,
        "MX", base -> (base * 16) / 100,
        "ES", base -> (base * 21) / 100
    );

    static ReglaImpuesto paraPais(String pais) {
        ReglaImpuesto regla = POR_PAIS.get(pais.toUpperCase());
        if (regla == null) throw new IllegalArgumentException("País no soportado: " + pais);
        return regla;
    }

    public static void main(String[] args) {
        long base = 10_000L;
        System.out.println("IVA CO: " + paraPais("CO").calcular(base));
        System.out.println("IVA MX: " + paraPais("MX").calcular(base));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac StrategyFactory.java && java StrategyFactory
```

Añadir un país nuevo solo exige una nueva entrada en `POR_PAIS` sin tocar el código cliente que invoca `paraPais(pais).calcular(base)`.

**Salida esperada:**
```text
IVA CO: 1900
IVA MX: 1600
```

> **Trampa común:** Devolver `null` desde una Factory cuando el código no existe: traslada el fallo lejos con un `NullPointerException` difícil de rastrear.

**Si algo falla:**
- **`NullPointerException` en `pais.toUpperCase()`:** Valida `if (pais == null)` antes de normalizar.

#### Ejercicio verificable 2
¿Qué ventaja tiene usar un `Map<String, ReglaImpuesto>` frente a una cadena larga de `if/else` para despachar estrategias?

**Respuesta esperada:** Desacopla el registro del uso, busca en O(1) y permite añadir estrategias sin crecer una cadena condicional

</details>

### Tema 3: Decorator componible para auditoría, reintentos y métricas · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- añadir responsabilidades transversales (auditoría, tiempo de ejecución, caché) envolviendo una interfaz existente
- combinar múltiples decoradores en tiempo de ejecución sin explosión de subclases
- reconocer este patrón dentro del propio JDK (`BufferedReader`, `Collections.synchronizedList`)

**Problema real:** Mezclar `System.nanoTime()` y trazas de auditoría dentro de la lógica de negocio ensucia las reglas y obliga a duplicar el código en cada implementación.

**Modelo mental:** Un **Decorator** es una capa de abrigo sobre la misma interfaz: por fuera se ve idéntico (`Cotizador`), ejecuta algo antes/después (como medir milisegundos) y delega el trabajo real al objeto envuelto.

#### Cómo funciona

```mermaid
flowchart LR
  Client["Llamador"] --> Dec["CotizadorConAuditoria (Decorator)"]
  Dec -->|"delega"| Core["CotizadorBase (regla pura)"]
```

1. **Implementar la misma interfaz:** El decorador implementa `Cotizador` y recibe otro `Cotizador` por constructor.
2. **Añadir comportamiento alrededor:** Registra entrada/salida o tiempo y delega `interno.cotizar(subtotal)`.
3. **Apilar capas libremente:** Puedes envolver `new ConAuditoria(new ConDescuento(base))` sin modificar ninguna clase existente.

#### Conceptos clave
- **Patrón Decorator:** Patrón estructural que envuelve un objeto implementando su misma interfaz para añadirle comportamiento dinámico.
- **Explosión de subclases:** Multiplicación inmanejable de clases heredadas al combinar características independientes con `extends`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoDecorator.java` envolviendo un cotizador puro con un decorador de auditoría:

```java
interface Cotizador {
    long cotizar(long subtotalCentavos);
}

class CotizadorConAuditoria implements Cotizador {
    private final Cotizador interno;
    CotizadorConAuditoria(Cotizador interno) { this.interno = interno; }

    @Override
    public long cotizar(long subtotalCentavos) {
        long resultado = interno.cotizar(subtotalCentavos);
        System.out.println("[AUDIT] entrada=" + subtotalCentavos + " -> salida=" + resultado);
        return resultado;
    }
}

public class DemoDecorator {
    public static void main(String[] args) {
        Cotizador base = subtotal -> subtotal + (subtotal * 19) / 100;
        Cotizador auditado = new CotizadorConAuditoria(base);
        System.out.println("Resultado final: " + auditado.cotizar(10_000L));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoDecorator.java && java DemoDecorator
```

`base` permanece 100 % puro y fácil de probar; `CotizadorConAuditoria` agrega trazabilidad sin modificar una sola línea de la fórmula del IVA.

**Salida esperada:**
```text
[AUDIT] entrada=10000 -> salida=11900
Resultado final: 11900
```

**Trampa común:** Olvidar delegar en `interno` o alterar parámetros de forma inesperada rompiendo el contrato de la interfaz envuelta.

**Si algo falla:**
- **Orden invertido al apilar decoradores:** El decorador más externo se ejecuta primero a la entrada y último a la salida.

#### Ejercicio verificable 3
¿Qué requisito estructural cumple un Decorator para poder sustituir transparentemente al objeto que envuelve?

**Respuesta esperada:** Implementa la misma interfaz que el objeto envuelto y recibe una instancia de esa interfaz por constructor

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Builder fluido para configuraciones con múltiples parámetros opcionales**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Patrones de diseño en Java moderno** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un endpoint compara tokens con `if (token == "secreto")` y devuelve `false` aunque el texto sea idéntico. ¿Qué compara `==` en objetos Java frente a `.equals()`?

#### Procedimiento recomendado antes de programar (Patrones de diseño en Java moderno)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Patrones de diseño en Java moderno** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Patrones de diseño en Java moderno** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Patrones de diseño en Java moderno** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Patrones de diseño en Java moderno** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Patrones de diseño en Java moderno** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Patrones de diseño en Java moderno** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 14](/curso/java/14) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 16](/curso/java/16).
