# Módulo 7: Persistencia local y arquitectura offline-first con SQLite

> **De dónde venimos:** En el [Módulo 6: Networking y Dio](/curso/flutter/6) dejaste listo en `~/labs/flutter/aurora-app`: *CatalogoRepository con Dio configurado (timeouts + CancelToken) y parseo seguro ProductoDto.fromJson*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Persistencia local y arquitectura offline-first con SQLite**.

## Aprende construyendo

### Tema 1: Elegir almacenamiento correcto: shared_preferences vs SecureStorage vs SQLite · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir `shared_preferences` solo para ajustes simples (tema oscuro, idioma), nunca para tokens ni listas grandes
- usar `flutter_secure_storage` (Keychain iOS / Keystore Android) para tokens JWT y secretos
- elegir SQLite (`sqflite` o `drift`) para catálogos, búsquedas y colas offline estructuradas

> **Antes de empezar:** Cada tipo de dato en móvil tiene un almacén adecuado: meter un token en `shared_preferences` es un fallo de seguridad, y meter 2,000 productos en un JSON plano vuelve lenta la app.

> **Problema real:** Una app guarda el `refresh_token` en `shared_preferences` sin cifrar y guarda 1,500 productos en una sola cadena JSON que tarda medio segundo en parsear en cada arranque.

> **Modelo mental:** Tres cajones distintos: **ajustes livianos** (tema, orden) -> `shared_preferences`; **secretos/tokens** -> `flutter_secure_storage` (caja fuerte del SO); **datos relacionales y búsquedas** -> `SQLite`.

#### Cómo funciona

```mermaid
flowchart LR
  D["¿Qué guardas en el teléfono?"] -->|"Tema / bandera onboarding"| SP["shared_preferences"]
  D -->|"JWT / refresh token"| SS["flutter_secure_storage (Keychain/Keystore)"]
  D -->|"Catálogo / pedidos offline"| SQ["SQLite (sqflite / drift)"]
```

1. **Encapsular `SharedPreferences` en un repositorio pequeño:** Evita claves mágicas repetidas (`"modo_oscuro"`) por toda la app.
2. **Guardar tokens solo en Keychain/Keystore:** `flutter_secure_storage` cifra usando el hardware seguro del dispositivo.
3. **Preparar SQLite para el dominio:** En el Tema 2 crearás las tablas locales de `aurora_app` con versionado `onUpgrade`.

#### Glosario del tema
- **`shared_preferences`:** Almacenamiento clave-valor no cifrado (NSUserDefaults en iOS / SharedPreferences en Android) apto solo para preferencias no sensibles.
- **Keychain / Keystore:** Bóveda criptográfica nativa de iOS y Android para almacenar credenciales y tokens de forma segura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/data/preferencias_repo.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter pub add shared_preferences && flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
flutter pub add sqflite path
mkdir -p aurora_app/lib/data
```

**Paso 2 — Escribe `aurora_app/lib/data/preferencias_repo.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:shared_preferences/shared_preferences.dart';

class PreferenciasRepo {
  static const _kTemaOscuro = 'tema_oscuro';
  final SharedPreferences _prefs;
  PreferenciasRepo(this._prefs);

  bool esTemaOscuro() => _prefs.getBool(_kTemaOscuro) ?? false;
  Future<void> guardarTemaOscuro(bool activo) => _prefs.setBool(_kTemaOscuro, activo);
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter pub add shared_preferences && flutter analyze
```

Encapsular `_kTemaOscuro` dentro de `PreferenciasRepo` hace imposible equivocarse escribiendo el nombre de la clave desde dos pantallas distintas.

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Guardar contraseñas o tokens JWT en `shared_preferences`: en dispositivos con respaldo o acceso root son legibles en texto plano.

> **Si algo falla:**
> - **Error en pruebas unitarias con `SharedPreferences`:** Llama a `SharedPreferences.setMockInitialValues({})` al inicio de tu test.

> **Dudas frecuentes:**
> - *¿Debo usar `SharedPreferencesAsync` en versiones recientes?* Sí, `shared_preferences` 2.3+ ofrece `SharedPreferencesAsync` seguro frente a múltiples aislados (*isolates*).

#### Ejercicio verificable 1
¿Dónde debes almacenar un `refresh_token` de autenticación en Flutter y por qué NO en `shared_preferences`?

**Respuesta esperada:** En flutter_secure_storage (Keychain/Keystore), porque shared_preferences guarda datos sin cifrar

</details>

### Tema 2: Base de datos local SQLite con sqflite, transacciones y migraciones onUpgrade · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear tablas locales e índices en SQLite con `onCreate` y evolucionarlas sin borrar datos del usuario con `onUpgrade`
- usar `database.transaction(...)` + `batch` al sincronizar cientos de productos desde la API
- parametrizar siempre consultas con `?` (`whereArgs`) para prevenir SQL Injection local

> **Antes de empezar:** SQLite viene integrado en Android e iOS sin instalar servidores. Con `sqflite` puedes leer, filtrar y ordenar el catálogo en milisegundos incluso en modo avión.

> **Problema real:** Al publicar la versión 2 de la app añades la columna `categoria`, pero olvidaste implementar `onUpgrade`: los usuarios que actualizan desde v1 sufren un crash inmediato al abrir la app.

> **Modelo mental:** `onCreate` corre solo para usuarios nuevos; `onUpgrade(db, oldVersion, newVersion)` corre paso a paso (`if (oldVersion < 2) ALTER TABLE ...`) para usuarios existentes que actualizan desde la tienda.

#### Cómo funciona

```mermaid
flowchart LR
  Open["openDatabase(version: 2)"] -->|"BD nueva"| C["onCreate: CREATE TABLE v2"]
  Open -->|"BD existente v1"| U["onUpgrade(1 -> 2): ALTER TABLE ADD COLUMN"]
```

1. **Añadir `sqflite` y `path`:** Usa `join(await getDatabasesPath(), "aurora.db")` para una ruta portable.
2. **Escribir `onUpgrade` incremental:** `if (oldVersion < 2) { await db.execute("ALTER TABLE ..."); }` permite saltar de v1 a v3 sin perder datos.
3. **Usar `Batch` dentro de `transaction`:** Insertar 500 productos en un `batch` tarda ~15 ms frente a varios segundos con 500 commits sueltos.

#### Glosario del tema
- **`onUpgrade`:** Callback de `sqflite` que migra el esquema SQLite de usuarios existentes cuando incrementa el número `version`.
- **`ConflictAlgorithm.replace`:** Política de inserción SQLite (`INSERT OR REPLACE`) ideal para actualizar caché local por clave primaria `sku`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/data/aurora_local_db.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter pub add sqflite path && flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/data
```

**Paso 2 — Escribe `aurora_app/lib/data/aurora_local_db.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:path/path.dart' as p;
import 'package:sqflite/sqflite.dart';

class AuroraLocalDb {
  static Future<Database> abrir() async {
    final ruta = p.join(await getDatabasesPath(), 'aurora_local.db');
    return openDatabase(
      ruta,
      version: 2,
      onCreate: (db, version) async {
        await db.execute('''
          CREATE TABLE productos_cache (
            sku TEXT PRIMARY KEY,
            nombre TEXT NOT NULL,
            precio_centavos INTEGER NOT NULL,
            categoria TEXT NOT NULL DEFAULT 'General'
          )
        ''');
        await db.execute('''
          CREATE TABLE cola_pendientes (
            id TEXT PRIMARY KEY,
            payload_json TEXT NOT NULL,
            intentos INTEGER NOT NULL DEFAULT 0
          )
        ''');
      },
      onUpgrade: (db, oldVersion, newVersion) async {
        if (oldVersion < 2) {
          await db.execute("ALTER TABLE productos_cache ADD COLUMN categoria TEXT NOT NULL DEFAULT 'General'");
        }
      },
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter pub add sqflite path && flutter analyze
```

Un usuario nuevo recibe directamente las tablas de versión 2 en `onCreate`, mientras un usuario que venía de versión 1 ejecuta `ALTER TABLE` en `onUpgrade` sin perder ningún dato.

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Concatenar texto de búsqueda del usuario directo en `rawQuery("... WHERE nombre LIKE '%$q%'")`: usa siempre `where: "nombre LIKE ?", whereArgs: ["%$q%"]`.

> **Si algo falla:**
> - **`sqflite` en Flutter Web o tests de escritorio:** `sqflite` es nativo móvil (Android/iOS/macOS); en tests en JVM/desktop usa `sqflite_common_ffi` o una interfaz de repositorio mockeable.

> **Dudas frecuentes:**
> - *¿Cuándo pasar de `sqflite` a `drift`?* Cuando tienes muchas tablas, `JOIN`s complejos y quieres consultas SQL verificadas en compilación con `Stream`s reactivos (`watch()`).

#### Ejercicio verificable 2
¿Por qué es indispensable implementar `onUpgrade(db, oldVersion, newVersion)` cuando agregas una columna en la versión 2 de tu app?

**Respuesta esperada:** Porque los usuarios que actualizan desde v1 ya tienen la base creada y solo ejecutan onUpgrade, no onCreate

</details>

### Tema 3: Patrón Offline-First: leer local primero y sincronizar cola con Idempotency-Key · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- dibujar datos instantáneamente desde SQLite mientras refrescas en segundo plano desde `aurora-api`
- encolar acciones del usuario en `cola_pendientes` con un UUID (`Idempotency-Key`) cuando no hay red
- drenar la cola de forma ordenada e idempotente cuando vuelve la conectividad

> **Antes de empezar:** Una app que muestra pantalla blanca cada vez que pierde señal durante 5 segundos frustra a los repartidores y compradores; **offline-first** convierte el teléfono en una app instantánea.

> **Problema real:** Un repartidor confirma una entrega en un sótano sin señal y pierde el registro porque la app intentó un `POST` directo que falló y descartó el formulario.

> **Modelo mental:** La tabla `cola_pendientes` es el patrón Outbox vivido dentro del teléfono: guardas el pedido con su UUID local en SQLite (éxito inmediato para el usuario), y un sincronizador lo envía con `Idempotency-Key: <uuid>` apenas detecta red, borrándolo de la cola solo al recibir `200`/`201`.

#### Cómo funciona

```mermaid
flowchart LR
  Acc["Usuario confirma acción offline"] --> Cola["INSERT cola_pendientes(uuid, payload)"]
  Cola -->|"Vuelve señal"| Sync["POST aurora-api + Idempotency-Key: uuid"]
  Sync -->|"200 / 201"| Del["DELETE cola_pendientes WHERE id = uuid"]
```

1. **Generar UUID en el cliente al crear la acción:** Sirve como clave primaria local y como `Idempotency-Key` en el servidor.
2. **Borrar de la cola solo tras confirmación HTTP `2xx`:** Si falla por red (`SinConexion`), incrementa `intentos` y reintenta luego.
3. **Detener reintentos ante `4xx` permanente:** Un `400`/`409` requiere resolución o notificación al usuario, no reintentar eternamente.

#### Glosario del tema
- **Offline-First:** Arquitectura móvil donde la lectura y escritura ocurren primero contra almacenamiento local (SQLite) y se sincronizan en segundo plano con el servidor.
- **Cola de sincronización:** Tabla local durable que guarda mutaciones pendientes de envío hasta recibir confirmación del backend.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/data/sincronizador_offline.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter analyze`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/data
```

**Paso 2 — Escribe `aurora_app/lib/data/sincronizador_offline.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
class ElementoPendiente {
  final String id;
  final String payloadJson;
  const ElementoPendiente({required this.id, required this.payloadJson});
}

class SincronizadorOffline {
  final Future<List<ElementoPendiente>> Function() leerPendientes;
  final Future<bool> Function(ElementoPendiente item) enviarAlServidor;
  final Future<void> Function(String id) eliminarDeCola;

  SincronizadorOffline({
    required this.leerPendientes,
    required this.enviarAlServidor,
    required this.eliminarDeCola,
  });

  Future<int> sincronizar() async {
    final pendientes = await leerPendientes();
    var sincronizados = 0;
    for (final item in pendientes) {
      final ok = await enviarAlServidor(item);
      if (!ok) break; // conserva el orden y reintenta cuando vuelva la red
      await eliminarDeCola(item.id);
      sincronizados++;
    }
    return sincronizados;
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

Inyectar las tres funciones (`leerPendientes`, `enviarAlServidor`, `eliminarDeCola`) hace a `SincronizadorOffline` 100 % testeable sin tocar red ni SQLite real.

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Eliminar el elemento de la cola ANTES de recibir el `200`/`201` del servidor: si la red se corta en medio, pierdes la operación del usuario para siempre.

> **Si algo falla:**
> - **Una acción se duplicó al sincronizar:** Asegúrate de enviar `item.id` en la cabecera `Idempotency-Key` y validarlo en `aurora-api`.

> **Dudas frecuentes:**
> - *¿Cómo sé cuándo volvió internet?* Escuchando cambios con `connectivity_plus` más un intento real controlado al volver la app a primer plano (`AppLifecycleState.resumed`).

#### Ejercicio verificable 3
¿En qué orden exacto debe operar un sincronizador offline: borrar primero de la cola local o esperar primero la respuesta `2xx` del servidor?

**Respuesta esperada:** Primero esperar la respuesta 2xx del servidor (enviando Idempotency-Key) y solo entonces borrar de la cola local

</details>

> **Hacia dónde vamos:** Ya tienes listo *Almacén SQLite versionado de productos + cola de pedidos pendientes sincronizable al volver la red* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 8: Temas Material 3 y accesibilidad](/curso/flutter/8) continuaremos sobre estos mismos archivos para avanzar a **Diseño Material 3, temas claro/oscuro y accesibilidad real**.
