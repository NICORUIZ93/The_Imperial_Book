# Módulo 6: Pruebas limpias con JUnit 5

**Objetivo:** crear un proyecto Gradle con JUnit 5 y AssertJ, escribir pruebas con la estructura Dado-Cuando-Entonces y nombres que explican, usar pruebas parametrizadas, construir un cálculo de tarifa con TDD (rojo, verde, refactor) y lograr que las pruebas no dependan unas de otras.

**Fuente:** ideas de Robert C. Martin («Clean Code», capítulo 9) y de Kent Beck (TDD), la guía de usuario de JUnit 5, la documentación de AssertJ y la de Gradle. Probado el 8 de diciembre de 2026 con Java 25 (OpenJDK 25.0.5), Gradle 9.2.1, JUnit 5.14.5 y AssertJ 3.27.7: cada paso se ejecutó con `./gradlew test`; la terminal muestra la salida real, recortada a las pruebas y al resultado del build.

**Para practicar:** crea el proyecto `reparto-pruebas` del tema 1. El código va en `src/main/java/co/reparto/` y las pruebas en `src/test/java/co/reparto/`. Ejecuta `./gradlew test` en macOS y Linux, o `gradlew test` en Windows.

## Aprende construyendo

### Tema 1: Proyecto Gradle con JUnit 5 y AssertJ · Básico · 20 min

#### Explicación

**Gradle** es la herramienta que compila el proyecto, descarga las librerías y corre las pruebas. **JUnit 5** (JUnit Jupiter) es el marco de pruebas: `@Test` marca un método como prueba. **AssertJ** da las **aserciones** (las líneas que revisan un resultado) con `assertThat`. El **wrapper** (`gradlew`) descarga la versión correcta de Gradle, así que cualquiera puede compilar el proyecto sin instalar nada más que Java.

#### Ejemplos

```animacion
cc06-proyecto
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Crear el proyecto a mano
paso: Crea la carpeta `reparto-pruebas` con las subcarpetas `src/main/java/co/reparto` y `src/test/java/co/reparto`.
paso: Crea `settings.gradle` con una línea: `rootProject.name = 'reparto-pruebas'`.
paso: Crea `build.gradle` con el contenido del paso 2 de la animación.
paso: Con Gradle instalado, ejecuta una vez `gradle wrapper` en la carpeta: crea `gradlew`, `gradlew.bat` y la carpeta `gradle/`.
paso: Desde ahí, usa siempre `./gradlew test`. La primera vez descarga Gradle y las librerías; tarda un poco más.
```

```pasos
titulo: Ejemplo 2 · Crear el proyecto con IntelliJ IDEA
paso: Elige File → New → Project, lenguaje Java y Build system Gradle (DSL Groovy).
paso: En JDK elige el 25 y escribe `reparto-pruebas` como nombre. IntelliJ crea el wrapper y las carpetas.
paso: Reemplaza el contenido de `build.gradle` por el del paso 2 de la animación.
paso: Abre la prueba y haz clic en el triángulo verde junto a `class`: corre las pruebas con Gradle y muestra el resultado.
```

### Tema 2: Estructura Arrange-Act-Assert (Dado-Cuando-Entonces) · Básico · 15 min

#### Explicación

**Arrange-Act-Assert** (preparar, actuar, afirmar), también llamado **Dado-Cuando-Entonces**, ordena cada prueba en tres bloques. **Dado**: se prepara lo necesario. **Cuando**: se ejecuta una sola acción, la que se prueba. **Entonces**: se revisa el resultado. Una prueba revisa un solo caso; así, si falla, su nombre dice qué se rompió.

#### Ejemplos

```animacion
cc06-aaa
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Escribir una prueba con los tres bloques
paso: Dado: `CalculadoraDeTarifa calculadora = new CalculadoraDeTarifa();`.
paso: Cuando: `long tarifa = calculadora.calcular(3, true);`.
paso: Entonces: `assertThat(tarifa).isEqualTo(12600);`.
paso: Separa los tres bloques con una línea en blanco y ejecuta `./gradlew test`: sale `PASSED`.
```

### Tema 3: Nombres de pruebas y @DisplayName · Básico · 10 min

#### Explicación

El nombre de una prueba dice el caso y el resultado esperado: `envioExpressSumaRecargoDe4000`. Cuando falla, la salida ya explica qué regla del negocio se rompió, sin abrir el código. **@DisplayName** pone en su lugar una frase con espacios y tildes, y Gradle la muestra en la salida.

#### Ejemplos

```animacion
cc06-nombres
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Nombrar con una plantilla
paso: Piensa la frase «cuando pasa X, entonces Y»: «un envío de peso cero se rechaza».
paso: Escríbela en camelCase como nombre del método: `envioDePesoCeroSeRechaza()`.
paso: O déjala tal cual con `@DisplayName("Un envío de peso cero se rechaza")` encima del método.
```

### Tema 4: Aserciones con AssertJ · Básico · 15 min

#### Explicación

`assertThat(valor)` de AssertJ empieza una aserción que se lee como frase y se completa con un método: `isEqualTo`, `isPositive`, `isBetween`, `contains`. Se pueden encadenar varias. Para excepciones, `assertThatThrownBy(() -> ...)` recibe el código que debe fallar y revisa su tipo y su mensaje. Se importan con `import static org.assertj.core.api.Assertions.*`.

#### Ejemplos

```animacion
cc06-assertj
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Aserciones sobre listas
paso: Escribe `List<String> pedidos = List.of("P-104", "P-105");`.
paso: Escribe `assertThat(pedidos).hasSize(2);`.
paso: Escribe `assertThat(pedidos).contains("P-105");`.
paso: Escribe `assertThat(pedidos).containsExactly("P-104", "P-105");`: revisa también el orden.
```

### Tema 5: Pruebas parametrizadas con @ParameterizedTest · Intermedio · 15 min

#### Explicación

Una **prueba parametrizada** corre el mismo método varias veces con datos distintos. Se marca con **@ParameterizedTest** (en vez de `@Test`) y se le da una fuente de datos: **@CsvSource** (cada fila es un caso, con valores separados por coma) o **@ValueSource** (un valor por caso). Reemplaza pruebas copiadas y pegadas que solo cambian los números.

#### Ejemplos

```animacion
cc06-parametrizadas
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Agregar un caso
paso: En `@CsvSource`, agrega la fila `"10, true, 21000"`.
paso: Ejecuta `./gradlew test`.
paso: Sale un caso más: `10 kg, express: true -> 21000 PASSED`. No hubo que escribir otro método.
```

### Tema 6: TDD: rojo, verde, refactor · Intermedio · 25 min

#### Explicación

**TDD** (Test-Driven Development, desarrollo guiado por pruebas) escribe la prueba antes que el código, en ciclos cortos. **Rojo**: una prueba nueva que falla. **Verde**: el código más simple que la hace pasar. **Refactor**: limpiar el código con todas las pruebas en verde. Ver fallar la prueba primero demuestra que revisa algo de verdad.

#### Ejemplos

```animacion
cc06-tdd
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un ciclo más: el recargo express
paso: Rojo: escribe la prueba `expressSuma4000()` con `assertThat(new CalculadoraDeTarifa().calcular(3, true)).isEqualTo(12600);`. No compila: `calcular` aún no recibe `esExpress`.
paso: Verde: agrega el parámetro `boolean esExpress` y suma `4000` cuando sea `true`.
paso: En las dos pruebas anteriores agrega `false` como segundo argumento.
paso: Ejecuta `./gradlew test`: las tres pruebas en `PASSED`.
paso: Refactor: cambia el `4000` por la constante `RECARGO_EXPRESS` y vuelve a ejecutar. Siguen en verde.
```

### Tema 7: Pruebas que no se pisan · Intermedio · 15 min

#### Explicación

Las pruebas deben ser **independientes**: cada una prepara lo suyo y no depende de lo que dejaron otras. JUnit no promete un orden fijo entre pruebas. Un campo `static` compartido es la trampa clásica: una prueba deja datos y la siguiente los encuentra. **@BeforeEach** marca un método que se ejecuta antes de cada prueba, para empezar siempre desde cero.

#### Ejemplos

```animacion
cc06-independientes
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Correr una sola prueba
paso: Ejecuta `./gradlew test --tests BodegaTest.recibeOtroPedido`.
paso: Gradle corre solo esa prueba.
paso: Si pasa sola y falla con las demás, depende de otra prueba: busca datos compartidos (`static`).
```

### Tema 8: El error más común: build.gradle incompleto · Básico · 10 min

#### Explicación

Dos líneas de `build.gradle` se olvidan con frecuencia. Sin `testRuntimeOnly 'org.junit.platform:junit-platform-launcher'`, Gradle 9 no puede arrancar JUnit (antes de Gradle 9 venía incluido). Sin `useJUnitPlatform()`, Gradle no reconoce las pruebas de JUnit 5 y, desde Gradle 9, falla porque no encontró ninguna.

#### Ejemplos

```animacion
cc06-error-launcher
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el mensaje de Gradle
paso: Busca la línea que empieza con `* What went wrong:`.
paso: Debajo está la causa. Si dice `Failed to load JUnit Platform`, falta el launcher en `dependencies`.
paso: Si dice `did not discover any tests to execute`, falta `useJUnitPlatform()` dentro de `test { }`.
```
