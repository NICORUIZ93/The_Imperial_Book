# Módulo 2: Modelado seguro: `sealed` hierarchies, interfaces y extensiones

> **Tu punto de partida real:** Ya modelas datos limpios con `data class`. Ahora aprovechas el verdadero superpoder de Kotlin para arquitectura limpia: interfaces con implementación por defecto, delegación sin boilerplate (`by`), jerarquías cerradas `sealed` verificadas por el compilador y funciones de extensión.

> **De dónde venimos:** En el [Módulo 1: POO y data classes](/curso/kotlin/1) cerraste *Modelo de dominio en consola con data classes inmutables, enums y singletons object*. Ahora abres `~/labs/kotlin/m2` dentro del proyecto **Núcleo de reglas en Kotlin** para dar el siguiente paso lógico: **Modelado seguro: sealed hierarchies, interfaces y extensiones**.

## Aprende construyendo

### Tema 1: Interfaces, delegación con `by` y composición sobre herencia · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diseñar contratos flexibles mediante **interfaces** (incluyendo métodos con implementación por defecto);
- preferir **composición** sobre herencia de clases profundas usando la palabra clave **`by`**;
- evitar clases base gigantes e incompatibilidades de herencia múltiple.

> **Antes de seguir:** En Kotlin las clases solo pueden heredar de una superclase (y deben marcarse explícitamente `open`), pero pueden implementar **múltiples interfaces** y delegarlas automáticamente en una línea con **`by`**.

> **Problema real:** Creas una clase base `RepositorioBase` con caché, logs y métricas; luego necesitas un repositorio con métricas pero sin caché, o quieres envolver un `RepositorioReal` para añadirle auditoría y terminas escribiendo manualmente veinte métodos puente que solo llaman a `interno.metodo()`.

> **Modelo mental:** La herencia dice *"soy una variante de mi padre"* y te ata de por vida a su estructura. La **delegación por interfaz con `by`** dice *"tengo un especialista contratado dentro (`val impl: Notificador`) y le delego todo el contrato de `Notificador by impl`, sobrescribiendo únicamente el método puntual que yo quiera personalizar"*. Cero código repetitivo, máxima flexibilidad.

#### Cómo funciona

```mermaid
flowchart LR
  I["interface Repositorio { fun guardar(); fun buscar() }"] --> Impl["RepositorioMemoria : Repositorio"]
  Impl -->|"by"| Deco["RepositorioAuditado(private val base: Repositorio) : Repositorio by base"]
  Deco -->|"Sobrescribe solo guardar()"| Log["Registra log + llama base.guardar()"]
```

1. **Interfaces ricas:** Una `interface` puede declarar propiedades abstractas (`val nombre: String`) y métodos concretos por defecto sin necesidad de crear clases abstractas intermedias.
2. **Patrón Decorador en 1 línea (`by`):** `class RepoConLog(private val real: Repo) : Repo by real` implementa automáticamente todos los métodos de `Repo` reenviándolos a `real`.
3. **Sobrescritura selectiva:** Dentro de `RepoConLog`, solo escribes `override fun guardar(...)` para añadir logging antes/después; todos los demás métodos se delegan solos.

#### Glosario del tema
- **Delegación de interfaz (`by`):** Mecanismo nativo de Kotlin que reenvía automáticamente todas las llamadas de una interfaz hacia un objeto interno encapsulado sin escribir métodos puente manuales.
- **Composición sobre herencia:** Principio de diseño que favorece combinar objetos pequeños mediante interfaces en lugar de extender jerarquías rígidas de clases padre.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m2` · Archivo/entorno terminal en `~/labs/kotlin/m2` · Estado previo: arrancas limpio en `~/labs/kotlin/m2` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p /tmp/lab-kt-m2`.

Implementa una interfaz `Almacen` con un almacenamiento en memoria y un decorador `AlmacenAuditado` que delegue mediante `by` interceptando únicamente las escrituras:

```bash
mkdir -p /tmp/lab-kt-m2
cat << 'EOF' > /tmp/lab-kt-m2/Delegacion.kt
interface Almacen {
    fun guardar(clave: String, valor: String)
    fun leer(clave: String): String?
}

class AlmacenMemoria : Almacen {
    private val datos = mutableMapOf<String, String>()
    override fun guardar(clave: String, valor: String) { datos[clave] = valor }
    override fun leer(clave: String): String? = datos[clave]
}

class AlmacenAuditado(private val interno: Almacen) : Almacen by interno {
    override fun guardar(clave: String, valor: String) {
        println("[AUDIT] Guardando '$clave'")
        interno.guardar(clave, valor)
    }
}

fun main() {
    val almacen: Almacen = AlmacenAuditado(AlmacenMemoria())
    almacen.guardar("token", "abc123")
    println("Leído: ${almacen.leer("token")}")
}
EOF
kotlinc /tmp/lab-kt-m2/Delegacion.kt -include-runtime -d /tmp/lab-kt-m2/del.jar
java -jar /tmp/lab-kt-m2/del.jar
rm -rf /tmp/lab-kt-m2
```

> **Salida esperada:** Imprime `[AUDIT] Guardando 'token'` y `Leído: abc123`. Observa que `AlmacenAuditado` no tuvo que escribir ni una línea para `leer()`, pues `by interno` la delegó automáticamente.

> **Trampa común:** Pensar que si un método en `AlmacenMemoria` llama a otro método de sí mismo (`this.guardar()`), pasará por el decorador `AlmacenAuditado`: la delegación envuelve llamadas externas sobre el decorador, no llamadas internas `this` dentro del objeto delegado.

> **Si algo falla:**
> - **Dos interfaces implementadas declaran el mismo método por defecto:** El compilador te obliga a sobrescribir ese método y resolver cuál invocar usando `super<InterfazA>.metodo()`.

> **Dudas frecuentes:**
> - *¿Para qué más se usa `by` en Kotlin aparte de interfaces?* Para **propiedades delegadas**, como `val config by lazy { cargarArchivoPesado() }`, que calcula el valor una sola vez únicamente cuando alguien lo lee por primera vez.

#### Ejercicio verificable 1
En `class Wrapper(private val base: Servicio) : Servicio by base`, ¿qué ocurre si mañana añades un nuevo método `ping()` a la interfaz `Servicio` y lo implementas en la clase original?

**Respuesta esperada:** Wrapper lo delega automáticamente a base sin necesidad de editar Wrapper
</details>

### Tema 2: `sealed class` y `sealed interface` con `when` exhaustivo sin `else` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- modelar conjuntos cerrados de variantes heterogéneas (cada una con sus propios datos) mediante **`sealed interface`** y **`sealed class`**;
- aprovechar la verificación **exhaustiva del compilador** en `when` omitiendo intencionalmente `else`;
- distinguir cuándo elegir `enum class` frente a `sealed interface`.

> **Antes de seguir:** Un `enum` sirve cuando todas las opciones comparten exactamente la misma forma (constantes fijas). Cuando cada caso lleva **datos distintos** (por ejemplo, `Éxito` lleva los datos recibidos, `Error` lleva código y mensaje, `Cargando` no lleva nada), necesitas una jerarquía **`sealed`**.

> **Problema real:** Modelas el resultado de una operación con un `enum` más campos anulables (`data: User?, error: String?`), o usas una interfaz abierta con rama `else` en tu `when`. Meses después agregas un nuevo estado `Reintentando`, el código compila feliz cayendo silenciosamente en el `else` y el error pasa desapercibido en producción.

> **Modelo mental:** Una **`sealed interface` (o `sealed class`)** funciona como un club cerrado cuyo listado completo de subtipos vive en el mismo paquete/módulo y es **conocido en tiempo de compilación**. Como el compilador conoce cada miembro posible del club, al escribir un `when (estado)` **sin rama `else`**, el propio compilador actúa como guardián: si algún día creas un nuevo subtipo, **todos los `when` del proyecto dejan de compilar inmediatamente** señalándote exactamente dónde falta manejar el caso nuevo.

#### Cómo funciona

```mermaid
flowchart LR
  Sealed["sealed interface ResultadoPago"] --> OK["data class Aprobado(val idTx: String)"]
  Sealed --> Pend["data object Pendiente"]
  Sealed --> Fail["data class Rechazado(val motivo: String, val codigo: Int)"]
  OK --> When["when (res) sin else (100% verificado al compilar)"]
  Pend --> When
  Fail --> When
```

1. **`sealed interface` vs `sealed class`:** Prefiere `sealed interface` por defecto (es más liviano, permite que un mismo tipo pertenezca a varias jerarquías cerradas y soporta `data object` sin estado). Usa `sealed class` si requieres estado o constructor compartido en la superclase.
2. **Sin `else` a propósito:** Escribir `else ->` dentro de un `when` sobre un tipo `sealed` desactiva el superpoder de seguridad: omite el `else` para que el compilador te avise ante futuros cambios.
3. **`data object` (Kotlin 1.9+):** Para variantes sin campos como `Cargando` o `Pendiente`, `data object` genera un `toString()` limpio (`Pendiente` en lugar de `Pendiente@4f3a2b`).

#### Glosario del tema
- **`sealed interface` / `sealed class`:** Tipo padre sellado cuya jerarquía de subtipos directos está restringida al mismo módulo y es conocida íntegramente por el compilador.
- **Exhaustividad en `when`:** Garantía del compilador de que todas las ramas posibles de un `enum`, `Boolean` o tipo `sealed` han sido cubiertas explícitamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m2` · Archivo/entorno terminal en `~/labs/kotlin/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kotlin/m2` · Ejecución: `mkdir -p /tmp/lab-kt-sealed`.

Modela el resultado de un cobro CLI con `sealed interface`, `data class` y `object`, procesándolo con un `when` exhaustivo sin `else`:

```bash
mkdir -p /tmp/lab-kt-sealed
cat << 'EOF' > /tmp/lab-kt-sealed/SealedDemo.kt
sealed interface ResultadoCobro {
    data class Aprobado(val transaccionId: String, val monto: Double) : ResultadoCobro
    data class Rechazado(val codigo: Int, val motivo: String) : ResultadoCobro
    object EnRevision : ResultadoCobro {
        override fun toString() = "EnRevision"
    }
}

fun resumir(resultado: ResultadoCobro): String = when (resultado) {
    is ResultadoCobro.Aprobado -> "OK #${resultado.transaccionId} por $${resultado.monto}"
    is ResultadoCobro.Rechazado -> "ERROR ${resultado.codigo}: ${resultado.motivo}"
    ResultadoCobro.EnRevision -> "PENDIENTE de verificación manual"
}

fun main() {
    val casos = listOf(
        ResultadoCobro.Aprobado("TX-900", 49.99),
        ResultadoCobro.Rechazado(402, "Fondos insuficientes"),
        ResultadoCobro.EnRevision
    )
    casos.forEach { println(resumir(it)) }
}
EOF
kotlinc /tmp/lab-kt-sealed/SealedDemo.kt -include-runtime -d /tmp/lab-kt-sealed/sealed.jar
java -jar /tmp/lab-kt-sealed/sealed.jar
rm -rf /tmp/lab-kt-sealed
```

> **Salida esperada:** Imprime cada caso formateado aprovechando el *smart cast* automático dentro de cada rama `is` (accediendo a `transaccionId` o `codigo` sin casts manuales) y sin requerir ninguna rama `else`.

> **Trampa común:** Agregar `else -> Unit` por costumbre dentro de un `when` sobre un tipo `sealed`; al hacerlo pierdes la alerta automática del compilador cuando alguien agregue un cuarto subtipo el próximo mes.

> **Si algo falla:**
> - **`'when' expression must be exhaustive, add necessary 'is ...' branch`:** ¡Excelente! El compilador acaba de salvarte de un bug al recordarte un subtipo que olvidaste cubrir.
> - **Intentas implementar una `sealed interface` desde otro módulo Gradle distinto:** Por seguridad de compilación separada, todos los subtipos directos de un tipo `sealed` deben pertenecer al mismo módulo y paquete.

> **Dudas frecuentes:**
> - *¿Puedo tener subtipos `sealed` dentro de otra `sealed` (jerarquías anidadas)?* Sí, incluso puedes tener una `sealed interface Error : Resultado` agrupando subtipos de errores específicos y manejar `is Error` o cada error individual.

#### Ejercicio verificable 2
¿Por qué se recomienda **no** escribir una rama `else -> ...` cuando haces un `when` sobre una `sealed interface`?

**Respuesta esperada:** Para que el compilador te avise con un error si en el futuro agregas un nuevo subtipo a la jerarquía sealed
</details>

### Tema 3: Funciones de extensión, propiedades de extensión y sobrecarga de operadores · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- añadir funciones y propiedades utilitarias a tipos que no te pertenecen (como `String`, `Int` o librerías externas) sin heredar ni crear clases `*Utils`;
- entender que las extensiones se resuelven **estáticamente** y respetan el receptor anulable (`String?.orEmpty()`);
- definir operadores limpios (`operator fun plus`) e infijos (`infix fun`) con mesura.

> **Antes de seguir:** En Java abundan clases estáticas ruidosas como `StringUtils.capitalize(texto)`. En Kotlin escribes `texto.capitalizar()` directamente como si el método perteneciera al propio `String`, manteniendo autocompletado del IDE y código que se lee de izquierda a derecha.

> **Problema real:** Tienes una librería externa de dinero o fechas cuyas clases son `final` y no puedes modificar su código fuente, pero todo tu proyecto repite validaciones y formateos idénticos envueltos en funciones estáticas incómodas.

> **Modelo mental:** Una **función de extensión** `fun String.esEmailValido(): Boolean` no modifica realmente la clase `String` dentro del bytecode: el compilador la traduce a una función estática normal que recibe el `String` como primer argumento oculto (`this`), pero en tu código fuente te permite invocarla con sintaxis de punto limpia (`correo.esEmailValido()`). Incluso puedes extender tipos anulables como `fun String?.nuloSeguro(): String = this ?: ""`.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["fun String.ocultarParcial(): String"] -->|"Compila como método estático"| Byte["ocultarParcial(texto: String)"]
  Call["'secreto123'.ocultarParcial()"] -->|"this = 'secreto123'"| Res["'sec*******'"]
```

1. **Receptor explícito (`Tipo.nombre`):** El tipo antes del punto es el receptor (`this` dentro del cuerpo); solo accede a miembros públicos de ese tipo, respetando el encapsulamiento.
2. **Extensión sobre anulables:** `fun String?.vacioOSeguro()` permite llamarse incluso cuando la variable vale `null` sin usar `?.`.
3. **Operadores e `infix`:** Marcar `operator fun plus(...)` habilita `+` en tus propios tipos de valor (como `Dinero + Dinero` o vectores), y `infix` permite sintaxis fluida como `10 minutos` o `"clave" to "valor"`.

#### Glosario del tema
- **Función de extensión:** Función declarada fuera de una clase usando `TipoReceptor.nombre()` que puede invocarse con notación de punto sobre instancias de `TipoReceptor`.
- **`operator fun`:** Función con un nombre predefinido por Kotlin (`plus`, `minus`, `get`, `contains`, `invoke`) que habilita el uso de operadores simbólicos (`+`, `[]`, `in`, `()`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m2` · Archivo/entorno `Notificador.kt` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kotlin/m2` · Ejecución: `mkdir -p /tmp/lab-kt-ext`.

Escribe extensiones limpias para validar correos, normalizar nulos y sumar importes mediante un `operator fun plus` sobre una `data class Dinero`:

```bash
mkdir -p /tmp/lab-kt-ext
cat << 'EOF' > /tmp/lab-kt-ext/Extensiones.kt
fun String.esEmailBasico(): Boolean = contains("@") && substringAfter("@").contains(".")

val String.iniciales: String
    get() = split(" ").filter { it.isNotBlank() }.map { it.first().uppercaseChar() }.joinToString("")

data class Dinero(val centavos: Long, val moneda: String = "USD") {
    operator fun plus(otro: Dinero): Dinero {
        require(moneda == otro.moneda) { "Monedas distintas: $moneda vs ${otro.moneda}" }
        return Dinero(centavos + otro.centavos, moneda)
    }
}

fun main() {
    println("ana@floci.dev".esEmailBasico())
    println("Ada Lovelace".iniciales)
    val total = Dinero(1250) + Dinero(750)
    println("Total: ${total.centavos / 100.0} ${total.moneda}")
}
EOF
kotlinc /tmp/lab-kt-ext/Extensiones.kt -include-runtime -d /tmp/lab-kt-ext/ext.jar
java -jar /tmp/lab-kt-ext/ext.jar
rm -rf /tmp/lab-kt-ext
```

> **Salida esperada:** Imprime `true`, `AL` y `Total: 20.0 USD` combinando la función de extensión, propiedad de extensión y suma idiomática con `+`.

> **Trampa común:** Esperar comportamiento polimórfico (dispatch dinámico) de una función de extensión cuando una variable está tipada como clase padre: como las extensiones se resuelven estáticamente en compilación según el **tipo declarado** de la variable, siempre prevalece la extensión del tipo estático, no del subtipo en runtime.

> **Si algo falla:**
> - **Una extensión tiene exactamente el mismo nombre y firma que un método miembro real de la clase:** Siempre gana el método miembro; evita duplicar nombres para no confundir al lector.
> - **Sobrecargaste un operador `+` donde el significado no es obvio (por ejemplo `Usuario + Rol`):** No abuses de `operator fun`; úsalos únicamente donde la operación matemática o de colección sea universalmente intuitiva (`Dinero + Dinero`, `Vector + Vector`).

> **Dudas frecuentes:**
> - *¿Una propiedad de extensión puede guardar un campo real de estado en memoria (backing field)?* No, las propiedades de extensión solo pueden tener getter (y setter si delegan a métodos existentes del receptor) porque no agregan campos físicos al objeto original.

#### Ejercicio verificable 3
Si defines `fun Int.esPar(): Boolean = this % 2 == 0`, ¿a qué objeto hace referencia `this` dentro del cuerpo de la función cuando ejecutas `42.esPar()`?

**Respuesta esperada:** Al valor entero 42|al receptor Int sobre el que se invocó
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Integra interfaces, tipos `sealed` y extensiones en `Notificador.kt`:
1. Crea `sealed interface EventoAlerta` con `data class Critica(val servicio: String, val codigo: Int)` y `object Recuperada`.
2. Define `interface CanalEnvio` con `fun enviar(mensaje: String)`, impleméntala en `CanalConsola` y envuélvela con un decorador `CanalConPrefijo` usando delegación **`by`**.
3. Escribe una extensión `fun EventoAlerta.aTexto(): String` usando `when (this)` exhaustivo sin `else` y compila todo con `kotlinc`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Máquina de estados exhaustiva con sealed interface, delegación by y utilidades por extensión* en `~/labs/kotlin/m2`. En el [Módulo 3: Funcional y colecciones](/curso/kotlin/3) tomarás exactamente esta base para construir **Programación funcional: lambdas, colecciones y scope functions**.
