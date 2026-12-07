# Módulo 9: Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Propiedades ACID y transacciones atómicas (BEGIN / COMMIT / ROLLBACK)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una base de datos relacional opera sobre **conjuntos y álgebra relacional**, no fila por fila como un bucle imperativo. Las cláusulas `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING` y `SELECT` tienen un orden lógico de evaluación distinto al orden en que las escribes; comprender ese orden y cómo el optimizador usa los índices (B-Tree) evita errores silenciosos y consultas lentas. En este módulo aplicas exactamente ese principio al trabajar con **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks**.

**Ficha conceptual (las 5 preguntas clave para Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks** dentro de `sql`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks** en proyectos de sql. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `sql`. |
| **Por qué se aplica aquí** | Porque dominar **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks**. |


### Tema 1: Propiedades ACID y transacciones atómicas (BEGIN / COMMIT / ROLLBACK) · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- abrir con `begin transaction;`: Agrupa múltiples escrituras en una unidad indivisible
- condicionar el descuento de stock con `where sku = ... and stock >= cantidad`: Impide vender stock negativo incluso bajo concurrencia
- confirmar con `commit;` o deshacer con `rollback;`: Verifica el estado final en `aurora.db`

**Problema real:** Sin transacción explícita, cada sentencia se guarda sola (*autocommit*) dejando la tienda descuadrada ante cualquier error intermedio.

**Modelo mental:** ACID significa: **A**tomicidad (todo o nada), **C**onsistencia (las reglas `CHECK`/`FK` siempre se cumplen), **I**solation (dos compras simultáneas no se pisan) y **D**urability (tras `COMMIT`, sobrevive a un apagón).

#### Cómo funciona

```mermaid
flowchart LR
  B["BEGIN TRANSACTION"] --> U["UPDATE productos SET stock = stock - 1"]
  U --> I["INSERT pedidos + items"]
  I -->|"Todo OK"| C["COMMIT"]
  I -->|"Fallo"| R["ROLLBACK (vuelve al estado previo)"]
```

1. **Abrir con `BEGIN TRANSACTION;`:** Agrupa múltiples escrituras en una unidad indivisible.
2. **Condicionar el descuento de stock con `WHERE sku = ... AND stock >= cantidad`:** Impide vender stock negativo incluso bajo concurrencia.
3. **Confirmar con `COMMIT;` o deshacer con `ROLLBACK;`:** Verifica el estado final en `aurora.db`.

#### Conceptos clave
- **ACID:** Acrónimo de Atomicidad, Consistencia, Aislamiento y Durabilidad en transacciones relacionales.
- **`ROLLBACK`:** Deshace todos los cambios realizados desde `BEGIN` dejando la BD intacta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `28_transaccion_compra.sql`:

```sql
PRAGMA foreign_keys = ON;
BEGIN TRANSACTION;

UPDATE productos
SET stock = stock - 1
WHERE sku = 'CAF-001' AND stock >= 1;

INSERT INTO pedidos (cliente_id, estado, creado_en) VALUES (3, 'PAGADO', '2026-03-01');
INSERT INTO items_pedido (pedido_id, producto_id, cantidad, precio_unitario_centavos)
VALUES (last_insert_rowid(), 1, 1, 1490);

COMMIT;
SELECT sku, stock FROM productos WHERE sku = 'CAF-001';
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 28_transaccion_compra.sql
```

Sofía acaba de hacer su primera compra atómica: si algo hubiera fallado, ni el stock se habría restado ni el pedido habría quedado a medias.

**Salida esperada:**
```text
sku      stock
CAF-001  39
```

> **Trampa común:** Leer `stock` en la aplicación (`SELECT stock`), comprobar `if (stock >= 1)` en Java/JS y luego hacer `UPDATE SET stock = 39`: si dos usuarios compran el último artículo a la vez, ambos leen `1` y venden dos unidades de una sola existente (*Lost Update*).

**Si algo falla:**
- **Bloqueo en SQLite bajo concurrencia:** Activa modo WAL (`PRAGMA journal_mode = WAL;`) para permitir lectores simultáneos mientras hay un escritor.

#### Ejercicio verificable 1
¿Por qué `UPDATE productos SET stock = stock - 1 WHERE sku = "CAF-001" AND stock >= 1` evita sobreventa concurrente mejor que leer el stock primero en código?

**Respuesta esperada:** Porque la comprobación y el descuento ocurren de forma atómica bajo bloqueo de fila en el motor SQL, evitando condiciones de carrera (Lost Update)

</details>

### Tema 2: Niveles de aislamiento (Read Committed, Repeatable Read, Serializable) y MVCC · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conocer el defecto de postgresql (`read committed`): Nunca ves datos sin `COMMIT` (*Dirty Reads*), pero cada `SELECT` ve nuevos commits recientes
- usar `repeatable read` para reportes contables consistentes: Toda la transacción lee la misma instantánea de tiempo
- activar `pragma journal_mode = wal;` en `aurora.db`: Mejora drásticamente lecturas concurrentes en SQLite

**Problema real:** Dos reportes financieros corren a la vez que entran pagos y arrojan totales distintos en la misma transacción por lecturas no repetibles.

**Modelo mental:** **MVCC** (usado por PostgreSQL y SQLite WAL) saca una «fotografía» instantánea de las filas para que las lecturas no bloqueen a las escrituras ni viceversa.

#### Cómo funciona

```mermaid
flowchart LR
  RC["Read Committed (defecto PostgreSQL)"] --> RR["Repeatable Read (snapshot fijo)"] --> SER["Serializable (aislamiento total)"]
```

1. **Conocer el defecto de PostgreSQL (`READ COMMITTED`):** Nunca ves datos sin `COMMIT` (*Dirty Reads*), pero cada `SELECT` ve nuevos commits recientes.
2. **Usar `REPEATABLE READ` para reportes contables consistentes:** Toda la transacción lee la misma instantánea de tiempo.
3. **Activar `PRAGMA journal_mode = WAL;` en `aurora.db`:** Mejora drásticamente lecturas concurrentes en SQLite.

#### Conceptos clave
- **MVCC:** Control de concurrencia multiversión que mantiene versiones de filas para que lectores y escritores no se bloqueen mutuamente.
- **Dirty Read:** Leer datos modificados por otra transacción que todavía no hizo `COMMIT` (y podría hacer `ROLLBACK`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `29_wal_y_aislamiento.sql`:

```sql
PRAGMA journal_mode = WAL;
PRAGMA busy_timeout = 5000;
PRAGMA journal_mode;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 aurora.db < 29_wal_y_aislamiento.sql
```

Activar `WAL` + `busy_timeout = 5000` es la configuración de oro para cualquier aplicación real que use SQLite en producción.

**Salida esperada:**
```text
wal
```

> **Trampa común:** Usar `SERIALIZABLE` globalmente sin preparar la aplicación para reintentar errores de serialización (`SQLSTATE 40001`).

**Si algo falla:**
- **Error `database is locked` en SQLite:** Casi siempre se resuelve activando `journal_mode = WAL` y un `busy_timeout` razonable.

#### Ejercicio verificable 2
¿Qué ventaja aporta MVCC (o el modo WAL en SQLite) cuando hay muchas consultas de lectura al mismo tiempo que escrituras?

**Respuesta esperada:** Permite que los lectores lean una instantánea consistente sin bloquearse con los escritores

</details>

### Tema 3: Bloqueos pesimistas (FOR UPDATE), optimistas (version) y prevención de deadlocks · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- ordenar filas por clave primaria antes de actualizar en lote: Rompe matemáticamente la espera circular que causa deadlocks
- conocer bloqueo optimista con columna `version`: `UPDATE ... SET ..., version = version + 1 WHERE id = ? AND version = ?`
- mantener las transacciones lo más cortas posible: Nunca incluyas llamadas HTTP ni envíos de correo dentro de `BEGIN...COMMIT`

**Problema real:** Un carrito con 2 productos genera deadlocks aleatorios en horas pico porque cada usuario los agregó en distinto orden.

**Modelo mental:** La regla de oro anti-deadlock es trivial y infalible: **ordena siempre los IDs** (ej. `ORDER BY producto_id ASC`) antes de bloquear o actualizar varias filas en una transacción.

#### Cómo funciona

```mermaid
flowchart LR
  T1["Tx 1 actualiza SKU 1 -> luego SKU 2"] --> OK["Cero Deadlocks"]
  T2["Tx 2 actualiza SKU 1 -> luego SKU 2"] --> OK
```

1. **Ordenar filas por clave primaria antes de actualizar en lote:** Rompe matemáticamente la espera circular que causa deadlocks.
2. **Conocer bloqueo optimista con columna `version`:** `UPDATE ... SET ..., version = version + 1 WHERE id = ? AND version = ?`.
3. **Mantener las transacciones lo más cortas posible:** Nunca incluyas llamadas HTTP ni envíos de correo dentro de `BEGIN...COMMIT`.

#### Conceptos clave
- **Deadlock:** Bloqueo mutuo circular entre dos transacciones que esperan recursos retenidos por la otra.
- **Bloqueo optimista:** Detecta conflictos al escribir verificando que `version` no cambió desde que se leyó el registro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `30_savepoint_y_version.sql`:

```sql
BEGIN TRANSACTION;
SAVEPOINT antes_ajuste;
UPDATE productos SET stock = stock + 10 WHERE sku = 'TAZ-002';
ROLLBACK TO antes_ajuste;
RELEASE SAVEPOINT antes_ajuste;
COMMIT;

SELECT sku, stock FROM productos WHERE sku = 'TAZ-002';
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 30_savepoint_y_version.sql
```

El ajuste dentro de `SAVEPOINT` se revirtió limpiamente manteniendo la transacción sana y el stock de `TAZ-002` intacto en `15`.

**Salida esperada:**
```text
sku      stock
TAZ-002  15
```

**Trampa común:** Retener una transacción abierta esperando a que un usuario confirme un formulario en pantalla.

**Si algo falla:**
- **En PostgreSQL para colas de trabajo:** `SELECT ... FOR UPDATE SKIP LOCKED` permite a varios workers tomar tareas distintas sin bloquearse.

#### Ejercicio verificable 3
¿Qué práctica sencilla impide que dos transacciones que actualizan múltiples productos caigan en un deadlock?

**Respuesta esperada:** Actualizar o bloquear siempre los registros en un orden determinista único (por ejemplo ordenados por id ascendente)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Propiedades ACID y transacciones atómicas (BEGIN / COMMIT / ROLLBACK)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una consulta filtra `WHERE fecha_baja = NULL` y devuelve 0 filas aunque hay decenas de registros sin fecha de baja. ¿Por qué `= NULL` siempre evalúa a `UNKNOWN` frente a `IS NULL`?

#### Procedimiento recomendado antes de programar (Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/sql/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/sql/10).
