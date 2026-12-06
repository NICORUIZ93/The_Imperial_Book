# Módulo 16: Publicación en Google Play

> **De dónde venimos:** En el [Módulo 15: Producción Android](/curso/android/15) cerraste *Práctica verificable de Producción Android*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Publicación en Google Play**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: Firma de la app · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Generar un archivo keystore (`.jks`) real fuera del repositorio Git usando `keytool` con algoritmo RSA de 2048 bits.
- Configurar `signingConfigs` en `app/build.gradle.kts` leyendo rutas y contraseñas desde variables de entorno para un build `release` seguro.
- Explicar el modelo de dos claves de Play App Signing y por qué perder la clave original sin Play App Signing bloquea las actualizaciones futuras.

> **Problema real:** Un equipo publica la versión 1.0 de su app en Google Play firmada con un archivo `.jks` guardado en el portátil de un desarrollador que luego deja la empresa o formatea el disco. Al intentar subir la versión 1.1 con una nueva keystore, Google Play rechaza el artefacto porque el certificado no coincide y los usuarios no pueden actualizar sobre la instalación existente.

> **Modelo mental:** En Android, la firma criptográfica es la identidad legal del paquete: el sistema operativo solo permite instalar una actualización sobre un `applicationId` existente si la firma coincide. Con Play App Signing, tu clave local es únicamente la "clave de subida" para autenticarte ante Google, mientras Google custodia la clave de firma definitiva en su infraestructura y permite restablecer la de subida si se pierde.

#### Glosario del tema

- **Keystore (`.jks` / `.p12`)**
  - **Definición técnica:** Almacén criptográfico protegido por contraseña que contiene uno o más pares de clave privada/pública y sus certificados X.509 asociados, identificados por un alias.
  - **En palabras sencillas:** La caja fuerte donde guardas el sello digital que demuestra que tú eres el autor de la app.
  - **Ejemplo:** `academia-upload.jks` con alias `subida` almacenado en `$HOME/claves-android/` y excluido en `.gitignore`.
  - **Error típico:** Comitear el `.jks` o escribir `storePassword = "..."` en texto plano dentro de `build.gradle.kts`, exponiendo la clave en el historial de Git.

- **Play App Signing**
  - **Definición técnica:** Servicio gestionado de Google Play que separa la clave de subida (*upload key*) de la clave de firma de la app (*app signing key*), encargándose de firmar los APKs entregados a los dispositivos.
  - **En palabras sencillas:** Google guarda tu sello definitivo en una bóveda y te da una llave reemplazable para subir versiones.
  - **Ejemplo:** Subes `app-release.aab` firmado con tu clave de subida; Play verifica tu huella SHA-256 y vuelve a firmar los splits con la clave de la app.
  - **Error típico:** Confundir la huella SHA-1/SHA-256 de la clave de subida con la de la clave de firma de Play al registrar APIs como Google Sign-In o Maps en producción.

- **Huella digital SHA-256**
  - **Definición técnica:** Resumen criptográfico de 256 bits derivado del certificado público del par de claves, usado para verificar identidad sin exponer la clave privada.
  - **En palabras sencillas:** El código de identificación único del certificado que puedes comparar a simple vista.
  - **Ejemplo:** Comparar la salida `SHA256:` de `keytool -printcert -jarfile app-release.aab` contra `keytool -list -v -keystore "$KEYSTORE_PATH"`.
  - **Error típico:** Verificar solo que el build compiló sin comprobar que el `.aab` realmente se firmó con el alias `release` y no con el certificado `debug`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── tu clave de subida (academia-upload.jks) ──┐
│  firma el .aab que subes a Play Console          │
└──────────┬─────────────────────────────┘
           │ Play comprueba la clave de subida
           ▼
┌── Play App Signing (clave de firma de la app) ┐
│  Google firma los APK que instalan los usuarios    │
│  clave de subida perdida → restablecimiento        │
└───────────────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p "$HOME/claves-android"                        # fuera del proyecto: nunca se sube a Git
export KEYSTORE_PATH="$HOME/claves-android/academia-upload.jks"
export KEYSTORE_PASSWORD="clave-de-prueba-academia"
export KEY_PASSWORD="clave-de-prueba-academia"
keytool -genkeypair -v -keystore "$KEYSTORE_PATH" -alias subida \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -storepass "$KEYSTORE_PASSWORD" -keypass "$KEY_PASSWORD" \
  -dname "CN=The Imperial Book, OU=Desarrollo, O=Academia, L=Ciudad, S=Estado, C=CL"
# por si alguien copia una clave dentro del proyecto, que Git la ignore
grep -qx '*.jks' .gitignore 2>/dev/null || echo '*.jks' >> .gitignore
```

```kotlin
android {
    // ...lo que ya tienes...
    signingConfigs {
        create("release") {
            storeFile = System.getenv("KEYSTORE_PATH")?.let { file(it) }
            storePassword = System.getenv("KEYSTORE_PASSWORD")
            keyAlias = "subida"
            keyPassword = System.getenv("KEY_PASSWORD")
        }
    }
    buildTypes {
        release {
            // ...lo que ya tienes (isMinifyEnabled, proguardFiles)...
            signingConfig = signingConfigs.getByName("release")
        }
    }
}
```

```bash
./gradlew :app:bundleRelease
keytool -printcert -jarfile app/build/outputs/bundle/release/app-release.aab | grep "SHA256:"
```

```bash
keytool -list -v -keystore "$KEYSTORE_PATH" -alias subida -storepass "$KEYSTORE_PASSWORD" | grep "SHA256:"
```

```bash
keytool -list -v -keystore "$HOME/claves-android/otra.jks" -alias subida -storepass "otra-clave" | grep "SHA256:"
keytool -list -v -keystore "$KEYSTORE_PATH" -alias subida -storepass "$KEYSTORE_PASSWORD" | grep "SHA256:"
```

> **Trampa común:** Usar `file(System.getenv("KEYSTORE_PATH"))` sin manejo de nulos hace que cualquier sincronización de Gradle en una máquina local sin esa variable (por ejemplo, al abrir el proyecto en otro equipo) falle con `NullPointerException`. Usa el operador seguro `?.let { file(it) }` como en el bloque anterior y valida las variables solo en la tarea de release en CI.

#### Ejercicio verificable 1
Ejecutas `./gradlew :app:bundleRelease` tras exportar `KEYSTORE_PATH`, `KEYSTORE_PASSWORD` y `KEY_PASSWORD`, y luego comparas la huella `SHA256:` del `.aab` con la de tu keystore. Si otro desarrollador genera una segunda keystore `otra.jks` con exactamente el mismo `-alias subida` y el mismo `-dname`, ¿producirá la misma huella SHA-256 o será rechazada al intentar actualizar la app en Play?

<details>
<summary>Ver solución comentada</summary>

Cada invocación de `keytool -genkeypair` genera un par de claves RSA criptográficamente distinto al azar, incluso si el alias, la contraseña y el Distinguished Name (`-dname`) son idénticos. Por eso la huella `SHA256:` del certificado será completamente diferente y Google Play rechazará el `.aab` firmado con `otra.jks` salvo que se tramite un restablecimiento oficial de la clave de subida en Play Console.

</details>

**Respuesta esperada:** La huella SHA-256 será distinta porque el par de claves RSA se genera aleatoriamente; Play Console rechazará el artefacto hasta que se firme con la keystore original o se restablezca la clave de subida mediante Play App Signing.

</details>

### Tema 2: App Bundle vs APK · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Explicar por qué Google Play exige Android App Bundle (`.aab`) en lugar de un APK universal para nuevas publicaciones.
- Describir cómo Dynamic Delivery genera Split APKs específicos por arquitectura de CPU (ABI), densidad de pantalla e idioma.
- Cuantificar la reducción real de tamaño de descarga que obtiene un usuario final frente a un paquete universal.

> **Problema real:** Una app Android con soporte para español, inglés y portugués, recursos gráficos para `hdpi`/`xhdpi`/`xxhdpi` y librerías nativas para `arm64-v8a` y `armeabi-v7a` crece rápidamente por encima de los 80 MB si se empaqueta en un APK universal. En redes móviles con datos limitados, cada megabyte innecesario aumenta la tasa de abandono antes de completar la instalación.

> **Modelo mental:** Un `.aab` no es un instalador ejecutable para un teléfono: es un formato de publicación estructurado que entrega a Google Play los módulos y recursos por separado para que la tienda ensamble a medida el conjunto mínimo de Split APKs que necesita cada dispositivo concreto.

#### REGLA PRÁCTICA
Para publicar en Google Play, sube siempre el App Bundle (`.aab`), nunca un APK universal: Play genera y firma por ti los APKs optimizados por idioma, densidad de pantalla y arquitectura de CPU, así que cada usuario descarga solo los recursos que su dispositivo necesita, no los de los tres idiomas y las tres densidades que el APK universal empaqueta para todos.

#### Glosario del tema

- **Android App Bundle (`.aab`)**
  - **Definición técnica:** Formato de publicación que empaqueta código compilado, recursos y manifiestos organizados por módulo, difiriendo la generación y firma de los APKs finales a Google Play.
  - **En palabras sencillas:** El paquete maestro que subes a la tienda para que esta corte y entregue solo las piezas necesarias a cada teléfono.
  - **Ejemplo:** `app/build/outputs/bundle/release/app-release.aab` generado por `./gradlew :app:bundleRelease`.
  - **Error típico:** Intentar instalar un archivo `.aab` directamente con `adb install app-release.aab` sin convertirlo primero a APKs con `bundletool`.

- **Split APKs (Configuration APKs)**
  - **Definición técnica:** Conjunto de paquetes parciales generados a partir de un `.aab` (un APK base más APKs de configuración para ABI, densidad de pantalla e idioma) que Android instala de forma atómica.
  - **En palabras sencillas:** Las piezas exactas de tu app que corresponden al idioma, pantalla y procesador del usuario.
  - **Ejemplo:** Un teléfono ARM64 en español con pantalla `xxhdpi` descarga `base.apk` + `config.arm64_v8a.apk` + `config.es.apk` + `config.xxhdpi.apk`.
  - **Error típico:** Asumir que todos los idiomas están presentes en el dispositivo tras instalar desde Play y cambiar de idioma en tiempo de ejecución sin usar `Play Core` / `AppCompatDelegate.setApplicationLocales` o deshabilitar el split de idioma cuando el caso de uso lo exige.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── app-release.aab (UN único artefacto) ──────┐
└──────────┬─────────────────────────────┘
           │ Google Play genera automáticamente
     ┌─────┼──────────┬──────────────┐
     ▼                 ▼               ▼
APK (ARM64,      APK (x86,        APK (ARM64,
 español,          inglés,          portugués,
 xxhdpi)           hdpi)            xhdpi)
```

```bash
# modela lo que Gradle produciría con ./gradlew bundleRelease, antes de medir el efecto real
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src
mkdir -p simulacion-bundle/recursos-es simulacion-bundle/recursos-en simulacion-bundle/recursos-pt
# genera contenido real (no solo metadatos) para medir tamaño real en disco
for idioma in es en pt; do
  head -c $((50 * 1024)) /dev/urandom > "simulacion-bundle/recursos-$idioma/strings.dat"
done
cat simulacion-bundle/recursos-es/strings.dat simulacion-bundle/recursos-en/strings.dat simulacion-bundle/recursos-pt/strings.dat > simulacion-bundle/apk-universal-simulado.dat
ls -la simulacion-bundle/*.dat simulacion-bundle/recursos-*/*.dat
```

```bash
./gradlew assembleDebug
./gradlew test
```

```bash
tamano_universal=$(stat -c%s simulacion-bundle/apk-universal-simulado.dat 2>/dev/null || stat -f%z simulacion-bundle/apk-universal-simulado.dat)
tamano_optimizado=$(stat -c%s simulacion-bundle/recursos-es/strings.dat 2>/dev/null || stat -f%z simulacion-bundle/recursos-es/strings.dat)
echo "tamaño del 'APK universal' (los 3 idiomas): $tamano_universal bytes"
echo "tamaño del 'APK optimizado' (solo español, generado por Play): $tamano_optimizado bytes"
awk -v u="$tamano_universal" -v o="$tamano_optimizado" 'BEGIN { printf "reducción real: %.1f%%\n", (1 - o/u) * 100 }'
```

> **Trampa común:** Probar únicamente el build `assembleDebug` y subir el `.aab` a producción sin verificarlo localmente con `bundletool build-apks` e `install-apks`. Los problemas de recursos faltantes por split de densidad o idioma, o de reglas R8 sobre clases cargadas por reflexión, solo se manifiestan al instalar los Split APKs reales generados desde el bundle.

#### Ejercicio verificable 2
En la simulación anterior se crean tres archivos de recursos de 50 KiB (`es`, `en`, `pt`). ¿Qué tamaño exacto en bytes reportará el APK universal simulado, qué tamaño el APK optimizado para español y qué porcentaje de reducción imprimirá `awk`? ¿Por qué este mismo principio escala aún más cuando incluyes librerías nativas `.so`?

<details>
<summary>Ver solución comentada</summary>

Cada archivo tiene `50 * 1024 = 51200` bytes. Al concatenar los tres idiomas, `apk-universal-simulado.dat` pesa `153600` bytes, mientras `recursos-es/strings.dat` pesa `51200` bytes. El cálculo `(1 - 51200/153600) * 100` arroja exactamente `66.7%` de reducción. Con librerías nativas (`.so` para `arm64-v8a`, `armeabi-v7a`, `x86_64`), el ahorro en megabytes es mucho mayor porque cada arquitectura duplica binarios pesados que un dispositivo nunca ejecutará.

</details>

**Respuesta esperada:** Universal = `153600` bytes, optimizado = `51200` bytes, reducción = `66.7%`; con librerías nativas el ahorro crece aún más porque cada dispositivo solo descarga los binarios de su propia arquitectura de CPU.

</details>

### Tema 3: Versionado, tracks y políticas · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Distinguir el rol técnico de `versionCode` (entero estrictamente creciente) frente a `versionName` (cadena legible para el usuario con versionado semántico).
- Diseñar un flujo de promoción progresiva a través de los tracks de Google Play Console (pruebas internas, cerradas, abiertas y producción).
- Validar automáticamente el esquema de versionado antes de subir un release para evitar rechazos en Play Console.

> **Problema real:** Un equipo lanza un hotfix urgente en producción directamente sin pasar por pruebas internas ni cerradas, y además intenta subir el `.aab` manteniendo el mismo `versionCode = 12` de la versión anterior porque "solo era un arreglo pequeño". Google Play bloquea la subida por `versionCode` duplicado y, al reintentar sin validación previa, el hotfix introduce un crash para el 100 % de los usuarios.

> **Modelo mental:** `versionCode` es el reloj monotónico que Android y Play usan para decidir si una compilación es más reciente que otra; `versionName` es la etiqueta comercial para humanos. Los tracks de Play Console funcionan como compuertas de riesgo: promueves exactamente el mismo artefacto `.aab` ya firmado y probado de un anillo pequeño a uno mayor, en lugar de recompilar desde cero para producción.

#### Glosario del tema

- **`versionCode`**
  - **Definición técnica:** Entero positivo (`Int`) en `defaultConfig` que Android y Google Play comparan numéricamente para determinar elegibilidad de actualización y evitar degradaciones (*downgrades*).
  - **En palabras sencillas:** El número de serie interno que siempre debe subir en cada nueva entrega.
  - **Ejemplo:** Pasar de `versionCode = 12` a `versionCode = 13` en un hotfix `1.3.1`.
  - **Error típico:** Intentar reutilizar el mismo `versionCode` tras corregir un bug en un track interno o decrementarlo al hacer rollback (Play exige publicar un `versionCode` superior).

- **`versionName`**
  - **Definición técnica:** Cadena arbitraria (`String`) mostrada en Google Play y en los ajustes del sistema; por convención sigue SemVer (`MAJOR.MINOR.PATCH`).
  - **En palabras sencillas:** El nombre público de la versión que ven los usuarios.
  - **Ejemplo:** `"1.3.0"` para una nueva funcionalidad compatible hacia atrás, `"1.3.1"` para corrección de errores.
  - **Error típico:** Usar `versionName` para lógica de migración o comparación de versiones con orden lexicográfico (donde `"1.10.0"` sería menor que `"1.2.0"`).

- **Tracks de lanzamiento (*Release Tracks*)**
  - **Definición técnica:** Canales escalonados en Play Console (Pruebas internas, Pruebas cerradas, Pruebas abiertas y Producción con *staged rollout*) que controlan la audiencia y el tiempo de revisión de un mismo App Bundle.
  - **En palabras sencillas:** Las etapas de prueba por las que pasa tu app antes de llegar a todos los usuarios.
  - **Ejemplo:** Subir `versionCode = 13` a Pruebas internas (disponible en minutos para QA), promoverlo a Pruebas cerradas y luego a Producción al 10 % inicial.
  - **Error típico:** Subir un artefacto distinto a producción en lugar de promover el `.aab` ya validado en el track anterior, rompiendo la trazabilidad de lo probado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── versionCode: 11 → 12 → 13 ── entero, SIEMPRE incremental, uso interno de Play ┐
└─────────────────────────────────────────────────────────┘
┌── versionName: "1.2.0" → "1.3.0" ── string semver, visible al usuario ────────┐
└─────────────────────────────────────────────────────────┘
┌── Pruebas internas → Pruebas cerradas → Pruebas abiertas → Producción ────────┐
└─────────────────────────────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app
```

Crea el archivo `app/build.gradle.kts.fragmento-version`:

```text
android {
    defaultConfig {
        versionCode = 12
        versionName = "1.3.0"
    }
}
```

```bash
version_code=$(grep -oE 'versionCode = [0-9]+' app/build.gradle.kts.fragmento-version | grep -oE '[0-9]+')
version_name=$(grep -oE 'versionName = "[^"]+"' app/build.gradle.kts.fragmento-version | sed -E 's/versionName = "(.*)"/\1/')
echo "versionCode actual: $version_code"
echo "versionName actual: $version_name"
if [[ "$version_name" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "versionName sigue semver correctamente (MAJOR.MINOR.PATCH)"
else
  echo "versionName NO sigue MAJOR.MINOR.PATCH" >&2
  exit 1
fi
```

```bash
./gradlew assembleDebug
./gradlew test
```

```bash
releases_ya_publicados=(10 11 12)  # versionCode ya subidos a Play

play_console_acepta_upload() {
  local nuevo_version_code="$1"
  local ultimo_publicado=0
  for vc in "${releases_ya_publicados[@]}"; do
    (( vc > ultimo_publicado )) && ultimo_publicado=$vc
  done
  (( nuevo_version_code > ultimo_publicado ))
}

for candidato in 12 13 5; do
  if play_console_acepta_upload "$candidato"; then
    echo "versionCode $candidato: ACEPTADO"
  else
    echo "versionCode $candidato: RECHAZADO"
  fi
done
```

> **Trampa común:** Olvidar cumplir los requisitos de políticas de Play Console antes de promover a producción —como `targetSdk` vigente, declaración de seguridad de datos (*Data Safety*), permisos sensibles justificados o el requisito de pruebas cerradas en cuentas personales nuevas— provoca rechazos en revisión aunque el `versionCode` y la firma sean válidos.

#### Ejercicio verificable 3
Si el último artefacto publicado en Play Console tiene `versionCode = 12` y `versionName = "1.3.0"`, ¿qué resultado devuelve el script `play_console_acepta_upload` para los candidatos `12`, `13` y `5`? Y si detectas un fallo crítico en la versión `13` ya desplegada al 10 % en producción, ¿cuál es la forma correcta de revertir o corregir el despliegue?

<details>
<summary>Ver solución comentada</summary>

El script imprime `RECHAZADO` para `12` (igual al máximo publicado), `ACEPTADO` para `13` (estrictamente mayor que `12`) y `RECHAZADO` para `5` (menor que `12`). Si `13` falla al 10 % en producción, primero detienes el *staged rollout* en Play Console para impedir que llegue al 90 % restante y, para corregir a los usuarios ya afectados, publicas un nuevo `.aab` con `versionCode = 14` (nunca puedes bajar de nuevo a `12`).

</details>

**Respuesta esperada:** `12` RECHAZADO, `13` ACEPTADO, `5` RECHAZADO; ante un fallo en producción al 10 %, se detiene el despliegue gradual y se publica una corrección con `versionCode = 14` (siempre incremental).

</details>

> **Hacia dónde vamos:** En el [Módulo 17: Proyecto final](/curso/android/17) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Proyecto integrador: app Android completa**.
