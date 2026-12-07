# Módulo 7: Persistencia local y arquitectura offline-first con SQLite

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Persistencia local y arquitectura offline-first con SQLite**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Elegir almacenamiento correcto: shared_preferences vs SecureStorage vs SQLite**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Persistencia local y arquitectura offline-first con SQLite**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Persistencia local y arquitectura offline-first con SQLite**.

**Ficha conceptual (las 5 preguntas clave para Persistencia local y arquitectura offline-first con SQLite):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Persistencia local y arquitectura offline-first con SQLite** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Persistencia local y arquitectura offline-first con SQLite** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Persistencia local y arquitectura offline-first con SQLite** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Persistencia local y arquitectura offline-first con SQLite**. |


### Tema 1: Elegir almacenamiento correcto: shared_preferences vs SecureStorage vs SQLite · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir `shared_preferences` solo para ajustes simples (tema oscuro, idioma), nunca para tokens ni listas grandes
- usar `flutter_secure_storage` (Keychain iOS / Keystore Android) para tokens JWT y secretos
- elegir SQLite (`sqflite` o `drift`) para catálogos, búsquedas y colas offline estructuradas

**Problema real:** Una app guarda el `refresh_token` en `shared_preferences` sin cifrar y guarda 1,500 productos en una sola cadena JSON que tarda medio segundo en parsear en cada arranque.

**Modelo mental:** Tres cajones distintos: **ajustes livianos** (tema, orden) -> `shared_preferences`; **secretos/tokens** -> `flutter_secure_storage` (caja fuerte del SO); **datos relacionales y búsquedas** -> `SQLite`.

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

#### Conceptos clave
- **`shared_preferences`:** Almacenamiento clave-valor no cifrado (NSUserDefaults en iOS / SharedPreferences en Android) apto solo para preferencias no sensibles.
- **Keychain / Keystore:** Bóveda criptográfica nativa de iOS y Android para almacenar credenciales y tokens de forma segura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Guardar contraseñas o tokens JWT en `shared_preferences`: en dispositivos con respaldo o acceso root son legibles en texto plano.

**Si algo falla:**
- **Error en pruebas unitarias con `SharedPreferences`:** Llama a `SharedPreferences.setMockInitialValues({})` al inicio de tu test.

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

**Problema real:** Al publicar la versión 2 de la app añades la columna `categoria`, pero olvidaste implementar `onUpgrade`: los usuarios que actualizan desde v1 sufren un crash inmediato al abrir la app.

**Modelo mental:** `onCreate` corre solo para usuarios nuevos; `onUpgrade(db, oldVersion, newVersion)` corre paso a paso (`if (oldVersion < 2) ALTER TABLE ...`) para usuarios existentes que actualizan desde la tienda.

#### Cómo funciona

```mermaid
flowchart LR
  Open["openDatabase(version: 2)"] -->|"BD nueva"| C["onCreate: CREATE TABLE v2"]
  Open -->|"BD existente v1"| U["onUpgrade(1 -> 2): ALTER TABLE ADD COLUMN"]
```

1. **Añadir `sqflite` y `path`:** Usa `join(await getDatabasesPath(), "aurora.db")` para una ruta portable.
2. **Escribir `onUpgrade` incremental:** `if (oldVersion < 2) { await db.execute("ALTER TABLE ..."); }` permite saltar de v1 a v3 sin perder datos.
3. **Usar `Batch` dentro de `transaction`:** Insertar 500 productos en un `batch` tarda ~15 ms frente a varios segundos con 500 commits sueltos.

#### Conceptos clave
- **`onUpgrade`:** Callback de `sqflite` que migra el esquema SQLite de usuarios existentes cuando incrementa el número `version`.
- **`ConflictAlgorithm.replace`:** Política de inserción SQLite (`INSERT OR REPLACE`) ideal para actualizar caché local por clave primaria `sku`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Concatenar texto de búsqueda del usuario directo en `rawQuery("... WHERE nombre LIKE '%$q%'")`: usa siempre `where: "nombre LIKE ?", whereArgs: ["%$q%"]`.

**Si algo falla:**
- **`sqflite` en Flutter Web o tests de escritorio:** `sqflite` es nativo móvil (Android/iOS/macOS); en tests en JVM/desktop usa `sqflite_common_ffi` o una interfaz de repositorio mockeable.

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

**Problema real:** Un repartidor confirma una entrega en un sótano sin señal y pierde el registro porque la app intentó un `POST` directo que falló y descartó el formulario.

**Modelo mental:** La tabla `cola_pendientes` es el patrón Outbox vivido dentro del teléfono: guardas el pedido con su UUID local en SQLite (éxito inmediato para el usuario), y un sincronizador lo envía con `Idempotency-Key: <uuid>` apenas detecta red, borrándolo de la cola solo al recibir `200`/`201`.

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

#### Conceptos clave
- **Offline-First:** Arquitectura móvil donde la lectura y escritura ocurren primero contra almacenamiento local (SQLite) y se sincronizan en segundo plano con el servidor.
- **Cola de sincronización:** Tabla local durable que guarda mutaciones pendientes de envío hasta recibir confirmación del backend.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

**Trampa común:** Eliminar el elemento de la cola ANTES de recibir el `200`/`201` del servidor: si la red se corta en medio, pierdes la operación del usuario para siempre.

**Si algo falla:**
- **Una acción se duplicó al sincronizar:** Asegúrate de enviar `item.id` en la cabecera `Idempotency-Key` y validarlo en `aurora-api`.

#### Ejercicio verificable 3
¿En qué orden exacto debe operar un sincronizador offline: borrar primero de la cola local o esperar primero la respuesta `2xx` del servidor?

**Respuesta esperada:** Primero esperar la respuesta 2xx del servidor (enviando Idempotency-Key) y solo entonces borrar de la cola local

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Elegir almacenamiento correcto: shared_preferences vs SecureStorage vs SQLite**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Persistencia local y arquitectura offline-first con SQLite** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `TextEditingController` o `AnimationController` no se libera en `dispose()`, acumulando listeners en memoria al navegar entre pantallas.

#### Procedimiento recomendado antes de programar (Persistencia local y arquitectura offline-first con SQLite)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Persistencia local y arquitectura offline-first con SQLite** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Persistencia local y arquitectura offline-first con SQLite** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Persistencia local y arquitectura offline-first con SQLite** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Persistencia local y arquitectura offline-first con SQLite** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Persistencia local y arquitectura offline-first con SQLite** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Persistencia local y arquitectura offline-first con SQLite** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/flutter/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/flutter/8).
