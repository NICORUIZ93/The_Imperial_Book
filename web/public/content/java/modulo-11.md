# Módulo 11: Builds profesionales con Gradle Kotlin DSL y Maven

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Builds profesionales con Gradle Kotlin DSL y Maven**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Estructura estándar de proyecto y build.gradle.kts desde cero**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Builds profesionales con Gradle Kotlin DSL y Maven**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Builds profesionales con Gradle Kotlin DSL y Maven**.

**Ficha conceptual (las 5 preguntas clave para Builds profesionales con Gradle Kotlin DSL y Maven):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Builds profesionales con Gradle Kotlin DSL y Maven** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Builds profesionales con Gradle Kotlin DSL y Maven** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Builds profesionales con Gradle Kotlin DSL y Maven** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Builds profesionales con Gradle Kotlin DSL y Maven**. |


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

Con este `build.gradle.kts` ya tienes Jackson disponible para JSON y JUnit 5 listo para el Módulo 12. Observa que `tasks.test { useJUnitPlatform() }` activa JUnit 5.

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

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Estructura estándar de proyecto y build.gradle.kts desde cero**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Builds profesionales con Gradle Kotlin DSL y Maven** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Mientras recorres una `List<Pedido>` con `for (Pedido p : pedidos)` llamas `pedidos.remove(p)` y salta `ConcurrentModificationException`. ¿Cómo eliminas de forma segura?

#### Procedimiento recomendado antes de programar (Builds profesionales con Gradle Kotlin DSL y Maven)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Builds profesionales con Gradle Kotlin DSL y Maven** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Builds profesionales con Gradle Kotlin DSL y Maven** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Builds profesionales con Gradle Kotlin DSL y Maven** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Builds profesionales con Gradle Kotlin DSL y Maven** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Builds profesionales con Gradle Kotlin DSL y Maven** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Builds profesionales con Gradle Kotlin DSL y Maven** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/java/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 12](/curso/java/12).
