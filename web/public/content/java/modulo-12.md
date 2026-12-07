# Módulo 12: Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Anatomía de un test JUnit 5: Arrange-Act-Assert y ciclo de vida**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas**.

**Ficha conceptual (las 5 preguntas clave para Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas**. |


### Tema 1: Anatomía de un test JUnit 5: Arrange-Act-Assert y ciclo de vida · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- estructurar pruebas legibles con el patrón AAA (*Arrange-Act-Assert*)
- verificar resultados y excepciones esperadas con `assertEquals` y `assertThrows`
- aislar estado entre pruebas usando `@BeforeEach` en lugar de campos `static` compartidos

**Problema real:** Un cambio pequeño en la fórmula de descuentos rompe pedidos con cupón 100 % y nadie se entera hasta que un cliente se queja en producción.

**Modelo mental:** Una prueba unitaria es un inspector automático en la línea de ensamblaje: cada vez que ejecutas `./gradlew test`, verifica en milisegundos que ninguna regla anterior se rompió.

#### Cómo funciona

```mermaid
flowchart LR
  Arr["1. Arrange (preparar datos)"] --> Act["2. Act (invocar método)"]
  Act --> Ass["3. Assert (assertEquals / assertThrows)"]
```

1. **Separar en 3 bloques (AAA):** Preparas el escenario, ejecutas exactamente la acción a probar y compruebas el resultado.
2. **Validar fallos esperados:** `assertThrows(IllegalArgumentException.class, () -> ...)` garantiza que las validaciones realmente se disparen.
3. **Mantener tests independientes:** JUnit crea una instancia nueva de la clase de test por cada `@Test`; usa `@BeforeEach` para inicializar datos frescos.

#### Conceptos clave
- **Patrón AAA:** Estructura *Arrange-Act-Assert* que hace que cualquier prueba se lea de un vistazo.
- **`assertThrows`:** Aserción de JUnit 5 que verifica que una lambda lance el tipo exacto de excepción esperado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Verifica que `build.gradle.kts` incluya Mockito** (si no lo añadiste en el Módulo 11, agrega `testImplementation("org.mockito:mockito-core:5.21.0")` en `dependencies {}`, compatible con JDK 21–27) y prepara la carpeta:

```bash
mkdir -p src/test/java/com/aurora
```

**Paso 2 — Escribe `src/test/java/com/aurora/CotizadorTest.java`** dentro de `~/labs/java/tienda-aurora`:

```java
package com.aurora;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CotizadorTest {
    static long aplicarDescuento(long subtotal, int pct) {
        if (pct < 0 || pct > 100) throw new IllegalArgumentException("Porcentaje inválido");
        return subtotal - (subtotal * pct) / 100;
    }

    @Test
    void aplicaDescuentoValidoCorrectamente() {
        long subtotal = 10_000L; // Arrange
        long resultado = aplicarDescuento(subtotal, 15); // Act
        assertEquals(8_500L, resultado); // Assert
    }

    @Test
    void rechazaPorcentajeMayorACien() {
        assertThrows(IllegalArgumentException.class, () -> aplicarDescuento(10_000L, 120));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
gradle test --info
```

El primer test confirma el camino feliz (`10000 - 15% = 8500`); el segundo confirma que pasar `120 %` lanza `IllegalArgumentException`.

**Salida esperada:**
```text
CotizadorTest > aplicaDescuentoValidoCorrectamente() PASSED
CotizadorTest > rechazaPorcentajeMayorACien() PASSED
```

> **Trampa común:** Escribir pruebas que solo imprimen con `System.out.println` sin ninguna aserción (`assertEquals`): pasan siempre aunque el código esté roto.

**Si algo falla:**
- **`No tests found for given includes`:** Verifica que el archivo esté en `src/test/java`, termine en `Test.java` y `build.gradle.kts` tenga `useJUnitPlatform()`.

#### Ejercicio verificable 1
¿Qué aserción de JUnit 5 debes usar para comprobar que una llamada lanza una excepción específica?

**Respuesta esperada:** assertThrows

</details>

### Tema 2: Aislar dependencias externas con Mockito y dobles de prueba · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inyectar dependencias por constructor para poder sustituirlas en pruebas
- simular respuestas de pasarelas o repositorios con `Mockito.mock` y `when(...).thenReturn(...)`
- verificar interacciones críticas con `verify(...)` sin acoplarse a detalles privados

**Problema real:** Un servicio hace `new PasarelaStripe()` dentro del método; es imposible probar qué ocurre cuando la pasarela rechaza un pago sin hacer cobros reales.

**Modelo mental:** Un **mock** es un doble de cine: ocupa el lugar de la pasarela externa durante la grabación del test respondiendo exactamente el escenario que quieres ensayar (aprobado, rechazado o timeout).

#### Cómo funciona

```mermaid
flowchart LR
  Test["PedidoServiceTest"] --> Svc["PedidoService"]
  Svc -->|"interfaz PasarelaPago"| Mock["Mockito mock(PasarelaPago.class)"]
```

1. **Inyectar la interfaz por constructor:** `PedidoService(PasarelaPago pasarela)` permite pasar la real en producción y un doble en pruebas.
2. **Configurar el comportamiento:** `when(pasarela.cobrar("PED-1", 5000L)).thenReturn(true);` define la respuesta controlada.
3. **Comprobar el efecto:** Verificas el estado retornado y solo usas `verify(...)` para efectos secundarios clave (como enviar un cobro una sola vez).

#### Conceptos clave
- **Stub / Mock:** Doble de prueba que devuelve respuestas predefinidas (`stub`) o verifica qué invocaciones recibió (`mock`).
- **Inyección por constructor:** Técnica de recibir colaboradores como parámetros del constructor en lugar de crearlos con `new` adentro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Verifica que `build.gradle.kts` incluya Mockito** (si no lo añadiste en el Módulo 11, agrega `testImplementation("org.mockito:mockito-core:5.21.0")` en `dependencies {}`, compatible con JDK 21–27) y prepara la carpeta:

```bash
mkdir -p src/test/java/com/aurora
```

**Paso 2 — Escribe `src/test/java/com/aurora/PedidoServiceTest.java`** dentro de `~/labs/java/tienda-aurora`:

```java
package com.aurora;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PedidoServiceTest {
    interface PasarelaPago { boolean cobrar(String pedidoId, long monto); }

    static class PedidoService {
        private final PasarelaPago pasarela;
        PedidoService(PasarelaPago pasarela) { this.pasarela = pasarela; }
        String confirmar(String id, long monto) {
            return pasarela.cobrar(id, monto) ? "PAGADO" : "RECHAZADO";
        }
    }

    @Test
    void marcaPedidoComoPagadoCuandoPasarelaAprueba() {
        PasarelaPago pasarela = mock(PasarelaPago.class);
        when(pasarela.cobrar("PED-1", 5000L)).thenReturn(true);

        PedidoService servicio = new PedidoService(pasarela);
        assertEquals("PAGADO", servicio.confirmar("PED-1", 5000L));
        verify(pasarela, times(1)).cobrar("PED-1", 5000L);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
gradle test --tests com.aurora.PedidoServiceTest
```

Sin tocar red ni bases de datos, comprobamos que `PedidoService` devuelve `"PAGADO"` e invoca `cobrar` exactamente una vez (`times(1)`).

**Salida esperada:**
```text
PedidoServiceTest > marcaPedidoComoPagadoCuandoPasarelaAprueba() PASSED
```

> **Trampa común:** Mockear tu propia clase de dominio o `record`s simples en vez de instanciarlos reales: solo se mockean fronteras externas (red, correo, reloj, pasarelas).

**Si algo falla:**
- **`Mockito cannot mock this class`:** Asegúrate de mockear una interfaz (`PasarelaPago`) en vez de una clase `final` o `static`.

#### Ejercicio verificable 2
¿Qué principio de diseño hace posible sustituir `PasarelaPago` por un mock sin modificar `PedidoService`?

**Respuesta esperada:** Inyección de dependencias por constructor contra una interfaz

</details>

### Tema 3: Pruebas parametrizadas (@ParameterizedTest) para cubrir casos borde · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- eliminar tests duplicados usando `@ParameterizedTest` con `@CsvSource` y `@ValueSource`
- cubrir fronteras críticas (`0`, `1`, límite máximo, entradas vacías) en una sola tabla clara
- interpretar fallos por fila en el reporte de JUnit

**Problema real:** Solo probaste un descuento del 15 % y nunca probaste `0 %` ni `100 %`; un redondeo mal hecho rompe pedidos gratuitos.

**Modelo mental:** `@ParameterizedTest` ejecuta el mismo método de prueba una vez por cada fila de una tabla de entradas y salidas esperadas (`@CsvSource`).

#### Cómo funciona

```mermaid
flowchart LR
  Csv["@CsvSource: (10000,0->10000), (10000,10->9000), (10000,100->0)"] --> Runner["JUnit 5"]
  Runner --> Rep["3 ejecuciones independientes reportadas"]
```

1. **Declarar `@ParameterizedTest`:** Reemplaza `@Test` e indica que el método recibe parámetros por fila.
2. **Listar casos en `@CsvSource`:** Cada cadena `"entrada1, entrada2, esperado"` genera una ejecución aislada.
3. **Incluir bordes reales:** Siempre prueba `0`, valor mínimo válido, valor típico y valor límite máximo.

#### Conceptos clave
- **`@ParameterizedTest`:** Anotación de JUnit 5 que ejecuta una prueba múltiples veces con distintos conjuntos de argumentos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Verifica que `build.gradle.kts` incluya Mockito** (si no lo añadiste en el Módulo 11, agrega `testImplementation("org.mockito:mockito-core:5.21.0")` en `dependencies {}`, compatible con JDK 21–27) y prepara la carpeta:

```bash
mkdir -p src/test/java/com/aurora
```

**Paso 2 — Escribe `src/test/java/com/aurora/TramosParametrizadosTest.java`** dentro de `~/labs/java/tienda-aurora`:

```java
package com.aurora;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import static org.junit.jupiter.api.Assertions.assertEquals;

class TramosParametrizadosTest {
    @ParameterizedTest(name = "subtotal={0}, pct={1}% -> esperado={2}")
    @CsvSource({
        "10000, 0,   10000",
        "10000, 10,  9000",
        "10000, 25,  7500",
        "10000, 100, 0"
    })
    void calculaTotalPorTramo(long subtotal, int pct, long esperado) {
        long actual = subtotal - (subtotal * pct) / 100;
        assertEquals(esperado, actual);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
gradle test --tests com.aurora.TramosParametrizadosTest
```

JUnit 5 convierte automáticamente cada columna del CSV a `long`, `int` y `long` y reporta por separado cada fila con el nombre legible configurado en `name = ...`.

**Salida esperada:**
```text
calculaTotalPorTramo [1] subtotal=10000, pct=0% -> esperado=10000 PASSED
calculaTotalPorTramo [2] subtotal=10000, pct=10% -> esperado=9000 PASSED
calculaTotalPorTramo [3] subtotal=10000, pct=25% -> esperado=7500 PASSED
calculaTotalPorTramo [4] subtotal=10000, pct=100% -> esperado=0 PASSED
```

**Trampa común:** Anotar el mismo método con `@Test` Y `@ParameterizedTest` al mismo tiempo: JUnit intenta invocarlo una vez sin argumentos y falla.

**Si algo falla:**
- **`ParameterResolutionException`:** Quita `@Test` cuando uses `@ParameterizedTest`.

#### Ejercicio verificable 3
¿Por qué no debes colocar `@Test` junto a `@ParameterizedTest` en el mismo método de JUnit 5?

**Respuesta esperada:** Porque @ParameterizedTest ya reemplaza a @Test y combinarlos provoca un error de resolución de parámetros

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Anatomía de un test JUnit 5: Arrange-Act-Assert y ciclo de vida**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un endpoint compara tokens con `if (token == "secreto")` y devuelve `false` aunque el texto sea idéntico. ¿Qué compara `==` en objetos Java frente a `.equals()`?

#### Procedimiento recomendado antes de programar (Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/java/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 13](/curso/java/13).
