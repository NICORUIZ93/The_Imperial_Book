# Módulo 3: Persistencia a escala: SQL vs NoSQL, índices, réplicas y caché

> **Tu punto de partida real:** Ya diseñaste límites limpios de aplicación y dominio. Ahora abordas el componente que más cuellos de botella causa cuando crece el tráfico: **los datos**. Aquí eliges con criterio entre **SQL y NoSQL**, optimizas lecturas con **índices y `EXPLAIN`**, aceleras rutas calientes con **Cache-Aside** y entiendes los costos reales de **réplicas de lectura** y **sharding**.

> **De dónde venimos:** En el [Módulo 2: Monolito modular y DDD](/curso/arquitectura/2) cerraste *Diseño de monolito modular con contextos delimitados, agregado con invariantes y eventos internos*. Ahora abres `~/labs/arquitectura/m3` dentro del proyecto **Arquitectura de Tienda Aurora** para dar el siguiente paso lógico: **Persistencia a escala: SQL vs NoSQL, índices, réplicas y caché**.

## Aprende construyendo

### Tema 1: Elección pragmática SQL vs NoSQL según patrones de acceso, joins y consistencia · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- desmontar mitos comunes («NoSQL siempre escala más» o «SQL no sirve en la nube»);
- elegir **SQL relacional (PostgreSQL)** frente a **NoSQL (clave-valor / documento / columna ancha)** basándote en tus **patrones de acceso** y necesidad de transacciones;
- aplicar persistencia políglota solo cuando aporta una ventaja clara sin complicar la operación sin motivo.

> **Antes de seguir:** La mayoría de aplicaciones empresariales viven mejor y escalan más lejos de lo que imaginas sobre una sola base de datos relacional bien indexada (PostgreSQL); elegir NoSQL «por moda» suele reimplementar joins y transacciones en código de aplicación lleno de bugs.

> **Problema real:** Un equipo guarda pedidos, usuarios y pagos en una base documental NoSQL sin transacciones ni relaciones porque «es más moderno». Meses después necesitan reportes cruzados con filtros dinámicos y actualizaciones atómicas de inventario, terminando con código lentísimo haciendo joins en memoria RAM.

> **Modelo mental:** Una base **SQL** es un archivador con fichas cruzadas y reglas estrictas: ideal cuando **aún no sabes todas las preguntas futuras** que harás sobre tus datos y necesitas joins flexibles más garantías ACID fuertes. Una base **NoSQL** (como DynamoDB, Redis o Cassandra) es un casillero directo por llave exacta: **solo eres veloz si ya conoces de antemano exactamente qué llaves vas a preguntar**, a cambio de renunciar a joins complejos y consultas ad-hoc.

#### Cómo funciona

```mermaid
flowchart LR
  Req["¿Conoces todas tus consultas exactas por clave y necesitas latencia predecible masiva?"] -->|"No / Consultas flexibles + ACID"| SQL["SQL (PostgreSQL): Joins, índices, ACID"]
  Req -->|"Sí / Clave-valor, TTL, escritura masiva por partición"| NoSQL["NoSQL (DynamoDB / Redis / Cassandra): Acceso O(1) por clave"]
```

1. **Cuándo gana SQL:** Relaciones muchos-a-muchos, invariantes financieras estrictas, consultas analíticas ad-hoc o requisitos cambiantes de negocio.
2. **Cuándo gana NoSQL:** Caché/sesiones/contadores efímeros (Redis), catálogos de documentos con esquema variable por ítem o cargas masivas particionadas por una única clave primaria conocida (series temporales, eventos IoT, DynamoDB).
3. **El mito del esquema libre:** En NoSQL el esquema no desaparece; simplemente pasa de la base de datos a tu código (*schema-on-read*), obligándote a lidiar con documentos viejos y nuevos coexistiendo.

#### Glosario del tema
- **ACID:** Conjunto de garantías transaccionales (Atomicidad, Consistencia, Aislamiento y Durabilidad) típicas de bases relacionales.
- **Schema-on-read:** Enfoque habitual en almacenes documentales donde la estructura de los campos se valida o interpreta al leer el registro desde la aplicación en lugar de imponerse al escribir.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m3` · Archivo/entorno terminal en `~/labs/arquitectura/m3` · Estado previo: arrancas limpio en `~/labs/arquitectura/m3` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Ejecuta una matriz evaluadora en Python que puntúe casos de uso reales y justifique cuándo elegir SQL relacional frente a clave-valor / documento:

```bash
python3 - << 'EOF'
def recomendar_motor(caso):
    if caso["joins_flexibles"] or caso["acid_multifila"]:
        return "SQL (PostgreSQL)"
    if caso["ttl_efimero"] or caso["sub_milisegundo_ram"]:
        return "Clave-Valor en RAM (Redis)"
    if caso["acceso_por_clave_unica"] and caso["escala_escritura_masiva"]:
        return "NoSQL Particionado (DynamoDB / Cassandra)"
    return "SQL (PostgreSQL) por defecto"

casos = [
    {"nombre": "Facturación y contabilidad", "joins_flexibles": True, "acid_multifila": True, "ttl_efimero": False, "sub_milisegundo_ram": False, "acceso_por_clave_unica": False, "escala_escritura_masiva": False},
    {"nombre": "Rate limiting y sesiones", "joins_flexibles": False, "acid_multifila": False, "ttl_efimero": True, "sub_milisegundo_ram": True, "acceso_por_clave_unica": True, "escala_escritura_masiva": True},
    {"nombre": "Telemetría IoT por device_id", "joins_flexibles": False, "acid_multifila": False, "ttl_efimero": False, "sub_milisegundo_ram": False, "acceso_por_clave_unica": True, "escala_escritura_masiva": True},
]

for c in casos:
    print(f"{c['nombre']:32} -> {recomendar_motor(c)}")
EOF
```

> **Salida esperada:** Asigna PostgreSQL a Facturación, Redis a Rate limiting/sesiones y NoSQL Particionado a Telemetría IoT masiva por clave.

> **Trampa común:** Introducir tres bases de datos distintas (PostgreSQL + MongoDB + Elasticsearch + Redis) en un proyecto de 2 personas desde la semana uno, multiplicando el riesgo operativo, los backups y la desincronización de datos. Empieza con SQL y añade almacenamiento especializado solo ante cuellos medidos.

> **Si algo falla:**
> - **Necesitas guardar ciertos atributos flexibles dentro de PostgreSQL:** Usa columnas `JSONB` indexadas con `GIN` dentro de la misma base relacional antes de añadir otra base de datos separada.

> **Dudas frecuentes:**
> - *¿PostgreSQL soporta datos JSON tan bien como una base documental?* Para la gran mayoría de aplicaciones sí (`JSONB` almacena binario indexable manteniendo integridad transaccional con el resto de tus tablas relacionales).

#### Ejercicio verificable 1
¿Por qué diseñar en NoSQL clave-valor/documento exige conocer de antemano casi todos los patrones de acceso antes de modelar las claves?

**Respuesta esperada:** Porque no soporta joins eficientes ni consultas ad-hoc sobre campos arbitrarios sin crear índices o duplicar datos por consulta
</details>

### Tema 2: Planes de ejecución (`EXPLAIN`), índices compuestos y caché `Cache-Aside` con TTL e invalidación · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diagnosticar un escaneo secuencial lento (`SCAN` / `Seq Scan`) usando `EXPLAIN` e introducir un **índice B-Tree compuesto** en el orden correcto de columnas;
- implementar el patrón **Cache-Aside** con Redis/memoria, **TTL** e invalidación tras escritura;
- proteger el sistema frente a **Cache Stampede** (avalancha al expirar una clave muy popular).

> **Antes de seguir:** Añadir caché delante de una base de datos cuya consulta tarda 4 segundos por falta de un índice es ponerle una tirita a una tubería rota; siempre indexa bien primero.

> **Problema real:** Una pantalla de pedidos tarda 3 segundos porque ejecuta `WHERE tenant_id = ? AND status = 'OPEN' ORDER BY created_at DESC` recorriendo 2 millones de filas en disco (`Seq Scan`). Luego el equipo añade caché, pero todas las claves caducan a la vez a las 00:00 y mil usuarios golpean simultáneamente a la base de datos tirándola abajo.

> **Modelo mental:** Un **índice B-Tree** es el índice alfabético al final de un libro: en vez de leer las 1.000 páginas una por una (`Seq Scan`), saltas directo a la página exacta. Un **índice compuesto `(A, B)`** ordena primero por `A` y dentro de `A` por `B` (sirve para buscar `A` y `A + B`, pero **no** sirve para buscar solo `B`). Y **Cache-Aside** es tener los diez libros más pedidos encima del mostrador con una nota de caducidad (**TTL**) para devolverlos en un segundo sin ir hasta el sótano.

#### Cómo funciona

```mermaid
flowchart LR
  App["API Lectura"] -->|"1. GET pedido:42"| Cache["Caché (Redis)"]
  Cache -->|"Hit"| App
  Cache -->|"Miss"| DB["Base de datos (con índice B-Tree)"]
  DB -->|"2. Devuelve fila"| App
  App -->|"3. SET pedido:42 + TTL (con jitter)"| Cache
```

1. **Orden de columnas en índices compuestos:** Coloca primero las columnas filtradas por igualdad (`=`) de mayor selectividad y al final columnas de rango (`>`, `<`, `ORDER BY`).
2. **Cache-Aside en lectura y escritura:** Al leer: busca en caché -> si falla (*miss*), lee en DB -> escribe en caché con TTL. Al escribir en DB: actualiza la DB y **borra (`DEL`)** la clave en caché (en lugar de sobrescribir, para evitar carreras).
3. **Evitar Cache Stampede y Avalanche:** Añade un pequeño *jitter* aleatorio al TTL (`300s + random(0, 60s)`) para que no expiren miles de claves en el mismo segundo, y usa coalescencia/lock corto (*singleflight*) en claves extremadamente populares.

#### Glosario del tema
- **Cache-Aside:** Estrategia de caché gestionada por la aplicación donde esta consulta primero la caché, carga desde la base de datos ante un fallo (*miss*) y rellena la caché con expiración TTL.
- **Cache Stampede:** Sobrecarga repentina sobre la base de datos cuando una clave muy consultada expira y decenas de peticiones simultáneas intentan recalcularla a la vez.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m3` · Archivo/entorno terminal en `~/labs/arquitectura/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/arquitectura/m3` · Ejecución: `python3 - << 'EOF'`.

Comprueba con SQLite real el cambio de plan de ejecución (`EXPLAIN QUERY PLAN`) antes y después de añadir un índice compuesto `(tenant_id, estado)`, y verifica un flujo `Cache-Aside` con invalidación:

```bash
python3 - << 'EOF'
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE pedidos (id INTEGER PRIMARY KEY, tenant_id TEXT, estado TEXT, total REAL)")
db.executemany("INSERT INTO pedidos VALUES (?, ?, ?, ?)", [(i, f"t{i%5}", "OPEN", 10.0) for i in range(500)])

q = "SELECT id, total FROM pedidos WHERE tenant_id = ? AND estado = ?"
print("Sin índice:", db.execute("EXPLAIN QUERY PLAN " + q, ("t1", "OPEN")).fetchall())
db.execute("CREATE INDEX idx_pedidos_tenant_estado ON pedidos(tenant_id, estado)")
print("Con índice:", db.execute("EXPLAIN QUERY PLAN " + q, ("t1", "OPEN")).fetchall())
EOF
```

> **Salida esperada:** Cambia de `SCAN pedidos` (recorrido completo de la tabla) a `SEARCH pedidos USING INDEX idx_pedidos_tenant_estado (tenant_id=? AND estado=?)`.

> **Trampa común:** Crear un índice en todas las columnas individualmente: cada índice acelera lecturas pero **ralentiza cada `INSERT`/`UPDATE`/`DELETE`** porque la base debe actualizar todos los árboles B-Tree en cada escritura.

> **Si algo falla:**
> - **Creaste índice en `(estado, tenant_id)` o aplicaste una función `WHERE LOWER(email) = ?` y el índice no se usa:** Usar funciones sobre la columna impide usar un índice B-Tree normal (requiere índice funcional/expresión); además, el índice compuesto solo sirve desde el prefijo izquierdo.

> **Dudas frecuentes:**
> - *¿Al actualizar un registro en DB debo actualizar la caché o borrarla?* Suele ser más seguro **borrar la clave (`DEL`) después del `COMMIT`** en DB; así, si dos escrituras corren en paralelo, la siguiente lectura recargará el valor más reciente sin dejar un valor antiguo atascado en caché hasta que venza el TTL.

#### Ejercicio verificable 2
Si tienes un índice compuesto `INDEX(tenant_id, created_at)`, ¿puede aprovecharlo eficazmente una consulta que filtra **únicamente** por `WHERE created_at > '2026-01-01'` sin mencionar `tenant_id`?

**Respuesta esperada:** No|no porque falta la columna inicial (prefijo izquierdo) del índice
</details>

### Tema 3: Réplicas de lectura, `lag` de replicación y particionado (`sharding`) con sus trade-offs · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escalar tráfico intensivo de lectura mediante **réplicas de lectura** manteniendo escrituras en el nodo primario;
- mitigar la inconsistencia de **lag de replicación** (*Read-Your-Own-Writes*);
- explicar qué resuelve el **sharding horizontal** y qué complejidad severa introduce (joins, transacciones, rebalanceo).

> **Antes de seguir:** Antes de pensar en *sharding*, recuerda que el escalado vertical moderno + índices correctos + caché + 1 o 2 réplicas de lectura cubren con holgura al 99 % de los productos reales.

> **Problema real:** Configuras una réplica de lectura para aliviar el primario. El usuario actualiza su foto de perfil (`WRITE` al primario), la página se recarga 50 ms después (`READ` a la réplica que tiene `200 ms` de retraso) y el usuario ve su foto vieja pensando que el cambio falló.

> **Modelo mental:** Las **réplicas de lectura** son fotocopias actualizadas cada pocos milisegundos de la libreta original (primario): diez asistentes pueden leer fotocopias a la vez, pero si alguien acaba de tachar una cifra en la libreta original, quien mire la fotocopia en ese segundo verá la cifra antigua (**replication lag**). El **sharding** en cambio parte la libreta en 10 tomos distintos por letra del apellido (`A-C`, `D-F`...) en servidores físicos separados: multiplica la capacidad de escritura, pero buscar datos que cruzan dos tomos distintos se vuelve lento y complejo.

#### Cómo funciona

```mermaid
flowchart LR
  App["Backend"] -->|"Escrituras + Lecturas críticas (Read-Your-Writes)"| Prim["Primario (Read/Write)"]
  Prim -->|"Replicación asíncrona (lag ~10-200ms)"| Rep["Réplica de Lectura"]
  App -->|"Reportes / Lecturas tolerantes a desfase"| Rep
```

1. **Read-Your-Own-Writes:** Para datos recién modificados por el propio usuario (ej. perfil o checkout), lee temporalmente del primario durante unos segundos (usando cookie/marca de sesión) o devuelve el objeto actualizado en la propia respuesta `POST`/`PATCH`.
2. **Sharding como último recurso:** Divide filas por *shard key* (ej. `tenant_id` o `user_id`) entre nodos independientes.
3. **Coste del sharding:** Pierdes `JOIN` entre shards, las transacciones ACID entre dos shards exigen coordinación distribuida y re-balancear shards al crecer requiere migración cuidadosa (hashing consistente).

#### Glosario del tema
- **Replication Lag:** Retraso temporal entre el instante en que una escritura se confirma en el nodo primario y el momento en que queda reflejada en una réplica de lectura.
- **Sharding Horizontal:** Particionado de una tabla grande en múltiples bases de datos independientes (*shards*), alojando cada una un subconjunto distinto de filas según una clave de partición.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m3` · Archivo/entorno terminal en `~/labs/arquitectura/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/arquitectura/m3` · Ejecución: `python3 - << 'EOF'`.

Simula en Python el patrón **Read-Your-Own-Writes** con ventana de frescura y un enrutador básico de *sharding* mostrando cómo ciertas consultas quedan locales y otras requieren *scatter-gather* (consultar todos los shards):

```bash
python3 - << 'EOF'
import time

# 1. Enrutamiento Read-Your-Own-Writes
ultimo_cambio_usuario = {"u_1": time.time()}

def elegir_nodo_lectura(user_id, ventana_frescura_s=2.0):
    hace = time.time() - ultimo_cambio_usuario.get(user_id, 0)
    return "PRIMARIO (fresco)" if hace < ventana_frescura_s else "RÉPLICA (eventual)"

print("Usuario u_1 recién editó:", elegir_nodo_lectura("u_1"))
print("Usuario u_2 sin cambios:", elegir_nodo_lectura("u_2"))

# 2. Costo de Sharding: consulta con shard key vs sin shard key
shards = {0: [{"tenant": "A", "total": 50}], 1: [{"tenant": "B", "total": 90}]}
def buscar_por_tenant(tenant):
    shard_id = 0 if tenant == "A" else 1
    return f"1 salto al shard {shard_id}: {shards[shard_id]}"

def buscar_top_global():
    # Sin shard key -> Scatter-Gather obligatorio sobre TODOS los shards
    todos = [r for s in shards.values() for r in s]
    return f"Scatter-Gather ({len(shards)} shards): {sorted(todos, key=lambda x: -x['total'])}"

print(buscar_por_tenant("A"))
print(buscar_top_global())
EOF
```

> **Salida esperada:** Dirige a `u_1` hacia `PRIMARIO` mientras dura la ventana tras su escritura, y demuestra cómo consultar por `tenant` toca 1 shard mientras un ranking global obliga a consultar todos los shards (*Scatter-Gather*).

> **Trampa común:** Elegir una clave de sharding secuencial como `fecha` o `id` autoincremental: todas las escrituras nuevas caen únicamente en el último shard mientras los servidores viejos están ociosos. Usa una clave bien distribuida o hashing consistente.

> **Si algo falla:**
> - **Una réplica se retrasa varios segundos durante migraciones masivas (`ALTER TABLE` / cargas por lote):** Aplica lotes pequeños (`BATCH 1000`) con pausas cortas en escrituras masivas y desvía lecturas fuera de la réplica si su lag supera el umbral configurado en el health check.

> **Dudas frecuentes:**
> - *¿Si uso replicación síncrona en lugar de asíncrona elimino el lag?* Eliminas datos obsoletos, pero cada escritura pasa a esperar la latencia de red hasta las réplicas y si una réplica cae, tu primario puede quedar bloqueado esperando confirmación.

#### Ejercicio verificable 3
¿Cómo se llama el efecto por el cual una consulta en una base de datos *shardeada* que no incluye la *shard key* debe consultar todos los shards y fusionar resultados en memoria?

**Respuesta esperada:** Scatter-Gather|scatter gather
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Audita tu capa de persistencia verificando estos tres puntos:
1. Que la elección SQL vs NoSQL responde a necesidades reales de consulta, joins y consistencia.
2. Que tus consultas críticas muestran uso de índices en `EXPLAIN` (sin `Seq Scan` innecesarios) y tu caché usa TTL con jitter más invalidación al escribir.
3. Que separas lecturas tolerantes a desfase hacia réplicas sin romper *Read-Your-Own-Writes* para el usuario activo.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Análisis de índices con EXPLAIN, estrategia Cache-Aside y matriz de decisión SQL/NoSQL/Sharding* en `~/labs/arquitectura/m3`. En el [Módulo 4: Borde, Gateway y Rate Limit](/curso/arquitectura/4) tomarás exactamente esta base para construir **Borde del sistema, balanceo de carga, API Gateway y Rate Limiting**.
