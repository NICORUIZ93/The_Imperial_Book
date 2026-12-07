# Módulo 10: Proyecto integrador — app KMP completa

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto integrador — app KMP completa**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Arquitectura del proyecto integrador**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto integrador — app KMP completa**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin Multiplatform (KMP) comparte lógica de negocio, dominio, red y persistencia en `commonMain` compilando nativamente hacia JVM/Android y LLVM/iOS (sin puentes JS ni emulación de UI). Las dependencias específicas de plataforma se aíslan tras interfaces o mecanismos `expect`/`actual`, preservando UI 100% nativa en cada sistema. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto integrador — app KMP completa**.

**Ficha conceptual (las 5 preguntas clave para Proyecto integrador — app KMP completa):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto integrador — app KMP completa** dentro de `kotlin-multiplatform`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto integrador — app KMP completa** en proyectos de kotlin multiplatform. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin-multiplatform`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto integrador — app KMP completa** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto integrador — app KMP completa**. |


### Tema 1: Arquitectura del proyecto integrador · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Estructurar el proyecto integrador KMP separando `dominio/` y `data/` en `commonMain`, pruebas con fakes en `commonTest`, y capas de presentación en `androidApp` e `iosApp`.
- Delimitar con precisión qué responsabilidades pertenecen al núcleo compartido y cuáles deben permanecer en las apps nativas.
- Verificar que la arquitectura completa compila y pasa sus pruebas comunes con `./gradlew :shared:allTests`.

**Problema real:** En una app KMP que crece sin fronteras claras, un desarrollador coloca referencias de `android.content.Context` o tipos de `UIKit` dentro de `dominio/`, o duplica reglas de validación dentro de los ViewModels de SwiftUI y Compose. A los pocos meses, un cambio menor en las tareas exige tocar tres módulos distintos y rompe la compilación de iOS.

**Modelo mental:** La arquitectura del proyecto integrador sigue una separación en capas concéntricas: `dominio/` contiene modelos y casos de uso puros sin dependencias de plataforma; `data/` implementa los repositorios combinando Ktor y SQLDelight; `commonTest/` valida esas reglas con fakes; y `androidApp` / `iosApp` son capas finas de UI que consumen `shared` sin reimplementar lógica de negocio.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    Dominio[dominio: modelos y casos de uso] --> Repo[data: TareaRepositoryImpl]
    Repo --> CT[commonTest: fakes]
    Repo --> Android[androidApp: solo UI]
    Repo --> IOS[iosApp: solo UI]
```

1. **Centro puro en `dominio/`:** Aquí viven las entidades, interfaces de repositorio y casos de uso sin ninguna dependencia de red, base de datos ni plataforma, de modo que toda regla de negocio se escribe una sola vez.
2. **Implementación en `data/` y pruebas rápidas en `commonTest`:** `TareaRepositoryImpl` implementa los contratos del dominio combinando Ktor y SQLDelight, mientras `commonTest` inyecta *fakes* en memoria contra esos mismos contratos.
3. **Presentación delgada por plataforma:** Tanto `androidApp` como `iosApp` consumen el repositorio/casos de uso compartidos y se enfocan exclusivamente en renderizado nativo, navegación e interacción del usuario.

#### Conceptos clave
- **Capa `dominio/`:** Paquete en `commonMain` que agrupa entidades de negocio, interfaces de repositorio y casos de uso independientes de red, base de datos o UI.
- **Capa `data/`:** Implementación concreta de los contratos del dominio en `commonMain` (como `TareaRepositoryImpl`) que coordina Ktor y SQLDelight.
- **Capa de presentación nativa (`androidApp` / `iosApp`):** Módulos específicos de plataforma encargados únicamente del renderizado, navegación y ciclo de vida visual, delegando las reglas al módulo `shared`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
shared/src/
  commonMain/kotlin/
    dominio/        ← modelos + casos de uso (módulo 4)
    data/           ← TareaRepositoryImpl (Ktor + SQLDelight, módulos 5-6)
  commonTest/        ← tests con fakes (módulo 9)
androidApp/           ← UI Compose o Jetpack Compose nativo
iosApp/                ← UI SwiftUI consumiendo Shared.framework (módulo 8)
```

```text
shared/src/
  commonMain/kotlin/
    dominio/        <- modelos + casos de uso (Módulo 4)
    data/           <- TareaRepositoryImpl (Ktor + SQLDelight, Módulos 5-6)
  commonTest/        <- tests con fakes (Módulo 9)
androidApp/           <- UI Compose o Jetpack Compose nativo
iosApp/                <- UI SwiftUI consumiendo Shared.framework (Módulo 8)
```

```bash
./gradlew :shared:allTests
```

> **Trampa común:** Permitir que los DTOs de red (`TareaDTO`) o las entidades generadas por SQLDelight se filtren directamente hacia `androidApp` e `iosApp`. Eso acopla las pantallas a la estructura del backend y de la base de datos local; expón siempre los modelos de `dominio/`.

#### Ejercicio verificable 1
En la estructura de carpetas del proyecto integrador, ¿en qué source set y paquete debe vivir `TareaRepositoryImpl` y por qué no debe colocarse dentro de `androidApp` ni de `iosApp`?

**Respuesta esperada:** Debe vivir en `shared/src/commonMain/kotlin/data/` porque coordina Ktor y SQLDelight (ambos multiplataforma) para implementar `TareaRepository`; colocarlo en `androidApp` o `iosApp` obligaría a duplicar la lógica de red y caché local en dos lenguajes distintos.

</details>

### Tema 2: Sincronización de datos remotos con caché local · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Implementar `TareaRepositoryImpl` combinando peticiones remotas con Ktor (`HttpClient`) y persistencia local con SQLDelight (`Database`).
- Garantizar atomicidad al persistir lotes de tareas mediante `db.tareaQueries.transaction { ... }`.
- Proveer degradación elegante *offline* devolviendo los datos de SQLDelight cuando la llamada HTTP falla.

**Problema real:** Un repartidor abre la lista de entregas dentro de un sótano sin cobertura móvil. Si el repositorio intenta llamar a `/tareas` sin fallback a caché local (o persiste registros uno por uno fuera de una transacción y la app se cierra a mitad del guardado), el usuario ve una pantalla de error vacía o una lista parcialmente corrupta.

**Modelo mental:** La base de datos local SQLDelight actúa como la fuente única de lectura para la UI (*single source of truth* local): cuando hay red, el repositorio descarga los datos remotos con Ktor, los actualiza atómicamente dentro de una transacción y luego lee el resultado consolidado desde SQLDelight; cuando la red falla, captura la excepción y lee directamente la última instantánea válida almacenada en caché.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    Llamada[obtenerTodas] --> Red{Petición a api.get funciona?}
    Red -->|Sí| Guardar[Guardar remotas en SQLDelight]
    Guardar --> Leer[Leer selectTodas desde cache]
    Red -->|No, excepción| Leer
```

1. **Intento de sincronización remota:** Al llamar a `obtenerTodas()`, el repositorio intenta consultar `api.get` mediante Ktor para traer los datos más recientes del servidor.
2. **Escritura atómica en caché local:** Si la red responde correctamente, los DTOs se mapean y guardan en bloque dentro de una `transaction { ... }` de SQLDelight para no dejar la base de datos a medias si la app se cierra.
3. **Lectura única con *fallback* offline:** Tanto tras actualizar la caché como cuando la petición lanza una excepción de red, el método devuelve siempre `selectTodas()` desde SQLDelight, garantizando que la pantalla muestre los últimos datos válidos incluso sin cobertura.

#### Conceptos clave
- **Transacción SQLDelight (`transaction { ... }`):** Bloque atómico que agrupa múltiples escrituras en SQLite para que se apliquen todas juntas o ninguna, acelerando además la inserción masiva.
- **Fallback offline:** Estrategia de resiliencia que, ante un fallo de red o timeout, sirve los datos previamente persistidos en caché local en lugar de bloquear al usuario.
- **DTO (`TareaDTO`):** Objeto de transferencia de datos que representa el esquema JSON de la API remota y se mapea antes de guardarse o exponerse al dominio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
class TareaRepositoryImpl(
    private val api: HttpClient,
    private val db: Database,
) : TareaRepository {
    override suspend fun obtenerTodas(): List<Tarea> = try {
        val remotas = api.get("/tareas").body<List<TareaDTO>>()
        db.tareaQueries.transaction { remotas.forEach { guardarLocal(it) } }
        db.tareaQueries.selectTodas().executeAsList()
    } catch (e: Exception) {
        db.tareaQueries.selectTodas().executeAsList() // fallback offline a la caché local
    }
}
```

```kotlin
class TareaRepositoryImpl(
    private val api: HttpClient,
    private val db: Database,
) : TareaRepository {
    override suspend fun obtenerTodas(): List<Tarea> = try {
        val remotas = api.get("/tareas").body<List<TareaDTO>>()
        db.tareaQueries.transaction { remotas.forEach { guardarLocal(it) } }
        db.tareaQueries.selectTodas().executeAsList()
    } catch (e: Exception) {
        db.tareaQueries.selectTodas().executeAsList() // fallback offline a la caché local
    }
}
```

```bash
./gradlew :shared:allTests
```

> **Trampa común:** Atrapar `catch (e: Exception)` sin relanzar `CancellationException`. En Kotlin Coroutines, tragarse `CancellationException` impide que la coroutine se cancele cuando el usuario abandona la pantalla y ejecuta innecesariamente una consulta a disco; en producción, verifica `if (e is CancellationException) throw e` antes de hacer fallback.

#### Ejercicio verificable 2
En `TareaRepositoryImpl.obtenerTodas()`, ¿por qué incluso en el camino exitoso (`api.get` responde bien) el método devuelve `db.tareaQueries.selectTodas().executeAsList()` en lugar de retornar directamente la lista `remotas`?

**Respuesta esperada:** Para que SQLDelight sea la fuente única de verdad (*single source of truth*) con el orden, filtrado y mapeo al modelo de dominio `Tarea` consistentes tanto en modo online como en modo offline.

</details>

### Tema 3: Cierre del track — la promesa realista de KMP · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Auditar el proyecto integrador completo distinguiendo qué capas conviene compartir siempre (dominio, networking, persistencia) y cuáles admiten decisión por equipo.
- Evaluar el trade-off entre mantener UI nativa en Android/iOS (Jetpack Compose + SwiftUI) o adoptar Compose Multiplatform para compartir también pantallas.
- Documentar una decisión de arquitectura basada en evidencia y no en la premisa irreal de compartir el 100 % del código.

**Problema real:** Un equipo adopta KMP con la meta rígida de "compartir el 100 % de la app", forzando abstracciones frágiles para gestos nativos, navegación o widgets del sistema operativo. El costo de mantener esos puentes termina superando el tiempo ahorrado, cuando compartir el núcleo (dominio, red y persistencia) ya eliminaba la duplicación más propensa a bugs.

**Modelo mental:** La fortaleza de Kotlin Multiplatform es la compartición incremental y pragmática: compartir lógica de negocio, networking y persistencia elimina redundancia pura y divergencias entre plataformas; la capa de UI es una palanca opcional donde cada equipo elige entre máxima fidelidad nativa (Android/iOS) o máxima velocidad de entrega compartida (Compose Multiplatform).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    Shared[commonMain: dominio + networking + persistencia] --> A[androidApp nativo]
    Shared --> I[iosApp nativo]
    Shared -.opcional.-> CMP[Compose Multiplatform compartido]
```

1. **Núcleo compartido de alto retorno:** `commonMain` agrupa dominio, networking y persistencia porque duplicar validaciones, DTOs y caché entre Kotlin y Swift genera redundancia pura y bugs divergentes.
2. **Presentación nativa donde aporta fidelidad:** `androidApp` e `iosApp` pueden conservar UI nativa (Jetpack Compose y SwiftUI) para respetar al máximo gestos, navegación y guías de cada sistema operativo.
3. **UI compartida como decisión opcional:** Si el equipo prioriza velocidad de entrega sobre personalización extrema por plataforma, puede activar Compose Multiplatform sobre el mismo núcleo sin reescribir la capa de datos.

#### Conceptos clave
- **Compartición incremental:** Capacidad de adoptar KMP empezando por un módulo de dominio/datos sin reescribir la UI existente de Android o iOS.
- **Redundancia pura:** Código idéntico en reglas de negocio, serialización o caché que, si se escribe dos veces (Kotlin y Swift), duplica esfuerzo y genera bugs divergentes.
- **Trade-off fidelidad vs. velocidad:** Decisión arquitectónica explícita entre UI nativa por plataforma (fidelidad total a guías de Apple/Google) y Compose Multiplatform (un único árbol de UI para ambas).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
Compartido (redundancia pura si se duplicara): lógica de negocio, networking, persistencia
Decisión de arquitectura del equipo: UI nativa (fidelidad) vs Compose Multiplatform (velocidad compartida)
```

```text
Compartido (redundancia pura si se duplicara): lógica de negocio, networking, persistencia
Decisión de arquitectura del equipo: UI nativa (fidelidad) vs Compose Multiplatform (velocidad compartida)
```

```bash
./gradlew :shared:allTests
```

**Trampa común:** Tratar la elección entre UI nativa y Compose Multiplatform como un dogma binario para toda la aplicación. Muchas apps en producción comparten el núcleo KMP en toda la app y usan UI nativa en pantallas críticas de plataforma (mapas, cámara, pagos) mientras adoptan Compose Multiplatform en flujos de formularios o listados internos.

#### Ejercicio verificable 3
Según la auditoría del proyecto integrador, ¿qué tres capas representan redundancia pura si se duplican entre Android e iOS, y qué criterio guía la decisión sobre la capa de UI?

**Respuesta esperada:** Las tres capas que representan redundancia pura son lógica de negocio (dominio), networking y persistencia; la capa de UI se decide según el trade-off del equipo entre fidelidad nativa (Jetpack Compose / SwiftUI) y velocidad de desarrollo compartida (Compose Multiplatform).

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Arquitectura del proyecto integrador**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto integrador — app KMP completa** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un flujo de corrutina compartido expone un `Flow` sin adaptarlo al ciclo de vida o concurrencia segura al cruzar la frontera hacia Swift/iOS.

#### Procedimiento recomendado antes de programar (Proyecto integrador — app KMP completa)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto integrador — app KMP completa** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto integrador — app KMP completa** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto integrador — app KMP completa** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto integrador — app KMP completa** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin Multiplatform (KMP), la lógica de dominio, red (`Ktor`) y estado viven en `commonMain`, mientras que las APIs específicas de plataforma se abstraen con `expect`/`actual` o interfaces inyectadas.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que `commonTest` pase de forma independiente y que las implementaciones Android/iOS respeten el mismo contrato.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto integrador — app KMP completa** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto integrador — app KMP completa** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/kotlin-multiplatform/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **kotlin-multiplatform**.
