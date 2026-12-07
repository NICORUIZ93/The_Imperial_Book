# Módulo 7: CI/CD para KMP

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **CI/CD para KMP**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Pipeline Gradle multiplataforma en CI**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **CI/CD para KMP**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin Multiplatform (KMP) comparte lógica de negocio, dominio, red y persistencia en `commonMain` compilando nativamente hacia JVM/Android y LLVM/iOS (sin puentes JS ni emulación de UI). Las dependencias específicas de plataforma se aíslan tras interfaces o mecanismos `expect`/`actual`, preservando UI 100% nativa en cada sistema. En este módulo aplicas exactamente ese principio al trabajar con **CI/CD para KMP**.

**Ficha conceptual (las 5 preguntas clave para CI/CD para KMP):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **CI/CD para KMP** dentro de `kotlin-multiplatform`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **CI/CD para KMP** en proyectos de kotlin multiplatform. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin-multiplatform`. |
| **Por qué se aplica aquí** | Porque dominar **CI/CD para KMP** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **CI/CD para KMP**. |


### Tema 1: Pipeline Gradle multiplataforma en CI · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Diseñar un workflow de GitHub Actions que separe tests comunes, build de Android y compilación/tests de iOS en jobs encadenados con `needs`.
- Asignar runners adecuados a cada target (`ubuntu-latest` para JVM/Android y `macos-latest` para compilar y probar Kotlin/Native de iOS).
- Verificar qué tareas ejecuta `:shared:allTests` en Linux frente a las tareas explícitas requeridas en macOS (`iosSimulatorArm64Test` y `linkDebugFrameworkIosArm64`).

**Problema real:** Un equipo configura únicamente `./gradlew :shared:allTests` en un runner `ubuntu-latest` creyendo que protege ambas plataformas. Durante semanas los PRs pasan en verde en Linux, pero un `actual` roto en `iosMain` nunca se compila hasta que un desarrollador intenta abrir Xcode antes del release, bloqueando la entrega.

**Modelo mental:** En CI para KMP, el sistema operativo del runner determina qué targets se pueden compilar y ejecutar: Linux es económico y rápido para `commonTest` sobre JVM y para `androidApp`, pero compilar binarios Apple (`iosArm64`, `iosSimulatorArm64`) exige el toolchain de Xcode en un runner macOS. Encadenar los jobs con `needs: test-common` evita gastar minutos caros de macOS si la lógica compartida ya falló en Linux.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    Push[push a main] --> TC[Job test-common: gradlew shared:allTests]
    TC -->|needs| BA[Job build-android: assembleDebug]
    TC -->|needs| BI[Job build-ios: runner macos-latest]
    BA --> Verde[Pipeline verde]
    BI --> Verde
```

1. **Validación rápida inicial (`test-common`):** Al hacer `push` a `main`, el primer job corre `./gradlew :shared:allTests` para comprobar lógica compartida y fallar rápido si hay regresiones.
2. **Compilación paralela condicionada por `needs`:** Solo cuando `test-common` pasa, se desbloquean en paralelo `build-android` (`assembleDebug`, viable en Linux) y `build-ios` sobre `macos-latest` (obligatorio porque los binarios Apple requieren Xcode y macOS).
3. **Cierre conjunto del pipeline:** El pipeline únicamente queda en verde si ambos targets producen sus artefactos sin error, evitando que un `actual` roto en `iosMain` pase desapercibido en un CI solo Linux.

#### Conceptos clave
- **Runner macOS (`macos-latest`):** Agente de CI con macOS y Xcode preinstalados, indispensable para compilar y enlazar targets Apple de Kotlin/Native y ejecutar tests en simulador iOS.
- **Dependencia de jobs (`needs`):** Directiva de GitHub Actions que bloquea la ejecución de jobs dependientes (`build-android`, `build-ios`) hasta que el job previo (`test-common`) termine con éxito.
- **Pinning por SHA de Actions:** Práctica de fijar cada Action a un commit SHA inmutable (por ejemplo, `@3d3c42...`) para evitar cambios inesperados o ataques de cadena de suministro en CI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:

jobs:
  test-common:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: '25'
      - uses: gradle/actions/setup-gradle@8da46b539cd8fe6ab27ca75128919a18d757604c # v6.4.1
      - run: ./gradlew :shared:allTests   # en Linux ejecuta los tests de JVM y Android; los de iOS se omiten
  build-android:
    needs: test-common
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: '25'
      - uses: gradle/actions/setup-gradle@8da46b539cd8fe6ab27ca75128919a18d757604c # v6.4.1
      - run: ./gradlew :androidApp:assembleDebug
  build-ios:
    needs: test-common
    runs-on: macos-latest   # los builds de iOS requieren un runner macOS
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: '25'
      - uses: gradle/actions/setup-gradle@8da46b539cd8fe6ab27ca75128919a18d757604c # v6.4.1
      - run: ./gradlew :shared:iosSimulatorArm64Test :shared:linkDebugFrameworkIosArm64
```

```bash
./gradlew :shared:allTests
```

> **Trampa común:** Pensar que `:shared:allTests` en un runner `ubuntu-latest` ejecuta los tests de iOS. Gradle omite silenciosamente las tareas de targets Apple cuando no corre sobre macOS; si no existe un job dedicado en `macos-latest`, el código `iosMain` y `iosTest` queda sin verificar en CI.

#### Ejercicio verificable 1
En el pipeline YAML anterior, ¿por qué `build-ios` declara `needs: test-common` en lugar de ejecutarse en paralelo desde el inicio del push?

**Respuesta esperada:** Para fallar rápido y ahorrar minutos de runner macOS (más costosos y lentos): si un test en `commonTest` falla en `ubuntu-latest`, `build-ios` ni siquiera se inicia.

</details>

### Tema 2: Fastlane · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Definir un *lane* de Fastlane (`fastlane/Fastfile`) que incremente el número de build, compile y firme `MiApp.ipa` y lo suba a TestFlight en un único comando.
- Distinguir cada etapa de entrega continua en iOS (`increment_build_number`, `build_app`, `upload_to_testflight`).
- Integrar la verificación previa del módulo compartido (`./gradlew :shared:allTests`) antes de disparar una distribución beta.

**Problema real:** Antes de cada cierre de sprint, un desarrollador archiva la app manualmente en Xcode, elige el perfil de firma equivocado o olvida incrementar `CFBundleVersion`, y App Store Connect rechaza el binario tras 20 minutos de subida con un error de versión duplicada.

**Modelo mental:** Fastlane codifica la receta exacta de empaquetado y entrega en un archivo versionado (`Fastfile`), eliminando pasos manuales en la interfaz de Xcode. Cada acción del *lane* (`increment_build_number` -> `build_app` -> `upload_to_testflight`) transforma un estado en el siguiente de forma repetible tanto en la máquina local como en un runner macOS de CI.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant Dev as fastlane beta
    participant Build as build_app
    participant TF as TestFlight
    Dev->>Dev: increment_build_number
    Dev->>Build: build_app scheme MiApp
    Build-->>Dev: MiApp.ipa firmado
    Dev->>TF: upload_to_testflight
    TF-->>Dev: build visible para testers
```

1. **Versionado automático antes de compilar:** Al invocar `fastlane beta`, el primer paso ejecuta `increment_build_number` para subir `CFBundleVersion` y evitar rechazos de App Store Connect por número de build duplicado.
2. **Compilación y firma reproducibles:** A continuación `build_app` compila el esquema `MiApp` con los perfiles de firma configurados y genera el paquete `MiApp.ipa` sin intervención manual en la UI de Xcode.
3. **Distribución directa a pruebas:** Finalmente `upload_to_testflight` sube el `.ipa` firmado a TestFlight y deja la compilación disponible para testers con la misma receta en local y en CI.

#### Conceptos clave
- **`Fastfile`:** Archivo de configuración en Ruby dentro de `fastlane/` que define los flujos automatizados (*lanes*) de compilación, firma y despliegue.
- **Lane (`lane :beta`):** Secuencia nombrada de acciones de Fastlane invocable desde terminal o CI con `fastlane beta`.
- **`CFBundleVersion` (build number):** Identificador incremental de compilación exigido por App Store Connect/TestFlight para aceptar una nueva subida dentro de la misma versión comercial.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```ruby
# fastlane/Fastfile
lane :beta do
  build_app(scheme: "MiApp")
  upload_to_testflight
end
```

```ruby
# fastlane/Fastfile
lane :beta do
  increment_build_number
  build_app(scheme: "MiApp")
  upload_to_testflight
end
```

```bash
./gradlew :shared:allTests
```

> **Trampa común:** Ejecutar `upload_to_testflight` sin incrementar previamente el número de build o sin haber compilado la versión actualizada del framework KMP en el esquema de Xcode. App Store Connect rechazará el binario si repite build number, o distribuirá a testers un `.ipa` enlazado contra un `Shared.framework` desactualizado.

#### Ejercicio verificable 2
¿Qué fallo operativo en TestFlight previene agregar `increment_build_number` antes de `build_app(scheme: "MiApp")` en la segunda versión del `Fastfile`?

**Respuesta esperada:** Previene que App Store Connect rechace la subida del `.ipa` por tener el mismo número de build (`CFBundleVersion`) que una compilación ya cargada anteriormente para esa versión de la app.

</details>

### Tema 3: Versionado compartido · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Centralizar la versión del módulo compartido en un único archivo `version.properties` consumido por los builds de Android e iOS.
- Leer dinámicamente `sharedVersion` desde `shared/build.gradle.kts` para eliminar versiones duplicadas y desincronizadas.
- Trazar con exactitud qué versión del núcleo KMP corre en cada release de Android e iOS ante un incidente en producción.

**Problema real:** Soporte reporta un error de cálculo en iOS `2.3.0`, pero en Android `2.3.0` el fallo no se reproduce. Tras revisar los repositorios, el equipo descubre que cada app declaraba a mano su propia versión de `shared` y que iOS seguía compilando contra una copia antigua del núcleo compartido sin que ningún archivo central lo evidenciara.

**Modelo mental:** Un archivo único de versión (`version.properties`) actúa como la fuente única de verdad (*single source of truth*) para el artefacto compartido. Tanto Gradle en Android como el pipeline que genera el framework de iOS leen ese mismo valor, garantizando trazabilidad inequívoca entre la versión reportada por la app y el código de `commonMain` empaquetado dentro.

#### Conceptos clave
- **Trazabilidad de artefacto:** Capacidad de relacionar un crash o reporte de producción en Android o iOS con el commit y la versión exacta de `shared` compilada en ese binario.
- **Versionado semántico (`MAJOR.MINOR.PATCH`):** Convención numérica (como `2.3.1`) que comunica si un cambio en `shared` corrige errores, añade funcionalidad compatible o rompe contratos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
Archivo de versión compartido → leído por el pipeline de build de Android y de iOS
Evita: "¿qué versión del módulo compartido corre esta versión específica de cada app?"
```

```properties
# version.properties (leído por ambos pipelines de build)
sharedVersion=2.3.1
```

```bash
./gradlew :shared:allTests
```

```kotlin
// shared/build.gradle.kts
val sharedVersion = file("../version.properties").readLines()
    .first { it.startsWith("sharedVersion=") }.substringAfter("=")
version = sharedVersion
```

**Trampa común:** Dejar espacios en blanco al final de `sharedVersion=2.3.1 ` en `version.properties` y no aplicar `.trim()` al leerlo en Gradle, o mantener todavía una cadena de versión hardcodeada en el `Info.plist` de iOS o en el `build.gradle.kts` de `androidApp` que ignora el archivo central.

#### Ejercicio verificable 3
Si actualizas `version.properties` de `sharedVersion=2.3.1` a `sharedVersion=2.4.0`, ¿en qué archivo de Gradle se refleja automáticamente ese cambio según la configuración anterior y qué pregunta operativa resuelve?

**Respuesta esperada:** Se refleja automáticamente en `shared/build.gradle.kts` al asignar `version = sharedVersion`, lo que alimenta a los builds de Android e iOS desde una sola fuente y responde con certeza a qué versión exacta del módulo compartido corre cada versión de ambas apps.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Pipeline Gradle multiplataforma en CI**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **CI/CD para KMP** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un flujo de corrutina compartido expone un `Flow` sin adaptarlo al ciclo de vida o concurrencia segura al cruzar la frontera hacia Swift/iOS.

#### Procedimiento recomendado antes de programar (CI/CD para KMP)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **CI/CD para KMP** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **CI/CD para KMP** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **CI/CD para KMP** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **CI/CD para KMP** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **CI/CD para KMP** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **CI/CD para KMP** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/kotlin-multiplatform/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/kotlin-multiplatform/8).
