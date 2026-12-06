# Módulo 12: Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas

> **De dónde venimos:** En el [Módulo 11: Gradle y Maven](/curso/java/11) dejaste listo en `~/labs/java/tienda-aurora`: *Proyecto Gradle Kotlin DSL reproducible con Wrapper, estructura src/main y src/test y tarea de compilación verificada*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas**.

## Aprende construyendo

### Tema 1: Anatomía de un test JUnit 5: Arrange-Act-Assert y ciclo de vida · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- estructurar pruebas legibles con el patrón AAA (*Arrange-Act-Assert*)
- verificar resultados y excepciones esperadas con `assertEquals` y `assertThrows`
- aislar estado entre pruebas usando `@BeforeEach` en lugar de campos `static` compartidos

> **Antes de empezar:** En el Módulo 11 añadiste `junit-jupiter` y `useJUnitPlatform()` a `build.gradle.kts`. Ahora cada clase de `src/main/java` tendrá su prueba homóloga en `src/test/java`.

> **Problema real:** Un cambio pequeño en la fórmula de descuentos rompe pedidos con cupón 100 % y nadie se entera hasta que un cliente se queja en producción.

> **Modelo mental:** Una prueba unitaria es un inspector automático en la línea de ensamblaje: cada vez que ejecutas `./gradlew test`, verifica en milisegundos que ninguna regla anterior se rompió.

#### Cómo funciona

```mermaid
flowchart LR
  Arr["1. Arrange (preparar datos)"] --> Act["2. Act (invocar método)"]
  Act --> Ass["3. Assert (assertEquals / assertThrows)"]
```

1. **Separar en 3 bloques (AAA):** Preparas el escenario, ejecutas exactamente la acción a probar y compruebas el resultado.
2. **Validar fallos esperados:** `assertThrows(IllegalArgumentException.class, () -> ...)` garantiza que las validaciones realmente se disparen.
3. **Mantener tests independientes:** JUnit crea una instancia nueva de la clase de test por cada `@Test`; usa `@BeforeEach` para inicializar datos frescos.

#### Glosario del tema
- **Patrón AAA:** Estructura *Arrange-Act-Assert* que hace que cualquier prueba se lea de un vistazo.
- **`assertThrows`:** Aserción de JUnit 5 que verifica que una lambda lance el tipo exacto de excepción esperado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `src/test/java/com/aurora/CotizadorTest.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `gradle test --info`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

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

> **Salida esperada:**
> ```text
> CotizadorTest > aplicaDescuentoValidoCorrectamente() PASSED
> CotizadorTest > rechazaPorcentajeMayorACien() PASSED
> ```

> **Trampa común:** Escribir pruebas que solo imprimen con `System.out.println` sin ninguna aserción (`assertEquals`): pasan siempre aunque el código esté roto.

> **Si algo falla:**
> - **`No tests found for given includes`:** Verifica que el archivo esté en `src/test/java`, termine en `Test.java` y `build.gradle.kts` tenga `useJUnitPlatform()`.

> **Dudas frecuentes:**
> - *¿Qué debo probar primero?* Reglas de negocio puras, cálculos de dinero, casos límite (0, negativos, listas vacías) y excepciones de dominio.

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

> **Antes de empezar:** Si tu servicio llama a una pasarela real de tarjetas en cada prueba unitaria, el test será lento, caro y fallará sin internet.

> **Problema real:** Un servicio hace `new PasarelaStripe()` dentro del método; es imposible probar qué ocurre cuando la pasarela rechaza un pago sin hacer cobros reales.

> **Modelo mental:** Un **mock** es un doble de cine: ocupa el lugar de la pasarela externa durante la grabación del test respondiendo exactamente el escenario que quieres ensayar (aprobado, rechazado o timeout).

#### Cómo funciona

```mermaid
flowchart LR
  Test["PedidoServiceTest"] --> Svc["PedidoService"]
  Svc -->|"interfaz PasarelaPago"| Mock["Mockito mock(PasarelaPago.class)"]
```

1. **Inyectar la interfaz por constructor:** `PedidoService(PasarelaPago pasarela)` permite pasar la real en producción y un doble en pruebas.
2. **Configurar el comportamiento:** `when(pasarela.cobrar("PED-1", 5000L)).thenReturn(true);` define la respuesta controlada.
3. **Comprobar el efecto:** Verificas el estado retornado y solo usas `verify(...)` para efectos secundarios clave (como enviar un cobro una sola vez).

#### Glosario del tema
- **Stub / Mock:** Doble de prueba que devuelve respuestas predefinidas (`stub`) o verifica qué invocaciones recibió (`mock`).
- **Inyección por constructor:** Técnica de recibir colaboradores como parámetros del constructor en lugar de crearlos con `new` adentro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `src/test/java/com/aurora/PedidoServiceTest.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `gradle test --tests com.aurora.PedidoServiceTest`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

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

> **Salida esperada:**
> ```text
> PedidoServiceTest > marcaPedidoComoPagadoCuandoPasarelaAprueba() PASSED
> ```

> **Trampa común:** Mockear tu propia clase de dominio o `record`s simples en vez de instanciarlos reales: solo se mockean fronteras externas (red, correo, reloj, pasarelas).

> **Si algo falla:**
> - **`Mockito cannot mock this class`:** Asegúrate de mockear una interfaz (`PasarelaPago`) en vez de una clase `final` o `static`.

> **Dudas frecuentes:**
> - *¿Un mock sustituye las pruebas contra base de datos real?* No: para SQL/JPA usarás una base real o Testcontainers (Módulos 13 y 14); los mocks son para pruebas unitarias de reglas.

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

> **Antes de empezar:** Muchos bugs se esconden en los bordes (0 unidades, monto mínimo exacto, porcentaje 100 %). Repetir 8 métodos `@Test` casi idénticos vuelve tedioso mantener las pruebas.

> **Problema real:** Solo probaste un descuento del 15 % y nunca probaste `0 %` ni `100 %`; un redondeo mal hecho rompe pedidos gratuitos.

> **Modelo mental:** `@ParameterizedTest` ejecuta el mismo método de prueba una vez por cada fila de una tabla de entradas y salidas esperadas (`@CsvSource`).

#### Cómo funciona

```mermaid
flowchart LR
  Csv["@CsvSource: (10000,0->10000), (10000,10->9000), (10000,100->0)"] --> Runner["JUnit 5"]
  Runner --> Rep["3 ejecuciones independientes reportadas"]
```

1. **Declarar `@ParameterizedTest`:** Reemplaza `@Test` e indica que el método recibe parámetros por fila.
2. **Listar casos en `@CsvSource`:** Cada cadena `"entrada1, entrada2, esperado"` genera una ejecución aislada.
3. **Incluir bordes reales:** Siempre prueba `0`, valor mínimo válido, valor típico y valor límite máximo.

#### Glosario del tema
- **`@ParameterizedTest`:** Anotación de JUnit 5 que ejecuta una prueba múltiples veces con distintos conjuntos de argumentos.
- **Caso borde (*edge case*):** Entrada extrema o límite (`0`, vacío, máximo permitido) donde suelen aparecer errores de cálculo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `src/test/java/com/aurora/TramosParametrizadosTest.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `gradle test --tests com.aurora.TramosParametrizadosTest`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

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

> **Salida esperada:**
> ```text
> calculaTotalPorTramo [1] subtotal=10000, pct=0% -> esperado=10000 PASSED
> calculaTotalPorTramo [2] subtotal=10000, pct=10% -> esperado=9000 PASSED
> calculaTotalPorTramo [3] subtotal=10000, pct=25% -> esperado=7500 PASSED
> calculaTotalPorTramo [4] subtotal=10000, pct=100% -> esperado=0 PASSED
> ```

> **Trampa común:** Anotar el mismo método con `@Test` Y `@ParameterizedTest` al mismo tiempo: JUnit intenta invocarlo una vez sin argumentos y falla.

> **Si algo falla:**
> - **`ParameterResolutionException`:** Quita `@Test` cuando uses `@ParameterizedTest`.

> **Dudas frecuentes:**
> - *¿Puedo pasar objetos complejos?* Sí, usando `@MethodSource("nombreMetodoEstatico")` que devuelva un `Stream<Arguments>`.

#### Ejercicio verificable 3
¿Por qué no debes colocar `@Test` junto a `@ParameterizedTest` en el mismo método de JUnit 5?

**Respuesta esperada:** Porque @ParameterizedTest ya reemplaza a @Test y combinarlos provoca un error de resolución de parámetros

</details>

> **Hacia dónde vamos:** Ya tienes listo *Batería de pruebas JUnit 5 + Mockito + @ParameterizedTest sobre el servicio de pedidos de aurora-java* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 13: JDBC, DAO y transacciones](/curso/java/13) continuaremos sobre estos mismos archivos para avanzar a **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones**.
