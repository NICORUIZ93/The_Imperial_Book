# Módulo 5: Interoperabilidad con iOS

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Interoperabilidad con iOS**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **El framework generado para iOS**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Interoperabilidad con iOS**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin Multiplatform (KMP) comparte lógica de negocio, dominio, red y persistencia en `commonMain` compilando nativamente hacia JVM/Android y LLVM/iOS (sin puentes JS ni emulación de UI). Las dependencias específicas de plataforma se aíslan tras interfaces o mecanismos `expect`/`actual`, preservando UI 100% nativa en cada sistema. En este módulo aplicas exactamente ese principio al trabajar con **Interoperabilidad con iOS**.

**Ficha conceptual (las 5 preguntas clave para Interoperabilidad con iOS):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Interoperabilidad con iOS** dentro de `kotlin-multiplatform`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Interoperabilidad con iOS** en proyectos de kotlin multiplatform. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin-multiplatform`. |
| **Por qué se aplica aquí** | Porque dominar **Interoperabilidad con iOS** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Interoperabilidad con iOS**. |


### Tema 1: El framework generado para iOS · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Identificar la estructura mínima de un bundle `Shared.framework` (`Info.plist`, `Modules/module.modulemap` y `Headers/Shared.h`) que Xcode exige para compilar `import Shared` sin puentes manuales.
- Distinguir qué símbolos de Kotlin (`public` frente a `internal`) y qué arquitecturas (`iosSimulatorArm64` e `iosArm64`) compila Kotlin/Native en el framework.
- Validar la integridad de un framework generado mediante un script automatizado con `plutil` antes de integrarlo en Xcode.

**Problema real:** Un equipo actualiza la configuración de Gradle en `shared`, genera `Shared.framework` y al abrir Xcode la compilación de Swift falla con `No such module 'Shared'` o no encuentra una clase recién añadida. Sin verificar `Info.plist` (`CFBundlePackageType = FMWK`), el `module.modulemap` y las cabeceras exportadas, el equipo pierde horas depurando cachés de DerivedData cuando el fallo estaba en el empaquetado del framework.

**Modelo mental:** Swift no lee código fuente ni bytecode de Kotlin directamente: consume un módulo Objective-C estándar descrito por un contrato de tres piezas (`Info.plist` identifica el bundle como `FMWK`, `module.modulemap` declara el *umbrella header* y `Shared.h` expone las declaraciones `@interface` de las clases públicas). Todo símbolo marcado como `internal` en `commonMain` se queda fuera de `Shared.h` y es invisible para Swift.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    KT["commonMain (Kotlin)"] --> NAT["Kotlin/Native"]
    NAT --> SIM["iosSimulatorArm64"]
    NAT --> DEV["iosArm64"]
    SIM --> FW["Shared.framework"]
    DEV --> FW
    FW --> SWIFT["import Shared en Xcode"]
    KT -. "internal no se exporta" .-> SWIFT
```

1. **Compilación nativa por arquitectura:** Kotlin/Native toma el código compartido de `commonMain` y compila por separado los binarios nativos para `iosSimulatorArm64` (simulador Apple Silicon) e `iosArm64` (dispositivo físico).
2. **Empaquetado como módulo Objective-C/Apple:** Gradle ensambla `Shared.framework` con sus tres contratos (`Info.plist` con `FMWK`, `module.modulemap` y el *umbrella header* `Shared.h`) para que Clang y Xcode lo reconozcan al ejecutar `import Shared`.
3. **Control estricto de visibilidad:** Solo las declaraciones `public` se traducen al header exportado; cualquier símbolo marcado `internal` queda oculto y no aparece disponible desde Swift.

#### Conceptos clave
- **Umbrella header (`Shared.h`):** Cabecera Objective-C principal declarada en `module.modulemap` que agrupa todas las declaraciones públicas que Kotlin/Native expone hacia Swift.
- **`module.modulemap`:** Archivo de metadatos de Clang dentro de `Modules/` que indica al compilador de Swift cómo importar las cabeceras C/Objective-C del framework como un módulo nombrado.
- **`CFBundlePackageType` (`FMWK`):** Clave obligatoria en `Info.plist` que identifica al directorio como un framework Apple válido para Xcode y el enlazador dinámico/estático.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo && cd ejemplo
mkdir -p Shared.framework/Headers Shared.framework/Modules
```

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleIdentifier</key><string>co.rutaflow.shared</string>
  <key>CFBundlePackageType</key><string>FMWK</string>
  <key>CFBundleName</key><string>Shared</string>
</dict>
</plist>
```

```text
framework module Shared {
  umbrella header "Shared.h"
  export *
}
```

```objc
#import <Foundation/Foundation.h>

@interface SharedTarea : NSObject
@property (nonatomic, copy) NSString *titulo;
@end
```

Crea `verificar_framework.sh`. `plutil` viene con macOS y lee el `Info.plist` sin importar si está en XML o
en binario:

```bash
#!/usr/bin/env bash
# verificar_framework.sh — lo mínimo que Xcode necesita para importar Shared.framework
set -euo pipefail
fw=Shared.framework
tipo=$(plutil -extract CFBundlePackageType raw -o - "$fw/Info.plist")
[[ "$tipo" == FMWK ]] || { echo "fallo: Info.plist no declara un framework (FMWK)"; exit 1; }
grep -q 'umbrella header "Shared.h"' "$fw/Modules/module.modulemap" \
  || { echo "fallo: module.modulemap sin umbrella header"; exit 1; }
exportadas=0
for h in "$fw"/Headers/*.h; do
  nombre=$(basename "$h")
  grep -q "\"$nombre\"" "$fw/Modules/module.modulemap" || { echo "fallo: cabecera no exportada: $nombre"; exit 1; }
  exportadas=$((exportadas + 1))
done
grep -q '@interface SharedTarea' "$fw/Headers/Shared.h" || { echo "fallo: falta la clase pública SharedTarea"; exit 1; }
echo "framework: $fw"
echo "paquete: $tipo"
echo 'modulemap: umbrella header "Shared.h"'
echo "clase pública: SharedTarea"
echo "cabeceras exportadas: $exportadas"
```

```bash
chmod +x verificar_framework.sh
./verificar_framework.sh
```

```text
framework: Shared.framework
paquete: FMWK
modulemap: umbrella header "Shared.h"
clase pública: SharedTarea
cabeceras exportadas: 1
```

Agrega una cabecera que el `module.modulemap` no nombra (`echo '@interface Extra' > Shared.framework/Headers/Extra.h`)
y vuelve a ejecutar: `fallo: cabecera no exportada: Extra.h`. Swift no vería esa clase.

> **Trampa común:** Asumir que cualquier clase escrita en `commonMain` o cualquier archivo `.h` colocado en `Headers/` será visible automáticamente en Swift. Si la clase es `internal` en Kotlin o la cabecera no está referenciada en el `module.modulemap`, el compilador de Swift no la importará y lanzará errores de símbolo no encontrado en Xcode.

#### Ejercicio verificable 1
Si añades un archivo `Headers/Extra.h` dentro de `Shared.framework` sin registrarlo ni importarlo en `Modules/module.modulemap`, ¿qué reporta `./verificar_framework.sh` y qué ocurre al intentar usar esa clase desde Swift?

**Respuesta esperada:** El script termina con código de error `1` e imprime `fallo: cabecera no exportada: Extra.h`, porque `module.modulemap` no referencia `Extra.h`; en Xcode, Swift no podrá ver ni instanciar las declaraciones definidas en esa cabecera.

</details>

### Tema 2: Mapeo de tipos Kotlin ↔ Swift · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Identificar cómo Kotlin/Native traduce clases, propiedades y `sealed class` de Kotlin a tipos Objective-C importados en Swift.
- Comprobar por qué un `switch` en Swift sobre una `sealed class` de Kotlin requiere rama `default:` y no garantiza exhaustividad en tiempo de compilación.
- Ejecutar la suite de pruebas de `shared` para verificar el contrato de tipos antes de consumirlo en la capa Swift.

**Problema real:** Un desarrollador añade una nueva subclase `ResultadoSinConexion` a una `sealed class Resultado` en `commonMain`. En Android, el compilador de Kotlin detiene el build porque el `when` dejó de ser exhaustivo; en iOS, el `switch` de Swift sigue compilando sin advertencias porque cae silenciosamente en `default: break`, dejando la pantalla en blanco en producción cuando el usuario pierde conexión.

**Modelo mental:** Debido a que Kotlin/Native interoperaba históricamente a través de Objective-C (que no tiene tipos suma ni `enum` con valores asociados), una `sealed class` de Kotlin llega a Swift como una jerarquía abierta de clases que heredan de `NSObject`. Para el compilador de Swift, cualquier clase puede tener subclases desconocidas en tiempo de compilación, por lo que exige una cláusula `default:` y pierde la comprobación de exhaustividad que sí existe en Kotlin.

#### Conceptos clave
- **Puente Objective-C:** Capa intermedia de cabeceras generadas por Kotlin/Native mediante la cual Swift importa tipos Kotlin, restringiendo el mapeo a construcciones representables en Objective-C.
- **Exhaustividad en compilación:** Garantía del compilador (presente en `when` sobre `sealed class` en Kotlin) de que todos los subtipos posibles están contemplados; se pierde al cruzar a Swift como clases Objective-C.
- **Prefijo de módulo (`Shared...`):** Prefijo que Kotlin/Native antepone a los nombres de clases en la cabecera generada (como `SharedUsuario`) para evitar colisiones en el espacio de nombres plano de Objective-C.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```swift
import Shared
let usuario = SharedUsuario(nombre: "Ana", edad: 28)
```

```swift
import Shared
switch resultado {
case is ResultadoExito: mostrar(resultado)
case is ResultadoError: mostrarError(resultado)
default: break
}
```

```bash
./gradlew :shared:allTests
```

> **Trampa común:** Dejar un `default: break` silencioso en un `switch` de Swift sobre una `sealed class` de Kotlin. Cuando se agrega una nueva rama en `commonMain`, iOS no falla al compilar y oculta estados nuevos en producción; conviene mapear la jerarquía a un `enum` nativo de Swift en la frontera o registrar/fallar explícitamente en `default:` durante desarrollo y tests.

#### Ejercicio verificable 2
Si agregas una tercera subclase `ResultadoCargando` a la `sealed class Resultado` en Kotlin sin modificar el `switch` de Swift mostrado arriba, ¿fallará la compilación de Swift en Xcode o compilará sin errores? Justifica tu respuesta.

**Respuesta esperada:** Compilará sin errores porque Kotlin/Native exporta la `sealed class` como una jerarquía de clases Objective-C, no como un `enum` de Swift; el `switch` ya tiene `default: break`, por lo que `ResultadoCargando` caerá silenciosamente en `default` sin aviso del compilador.

</details>

### Tema 3: Coroutines desde Swift, y distribución del framework · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Invocar funciones `suspend` de Kotlin desde Swift manejando tanto callbacks generados por Kotlin/Native como su adaptación a `async throws` con `withCheckedThrowingContinuation`.
- Declarar `@Throws` en Kotlin para propagar excepciones de negocio controladas hacia Swift sin provocar cierres abruptos de la aplicación.
- Evaluar por qué Swift Package Manager (SPM) reemplaza a CocoaPods como mecanismo recomendado de distribución del framework KMP.

**Problema real:** Una función `suspend` en Kotlin lanza `TareasException` cuando el servidor responde `503`, pero el autor olvidó anotarla con `@Throws(TareasException::class)`. Al ejecutarse desde iOS, Kotlin/Native no convierte la excepción en un `NSError` para el callback de Swift sino que aborta el proceso nativo con un crash inmediato, o bien un adaptador con `withCheckedThrowingContinuation` olvida llamar a `continuation.resume` en la rama de error y deja la tarea colgada indefinidamente.

**Modelo mental:** Las funciones `suspend` de Kotlin se exportan a Objective-C/Swift como métodos con un *completion handler* `(Resultado?, Error?) -> Void` (y en Swift 5.5+ también como puente `async`). Solo las excepciones declaradas en `@Throws` cruzan esa frontera como `Error` capturable en Swift; cualquier otra excepción se trata como fallo irrecuperable. En distribución, SPM integra el binario XCFramework de forma nativa en Xcode sin dependencias de Ruby/CocoaPods.

#### LA ANALOGÍA
Kotlin/Native exporta funciones suspend mediante completion handlers; desde Swift 5.5 también pueden importarse como funciones async. Para recibir errores de negocio en Swift, la función Kotlin debe declarar las excepciones con `@Throws`. La analogía: traducir "esperá aquí hasta que el resultado esté listo" hacia "cuando el resultado esté listo, ejecutá esta acción específica" — mismo efecto final, sintaxis distinta según las capacidades del idioma destino.

**Conceptos clave:** funciones suspend expuestas como callback, CocoaPods frente a SPM.

`sharedRepository.obtenerTareas { tareas, error in if let tareas = tareas { mostrar(tareas) } }` demuestra cómo Kotlin/Native expone una función `suspend` (Módulo 2) hacia Swift: dado que Swift, en versiones anteriores a su propio soporte nativo de `async`/`await`, no tenía un concepto directamente equivalente a las funciones suspend de Kotlin, Kotlin/Native genera automáticamente una versión con callback tradicional para cada función suspend expuesta, cambiando la forma en que se invoca (con un cierre/callback que recibe el resultado o el error) en vez de la sintaxis lineal `await` que el mismo código tendría en Kotlin; con librerías más recientes y versiones más nuevas de Swift, esta interoperabilidad puede exponerse directamente como `async`/`await` nativo de Swift, acercando considerablemente la experiencia de uso entre ambos lenguajes.

CocoaPods fue históricamente la forma estándar y más común de distribuir el framework KMP compilado hacia un proyecto Xcode consumidor, integrándose con el sistema de gestión de dependencias específico de CocoaPods; Swift Package Manager (SPM) es la alternativa moderna recomendada actualmente por Apple, con integración nativa directamente dentro de Xcode sin necesidad de herramientas externas adicionales de gestión de dependencias, siendo generalmente la opción preferida para proyectos nuevos — el soporte oficial de CocoaPods para KMP ya está deprecado, así que para un proyecto nuevo SPM no es solo la opción preferida sino la única con mantenimiento activo.

**Analogía:** exponer una función suspend como callback hacia Swift es como traducir una instrucción que originalmente decía "espera aquí hasta que el resultado esté listo" hacia una instrucción equivalente que dice "cuando el resultado esté listo, ejecuta esta acción específica", logrando el mismo efecto final pero expresado con una sintaxis distinta según las capacidades nativas del idioma de destino.

**¿Por qué es importante?** Kotlin/Native expone funciones suspend hacia Swift mediante callbacks (o `async`/`await` nativo con librerías más recientes); SPM es la alternativa moderna recomendada por Apple para distribuir el framework, con mejor integración nativa en Xcode que CocoaPods, cuyo soporte oficial para KMP ya está deprecado.

**Casos de uso reales:**
- Invocar `obtenerTareasPendientesUseCase` (Módulo 4) desde una vista SwiftUI usando `async`/`await` nativo de Swift.
- Migrar la distribución del framework compartido de CocoaPods a SPM en un proyecto iOS existente.
- Envolver el callback generado por Kotlin/Native en una función `async` propia de Swift para integrarlo naturalmente con `Task {}`.

**Código del ejemplo:**

```swift
sharedRepository.obtenerTareas { tareas, error in
    if let tareas = tareas { mostrar(tareas) }
}
```

---

**Transferencia al proyecto integrador «Núcleo móvil compartido»:** Adapta la consulta suspend para el consumidor Swift y cubre éxito, error y cancelación. Una prueba iOS debe terminar también en el camino de error, sin dejar una continuación pendiente.
Como **siguiente** paso, lleva lo aprendido al próximo tema y conéctalo con el proyecto integrador del track.

#### Conceptos clave
- **`@Throws`:** Anotación de Kotlin/Native que declara explícitamente qué excepciones Kotlin deben traducirse a `NSError`/`Error` en Objective-C y Swift en lugar de terminar la app.
- **`withCheckedThrowingContinuation`:** Primitiva de Swift Concurrency que envuelve una API basada en callbacks en una función `async throws`, verificando en tiempo de ejecución que la continuación se reanude exactamente una vez.
- **Swift Package Manager (SPM):** Gestor de paquetes oficial integrado en Xcode que distribuye el `XCFramework` compartido sin requerir CocoaPods.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```swift
sharedRepository.obtenerTareas { tareas, error in
    if let tareas = tareas { mostrar(tareas) }
}
```

```kotlin
class TareasException(message: String) : Exception(message)

class TareasRepository {
    @Throws(TareasException::class)
    suspend fun obtenerTareas(simularFallo: Boolean): List<String> {
        if (simularFallo) throw TareasException("Servicio no disponible")
        return listOf("RF-4471")
    }
}
```

```bash
./gradlew :shared:allTests
```

```swift
import Foundation
import Shared

enum ErrorAdaptacion: Error { case respuestaInvalida }

func cargarTareas(_ repository: TareasRepository, simularFallo: Bool) async throws -> [String] {
    try await withCheckedThrowingContinuation { continuation in
        repository.obtenerTareas(simularFallo: simularFallo) { tareas, error in
            if let error {
                continuation.resume(throwing: error)
            } else if let tareas {
                continuation.resume(returning: tareas)
            } else {
                continuation.resume(throwing: ErrorAdaptacion.respuestaInvalida)
            }
        }
    }
}
```

```swift
import Testing
import Shared
@testable import iosApp

@Test func contratoDeExitoYError() async throws {
    let repository = TareasRepository()
    let tareas = try await cargarTareas(repository, simularFallo: false)
    #expect(tareas == ["RF-4471"])
    do {
        _ = try await cargarTareas(repository, simularFallo: true)
        Issue.record("Debía lanzar el error Kotlin declarado")
    } catch {
        #expect(String(describing: error).contains("Servicio no disponible"))
    }
}
```

**Trampa común:** Omitir la rama `else` en `withCheckedThrowingContinuation` o llamar a `continuation.resume(...)` más de una vez. Si `tareas` y `error` llegan ambos como `nil`, la continuación nunca se reanuda y la `Task` de Swift se cuelga con fuga de memoria; si se reanuda dos veces, Swift detiene la app con un error fatal.

#### Ejercicio verificable 3
¿Qué sucede en `contratoDeExitoYError()` si eliminas `@Throws(TareasException::class)` de `obtenerTareas(simularFallo: Boolean)` en Kotlin y ejecutas la llamada con `simularFallo: true` desde Swift?

**Respuesta esperada:** La excepción `TareasException` no se convierte en un `Error` capturable por el bloque `catch` de Swift; en su lugar, Kotlin/Native termina el proceso con un fallo no capturado (*uncaught Kotlin exception*) y el test aborta antes de evaluar el `#expect` del `catch`.

</details>

### Tema 4: Compose Multiplatform dentro de SwiftUI y vistas UIKit dentro de Compose · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Incrustar una pantalla escrita en Compose Multiplatform dentro de una jerarquía SwiftUI usando `ComposeUIViewController` y `UIViewControllerRepresentable`.
- Integrar vistas nativas de UIKit (como `MKMapView`) dentro de un árbol de Compose Multiplatform mediante `UIKitView(factory, update)`.
- Evaluar los límites de rendimiento y coordinación de gestos y teclado al anidar ambos sistemas de renderizado en iOS.

**Problema real:** Un equipo migra una pantalla a Compose Multiplatform dentro de una app SwiftUI existente, pero necesita mantener `MKMapView` de MapKit para mostrar rutas de entrega. Si intenta recrear la vista nativa en cada recomposición o anida decenas de `UIKitView` dentro de un `LazyColumn`, la app sufre tirones de scroll, pérdida de estado del mapa y conflictos entre el gesto de arrastre del mapa y el desplazamiento de Compose.

**Modelo mental:** En iOS, UIKit actúa como el puente universal entre SwiftUI y Compose Multiplatform: `ComposeUIViewController` empaqueta un lienzo Skiko/Compose dentro de un `UIViewController` estándar que SwiftUI hospeda con `UIViewControllerRepresentable`. En sentido inverso, `UIKitView` reserva una región del árbol de Compose para una `UIView` nativa real, separando su creación única (`factory`) de las actualizaciones de estado (`update`).

#### LA ANALOGÍA
**Conceptos clave:** `ComposeUIViewController`, `UIViewControllerRepresentable`, `UIKitView`, `MKMapView`, ciclo de vida, `iosMain`.

**Compose dentro de SwiftUI:**

1. En `iosMain`, una función devuelve `ComposeUIViewController { PantallaResumen() }`: un `UIViewController` de UIKit que contiene Compose.
2. En Swift, un `UIViewControllerRepresentable` envuelve ese controlador para usarlo como vista de SwiftUI.

**UIKit dentro de Compose:**

- `UIKitView(factory = { MKMapView() }, update = { ... })` crea la vista nativa una vez (`factory`) y la actualiza cuando cambia el estado (`update`).

Las dos direcciones se pueden anidar: una pantalla de Compose dentro de SwiftUI que muestra un mapa de UIKit.

**Analogía:** es poner una ventana de otro edificio dentro de tu pared: se ve y funciona, pero tiene su propio marco. La analogía falla en que las dos ventanas comparten el mismo aire: los gestos y el teclado se reparten entre los dos sistemas.

**Límite de uso:** cada salto entre sistemas tiene un costo de rendimiento y de gestos (el scroll anidado puede comportarse distinto). No anides muchas vistas UIKit en una lista de Compose.

#### CÓMO FUNCIONA
```mermaid
flowchart TB
    S["SwiftUI: ContentView"] --> R["ResumenView: UIViewControllerRepresentable"]
    R --> C["ComposeUIViewController<br/>PantallaResumen (Kotlin)"]
    C --> U["UIKitView: MKMapView"]
```

La jerarquía resultante combina tres capas coordinadas en un mismo árbol de ventanas de iOS: SwiftUI controla la barra de navegación nativa (`NavigationStack`), `ComposeUIViewController` dibuja el contenido compartido de Compose y `UIKitView` delega el área del mapa directamente a `MKMapView`.

#### Conceptos clave
- **`ComposeUIViewController`:** Constructor de `iosMain` que envuelve una jerarquía `@Composable` dentro de un `UIViewController` nativo de UIKit.
- **`UIViewControllerRepresentable`:** Protocolo de SwiftUI que permite incrustar y gestionar el ciclo de vida de un `UIViewController` dentro de una vista SwiftUI.
- **`UIKitView`:** Composable de interoperabilidad en Compose Multiplatform para iOS que instancia una `UIView` nativa en `factory` y sincroniza sus propiedades en `update`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
package co.rutaflow.ios

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.Text
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.UIKitView
import androidx.compose.ui.window.ComposeUIViewController
import kotlinx.cinterop.ExperimentalForeignApi
import platform.CoreLocation.CLLocationCoordinate2DMake
import platform.MapKit.MKCoordinateRegionMakeWithDistance
import platform.MapKit.MKMapView

@OptIn(ExperimentalForeignApi::class)
fun ResumenViewController(pendientes: Int) = ComposeUIViewController {
    Column {
        Text("Te quedan $pendientes entregas")
        // Vista nativa de UIKit dentro de Compose.
        UIKitView(
            factory = { MKMapView() },
            update = { mapa ->
                val bogota = CLLocationCoordinate2DMake(4.6097, -74.0817)
                mapa.setRegion(MKCoordinateRegionMakeWithDistance(bogota, 3_000.0, 3_000.0), animated = false)
            },
            modifier = Modifier.fillMaxWidth().height(240.dp),
        )
    }
}
```

```swift
import SwiftUI
import ComposeApp // framework generado por KMP

struct ResumenView: UIViewControllerRepresentable {
    let pendientes: Int32
    func makeUIViewController(context: Context) -> UIViewController {
        ResumenViewControllerKt.ResumenViewController(pendientes: pendientes)
    }
    func updateUIViewController(_ controlador: UIViewController, context: Context) {}
}

struct ContentView: View {
    var body: some View {
        NavigationStack {
            ResumenView(pendientes: 3)
                .ignoresSafeArea(.keyboard)
                .navigationTitle("Resumen") // título nativo de SwiftUI
        }
    }
}
```

```bash
./gradlew :composeApp:embedAndSignAppleFrameworkForXcode   # lo llama Xcode en el build
open iosApp/iosApp.xcodeproj   # ejecuta con ⌘R en un simulador
```

```text
La app de SwiftUI muestra la barra de navegación nativa «Resumen», el texto «Te quedan 3 entregas» dibujado por Compose y debajo un mapa de MapKit centrado en Bogotá.
El mapa responde a gestos de zoom y arrastre como cualquier mapa nativo.
```

**Trampa común:** Olvidar `.ignoresSafeArea(.keyboard)` en la vista SwiftUI que envuelve a `ComposeUIViewController` o realizar trabajo pesado dentro del bloque `update` de `UIKitView`. Sin `.ignoresSafeArea(.keyboard)`, SwiftUI y Compose ajustan ambos los márgenes del teclado provocando un doble desplazamiento; y ejecutar lógica costosa en `update` bloquea el hilo principal en cada recomposición.

#### Ejercicio verificable 4
En `UIKitView(factory = { MKMapView() }, update = { mapa -> ... })`, ¿cuál es la responsabilidad exacta de `factory` frente a `update`, y qué pasaría si pusieras la creación de `MKMapView()` fuera de `factory`?

**Respuesta esperada:** `factory` se ejecuta una sola vez para instanciar y configurar inicialmente la vista nativa `MKMapView`, mientras que `update` se invoca cada vez que cambia el estado leído por Compose para sincronizar esa misma instancia (como centrar la región en Bogotá). Si se instanciara `MKMapView` en cada recomposición fuera de `factory`, se perdería el estado interno del mapa (zoom y posición del usuario) y se degradaría el rendimiento.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **El framework generado para iOS**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Interoperabilidad con iOS** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se duplica lógica de validación de negocio en `androidMain` e `iosMain` en lugar de centralizarla y testearla en `commonMain`.

#### Procedimiento recomendado antes de programar (Interoperabilidad con iOS)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Interoperabilidad con iOS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Interoperabilidad con iOS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Interoperabilidad con iOS** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Interoperabilidad con iOS** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin Multiplatform (KMP), la lógica de dominio, red (`Ktor`) y estado viven en `commonMain`, mientras que las APIs específicas de plataforma se abstraen con `expect`/`actual` o interfaces inyectadas.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que `commonTest` pase de forma independiente y que las implementaciones Android/iOS respeten el mismo contrato.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Interoperabilidad con iOS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Interoperabilidad con iOS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/kotlin-multiplatform/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/kotlin-multiplatform/6).
