# Módulo 3: Build y pruebas automáticas: Gradle, JUnit 5 y Mockito

Organizas el código en un proyecto real con Gradle y lo proteges con pruebas automáticas. Cierra con el **Taller 5**: convertir la Tienda Aurora en un proyecto Gradle con su batería de pruebas.

## Aprende construyendo

### Tema 1: Estructura estándar de proyecto y build.gradle.kts desde cero · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- organizar paquetes bajo la convención estándar `src/main/java` y `src/test/java`
- escribir un `build.gradle.kts` mínimo con `toolchain` Java 21, `repositories` y `dependencies`
- entender qué resuelve un gestor de builds frente a ejecutar `javac -cp ...` a mano

**Problema real:** Un equipo comparte JARs pegados en una carpeta `lib/` dentro de Git; cada desarrollador usa un JDK distinto y el proyecto compila en una máquina pero falla en CI.

**Modelo mental:** `build.gradle.kts` es la receta declarativa de tu fábrica: declara qué versión de Java usar (`toolchain`), de dónde bajar ingredientes (`mavenCentral()`), qué librerías necesitas (`dependencies`) y cuál es la clase principal (`application`).

#### Cómo funciona

```mermaid
flowchart LR
  Src["src/main/java + src/test/java"] --> Gr["Gradle build.gradle.kts"]
  Repo["Maven Central"] --> Gr
  Gr -->|"./gradlew build"| Out["JAR compilado + reporte tests"]
```

1. **Declarar `settings.gradle.kts`:** Fija el nombre raíz del proyecto (`rootProject.name = "aurora-java"`).
2. **Fijar `java { toolchain }`:** Garantiza que todos compilen contra la misma versión exacta de Java (21).
3. **Separar scopes de dependencia:** `implementation` entra al runtime de producción; `testImplementation` solo existe al ejecutar pruebas.

#### Conceptos clave
- **Toolchain de Gradle:** Configuración que fija la versión exacta del JDK usada para compilar y probar sin depender del `JAVA_HOME` casual de cada equipo.
- **`implementation` vs `testImplementation`:** Configuraciones que separan dependencias necesarias en producción de librerías usadas únicamente en pruebas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora src/test/java/com/aurora
```

**Paso 2 — Escribe `build.gradle.kts`** dentro de `~/labs/java/tienda-aurora`:

```kotlin
// build.gradle.kts
plugins {
    application
}

repositories {
    mavenCentral()
}

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(Runtime.version().feature()) // usa tu JDK 21+ instalado (o fija 21 con foojay-resolver)
    }
}

dependencies {
    implementation("com.fasterxml.jackson.core:jackson-databind:2.18.2")
    testImplementation("org.junit.jupiter:junit-jupiter:5.11.4")
    testImplementation("org.mockito:mockito-core:5.21.0")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

application {
    mainClass = providers.gradleProperty("mainClass").orElse("com.aurora.App")
}

tasks.test {
    useJUnitPlatform()
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
mkdir -p src/main/java/com/aurora src/test/java/com/aurora && echo 'rootProject.name = "aurora-java"' > settings.gradle.kts && gradle --version
```

Con este `build.gradle.kts` ya tienes Jackson disponible para JSON y JUnit 5 listo para los temas de pruebas de este mismo capítulo. Observa que `tasks.test { useJUnitPlatform() }` activa JUnit 5.

**Salida esperada:**
```text
Gradle 8.x / 9.x (o wrapper ./gradlew listo para compilar aurora-java)
```

> **Trampa común:** Olvidar `tasks.test { useJUnitPlatform() }` en Gradle: tus pruebas con `@Test` de JUnit 5 nunca se descubren ni se ejecutan.

**Si algo falla:**
- **`gradle: command not found`:** Instala Gradle con SDKMAN (`sdk install gradle`) o Homebrew (`brew install gradle`), o genera el wrapper una sola vez con `gradle wrapper`.

#### Ejercicio verificable 1
¿Qué bloque en `build.gradle.kts` obliga a que JUnit 5 descubra y ejecute las pruebas?

**Respuesta esperada:** tasks.test { useJUnitPlatform() }

</details>

### Tema 2: Wrapper reproducible (./gradlew), dependencias transitivas y Maven · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `./gradlew` (Gradle Wrapper) para fijar la versión exacta de Gradle en todo el equipo y CI
- inspeccionar dependencias transitivas y resolver conflictos de versión con `./gradlew dependencies`
- comparar equivalencias directas entre `build.gradle.kts` y `pom.xml` de Maven

**Problema real:** Un compañero ejecuta `gradle build` con Gradle 9 y otro con Gradle 7 instalado localmente; el script falla en la mitad del equipo.

**Modelo mental:** El Wrapper (`./gradlew`) es un instalador portátil pegado al repositorio: garantiza que cualquiera —en portátil o en GitHub Actions— corra la misma versión exacta de Gradle sin instalar nada global.

#### Cómo funciona

```mermaid
flowchart LR
  Dev["./gradlew build"] --> Prop["gradle-wrapper.properties (versión exacta)"]
  Prop --> Run["Descarga/usa Gradle exacto"]
  Run --> Dep["Resuelve grafo transitivo sin conflictos"]
```

1. **Versionar el wrapper en Git:** Committeas `gradlew`, `gradlew.bat` y `gradle/wrapper/*` para builds 100 % reproducibles.
2. **Auditar el árbol de dependencias:** `./gradlew dependencies --configuration runtimeClasspath` muestra qué librería trajo cada versión.
3. **Reconocer equivalencias Maven:** En Maven `pom.xml`: `<dependencies>` equivale a `dependencies {}`, `<scope>test</scope>` a `testImplementation` y `./mvnw` a `./gradlew`.

#### Conceptos clave
- **Gradle Wrapper (`./gradlew`):** Script incluido en el proyecto que ejecuta la versión exacta de Gradle declarada en `gradle-wrapper.properties`.
- **Dependencia transitiva:** Librería requerida indirectamente por otra dependencia que declaraste en tu proyecto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora
```

**Paso 2 — Escribe `src/main/java/com/aurora/App.java`** dentro de `~/labs/java/tienda-aurora`:

```java
package com.aurora;

import com.fasterxml.jackson.databind.ObjectMapper;

public class App {
    record Producto(String sku, long precioCentavos) {}

    public static void main(String[] args) throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        String json = mapper.writeValueAsString(new Producto("CAF-001", 1490L));
        System.out.println("JSON generado con Jackson: " + json);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
gradle run -q
```

Nota la línea `package com.aurora;` al inicio: coincide con la carpeta `src/main/java/com/aurora/`. Gradle descarga Jackson automáticamente, compila `App.java` y ejecuta `main`.

**Salida esperada:**
```text
JSON generado con Jackson: {"sku":"CAF-001","precioCentavos":1490}
```

> **Trampa común:** Ignorar `gradle/wrapper/gradle-wrapper.jar` en `.gitignore`: rompe `./gradlew` en máquinas nuevas y en CI.

**Si algo falla:**
- **`Could not resolve com.fasterxml.jackson...`:** Verifica conexión a internet para la primera descarga desde `mavenCentral()`.

#### Ejercicio verificable 2
¿Qué ventaja aporta ejecutar `./gradlew build` en lugar de `gradle build` en un equipo o pipeline CI?

**Respuesta esperada:** Fija exactamente la versión de Gradle del proyecto sin depender de lo instalado globalmente en cada máquina

</details>

### Tema 3: Proyectos multi-módulo sin dependencias circulares · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- separar un proyecto grande en submódulos (`dominio`, `aplicacion`, `infraestructura`) mediante `include(...)`
- usar `implementation(project(":dominio"))` manteniendo flechas de dependencia en un solo sentido
- evitar ciclos (`A -> B -> A`) que rompen la compilación y el diseño

**Problema real:** Un equipo mete dominio, JDBC y consola en un solo paquete; al querer reutilizar las reglas de precios en otro servicio, arrastra el driver entero de base de datos.

**Modelo mental:** Un proyecto multi-módulo es un edificio con pisos independientes: `infraestructura` puede mirar hacia abajo a `dominio`, pero `dominio` jamás puede importar nada de `infraestructura`.

#### Cómo funciona

```mermaid
flowchart TD
  App[":app (consola / HTTP)"] --> Dom[":dominio (reglas puras, cero frameworks)"]
  Infra[":infraestructura (JDBC / JSON)"] --> Dom
```

1. **Declarar submódulos en `settings.gradle.kts`:** `include("dominio", "app")` registra los dos subproyectos.
2. **Conectar con `project(":dominio")`:** En `app/build.gradle.kts` añades `implementation(project(":dominio"))`.
3. **Respetar el grafo acíclico (DAG):** Si `:dominio` intenta depender de `:app`, Gradle falla inmediatamente protegiendo tu arquitectura.

#### Conceptos clave
- **Submódulo Gradle:** Subproyecto con su propio `build.gradle.kts` y código fuente compilado de forma independiente.
- **`api` vs `implementation`:** `implementation` oculta dependencias internas a los consumidores; `api` (plugin `java-library`) las expone en su contrato público.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Nota:** Prueba esta estructura multi-módulo en una carpeta aparte (por ejemplo `~/labs/java/aurora-multimodulo`) para no sobreescribir el `settings.gradle.kts` de `~/labs/java/tienda-aurora` que usarás en los módulos 12–14:

```kotlin
// settings.gradle.kts
rootProject.name = "aurora-java"
include("dominio", "app")

// En app/build.gradle.kts:
// dependencies {
//     implementation(project(":dominio"))
// }
```

Ejecuta en tu terminal dentro de esa carpeta multi-módulo (tras crear `mkdir -p dominio app`):

```bash
gradle projects -q
```

Al separar `:dominio` en su propio submódulo sin dependencias de frameworks ni BD, tus reglas de negocio compilan en milisegundos y se prueban aisladas.

**Salida esperada:**
```text
Root project 'aurora-java'
+--- Project ':app'
\--- Project ':dominio'
```

**Trampa común:** Exponer todo con `api(...)` en lugar de `implementation(...)`: hace que cambiar una librería interna obligue a recompilar todos los módulos dependientes.

**Si algo falla:**
- **`Circular dependency between the following tasks`:** Extrae la interfaz compartida hacia `:dominio` para que ambos módulos apunten hacia abajo.

#### Ejercicio verificable 3
En un proyecto multi-módulo con `:dominio` y `:infraestructura`, ¿cuál debe depender de cuál para mantener el dominio limpio?

**Respuesta esperada:** :infraestructura debe depender de :dominio, nunca al revés

</details>

#### Detecta el error
Mientras recorres una `List<Pedido>` con `for (Pedido p : pedidos)` llamas `pedidos.remove(p)` y salta `ConcurrentModificationException`. ¿Cómo eliminas de forma segura?

### Tema 4: Anatomía de un test JUnit 5: Arrange-Act-Assert y ciclo de vida · Básico · 45 min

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

**Paso 1 — Verifica que `build.gradle.kts` incluya Mockito** (si no lo añadiste en el Tema 1 de este capítulo, agrega `testImplementation("org.mockito:mockito-core:5.21.0")` en `dependencies {}`, compatible con JDK 21–27) y prepara la carpeta:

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

### Tema 5: Aislar dependencias externas con Mockito y dobles de prueba · Intermedio · 45 min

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

### Tema 6: Pruebas parametrizadas (@ParameterizedTest) para cubrir casos borde · Intermedio · 40 min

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

#### Detecta el error
Un endpoint compara tokens con `if (token == "secreto")` y devuelve `false` aunque el texto sea idéntico. ¿Qué compara `==` en objetos Java frente a `.equals()`?

## Taller 5: La Tienda Aurora como proyecto Gradle con pruebas automáticas

> **Qué vas a construir:** el proyecto `aurora-java` con estructura estándar, Gradle Wrapper, el dominio en un paquete y 7 pruebas automáticas: 4 parametrizadas con JUnit 5 y 3 que aíslan el inventario con Mockito. Al final romperás una regla a propósito para ver cómo te avisan las pruebas.
> **Tiempo:** 60–90 min · **Probado con:** JDK 21 y 25, Gradle 9.2.1, JUnit 5.11.4 y Mockito 5.21.0. Las salidas de este taller son reales.

```mermaid
flowchart LR
  T["ServicioPedidosTest"] -->|"mock()"| I["Inventario (falso)"]
  T --> S["ServicioPedidos"] --> I
  S --> N["NivelCliente"]
  P["NivelClienteTest<br/>@ParameterizedTest"] --> N
```

### Paso 0. Crea el proyecto y el Wrapper

Necesitas Gradle instalado **una sola vez** para generar el Wrapper; después todo se ejecuta con `./gradlew`, que descarga la versión exacta por su cuenta.

| Sistema | Instalar Gradle |
|---|---|
| Windows | `winget install -e --id Gradle.Gradle` |
| macOS | `brew install gradle` |
| Linux | `sdk install gradle` (SDKMAN) |

```bash
mkdir -p ~/labs/java/tienda-aurora/aurora-java
cd ~/labs/java/tienda-aurora/aurora-java
echo 'rootProject.name = "aurora-java"' > settings.gradle.kts
gradle wrapper --gradle-version 9.2.1
```

Ahora tienes `gradlew`, `gradlew.bat` y la carpeta `gradle/wrapper/`. Esos tres van a Git; así cualquiera compila con la misma versión. En Windows usa `gradlew.bat` donde este taller dice `./gradlew`.

### Paso 1. Declara el build

**Archivo:** `build.gradle.kts`

```kotlin
plugins {
    java
}

repositories {
    mavenCentral()
}

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(21)
    }
}

dependencies {
    testImplementation("org.junit.jupiter:junit-jupiter:5.11.4")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
    testImplementation("org.mockito:mockito-core:5.21.0")
}

tasks.test {
    useJUnitPlatform()
    testLogging {
        events("passed", "failed")
    }
}
```

| Bloque | Qué hace |
|---|---|
| `toolchain ... of(21)` | Compila para Java 21 aunque tengas otro JDK instalado. Si no encuentra el 21, Gradle te lo indica. |
| `testImplementation` | Librerías que solo existen en las pruebas: no viajan con tu aplicación. |
| `useJUnitPlatform()` | Sin esta línea, Gradle no encuentra las pruebas de JUnit 5 y reporta 0 tests. |

### Paso 2. El código de producción

Crea las carpetas con la estructura estándar de Maven/Gradle:

```bash
mkdir -p src/main/java/com/aurora/pedidos src/test/java/com/aurora/pedidos
```

**Archivo:** `src/main/java/com/aurora/pedidos/NivelCliente.java`

```java
package com.aurora.pedidos;

public enum NivelCliente {
    ORO(15), PLATA(8), BASE(0);

    private final int porcentaje;

    NivelCliente(int porcentaje) {
        this.porcentaje = porcentaje;
    }

    public long descuentoSobre(long centavos) {
        return centavos * porcentaje / 100;
    }
}
```

**Archivo:** `src/main/java/com/aurora/pedidos/Inventario.java`

```java
package com.aurora.pedidos;

public interface Inventario {
    int disponible(String sku);

    void retirar(String sku, int unidades);
}
```

**Archivo:** `src/main/java/com/aurora/pedidos/ServicioPedidos.java`

```java
package com.aurora.pedidos;

public class ServicioPedidos {
    private final Inventario inventario;

    public ServicioPedidos(Inventario inventario) {
        this.inventario = inventario;
    }

    public long confirmar(String sku, int unidades, long precioCentavos, NivelCliente nivel) {
        if (unidades <= 0) {
            throw new IllegalArgumentException("Cantidad inválida: " + unidades);
        }
        if (inventario.disponible(sku) < unidades) {
            throw new IllegalStateException("Sin stock suficiente de " + sku);
        }
        inventario.retirar(sku, unidades);
        long subtotal = precioCentavos * unidades;
        return subtotal - nivel.descuentoSobre(subtotal);
    }
}
```

`ServicioPedidos` recibe el `Inventario` por el constructor en lugar de crearlo él mismo. Esa decisión (inyección de dependencias) es lo que permite probarlo con un inventario falso, y es exactamente lo que Spring Boot hará por ti más adelante.

### Paso 3. Una prueba parametrizada

Cuatro casos, un solo método. Cada fila de `@CsvSource` es una ejecución independiente.

**Archivo:** `src/test/java/com/aurora/pedidos/NivelClienteTest.java`

```java
package com.aurora.pedidos;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class NivelClienteTest {

    @ParameterizedTest(name = "{0} sobre {1} centavos descuenta {2}")
    @CsvSource({
            "ORO,   98900, 14835",
            "PLATA, 98900,  7912",
            "BASE,  98900,     0",
            "ORO,       1,     0"
    })
    void calculaElDescuento(NivelCliente nivel, long centavos, long esperado) {
        assertEquals(esperado, nivel.descuentoSobre(centavos));
    }
}
```

La última fila es un **caso borde**: 15 % de 1 centavo es 0,15 y la división entera lo deja en 0. La prueba documenta esa decisión.

### Paso 4. Pruebas con un inventario falso (Mockito)

`mock(Inventario.class)` crea un objeto que implementa la interfaz sin lógica real. Con `when(...).thenReturn(...)` decides qué responde y con `verify` compruebas qué métodos llamó el servicio.

**Archivo:** `src/test/java/com/aurora/pedidos/ServicioPedidosTest.java`

```java
package com.aurora.pedidos;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ServicioPedidosTest {

    private Inventario inventario;
    private ServicioPedidos servicio;

    @BeforeEach
    void preparar() {
        inventario = mock(Inventario.class);
        servicio = new ServicioPedidos(inventario);
    }

    @Test
    void confirmaYRetiraDelInventario() {
        // Arrange
        when(inventario.disponible("TEC-1042")).thenReturn(10);
        // Act
        long total = servicio.confirmar("TEC-1042", 2, 4500, NivelCliente.ORO);
        // Assert
        assertEquals(7650, total);
        verify(inventario).retirar("TEC-1042", 2);
    }

    @Test
    void sinStockNoRetiraNada() {
        when(inventario.disponible("MON-3001")).thenReturn(0);

        IllegalStateException error = assertThrows(IllegalStateException.class,
                () -> servicio.confirmar("MON-3001", 1, 89900, NivelCliente.BASE));

        assertEquals("Sin stock suficiente de MON-3001", error.getMessage());
        verify(inventario, never()).retirar("MON-3001", 1);
    }

    @Test
    void rechazaCantidadCero() {
        assertThrows(IllegalArgumentException.class,
                () -> servicio.confirmar("TEC-1042", 0, 4500, NivelCliente.BASE));
    }
}
```

`@BeforeEach` crea un mock **nuevo** antes de cada prueba: así ninguna prueba hereda lo que configuró la anterior.

### Paso 5. Ejecuta las pruebas

```bash
./gradlew test --console=plain
```

La primera vez tarda 1–3 minutos porque descarga Gradle y las librerías.

**Salida real (resumida):**
```text
> Task :test

NivelClienteTest > calculaElDescuento(NivelCliente, long, long) > ORO sobre 98900 centavos descuenta 14835 PASSED
NivelClienteTest > calculaElDescuento(NivelCliente, long, long) > PLATA sobre 98900 centavos descuenta 7912 PASSED
NivelClienteTest > calculaElDescuento(NivelCliente, long, long) > BASE sobre 98900 centavos descuenta 0 PASSED
NivelClienteTest > calculaElDescuento(NivelCliente, long, long) > ORO sobre 1 centavos descuenta 0 PASSED
ServicioPedidosTest > rechazaCantidadCero() PASSED
ServicioPedidosTest > confirmaYRetiraDelInventario() PASSED
ServicioPedidosTest > sinStockNoRetiraNada() PASSED

BUILD SUCCESSFUL in 35s
```

El informe completo, con detalle de cada prueba, queda en `build/reports/tests/test/index.html`; ábrelo en el navegador.

### Paso 6. Rompe una regla a propósito

Cambia `ORO(15)` por `ORO(16)` en `NivelCliente.java` y vuelve a ejecutar:

```bash
./gradlew test --console=plain
```

**Salida real (resumida):**
```text
NivelClienteTest > calculaElDescuento(NivelCliente, long, long) > ORO sobre 98900 centavos descuenta 14835 FAILED
    org.opentest4j.AssertionFailedError at NivelClienteTest.java:18
ServicioPedidosTest > confirmaYRetiraDelInventario() FAILED
    org.opentest4j.AssertionFailedError at ServicioPedidosTest.java:31
7 tests completed, 2 failed
BUILD FAILED in 2s
```

Un cambio de un carácter rompió **dos** pruebas en dos clases distintas, en 2 segundos y antes de llegar a producción. Para eso sirven. Devuelve el valor a `15` y confirma que todo vuelve a `BUILD SUCCESSFUL`.

### Si algo falla

| Síntoma | Causa | Solución |
|---|---|---|
| `gradle: command not found` | Gradle no está instalado | Instálalo (Paso 0) solo para generar el Wrapper. |
| `permission denied: ./gradlew` (macOS/Linux) | El script perdió el permiso de ejecución | `chmod +x gradlew`. |
| `No matching toolchains found for requested specification: {languageVersion=21}` | No tienes JDK 21 | Instala JDK 21 o cambia el toolchain al JDK que tengas (21 o superior). |
| `0 tests completed` o la tarea `test` no ejecuta nada | Falta `useJUnitPlatform()` | Revisa el bloque `tasks.test` del Paso 1. |
| Aviso `Sharing is only supported for boot loader classes` o `Mockito is currently self-attaching` | Mockito carga su agente en JDK 21+ | Es solo un aviso; las pruebas son válidas. |
| `package org.junit.jupiter.api does not exist` | La prueba está en `src/main/java` | Las pruebas van en `src/test/java`. |

### Retos para afianzar

1. Añade una prueba que verifique que `confirmar` lanza `IllegalArgumentException` con cantidad negativa, usando `@ParameterizedTest` con `@ValueSource(ints = {0, -1, -50})`.
2. Ejecuta `./gradlew build` y busca el `.jar` generado en `build/libs/`.
3. Escribe una prueba que use `verify(inventario).disponible("TEC-1042")` y explica qué garantiza que la prueba original no garantizaba.
