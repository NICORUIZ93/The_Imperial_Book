# Módulo 13: Android profesional — privacidad, datos, escala e identidad

Este módulo cubre seis huecos detectados al contrastar el track completo con Android
Basics with Compose, las guías de calidad de Google, temarios actuales por proyectos
y libros modernos de Kotlin/Compose. Continúa sobre `aurora-android`; cada tema deja
una evidencia independiente y termina integrándose en RutaFlow.

> **Dependencias de este módulo** (catálogo del Módulo 0, Tema 3), dentro de `dependencies { }` de `app/build.gradle.kts`: Tema 2, `implementation(libs.androidx.datastore.preferences)`; Tema 3, `implementation(libs.androidx.paging.runtime)` e `implementation(libs.androidx.paging.compose)`; Tema 4, `implementation(platform(libs.firebase.bom))` e `implementation(libs.firebase.messaging)`, más el plugin `alias(libs.plugins.google.services)` (raíz con `apply false`) y el `google-services.json` de tu proyecto de Firebase en `app/`; Tema 6, `implementation(libs.androidx.credentials)` e `implementation(libs.androidx.credentials.play.services.auth)`; Tema 7, `implementation(libs.play.integrity)`.

> **De dónde venimos:** En el [Módulo 12: Build profesional](/curso/android/12) cerraste *Práctica verificable de Build profesional*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Android profesional — privacidad, datos, escala e identidad**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: Permisos en tiempo de ejecución y alternativas sin permiso · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Solicitar permisos peligrosos en tiempo de ejecución únicamente en el momento contextual en que una acción del usuario los requiere y manejar el rechazo sin bloquear la app.
- Sustituir permisos amplios de galería (`READ_MEDIA_IMAGES`) por el **Photo Picker** (`ActivityResultContracts.PickVisualMedia`) siguiendo el principio de mínimo privilegio.
- Verificar en el manifiesto fusionado que ningún permiso innecesario se haya filtrado en el artefacto final.

> **Problema real:** Una app de logística pide `READ_MEDIA_IMAGES` o `READ_EXTERNAL_STORAGE` solo para que el repartidor adjunte una foto de comprobante. Google Play rechaza la actualización bajo la política de permisos de fotos y videos porque el caso de uso puntual debe resolverse con el Photo Picker del sistema sin acceso general a la galería del usuario.

> **Modelo mental:** Un permiso peligroso es un último recurso, no el primer paso. Antes de pedir permiso, pregúntate si el sistema ya ofrece un selector delegado (Photo Picker, SAF, `ACTION_DIAL`) donde el usuario concede acceso puntual solo al elemento elegido sin abrir toda su biblioteca privada.

#### LA ANALOGÍA
Un permiso peligroso se declara en el manifiesto y se solicita durante la acción que
lo justifica. Antes de pedirlo, comprueba si ya fue concedido; si el sistema recomienda
una explicación, muestra una razón concreta; si se rechaza, conserva un flujo útil.
`ActivityResultContracts.RequestPermission` devuelve la decisión sin códigos mágicos.

La mejor petición puede ser ninguna: Photo Picker y Storage Access Framework permiten
elegir contenido sin permiso general. **Analogía:** un permiso amplio entrega una llave
del archivo; el picker deja que el usuario entregue una sola carpeta. La analogía no
implica propiedad permanente: la URI puede necesitar persistencia explícita según el
contrato usado.

#### Glosario del tema

- **Photo Picker (`PickVisualMedia`)**
  - **Definición técnica:** Contrato estándar de `ActivityResultContracts` que abre el selector seguro del sistema para elegir fotos o videos específicos devolviendo URIs `content://` con acceso temporal sin requerir permisos de almacenamiento.
  - **En palabras sencillas:** Una ventanilla segura donde el usuario te entrega únicamente la foto que eligió sin dejarte ver el resto de su galería.
  - **Ejemplo:** `rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia())` lanzado con `ImageOnly`.
  - **Error típico:** Declarar `READ_MEDIA_IMAGES` en `AndroidManifest.xml` "por si acaso" mientras ya se usa `PickVisualMedia`, exponiéndose a rechazo de políticas en Google Play.

- **Permiso en tiempo de ejecución (*Runtime Permission*)**
  - **Definición técnica:** Permiso clasificado como peligroso (*dangerous*) que debe declararse en el manifiesto y solicitarse explícitamente al usuario con `RequestPermission` en el momento de uso, respetando `shouldShowRequestPermissionRationale`.
  - **En palabras sencillas:** Pedir autorización justo cuando el usuario toca la función que necesita la cámara o el GPS, explicando para qué sirve.
  - **Ejemplo:** Solicitar `CAMERA` al pulsar "Escanear guía" y ofrecer ingreso manual de código si el usuario lo deniega.
  - **Error típico:** Pedir cinco permisos al abrir la app por primera vez en la pantalla de bienvenida o quedar en un bucle infinito cuando el usuario seleccionó "No volver a preguntar".

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
package com.academia.privacidad

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun AdjuntarFoto(onSeleccionada: (Uri) -> Unit) {
    val picker = rememberLauncherForActivityResult(
        ActivityResultContracts.PickVisualMedia()
    ) { uri -> uri?.let(onSeleccionada) }

    Button(onClick = {
        picker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
    }) { Text("Elegir comprobante") }
}
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew :app:assembleDebug :app:processDebugMainManifest
grep -R "READ_MEDIA_IMAGES" app/build/intermediates/merged_manifests || echo "sin permiso amplio"
```

> **Trampa común:** Guardar en Room el `uri.toString()` devuelto por `PickVisualMedia` y esperar poder leerlo días después tras reiniciar el teléfono falla con `SecurityException`, porque el permiso de lectura de esa URI expira al cerrarse la app salvo que copies el archivo al almacenamiento privado o tomes permiso persistente (`takePersistableUriPermission`) cuando el contrato lo soporta.

#### Ejercicio verificable 1
Al ejecutar `grep -R "READ_MEDIA_IMAGES" app/build/intermediates/merged_manifests || echo "sin permiso amplio"` después de implementar `AdjuntarFoto`, ¿qué salida confirma que cumples el principio de mínimo privilegio? ¿Por qué inspeccionamos `merged_manifests` en vez de mirar únicamente nuestro `app/src/main/AndroidManifest.xml`?

<details>
<summary>Ver solución comentada</summary>

La salida esperada es `"sin permiso amplio"` (el `grep` no encuentra coincidencias). Inspeccionar `merged_manifests` es fundamental porque las librerías de terceros (SDKs de cámara, galería o analítica) pueden inyectar silenciosamente `<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />` durante la fusión de manifiestos de Gradle aunque tú no lo hayas escrito en tu archivo fuente.

</details>

**Respuesta esperada:** Debe imprimir `"sin permiso amplio"`; revisar `merged_manifests` detecta permisos amplios inyectados transitivamente por dependencias externas que no aparecen en tu `AndroidManifest.xml` local.

</details>

### Tema 2: DataStore para preferencias consistentes y migrables · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Persistir preferencias de usuario de forma asíncrona y transaccional con Jetpack **Preferences DataStore** y observarlas como `Flow`.
- Explicar por qué DataStore reemplaza a `SharedPreferences` eliminando bloqueos del hilo principal y lecturas inconsistentes.
- Decidir con criterio técnico entre Preferences DataStore, Proto DataStore (esquema tipado) y Room (datos relacionales o colecciones).

> **Problema real:** Una app guarda preferencias de tema y filtros con `SharedPreferences.edit().commit()` en el hilo principal y lee sus valores durante el arranque de Compose, causando ANRs en dispositivos lentos, condiciones de carrera al escribir desde dos corrutinas y pérdida de tipos cuando una clave cambia de `Int` a `String`.

> **Modelo mental:** DataStore es un almacenamiento reactivo basado en corrutinas y `Flow`: cada llamada a `edit { ... }` ejecuta una transacción atómica fuera del hilo principal y emite automáticamente el nuevo estado a todos los observadores. Úsalo para conjuntos pequeños de pares clave-valor o configuraciones tipadas; para tablas, consultas o cientos de registros usa Room.

#### Glosario del tema

- **Preferences DataStore**
  - **Definición técnica:** Implementación de Jetpack DataStore que guarda pares clave-valor tipados (`booleanPreferencesKey`, `stringPreferencesKey`) en un archivo binario mediante corrutinas y expone `Flow<Preferences>`.
  - **En palabras sencillas:** El sucesor moderno de `SharedPreferences` que nunca traba la pantalla y avisa automáticamente cuando un ajuste cambia.
  - **Ejemplo:** `context.ajustesDataStore.edit { it[altoContraste] = activo }` y `altoContrasteFlow`.
  - **Error típico:** Crear múltiples instancias de `DataStore` apuntando al mismo archivo `"ajustes"` (por ejemplo, instanciándolo dentro de una clase en vez de usar el delegado `by preferencesDataStore(...)` a nivel superior), lo que lanza `IllegalStateException: There are multiple DataStores active for the same file`.

- **Proto DataStore**
  - **Definición técnica:** Variante de DataStore respaldada por Protocol Buffers que valida un esquema fuertemente tipado en tiempo de compilación y facilita migraciones estructuradas.
  - **En palabras sencillas:** Un DataStore con molde estricto para configuraciones complejas donde no quieres depender de nombres de clave en texto.
  - **Ejemplo:** Guardar un objeto `PreferenciasConductor` con modo mapa, unidad de peso y filtros activos.
  - **Error típico:** Intentar almacenar listas grandes o cachés relacionales (como 2000 entregas) dentro de DataStore en vez de Room, penalizando lectura y escritura completa del archivo en cada cambio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
package com.academia.ajustes

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.ajustesDataStore by preferencesDataStore("ajustes")

class AjustesRepository(private val context: Context) {
    private val altoContraste = booleanPreferencesKey("alto_contraste")

    val altoContrasteFlow: Flow<Boolean> = context.ajustesDataStore.data
        .map { it[altoContraste] ?: false }

    suspend fun cambiarAltoContraste(activo: Boolean) {
        context.ajustesDataStore.edit { it[altoContraste] = activo }
    }
}
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew :app:compileDebugKotlin :app:testDebugUnitTest
./gradlew :app:test
```

> **Trampa común:** Declarar `private val Context.ajustesDataStore by preferencesDataStore("ajustes")` dentro del cuerpo de `AjustesRepository` en lugar de a nivel de archivo (*top-level*) crea una instancia distinta cada vez que se construye el repositorio, provocando un crash de DataStore por múltiples instancias sobre el mismo archivo.

#### Ejercicio verificable 2
En `AjustesRepository`, ¿qué valor emite `altoContrasteFlow` la primera vez que se instala la app antes de llamar a `cambiarAltoContraste(...)`? Si ahora necesitas guardar el historial de 1500 entregas con búsqueda por cliente y estado, ¿deberías agregarlo a `ajustesDataStore` o a Room, y por qué?

<details>
<summary>Ver solución comentada</summary>

La primera vez la clave `alto_contraste` no existe, por lo que `it[altoContraste]` es `null` y el operador Elvis `?: false` hace que `altoContrasteFlow` emita `false`. El historial de 1500 entregas con búsquedas y filtros debe ir en **Room**, no en DataStore, porque DataStore reescribe el archivo completo en cada transacción y no soporta índices ni consultas SQL parciales.

</details>

**Respuesta esperada:** Emite `false` por defecto; el historial de 1500 entregas con búsqueda corresponde a Room porque DataStore está diseñado para configuraciones pequeñas y no soporta consultas parciales ni índices.

</details>

### Tema 3: Paging 3, estados de carga y RemoteMediator · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Implementar un `PagingSource` con cálculo correcto de `prevKey`, `nextKey` y `getRefreshKey` para cargar colecciones paginadas bajo demanda.
- Distinguir los estados de carga (`LoadState.Loading`, `LoadState.Error`) para `refresh` y `append` en Compose con `collectAsLazyPagingItems`.
- Explicar cuándo introducir `RemoteMediator` para combinar red paginada con Room como única fuente de verdad offline-first.

> **Problema real:** Un endpoint devuelve 10 000 entregas históricas en una sola respuesta JSON; la app tarda segundos en descargar, dispara picos de memoria (`OutOfMemoryError`) y congela la UI. Al intentar paginar a mano con un contador `pagina++` en el ViewModel, aparecen duplicados, páginas saltadas al rotar y errores imposibles de reintentar limpiamente.

> **Modelo mental:** Paging 3 automatiza la ventana deslizante de datos: `PagingSource` sabe cómo pedir una página dada una clave (`params.key`), `Pager` coordina precarga y caché en `viewModelScope` (`cachedIn`), y cuando necesitas soporte offline, `RemoteMediator` actúa como puente que descarga páginas remotas y las inserta en Room en una transacción mientras la UI siempre lee desde el `PagingSource` de Room.

#### LA ANALOGÍA
`PagingSource` carga una fuente; `Pager` expone `Flow<PagingData<T>>`; Compose consume
con `collectAsLazyPagingItems`. `LoadState` distingue refresh y append. Cuando Room es
la fuente de verdad, `RemoteMediator` trae páginas remotas y las escribe en una
transacción. **Analogía:** el catálogo entrega bandejas bajo demanda; RemoteMediator
repone el depósito local, no entrega directamente a cada pantalla.

#### Glosario del tema

- **`PagingSource<Key, Value>`**
  - **Definición técnica:** Componente que define cómo recuperar páginas incrementales de una única fuente (red o Room) implementando `load(params)` y `getRefreshKey(state)`.
  - **En palabras sencillas:** El proveedor que sabe traer "la página N" y avisar cuál es la anterior y la siguiente.
  - **Ejemplo:** `EntregasPagingSource` devuelve `LoadResult.Page(data, prevKey, nextKey)` o `LoadResult.Error(error)`.
  - **Error típico:** Lanzar excepciones no capturadas dentro de `load()` en lugar de capturarlas y retornar `LoadResult.Error(error)`, cerrando la app en vez de mostrar el botón de reintento.

- **`RemoteMediator`**
  - **Definición técnica:** Señalizador de Paging 3 que detecta cuando el `PagingSource` local (Room) se queda sin datos, descarga la siguiente página remota y la persiste atómicamente junto a sus claves remotas (`RemoteKeys`).
  - **En palabras sencillas:** El repositor que rellena la base de datos local desde internet sin que la pantalla hable nunca con la red directamente.
  - **Ejemplo:** Al llegar al final de las entregas cacheadas en Room, `RemoteMediator` pide la siguiente página a Retrofit y la inserta en una transacción `withTransaction`.
  - **Error típico:** Usar `RemoteMediator` cuando no necesitas caché offline (añade complejidad innecesaria frente a un `PagingSource` de red directo).

- **`cachedIn(viewModelScope)`**
  - **Definición técnica:** Operador sobre `Flow<PagingData<T>>` que comparte y retiene las páginas ya cargadas dentro del ciclo de vida del `ViewModel`, sobreviviendo a cambios de configuración.
  - **En palabras sencillas:** Guardar en el ViewModel las páginas que ya descargaste para no volver a pedir la página 1 cada vez que rotas el teléfono.
  - **Ejemplo:** `Pager(PagingConfig(pageSize = 20)) { EntregasPagingSource(...) }.flow.cachedIn(viewModelScope)`.
  - **Error típico:** Omitir `cachedIn(viewModelScope)` o aplicar `.map { ... }` después de `cachedIn`, provocando recargas completas o errores de doble recolección.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
package com.academia.paging

import androidx.paging.PagingSource
import androidx.paging.PagingState

data class Entrega(val id: Int)

class EntregasPagingSource(
    private val cargar: suspend (pagina: Int, tamano: Int) -> List<Entrega>
) : PagingSource<Int, Entrega>() {
    override suspend fun load(params: LoadParams<Int>): LoadResult<Int, Entrega> = try {
        val pagina = params.key ?: 1
        val datos = cargar(pagina, params.loadSize)
        LoadResult.Page(
            data = datos,
            prevKey = if (pagina == 1) null else pagina - 1,
            nextKey = if (datos.isEmpty()) null else pagina + 1,
        )
    } catch (error: Exception) {
        LoadResult.Error(error)
    }

    override fun getRefreshKey(state: PagingState<Int, Entrega>): Int? =
        state.anchorPosition?.let(state::closestPageToPosition)?.let { page ->
            page.prevKey?.plus(1) ?: page.nextKey?.minus(1)
        }
}
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew :app:testDebugUnitTest --tests '*PagingSource*'
```

> **Trampa común:** En `EntregasPagingSource`, si `cargar(pagina, params.loadSize)` devuelve una lista vacía, `nextKey` debe ser `null` para indicarle a Paging 3 que llegó al final de la colección; devolver `pagina + 1` incondicionalmente provoca un bucle infinito de peticiones vacías al servidor.

#### Ejercicio verificable 3
En `EntregasPagingSource`, ¿qué valores exactos de `prevKey` y `nextKey` devuelve `load()` cuando: (1) se carga la primera página (`params.key == null`) y `cargar` devuelve 20 entregas, y (2) se carga la página `3` y `cargar` devuelve `emptyList()`? ¿Qué sucede si `cargar` lanza una `IOException`?

<details>
<summary>Ver solución comentada</summary>

(1) Como `params.key` es `null`, `pagina` toma `1`; `prevKey` es `null` (no hay página anterior a la 1) y `nextKey` es `2` porque `datos` no está vacía. (2) En la página `3` con lista vacía, `prevKey` es `2` y `nextKey` es `null` (fin de paginación). Si `cargar` lanza una `IOException`, el bloque `catch` la convierte en `LoadResult.Error(error)` para que la UI muestre el estado de error y permita llamar a `retry()`.

</details>

**Respuesta esperada:** (1) `prevKey = null`, `nextKey = 2`; (2) `prevKey = 2`, `nextKey = null`; ante una `IOException` retorna `LoadResult.Error(error)` en lugar de crashear la app.

</details>

### Tema 4: FCM, permiso de notificaciones y sincronización confiable · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Implementar un `FirebaseMessagingService` que renueve el token de forma segura y valide el payload entrante antes de actuar.
- Tratar cada notificación push como una **señal de sincronización** que encola un trabajo único en `WorkManager` hacia la API autenticada y Room.
- Configurar el permiso `POST_NOTIFICATIONS` en Android 13+ y declarar el servicio con `android:exported="false"` en el manifiesto.

> **Problema real:** Una app confía ciegamente en el cuerpo JSON de un mensaje push para actualizar el estado de una entrega en pantalla o ejecuta una petición HTTP larga directamente dentro de `onMessageReceived`. En producción, los mensajes push llegan fuera de orden, se pierden en modo Doze o el sistema mata el proceso tras pocos segundos, dejando el estado local desincronizado.

> **Modelo mental:** FCM es un timbre de puerta, no una base de datos ni una cola transaccional garantizada. Cuando suena el timbre (`onMessageReceived` con `envio_id`), la app valida el identificador y programa un trabajo idempotente en `WorkManager`; este consulta la API autenticada y actualiza Room, que sigue siendo la única fuente de verdad de la UI.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    F[FCM: envio_id] --> S[MessagingService]
    S --> W[Trabajo único en WorkManager]
    W --> A[API autenticada]
    A --> R[Room: fuente local de verdad]
    R --> U[UI observa Flow]
    U -. no toma el push como estado final .-> F
```

1. **Recepción del aviso mínimo:** Cuando llega un push de FCM, `MessagingService.onMessageReceived` extrae únicamente el identificador (`envio_id`) en lugar de confiar en un payload que pudo llegar tarde, duplicado o fuera de orden.
2. **Delegación a trabajo persistente:** El servicio encola un trabajo único e idempotente en `WorkManager` para que el sistema garantice su ejecución con red disponible y reintentos, sin bloquear ni expirar el breve presupuesto de tiempo de `onMessageReceived`.
3. **Actualización desde la fuente real:** El worker consulta la API autenticada, persiste el estado oficial en Room y la UI reacciona automáticamente observando el `Flow` de Room, nunca tomando el mensaje push como verdad final.

#### Glosario del tema

- **Token de registro FCM (`onNewToken`)**
  - **Definición técnica:** Identificador opaco emitido por Firebase Cloud Messaging que direcciona mensajes a una instancia concreta de la app y rota periódicamente al reinstalar, restaurar o limpiar datos.
  - **En palabras sencillas:** La dirección postal temporal del teléfono que debes enviar a tu backend cada vez que cambia.
  - **Ejemplo:** `onNewToken(token)` encola un envío autenticado al backend sin registrar el token en `Logcat`.
  - **Error típico:** Registrar el token solo en el primer login y olvidar implementar `onNewToken`, dejando al usuario sin recibir notificaciones tras una rotación de token.

- **Push como señal (*tickle / sync trigger*)**
  - **Definición técnica:** Patrón donde el mensaje FCM solo transporta un identificador mínimo (`envio_id`) para disparar una sincronización autenticada con `WorkManager` en vez de enviar datos sensibles o estado completo.
  - **En palabras sencillas:** El push solo avisa "hubo un cambio en el envío RF-42"; la app luego va a buscar la verdad al servidor seguro.
  - **Ejemplo:** Validar `envioId.matches(Regex("RF-[0-9]+"))` y llamar a `SincronizacionEnvio.encolar(applicationContext, envioId)`.
  - **Error típico:** Enviar datos personales o financieros dentro del payload del push (que atraviesa servidores de terceros y puede quedar en notificaciones) o ejecutar llamadas de red bloqueantes dentro de `onMessageReceived`.

- **Permiso `POST_NOTIFICATIONS` (Android 13+ / API 33)**
  - **Definición técnica:** Permiso en tiempo de ejecución obligatorio desde Android 13 para mostrar notificaciones visibles al usuario (no impide recibir mensajes de datos silenciosos en `onMessageReceived`).
  - **En palabras sencillas:** Desde Android 13 debes pedir permiso al usuario antes de mostrarle avisos en la barra de notificaciones.
  - **Ejemplo:** Solicitar `Manifest.permission.POST_NOTIFICATIONS` contextualmente cuando el repartidor activa alertas de nuevas rutas.
  - **Error típico:** Asumir que denegar `POST_NOTIFICATIONS` desactiva FCM por completo o pedirlo antes de que el usuario entienda qué notificaciones recibirá.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
package com.academia.push

import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

class RutaFlowMessagingService : FirebaseMessagingService() {
    override fun onNewToken(token: String) {
        // En producción: encolar registro autenticado; nunca imprimir el token.
        TokenPendiente.guardar(token)
    }

    override fun onMessageReceived(message: RemoteMessage) {
        val envioId = message.data["envio_id"] ?: return
        if (!envioId.matches(Regex("RF-[0-9]+"))) return
        SincronizacionEnvio.encolar(applicationContext, envioId)
    }
}
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew :app:processDebugMainManifest :app:testDebugUnitTest
./gradlew :app:test
grep -R "MESSAGING_EVENT\|exported=\"false\"" app/build/intermediates/merged_manifests
```

> **Trampa común:** Imprimir el token FCM con `Log.d("FCM", token)` en builds de producción expone credenciales de direccionamiento en logs del dispositivo; además, declarar el `FirebaseMessagingService` con `android:exported="true"` permite que apps maliciosas locales envíen intents falsificados a tu servicio. Decláralo siempre con `android:exported="false"`.

#### Ejercicio verificable 4
En `RutaFlowMessagingService.onMessageReceived`, llegan dos mensajes de datos: el primero trae `envio_id = "RF-804"` y el segundo trae `envio_id = "../admin"`. ¿Qué hace el servicio con cada uno y por qué delega la descarga real a `WorkManager` en vez de llamar a Retrofit directamente dentro de `onMessageReceived`?

<details>
<summary>Ver solución comentada</summary>

El primero cumple la expresión regular `RF-[0-9]+`, así que encola un trabajo único en `WorkManager` para sincronizar `RF-804`. El segundo falla la validación de formato y retorna de inmediato sin encolar nada (defensa contra inyección o payloads corruptos). Se delega a `WorkManager` porque `onMessageReceived` tiene una ventana de ejecución muy corta (~10–20 segundos) y no garantiza reintentos con backoff si no hay red en ese instante.

</details>

**Respuesta esperada:** Acepta `"RF-804"` y encola el trabajo en `WorkManager`; descarta `"../admin"` por no cumplir `RF-[0-9]+`. Delega a `WorkManager` para respetar el límite de tiempo de `onMessageReceived` y garantizar reintentos confiables ante falta de red.

</details>

### Tema 5: Interfaces adaptativas para teléfono, tablet y foldable · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Adaptar navegación y distribución (`UNA_PANTALLA` vs `LISTA_Y_DETALLE`) según el tamaño real de la ventana (*Window Size Classes*) y no según el modelo de hardware.
- Preservar la selección y los datos fuera del layout para que sobrevivan sin pérdidas al redimensionar en *split-screen* o desplegar un *foldable*.
- Diseñar pruebas unitarias y de UI para verificar teléfono, tablet, pantalla dividida y posturas con bisagra.

> **Problema real:** Una app comprueba `if (esTablet)` al iniciar y bloquea la orientación vertical. Cuando un repartidor abre la app en pantalla dividida (*split-screen*) junto a Google Maps o despliega un teléfono plegable, la interfaz se estira de forma ilegible, pierde la entrega seleccionada y coloca botones justo encima de la bisagra.

> **Modelo mental:** En Android moderno nunca diseñas para "teléfono" o "tablet": diseñas para el **tamaño actual de la ventana** (`Compact`, `Medium`, `Expanded`) y su postura física. La estructura visual cambia dinámicamente (barra inferior -> riel lateral, pantalla única -> lista + detalle), mientras el estado de selección permanece elevado en el ViewModel intacto ante cualquier transición.

#### LA ANALOGÍA
Diseño adaptativo responde al tamaño de la ventana, no al modelo del dispositivo.
Compact suele usar una pantalla; medium/expanded puede usar lista y detalle simultáneos,
con `NavigationSuiteScaffold` eligiendo barra o rail. Los datos y la selección viven
fuera del layout para sobrevivir al cambio. **Analogía:** el mismo inventario se organiza
en un mostrador pequeño o una bodega; no cambia el contenido, cambia su distribución.

La decisión se reevalúa cuando cambia la ventana: una bisagra puede introducir una zona
no utilizable, así que el ancho por sí solo no autoriza colocar controles sobre el
pliegue. Teclado, foco y orden semántico deben conservar una secuencia comprensible
aunque los componentes cambien de columna.

```mermaid
flowchart TD
    W[Tamaño y postura actuales] --> C{Espacio útil}
    C -->|Compacto| O[Una superficie + barra]
    C -->|Medio| M[Rail o dos paneles si caben]
    C -->|Expandido| E[Lista y detalle]
    O --> S[Estado compartido fuera del layout]
    M --> S
    E --> S
```

#### CÓMO FUNCIONA
La función pura `presentacion(ancho: Ancho)` desacopla la regla de decisión adaptativa de los widgets Compose, permitiendo verificar en tests unitarios rápidos que `COMPACTO` renderiza una sola superficie mientras `MEDIO` y `EXPANDIDO` habilitan lista y detalle simultáneos compartiendo el mismo estado de selección elevado.

#### Glosario del tema

- **Window Size Classes (`Compact`, `Medium`, `Expanded`)**
  - **Definición técnica:** Puntos de corte estandarizados de ancho y alto de la ventana actual (por ejemplo, `< 600 dp` Compact, `600–839 dp` Medium, `>= 840 dp` Expanded) usados para decidir layouts adaptativos.
  - **En palabras sencillas:** Categorías de espacio disponible en tu ventana ahora mismo, sin importar si estás en un celular, una tablet o media pantalla dividida.
  - **Ejemplo:** Mapear `WindowWidthSizeClass` a `Ancho.COMPACTO`, `MEDIO` o `EXPANDIDO` para elegir `UNA_PANTALLA` o `LISTA_Y_DETALLE`.
  - **Error típico:** Consultar el tamaño físico de la pantalla del dispositivo (`DisplayMetrics` globales) en vez de los límites de la ventana actual, rompiendo el modo *split-screen*.

- **`NavigationSuiteScaffold`**
  - **Definición técnica:** Componente adaptativo de Material 3 que alterna automáticamente entre `NavigationBar` (inferior), `NavigationRail` (lateral) o `NavigationDrawer` según el tamaño de ventana.
  - **En palabras sencillas:** Un contenedor inteligente que mueve tu menú de abajo hacia el costado cuando aparece más espacio horizontal.
  - **Ejemplo:** Pasar los destinos de RutaFlow a `NavigationSuiteScaffold` para que en teléfono use barra inferior y en tablet riel lateral.
  - **Error típico:** Duplicar la lógica de navegación y el estado seleccionado dentro de dos árboles completamente separados (`if (compact) PantallaA() else PantallaB()`), perdiendo la selección al redimensionar.

- **Postura / Bisagra (*FoldingFeature*)**
  - **Definición técnica:** Información provista por Jetpack WindowManager sobre pliegues físicos (`separating`, `occluding`, orientación) para evitar colocar contenido interactivo sobre la bisagra de un dispositivo plegable.
  - **En palabras sencillas:** Saber dónde se dobla la pantalla para poner la lista a un lado del pliegue y el detalle al otro.
  - **Ejemplo:** Alinear la división de `ListDetailPaneScaffold` con los límites del `FoldingFeature`.
  - **Error típico:** Bloquear `android:screenOrientation="portrait"` o `resizeableActivity="false"`, degradando la experiencia en tablets, foldables y ChromeOS y afectando las métricas de calidad de Google Play.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
package com.academia.adaptive

enum class Ancho { COMPACTO, MEDIO, EXPANDIDO }
enum class Presentacion { UNA_PANTALLA, LISTA_Y_DETALLE }

fun presentacion(ancho: Ancho): Presentacion = when (ancho) {
    Ancho.COMPACTO -> Presentacion.UNA_PANTALLA
    Ancho.MEDIO, Ancho.EXPANDIDO -> Presentacion.LISTA_Y_DETALLE
}
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew :app:testDebugUnitTest --tests '*Adaptive*' :app:connectedDebugAndroidTest
```

> **Trampa común:** Guardar `entregaSeleccionadaId` dentro de un `remember` local del panel de lista hace que al cambiar la ventana de `EXPANDIDO` a `COMPACTO` (por ejemplo, al cerrar un plegable) el nodo se desmonte y el usuario pierda la entrega que estaba consultando. Mantén el ID seleccionado en el `ViewModel` o en `rememberSaveable` por encima de la bifurcación de layout.

#### Ejercicio verificable 5
Un usuario abre la app en una tablet de 10 pulgadas en modo *split-screen* ocupando solo un tercio de la pantalla (`380 dp` de ancho), selecciona la entrega `"RF-12"` y luego arrastra el divisor hasta ocupar toda la pantalla (`960 dp`). ¿Qué valor de `Presentacion` debe devolver `presentacion(...)` antes y después del cambio, y dónde debe vivir `"RF-12"` para no perderse en la transición?

<details>
<summary>Ver solución comentada</summary>

A `380 dp` el ancho de ventana es `COMPACTO`, por lo que `presentacion(Ancho.COMPACTO)` devuelve `UNA_PANTALLA` (aunque el hardware sea una tablet). Al ampliar a `960 dp`, pasa a `EXPANDIDO` y devuelve `LISTA_Y_DETALLE`. Para que `"RF-12"` siga abierta en el panel de detalle tras el cambio, su ID debe vivir fuera del layout (en el `ViewModel` o estado elevado con `rememberSaveable`).

</details>

**Respuesta esperada:** Pasa de `UNA_PANTALLA` (`COMPACTO`, 380 dp) a `LISTA_Y_DETALLE` (`EXPANDIDO`, 960 dp); el ID `"RF-12"` debe vivir en el `ViewModel` o estado elevado por encima del layout adaptativo.

</details>

### Tema 6: Credential Manager, passkeys y verificación en servidor · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Implementar inicio de sesión con **Credential Manager** y passkeys (`GetPublicKeyCredentialOption`) consumiendo un reto (*challenge*) WebAuthn generado por el servidor.
- Explicar el flujo criptográfico completo (challenge de un solo uso -> firma con clave privada local -> verificación de assertion en servidor).
- Separar claramente la autenticación biométrica local del dispositivo de la emisión de sesión y autorización real del backend.

> **Problema real:** Un equipo implementa "login biométrico" mostrando `BiometricPrompt` y, si devuelve `onAuthenticationSucceeded`, guarda `logueado = true` en local o envía el `userId` en texto plano al servidor. Un atacante con acceso a la red o a un dispositivo rooteado puede saltarse la biometría o suplantar cualquier usuario sin poseer ninguna clave criptográfica.

> **Modelo mental:** Una passkey usa criptografía asimétrica estándar (WebAuthn/FIDO2): el servidor genera un `challenge` aleatorio de un solo uso, Credential Manager desbloquea la clave privada del usuario en el dispositivo y firma el reto junto con el origen de la app, y el servidor verifica esa firma con la clave pública registrada antes de emitir un token de sesión. El cliente nunca "se aprueba a sí mismo".

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant A as App Android
    participant S as Servidor
    participant C as Credential Manager
    A->>S: solicita challenge de un solo uso
    S-->>A: opciones WebAuthn y challenge
    A->>C: getCredential(opciones)
    C-->>A: respuesta firmada
    A->>S: assertion completa
    S-->>A: sesión si origen, firma y challenge son válidos
```

1. **Solicitud de reto único al servidor:** La app pide iniciar sesión y el backend genera un `challenge` criptográfico aleatorio de un solo uso junto con las opciones WebAuthn (`rpId`, credenciales permitidas), evitando ataques de repetición.
2. **Firma local con Credential Manager:** La app pasa esas opciones a `CredentialManager.getCredential`; el dispositivo verifica al usuario (biometría o PIN) y firma el reto y el origen con la clave privada de la passkey sin que dicha clave salga nunca del equipo.
3. **Verificación en el backend:** La app envía la *assertion* firmada al servidor, que valida el origen, la firma con la clave pública almacenada y la vigencia del `challenge` antes de emitir una sesión válida.

#### Glosario del tema

- **Passkey (WebAuthn / FIDO2)**
  - **Definición técnica:** Credencial basada en criptografía de clave pública vinculada al dominio/app (*Relying Party*) donde la clave privada nunca abandona el gestor seguro del dispositivo y solo firma retos criptográficos del servidor.
  - **En palabras sencillas:** Una llave digital resistente al phishing que reemplaza la contraseña y solo funciona en tu app y dominio auténticos.
  - **Ejemplo:** `GetPublicKeyCredentialOption(opcionesJson)` devuelve un `PublicKeyCredential` con `authenticationResponseJson`.
  - **Error típico:** Generar el `challenge` en el cliente Android o reutilizar el mismo reto entre intentos, permitiendo ataques de repetición (*replay attacks*).

- **Credential Manager (`androidx.credentials`)**
  - **Definición técnica:** API unificada de Jetpack que coordina el inicio de sesión con passkeys, contraseñas guardadas e inicios de sesión federados mediante proveedores del sistema.
  - **En palabras sencillas:** La ventanilla única de Android para iniciar sesión con huella, passkeys o contraseñas sin integrar cinco SDKs distintos.
  - **Ejemplo:** `CredentialManager.create(context).getCredential(context, request)`.
  - **Error típico:** Pasar `applicationContext` en lugar de un `Activity` `Context` a `getCredential`, impidiendo que el sistema muestre la hoja modal de selección de credenciales.

- **Digital Asset Links (`assetlinks.json`)**
  - **Definición técnica:** Archivo JSON alojado en `https://<tu-dominio>/.well-known/assetlinks.json` que asocia criptográficamente tu dominio web con el `packageName` y la huella SHA-256 de tu app Android.
  - **En palabras sencillas:** El certificado público en tu sitio web que demuestra que tu app Android pertenece legítimamente a ese dominio.
  - **Ejemplo:** Incluir la huella SHA-256 de la clave de firma de Play en `assetlinks.json` para que las passkeys del dominio funcionen en la app.
  - **Error típico:** Registrar solo la huella SHA-256 de `debug` y olvidar agregar la de `Play App Signing`, haciendo que las passkeys fallen al publicar en producción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
package com.academia.identidad

import android.content.Context
import androidx.credentials.CredentialManager
import androidx.credentials.GetCredentialRequest
import androidx.credentials.GetPublicKeyCredentialOption
import androidx.credentials.PublicKeyCredential

class IniciarSesion(private val context: Context, private val api: IdentidadApi) {
    suspend fun ejecutar(): String {
        val opcionesJson = api.crearChallenge()
        val request = GetCredentialRequest(
            listOf(GetPublicKeyCredentialOption(opcionesJson))
        )
        val respuesta = CredentialManager.create(context).getCredential(context, request)
        val passkey = respuesta.credential as? PublicKeyCredential
            ?: error("tipo de credencial no soportado")
        return api.verificarYCrearSesion(passkey.authenticationResponseJson)
    }
}
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew :app:compileDebugKotlin :app:testDebugUnitTest
./gradlew :app:test
```

> **Trampa común:** No capturar `GetCredentialCancellationException` ni `NoCredentialException` al llamar a `getCredential(...)` hace que, si el usuario cierra el selector de passkey o aún no tiene una creada en el dispositivo, la app sufra un cierre inesperado en vez de ofrecer el flujo alternativo de registro o inicio de sesión.

#### Ejercicio verificable 6
En `IniciarSesion.ejecutar()`, el servidor envía `opcionesJson` con un `challenge`, `CredentialManager` devuelve `passkey.authenticationResponseJson` y el cliente lo envía a `api.verificarYCrearSesion(...)`. ¿Qué tres verificaciones mínimas debe hacer el servidor antes de emitir la sesión, y por qué la app no puede simplemente aceptar el resultado de `getCredential()` como prueba suficiente de sesión?

<details>
<summary>Ver solución comentada</summary>

El servidor debe verificar: (1) que el `challenge` firmado coincide con el que emitió recientemente y que no fue usado antes (consumirlo una sola vez), (2) que el origen/RP ID corresponde a la app o dominio autorizado, y (3) que la firma criptográfica es válida usando la clave pública almacenada para ese usuario. La app no puede confiar solo en `getCredential()` porque el cliente corre en un dispositivo bajo control del usuario y solo el backend puede emitir sesiones confiables.

</details>

**Respuesta esperada:** El servidor debe validar `challenge` de un solo uso, origen/RP ID y firma criptográfica con la clave pública registrada; el cliente nunca puede autootorgarse una sesión sin verificación en backend.

</details>

### Tema 7: Play Integrity API: comprobar en el servidor que la petición viene de tu app real · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Preparar un `StandardIntegrityTokenProvider` al inicio de la app y solicitar un token de integridad vinculado a una acción concreta mediante `requestHash`.
- Diseñar la lógica de decisión en el servidor tras decodificar el veredicto con Google (`appRecognitionVerdict`, `deviceRecognitionVerdict`, `requestHash`).
- Aplicar respuestas graduadas (`ACEPTAR`, `VERIFICAR_EXTRA`, `RECHAZAR`) sin bloquear innecesariamente a usuarios legítimos ni exceder cuotas de la API.

> **Problema real:** Un grupo de atacantes reempaqueta el APK de RutaFlow para falsificar confirmaciones de entrega y cobrar bonos fraudulentos enviando peticiones `POST /entregas` desde scripts o dispositivos manipulados. Las validaciones hechas dentro de la app Android son triviales de parchear en el APK modificado.

> **Modelo mental:** Play Integrity es una atestación criptográfica firmada por Google y verificada exclusivamente en tu servidor. Al ligar cada token a un `requestHash` derivado de la acción (`codigo|epochSegundos`), el servidor confirma simultáneamente que la app no fue alterada (`PLAY_RECOGNIZED`), el estado del dispositivo y que el token no fue robado de otra petición anterior.

#### LA ANALOGÍA
**Conceptos clave:** atestación, token de integridad, nonce o `requestHash`, veredicto de app (`appRecognitionVerdict`), de dispositivo (`deviceRecognitionVerdict`) y de cuenta, decodificación en servidor.

Flujo de una **solicitud estándar**:

1. La app prepara el proveedor con `prepareIntegrityToken` (una vez, al iniciar).
2. Al confirmar la entrega, pide un token con un **`requestHash`**: el hash de los datos de la acción (envío, hora). Así el token solo sirve para esa acción.
3. El servidor envía el token a la API `decodeIntegrityToken` de Google y recibe el **veredicto**.
4. El servidor compara el `requestHash` y decide.

| Veredicto | Valor esperado |
|---|---|
| app | `PLAY_RECOGNIZED`: la app es la tuya, sin modificar |
| dispositivo | contiene `MEETS_DEVICE_INTEGRITY` |
| cuenta | `LICENSED` si la cuenta obtuvo la app desde Play |

La decisión **siempre** se toma en el servidor: la app nunca decide si es confiable.

**Analogía:** es el sello de seguridad de un documento que el banco revisa en su oficina, no el cliente en su casa. La analogía falla en que un sello válido no dice que la persona sea honesta, solo que el documento es auténtico.

**Límite de uso:** no bloquees todo ante un veredicto negativo: hay dispositivos legítimos sin la integridad más alta. Usa la señal para pedir verificación extra o revisar, no como única defensa. La API tiene cuotas diarias.

```mermaid
sequenceDiagram
    participant A as App del conductor
    participant P as Play Integrity
    participant S as API RutaFlow
    participant G as Google (decode)
    A->>P: request(requestHash de la entrega)
    P-->>A: token
    A->>S: POST /entregas + token
    S->>G: decodeIntegrityToken
    G-->>S: veredicto
    S->>S: compara requestHash y decide
```

#### CÓMO FUNCIONA
Al iniciar la app, `Integridad.preparar()` calienta el proveedor estándar una sola vez para minimizar latencia. Cuando el conductor confirma una entrega, `tokenParaEntrega` calcula el `SHA-256` de `"$codigo|$epochSegundos"`, obtiene un token firmado para ese `requestHash` y lo envía al backend; allí `decidir()` evalúa el veredicto descifrado por Google en orden estricto: coincidencia de hash, integridad del binario y confianza del dispositivo.

#### Glosario del tema

- **`requestHash` (vinculación de acción)**
  - **Definición técnica:** Resumen criptográfico (como SHA-256) de los parámetros críticos de una solicitud de negocio incluido al pedir un token estándar de Play Integrity para impedir su reutilización en otra operación.
  - **En palabras sencillas:** Grabar el número de envío y la hora dentro del sello de seguridad para que no puedan despegarlo y pegarlo en otro envío.
  - **Ejemplo:** `MessageDigest.getInstance("SHA-256").digest("$codigo|$epochSegundos".toByteArray())`.
  - **Error típico:** Pedir un token con un `requestHash` vacío o fijo, permitiendo que un atacante reutilice un token legítimo capturado para aprobar entregas distintas.

- **Veredictos de integridad (`appRecognitionVerdict` / `deviceRecognitionVerdict`)**
  - **Definición técnica:** Campos del JSON devuelto por `decodeIntegrityToken` en el servidor que indican si el binario coincide con el firmado por Play (`PLAY_RECOGNIZED`) y si el dispositivo cumple integridad básica o fuerte (`MEETS_DEVICE_INTEGRITY`).
  - **En palabras sencillas:** El informe que Google entrega a tu servidor diciendo si la app es auténtica y si el teléfono parece confiable.
  - **Ejemplo:** `veredicto.app != "PLAY_RECOGNIZED" -> Decision.RECHAZAR`.
  - **Error típico:** Evaluar el veredicto dentro de la app Android en vez del servidor, o rechazar permanentemente todos los dispositivos que solo fallen `MEETS_STRONG_INTEGRITY` sin ofrecer verificación adicional.

- **Solicitud estándar (`StandardIntegrityManager`)**
  - **Definición técnica:** Modo recomendado de Play Integrity API que separa una preparación inicial (`prepareIntegrityToken`) de solicitudes rápidas posteriores (`request`), reduciendo latencia y consumo de cuota.
  - **En palabras sencillas:** Precalentar el canal una vez al abrir la app para que pedir sellos en acciones críticas sea casi instantáneo.
  - **Ejemplo:** `IntegrityManagerFactory.createStandard(contexto)` preparado al arrancar y reutilizado al confirmar entregas.
  - **Error típico:** Llamar a `prepareIntegrityToken` justo antes de cada petición HTTP, sumando segundos de latencia innecesaria en cada confirmación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
package co.rutaflow.conductor.integridad

import android.content.Context
import com.google.android.play.core.integrity.IntegrityManagerFactory
import com.google.android.play.core.integrity.StandardIntegrityManager.*
import java.security.MessageDigest
import kotlinx.coroutines.tasks.await

class Integridad(contexto: Context, private val numeroProyecto: Long) {
    private val gestor = IntegrityManagerFactory.createStandard(contexto)
    private var proveedor: StandardIntegrityTokenProvider? = null

    suspend fun preparar() { // una vez, al iniciar la app
        proveedor = gestor.prepareIntegrityToken(
            PrepareIntegrityTokenRequest.builder().setCloudProjectNumber(numeroProyecto).build()).await()
    }

    suspend fun tokenParaEntrega(codigo: String, epochSegundos: Long): String {
        val hash = MessageDigest.getInstance("SHA-256")
            .digest("$codigo|$epochSegundos".toByteArray())
            .joinToString("") { "%02x".format(it) }
        val token = requireNotNull(proveedor).request(
            StandardIntegrityTokenRequest.builder().setRequestHash(hash).build()).await()
        return token.token()
    }
}
```

```kotlin
package co.rutaflow.api

// Respuesta ya decodificada por la API de Google (playintegrity.googleapis.com/v1/{paquete}:decodeIntegrityToken).
data class Veredicto(val requestHash: String, val app: String, val dispositivo: List<String>)

enum class Decision { ACEPTAR, VERIFICAR_EXTRA, RECHAZAR }

fun decidir(veredicto: Veredicto, hashEsperado: String): Decision = when {
    veredicto.requestHash != hashEsperado -> Decision.RECHAZAR       // token de otra acción
    veredicto.app != "PLAY_RECOGNIZED" -> Decision.RECHAZAR          // app modificada o desconocida
    "MEETS_DEVICE_INTEGRITY" !in veredicto.dispositivo -> Decision.VERIFICAR_EXTRA
    else -> Decision.ACEPTAR
}
```

```bash
./gradlew bundleRelease   # sube el .aab a la pista de prueba interna de Play Console
# instala desde Play en un dispositivo de prueba y confirma una entrega
```

```text
App instalada desde Play en un dispositivo real: veredicto app PLAY_RECOGNIZED, dispositivo [MEETS_DEVICE_INTEGRITY] y decisión ACEPTAR.
La misma app instalada con un APK modificado: app UNRECOGNIZED_VERSION y decisión RECHAZAR.
Un token reutilizado para otra entrega: requestHash distinto y decisión RECHAZAR.
```

> **Trampa común:** Probar Play Integrity instalando la app directamente con `./gradlew installDebug` desde Android Studio siempre producirá `UNRECOGNIZED_VERSION` en `appRecognitionVerdict`, porque el APK no fue distribuido ni firmado por Google Play. Para pruebas reales, sube el `.aab` a una pista de prueba interna en Play Console e instálala desde la tienda.

#### Ejercicio verificable 7
Observa la función `decidir(veredicto, hashEsperado)` en el servidor. ¿Qué `Decision` devuelve para cada uno de estos casos?
1. `requestHash` coincide, `app = "PLAY_RECOGNIZED"`, `dispositivo = ["MEETS_BASIC_INTEGRITY"]` (sin `MEETS_DEVICE_INTEGRITY`).
2. `requestHash` coincide, `app = "UNRECOGNIZED_VERSION"`, `dispositivo = ["MEETS_DEVICE_INTEGRITY"]`.
3. `requestHash` no coincide, `app = "PLAY_RECOGNIZED"`, `dispositivo = ["MEETS_DEVICE_INTEGRITY"]`.

<details>
<summary>Ver solución comentada</summary>

1. `VERIFICAR_EXTRA`: el hash y el binario son válidos, pero falta `MEETS_DEVICE_INTEGRITY`, así que en vez de bloquear a un posible dispositivo legítimo sin certificación completa, se pide verificación adicional.
2. `RECHAZAR`: el binario fue modificado o instalado fuera de Play (`UNRECOGNIZED_VERSION`).
3. `RECHAZAR`: el `requestHash` distinto indica un intento de reutilizar un token emitido para otra entrega o momento.

</details>

**Respuesta esperada:** (1) `VERIFICAR_EXTRA`, (2) `RECHAZAR`, (3) `RECHAZAR`.

</details>

> **Hacia dónde vamos:** En el [Módulo 14: Compose Master](/curso/android/14) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Compose Master — pruebas, accesibilidad y animación**.
