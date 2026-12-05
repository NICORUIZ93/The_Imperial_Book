# Módulo 5: Gradle Kotlin DSL, CLI real y `kotlinx.serialization`

> **Tu punto de partida real:** Ya dominas el lenguaje Kotlin puro en archivos sueltos con `kotlinc`. Ahora das el salto a proyectos reales multi-archivo construidos con **Gradle Kotlin DSL (`build.gradle.kts`)**, gestión centralizada de dependencias (`libs.versions.toml`) y serialización JSON segura sin reflexión mediante **`kotlinx.serialization`**.

> **De dónde venimos:** En el [Módulo 4: Genéricos y Result](/curso/kotlin/4) cerraste *Librería genérica segura en tipos con varianza out/in, reified y manejo explícito de errores*. Ahora abres `~/labs/kotlin/m5` dentro del proyecto **Núcleo de reglas en Kotlin** para dar el siguiente paso lógico: **Gradle Kotlin DSL, CLI real y kotlinx.serialization**.

## Aprende construyendo

### Tema 1: Estructura de un proyecto Gradle con `build.gradle.kts` y version catalogs · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- organizar un proyecto Kotlin limpio con Gradle Wrapper (`./gradlew`), `settings.gradle.kts` y `build.gradle.kts`;
- centralizar versiones de plugins y librerías en `gradle/libs.versions.toml` (**Version Catalog**);
- compilar, ejecutar aplicaciones CLI (`./gradlew run`) y correr suites de pruebas (`./gradlew test`).

> **Antes de seguir:** Nunca compiles proyectos reales invocando `kotlinc` a mano con decenas de `.jar`. En el ecosistema Kotlin profesional, **Gradle con scripts en Kotlin (`.kts`)** gestiona compilación, librerías, tests, empaquetado y módulos compartidos de forma reproducible.

> **Problema real:** Un repositorio tiene 5 subproyectos y en cada `build.gradle.kts` alguien escribió una versión distinta de `kotlinx-coroutines` (`1.7.3`, `1.8.0`, `1.8.1`), generando conflictos ocultos de versiones en runtime y errores al compilar en la máquina de un compañero que instaló otro Gradle global.

> **Modelo mental:** El **Gradle Wrapper (`./gradlew`)** garantiza que todos en el equipo y en CI ejecuten **exactamente la misma versión de Gradle** aunque no la tengan instalada en su sistema. **`settings.gradle.kts`** declara qué módulos forman el proyecto; **`gradle/libs.versions.toml`** actúa como el catálogo maestro único de versiones (Version Catalog); y **`build.gradle.kts`** es código Kotlin tipado con autocompletado del IDE que conecta plugins, toolchain JVM (`jvmToolchain(21)`) y dependencias (`libs.kotlinx.serialization.json`).

#### Cómo funciona

```mermaid
flowchart LR
  Wrap["./gradlew (Wrapper reproducible)"] --> Settings["settings.gradle.kts (nombre + módulos)"]
  Wrap --> Cat["gradle/libs.versions.toml (Version Catalog)"]
  Cat --> Build["build.gradle.kts (plugins, jvmToolchain, dependencies)"]
  Build --> Tasks["./gradlew run / ./gradlew test"]
```

1. **Gradle Wrapper obligatorio:** Usa siempre `./gradlew` en terminal (nunca `gradle` global), versionando `gradlew`, `gradlew.bat` y `gradle/wrapper/` en Git.
2. **JVM Toolchain (`kotlin { jvmToolchain(21) }`):** Fija qué versión exacta de Java genera tu proyecto sin depender de cuál JDK tiene activo el usuario por defecto.
3. **Version Catalog (`libs.versions.toml`):** Define `[versions]`, `[libraries]` y `[plugins]` en un único archivo TOML consumido con seguridad de tipos en todos los `build.gradle.kts` (`implementation(libs.coroutines.core)`).

#### Glosario del tema
- **Gradle Kotlin DSL (`build.gradle.kts`):** Lenguaje de configuración de Gradle escrito en Kotlin tipado estáticamente en lugar de Groovy dinámico.
- **Version Catalog (`libs.versions.toml`):** Archivo estándar de Gradle que centraliza versiones, alias de librerías y plugins para compartirlos limpiamente entre módulos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m5` · Archivo/entorno `build.gradle.kts` · Estado previo: arrancas limpio en `~/labs/kotlin/m5` tras completar la preparación inicial del capítulo · Ejecución: `rootProject.name = "mi-cli-kotlin"`.

Genera la estructura estándar completa de un proyecto CLI Kotlin puro en `/tmp/mi-cli-kotlin` (sin depender de plantillas pesadas) verificando cada archivo clave:

```bash
mkdir -p /tmp/mi-cli-kotlin/gradle /tmp/mi-cli-kotlin/src/main/kotlin /tmp/mi-cli-kotlin/src/test/kotlin
cat << 'EOF' > /tmp/mi-cli-kotlin/settings.gradle.kts
rootProject.name = "mi-cli-kotlin"
EOF
cat << 'EOF' > /tmp/mi-cli-kotlin/gradle/libs.versions.toml
[versions]
kotlin = "2.1.0"
serialization = "1.7.3"

[libraries]
kotlinx-serialization-json = { module = "org.jetbrains.kotlinx:kotlinx-serialization-json", version.ref = "serialization" }

[plugins]
kotlin-jvm = { id = "org.jetbrains.kotlin.plugin.jvm", version.ref = "kotlin" }
kotlin-serialization = { id = "org.jetbrains.kotlin.plugin.serialization", version.ref = "kotlin" }
EOF
cat << 'EOF' > /tmp/mi-cli-kotlin/build.gradle.kts
plugins {
    alias(libs.plugins.kotlin.jvm)
    alias(libs.plugins.kotlin.serialization)
    application
}

repositories {
    mavenCentral()
}

dependencies {
    implementation(libs.kotlinx.serialization.json)
    testImplementation(kotlin("test"))
}

kotlin {
    jvmToolchain(21)
}

application {
    mainClass.set("MainKt")
}
EOF
ls -la /tmp/mi-cli-kotlin /tmp/mi-cli-kotlin/gradle
rm -rf /tmp/mi-cli-kotlin
```

> **Salida esperada:** Muestra la estructura limpia lista para Gradle Kotlin DSL con `settings.gradle.kts`, `build.gradle.kts` y `gradle/libs.versions.toml`. Si ejecutas `gradle wrapper` (una sola vez al crear el repo), quedan generados `gradlew` y `gradle/wrapper/` para correr `./gradlew run` y `./gradlew test`.

> **Trampa común:** Olvidar incluir `mavenCentral()` en `repositories { ... }` o escribir `alias(libs.plugins.kotlin.jvm)` sin definir la sección `[plugins]` correcta en `libs.versions.toml`: Gradle fallará al instante indicando que no encuentra los artefactos o el alias.

> **Si algo falla:**
> - **Errores de `JAVA_HOME` incompatible con tu versión de Gradle:** Verifica qué Java tienes con `java -version` y asegúrate de usar Gradle 8.5+ si tu proyecto apunta a `jvmToolchain(21)`.
> - **Tu `main` vive dentro de `package com.floci.cli`:** Actualiza `mainClass.set("com.floci.cli.MainKt")` (la clase generada por `Main.kt` siempre lleva sufijo `Kt`).

> **Dudas frecuentes:**
> - *¿Puedo inicializar un proyecto Gradle Kotlin nuevo desde cero sin escribir todo a mano?* Sí: crea una carpeta vacía y ejecuta `gradle init --type kotlin-application --dsl kotlin`, y luego limpia o adapta las dependencias a `libs.versions.toml`.

#### Ejercicio verificable 1
En un proyecto Gradle moderno, ¿en qué archivo estándar bajo la carpeta `gradle/` centralizas las versiones de librerías y plugins para referenciarlos de forma tipada como `libs.plugins.kotlin.jvm`?

**Respuesta esperada:** libs.versions.toml|gradle/libs.versions.toml
</details>

### Tema 2: Serialización multiplataforma sin reflexión con `kotlinx.serialization` · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué **`kotlinx.serialization`** supera a librerías Java basadas en reflexión como Gson o Jackson clásico en Kotlin;
- marcar clases con **`@Serializable`** para generar serializadores estáticos en tiempo de compilación;
- configurar una instancia `Json { ... }` segura con **`ignoreUnknownKeys`**, valores por defecto y nombres JSON distintos (`@SerialName`).

> **Antes de seguir:** Librerías antiguas de Java como Gson inspeccionan clases por reflexión saltándose constructores de Kotlin: si falta un campo en el JSON recibido, Gson puede inyectar `null` **dentro de una propiedad `val nombre: String` no anulable**, rompiendo el null safety de Kotlin en runtime!

> **Problema real:** Consumes una API JSON externa. El backend agrega un nuevo campo `"timestamp_v2"` en la respuesta y tu parser explota porque no esperaba esa clave desconocida; o te llega un JSON sin un campo opcional y Gson deja un `null` silencioso dentro de un `String` no anulable provocando un `NullPointerException` inexplicable más adelante.

> **Modelo mental:** En lugar de espiar tus objetos con reflexión lenta a ciegas, el plugin de compilación de **`kotlinx.serialization`** lee tus clases `@Serializable` **al compilar** y genera un código adaptador específico que conoce exactamente tus propiedades no anulables, tus valores por defecto (`val activo: Boolean = true`) y tus reglas de `Json { ignoreUnknownKeys = true }`. Además funciona idéntico en JVM, Native, JS y Wasm sin depender de `java.lang.reflect`.

#### Cómo funciona

```mermaid
flowchart LR
  Data["@Serializable data class Usuario(val id: Int, @SerialName('full_name') val nombre: String, val activo: Boolean = true)"] -->|"Plugin en compilación"| Gen["Serializador estático generado (sin reflexión)"]
  Gen -->|"Json { ignoreUnknownKeys = true }"| Parse["encodeToString / decodeFromString seguros"]
```

1. **Anotación `@Serializable`:** Obliga al plugin del compilador a generar el `KSerializer` estático de la clase; si olvidaste un tipo no serializable adentro, falla al compilar en vez de en producción.
2. **Evolución segura (`ignoreUnknownKeys = true`):** Permite que el backend agregue campos nuevos al JSON sin romper clientes existentes.
3. **Respeto total al Null Safety y Defaults:** Si el JSON omite `activo`, usa el valor por defecto `true` de Kotlin; si el JSON omite un campo obligatorio sin default y no anulable, falla inmediatamente en la frontera de deserialización con `MissingFieldException` claro en lugar de propagar `null` corrupto.

#### Glosario del tema
- **`kotlinx.serialization`:** Biblioteca oficial multiplataforma de Kotlin que genera código de serialización/deserialización (JSON, Protobuf, CBOR) en tiempo de compilación sin usar reflexión.
- **`@SerialName`:** Anotación que mapea el nombre de una propiedad camelCase de Kotlin (por ejemplo `createdAt`) a un nombre distinto en el JSON (`created_at`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m5` · Archivo/entorno `build.gradle.kts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kotlin/m5` · Ejecución: `kotlinc build.gradle.kts -include-runtime -d app.jar && java -jar app.jar`.

Observa cómo se define un contrato JSON completo con `@Serializable`, `@SerialName`, defaults y configuración `Json` tolerante a campos extra en Kotlin puro:

```kotlin
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

@Serializable
data class ConfigServicio(
    val nombre: String,
    @SerialName("max_reintentos")
    val maxReintentos: Int = 3,
    val etiquetas: List<String> = emptyList()
)

val jsonConfig = Json {
    ignoreUnknownKeys = true
    prettyPrint = true
    encodeDefaults = true
}

fun main() {
    val crudo = """{"nombre":"pagos-api","campo_nuevo_backend":true}"""
    val cfg = jsonConfig.decodeFromString<ConfigServicio>(crudo)
    println("Decodificado: $cfg")
    println(jsonConfig.encodeToString(cfg))
}
```

> **Salida esperada:** `decodeFromString` ignora `campo_nuevo_backend` sin fallar gracias a `ignoreUnknownKeys = true`, aplica los defaults `maxReintentos = 3` y `etiquetas = []`, y `encodeToString` imprime el JSON formateado usando `"max_reintentos"`.

> **Trampa común:** Instanciar `Json { ... }` nuevo dentro de un bucle o en cada petición HTTP: construir la instancia `Json` tiene cierto costo inicial; créala **una sola vez** como `val` compartida (`object AppJson { val json = Json { ... } }`) y reutilízala en toda la aplicación.

> **Si algo falla:**
> - **`Serializer for class 'ConfigServicio' is not found`:** Olvidaste activar el plugin `kotlin("plugin.serialization")` en `build.gradle.kts` o te faltó la anotación `@Serializable` sobre la clase (o sobre alguna clase anidada dentro de ella).
> - **`Unknown key '...'` al decodificar JSON de un tercero:** No activaste `ignoreUnknownKeys = true` en tu instancia `Json { ... }`.

> **Dudas frecuentes:**
> - *¿Por qué `encodeDefaults = true` es útil al enviar datos a otro servicio?* Por defecto `kotlinx.serialization` omite del JSON los campos cuyo valor coincide con su valor por defecto en Kotlin para ahorrar bytes; activar `encodeDefaults = true` garantiza que el JSON saliente incluya siempre todos los campos explícitos.

#### Ejercicio verificable 2
¿Qué propiedad dentro de `Json { ... }` de `kotlinx.serialization` debes poner en `true` para evitar que tu parser falle cuando una API externa añade un campo nuevo inesperado al JSON?

**Respuesta esperada:** ignoreUnknownKeys
</details>

### Tema 3: Modelos polimórficos JSON (`@Serializable sealed`) e `ignoreUnknownKeys` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- serializar y deserializar jerarquías polimórficas con **`@Serializable sealed interface`** sin configurar registros manuales de tipos;
- personalizar la clave discriminadora (`classDiscriminator`) y los nombres de variantes (`@SerialName`);
- diseñar contratos JSON resilientes combinando polimorfismo sellado con `ignoreUnknownKeys`.

> **Antes de seguir:** Las APIs reales de eventos, webhooks o mensajes de cola rara vez tienen un único formato plano: envían eventos heterogéneos con un campo discriminador (`"tipo": "pago_creado"`, `"tipo": "reembolso"`), cada uno con campos propios distintos.

> **Problema real:** Recibes un array JSON mezclando tres tipos distintos de eventos en la misma lista. Si intentas decodificarlos en una sola `data class` gigante llena de `String?` y `Double?` opcionales, terminas llenando todo el código de `?.` y validaciones frágiles.

> **Modelo mental:** Cuando anotas una **`sealed interface`** y cada uno de sus subtipos con **`@Serializable`**, el compilador conoce la lista cerrada completa de variantes y genera automáticamente el router polimórfico: al ver el campo discriminador (por defecto `"type"`, configurable con `classDiscriminator = "evento"`), `kotlinx.serialization` instancia directamente la `data class` exacta que corresponde y tú procesas la lista resultante con un `when` 100 % exhaustivo.

#### Cómo funciona

```mermaid
flowchart LR
  Raw["JSON: {'evento':'creada', 'id':'10'}"] -->|"Json { classDiscriminator = 'evento' }"| Router["Deserializador @Serializable sealed OrdenEvento"]
  Router -->|"@SerialName('creada')"| C["OrdenEvento.Creada(id='10')"]
  Router -->|"@SerialName('cancelada')"| X["OrdenEvento.Cancelada(motivo)"]
```

1. **Polimorfismo cerrado automático:** Con `sealed interface` o `sealed class` no necesitas registrar módulos `SerializersModule` manuales: el compilador ve todos los subtipos en el mismo módulo.
2. **Discriminador limpio (`@SerialName`):** Sin `@SerialName`, `kotlinx.serialization` usa el nombre cualificado completo de la clase Kotlin (frágil si refactorizas paquetes). Coloca siempre `@SerialName("nombre_estable")` en cada subtipo y define `classDiscriminator = "tipo"` en tu instancia `Json`.
3. **Integración completa en CLI:** Puedes construir herramientas CLI reales que lean archivos JSON polimórficos por `stdin` o disco, los validen en modelos `sealed` y emitan reportes tipados.

#### Glosario del tema
- **Class discriminator:** Nombre de la propiedad JSON (por defecto `"type"`) que indica qué variante concreta de una jerarquía polimórfica representa un objeto JSON.
- **Polimorfismo cerrado (`@Serializable sealed`):** Serialización polimórfica en la que todos los subtipos posibles se conocen en compilación mediante una jerarquía `sealed`, evitando registros dinámicos manuales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m5` · Archivo/entorno `settings.gradle.kts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kotlin/m5` · Ejecución: `kotlinc settings.gradle.kts -include-runtime -d app.jar && java -jar app.jar`.

Implementa un parser polimórfico de eventos de webhook con `classDiscriminator = "evento"`, `@SerialName` estables en cada variante y un `when` exhaustivo para procesarlos:

```kotlin
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
sealed interface WebhookEvento {
    @Serializable
    @SerialName("pago_aprobado")
    data class PagoAprobado(val ordenId: String, val centavos: Long) : WebhookEvento

    @Serializable
    @SerialName("reembolso")
    data class Reembolso(val ordenId: String, val motivo: String) : WebhookEvento
}

val jsonEventos = Json {
    classDiscriminator = "evento"
    ignoreUnknownKeys = true
}

fun procesar(eventos: List<WebhookEvento>) {
    for (ev in eventos) {
        val resumen = when (ev) {
            is WebhookEvento.PagoAprobado -> "Cobrado ${ev.centavos}c en ${ev.ordenId}"
            is WebhookEvento.Reembolso -> "Devuelto ${ev.ordenId} (${ev.motivo})"
        }
        println(resumen)
    }
}

fun main() {
    val payload = """
        [
          {"evento":"pago_aprobado","ordenId":"ORD-1","centavos":2500,"extra":"ignorar"},
          {"evento":"reembolso","ordenId":"ORD-2","motivo":"Duplicado"}
        ]
    """.trimIndent()
    val lista = jsonEventos.decodeFromString<List<WebhookEvento>>(payload)
    procesar(lista)
}
```

> **Salida esperada:** Decodifica ambos objetos JSON directamente en sus clases Kotlin concretas ignorando `"extra"`, e imprime `Cobrado 2500c en ORD-1` seguido de `Devuelto ORD-2 (Duplicado)`.

> **Trampa común:** Olvidar poner `@SerialName("pago_aprobado")` en un subtipo y luego mover la clase de paquete o renombrarla: si dependías del nombre de clase por defecto, el JSON de producción o archivos antiguos dejarán de deserializarse inmediatamente.

> **Si algo falla:**
> - **`Polymorphic serializer was not found for missing class discriminator 'evento'`:** El objeto JSON recibido no trajo la clave `"evento"`, o escribiste un nombre distinto en `classDiscriminator`.
> - **El objeto JSON sí trae una propiedad normal llamada igual que el discriminador en una `data class`:** No repitas el nombre del discriminador (`evento`) como propiedad dentro del constructor de la `data class` hija; déjalo reservado para el enrutamiento polimórfico.

> **Dudas frecuentes:**
> - *¿Qué pasa si recibo un valor desconocido en `"evento"` que mi app vieja aún no conoce?* Por defecto lanza `SerializationException`; si necesitas tolerar variantes desconocidas en el futuro, define un subtipo `Fallback` o deserializador personalizado con `JsonContentPolymorphicSerializer`.

#### Ejercicio verificable 3
Si tus objetos JSON identifican la variante mediante `"kind": "email"` en vez de `"type": "email"`, ¿qué propiedad de configuración ajustas en `Json { ... }` para que `kotlinx.serialization` lea `"kind"`?

**Respuesta esperada:** classDiscriminator
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra este módulo diseñando tu proyecto CLI completo en Gradle Kotlin DSL:
1. Estructura `settings.gradle.kts`, `gradle/libs.versions.toml` y `build.gradle.kts` habilitando `kotlin.jvm`, `kotlin.serialization` y `application`.
2. Modela una `sealed interface ComandoCli` con al menos dos subtipos `@Serializable` identificados por `@SerialName` y configurados con `ignoreUnknownKeys = true`.
3. Decodifica un arreglo JSON de comandos y procésalos en `main()` usando un `when` exhaustivo sin rama `else`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Proyecto CLI/JVM en Gradle Kotlin DSL con parser JSON polimórfico tolerante a evolución de esquema* en `~/labs/kotlin/m5`. En el [Módulo 6: Coroutines y concurrencia](/curso/kotlin/6) tomarás exactamente esta base para construir **Concurrencia estructurada: Coroutines, Dispatchers y Mutex**.
