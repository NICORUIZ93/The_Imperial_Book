# Módulo 11: Builds profesionales con Gradle Kotlin DSL y Maven

> **De dónde venimos:** En el [Módulo 10: Fechas, dinero y Regex](/curso/java/10) dejaste listo en `~/labs/java/tienda-aurora`: *Módulo utilitario con cálculo de fecha de entrega en días hábiles, aritmética financiera BigDecimal y validador regex precompilado*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Builds profesionales con Gradle Kotlin DSL y Maven**.

## Aprende construyendo

### Tema 1: Estructura estándar de proyecto y build.gradle.kts desde cero · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- organizar paquetes bajo la convención estándar `src/main/java` y `src/test/java`
- escribir un `build.gradle.kts` mínimo con `toolchain` Java 21, `repositories` y `dependencies`
- entender qué resuelve un gestor de builds frente a ejecutar `javac -cp ...` a mano

> **Antes de empezar:** Hasta ahora compilamos un archivo a la vez con `javac`. En cuanto un proyecto tiene 20 clases, JUnit, Jackson y un driver SQL, necesitas un gestor de builds (`Gradle` o `Maven`) que descargue dependencias, compile, pruebe y empaquete con un solo comando.

> **Problema real:** Un equipo comparte JARs pegados en una carpeta `lib/` dentro de Git; cada desarrollador usa un JDK distinto y el proyecto compila en una máquina pero falla en CI.

> **Modelo mental:** `build.gradle.kts` es la receta declarativa de tu fábrica: declara qué versión de Java usar (`toolchain`), de dónde bajar ingredientes (`mavenCentral()`), qué librerías necesitas (`dependencies`) y cuál es la clase principal (`application`).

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

#### Glosario del tema
- **Toolchain de Gradle:** Configuración que fija la versión exacta del JDK usada para compilar y probar sin depender del `JAVA_HOME` casual de cada equipo.
- **`implementation` vs `testImplementation`:** Configuraciones que separan dependencias necesarias en producción de librerías usadas únicamente en pruebas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `build.gradle.kts` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `FechasEntrega.java`, `FinanzasBigDecimal.java`, `ValidadorRegex.java`) · Comando para probarlo: `mkdir -p src/main/java/com/aurora src/test/java/com/aurora && echo 'rootProject.name = "aurora-java"' > settings.gradle.kts && gradle --version`.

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
        languageVersion = JavaLanguageVersion.of(21)
    }
}

dependencies {
    implementation("com.fasterxml.jackson.core:jackson-databind:2.18.2")
    testImplementation("org.junit.jupiter:junit-jupiter:5.11.4")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

application {
    mainClass = "com.aurora.App"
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

> **Salida esperada:**
> ```text
> Gradle 8.x / 9.x (o wrapper ./gradlew listo para compilar aurora-java)
> ```

> **Trampa común:** Olvidar `tasks.test { useJUnitPlatform() }` en Gradle: tus pruebas con `@Test` de JUnit 5 nunca se descubren ni se ejecutan.

> **Si algo falla:**
> - **`gradle: command not found`:** Instala Gradle con SDKMAN (`sdk install gradle`) o Homebrew (`brew install gradle`), o genera el wrapper una sola vez con `gradle wrapper`.

> **Dudas frecuentes:**
> - *¿Por qué Gradle Kotlin DSL y no Groovy?* Kotlin DSL (`build.gradle.kts`) ofrece tipado estático y autocompletado real en el IDE.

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

> **Antes de empezar:** Una librería que declaras (como `jackson-databind`) trae consigo otras librerías internas llamadas **dependencias transitivas** (`jackson-core`, `jackson-annotations`).

> **Problema real:** Un compañero ejecuta `gradle build` con Gradle 9 y otro con Gradle 7 instalado localmente; el script falla en la mitad del equipo.

> **Modelo mental:** El Wrapper (`./gradlew`) es un instalador portátil pegado al repositorio: garantiza que cualquiera —en portátil o en GitHub Actions— corra la misma versión exacta de Gradle sin instalar nada global.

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

#### Glosario del tema
- **Gradle Wrapper (`./gradlew`):** Script incluido en el proyecto que ejecuta la versión exacta de Gradle declarada en `gradle-wrapper.properties`.
- **Dependencia transitiva:** Librería requerida indirectamente por otra dependencia que declaraste en tu proyecto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `src/main/java/com/aurora/App.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `ValidadorRegex.java`, `build.gradle.kts`, `settings.gradle.kts`) · Comando para probarlo: `gradle run -q`.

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

> **Salida esperada:**
> ```text
> JSON generado con Jackson: {"sku":"CAF-001","precioCentavos":1490}
> ```

> **Trampa común:** Ignorar `gradle/wrapper/gradle-wrapper.jar` en `.gitignore`: rompe `./gradlew` en máquinas nuevas y en CI.

> **Si algo falla:**
> - **`Could not resolve com.fasterxml.jackson...`:** Verifica conexión a internet para la primera descarga desde `mavenCentral()`.

> **Dudas frecuentes:**
> - *¿Maven o Gradle en empresas?* Ambos dominan el ecosistema Java; si entiendes `dependencies`, `scopes`, `wrapper` y ciclo `compile -> test -> package`, cambias entre ambos en minutos.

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

> **Antes de empezar:** Cuando todo vive en un solo proyecto, cualquier clase de dominio termina importando accidentalmente clases de SQL o HTTP.

> **Problema real:** Un equipo mete dominio, JDBC y consola en un solo paquete; al querer reutilizar las reglas de precios en otro servicio, arrastra el driver entero de base de datos.

> **Modelo mental:** Un proyecto multi-módulo es un edificio con pisos independientes: `infraestructura` puede mirar hacia abajo a `dominio`, pero `dominio` jamás puede importar nada de `infraestructura`.

#### Cómo funciona

```mermaid
flowchart TD
  App[":app (consola / HTTP)"] --> Dom[":dominio (reglas puras, cero frameworks)"]
  Infra[":infraestructura (JDBC / JSON)"] --> Dom
```

1. **Declarar submódulos en `settings.gradle.kts`:** `include("dominio", "app")` registra los dos subproyectos.
2. **Conectar con `project(":dominio")`:** En `app/build.gradle.kts` añades `implementation(project(":dominio"))`.
3. **Respetar el grafo acíclico (DAG):** Si `:dominio` intenta depender de `:app`, Gradle falla inmediatamente protegiendo tu arquitectura.

#### Glosario del tema
- **Submódulo Gradle:** Subproyecto con su propio `build.gradle.kts` y código fuente compilado de forma independiente.
- **`api` vs `implementation`:** `implementation` oculta dependencias internas a los consumidores; `api` (plugin `java-library`) las expone en su contrato público.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `settings.gradle.kts` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `build.gradle.kts`, `settings.gradle.kts`, `src/main/java/com/aurora/App.java`) · Comando para probarlo: `gradle projects -q`.

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Estructura mínima de `settings.gradle.kts` para separar `:dominio` puro de `:app`:

```kotlin
// settings.gradle.kts
rootProject.name = "aurora-java"
include("dominio", "app")

// En app/build.gradle.kts:
// dependencies {
//     implementation(project(":dominio"))
// }
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
gradle projects -q
```

Al separar `:dominio` en su propio submódulo sin dependencias de frameworks ni BD, tus reglas de negocio compilan en milisegundos y se prueban aisladas.

> **Salida esperada:**
> ```text
> Root project 'aurora-java'
> +--- Project ':app'
> \--- Project ':dominio'
> ```

> **Trampa común:** Exponer todo con `api(...)` en lugar de `implementation(...)`: hace que cambiar una librería interna obligue a recompilar todos los módulos dependientes.

> **Si algo falla:**
> - **`Circular dependency between the following tasks`:** Extrae la interfaz compartida hacia `:dominio` para que ambos módulos apunten hacia abajo.

> **Dudas frecuentes:**
> - *¿Cuándo vale la pena dividir en multi-módulo?* Cuando quieres forzar fronteras reales de arquitectura (dominio sin frameworks) o reutilizar librerías entre varios servicios.

#### Ejercicio verificable 3
En un proyecto multi-módulo con `:dominio` y `:infraestructura`, ¿cuál debe depender de cuál para mantener el dominio limpio?

**Respuesta esperada:** :infraestructura debe depender de :dominio, nunca al revés

</details>

> **Hacia dónde vamos:** Ya tienes listo *Proyecto Gradle Kotlin DSL reproducible con Wrapper, estructura src/main y src/test y tarea de compilación verificada* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 12: Testing con JUnit y Mockito](/curso/java/12) continuaremos sobre estos mismos archivos para avanzar a **Testing automatizado con JUnit 5, Mockito y pruebas parametrizadas**.
