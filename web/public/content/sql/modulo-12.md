# Módulo 12: Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Prevenir SQL Injection y aplicar principio de mínimo privilegio**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una base de datos relacional opera sobre **conjuntos y álgebra relacional**, no fila por fila como un bucle imperativo. Las cláusulas `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING` y `SELECT` tienen un orden lógico de evaluación distinto al orden en que las escribes; comprender ese orden y cómo el optimizador usa los índices (B-Tree) evita errores silenciosos y consultas lentas. En este módulo aplicas exactamente ese principio al trabajar con **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)**.

**Ficha conceptual (las 5 preguntas clave para Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)** dentro de `sql`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)** en proyectos de sql. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `sql`. |
| **Por qué se aplica aquí** | Porque dominar **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)**. |


### Tema 1: Prevenir SQL Injection y aplicar principio de mínimo privilegio · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar siempre placeholders (`?`, `$1`, `:sku`) desde tu aplicación: Jamás construyas SQL concatenando entradas del usuario
- separar usuarios en postgresql: usuario de migración vs usuario de aplicación: La app solo necesita `SELECT, INSERT, UPDATE, DELETE`, nunca `DROP TABLE` ni `SUPERUSER`
- verificar integridad interna de `aurora.db` con `pragma integrity_check`: Detecta corrupción de disco a tiempo

**Problema real:** Un código arma `"SELECT * FROM clientes WHERE email = '" + input + "'"` y alguien envía `' OR '1'='1` extrayendo todos los clientes.

**Modelo mental:** Una **consulta parametrizada** (`WHERE email = ?` o `$1`) separa físicamente el código SQL de los datos: aunque el usuario escriba `DROP TABLE`, el motor lo trata como una palabra inofensiva.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["Concatenar strings -> SQL Injection"] -.-> Fix["Prepared Statement ($1 / ?) -> Datos aislados del código"]
```

1. **Usar SIEMPRE placeholders (`?`, `$1`, `:sku`) desde tu aplicación:** Jamás construyas SQL concatenando entradas del usuario.
2. **Separar usuarios en PostgreSQL: usuario de migración vs usuario de aplicación:** La app solo necesita `SELECT, INSERT, UPDATE, DELETE`, nunca `DROP TABLE` ni `SUPERUSER`.
3. **Verificar integridad interna de `aurora.db` con `PRAGMA integrity_check`:** Detecta corrupción de disco a tiempo.

#### Conceptos clave
- **SQL Injection:** Ataque que inyecta sintaxis SQL maliciosa a través de entradas no parametrizadas.
- **Mínimo privilegio:** Otorgar a la aplicación únicamente los permisos SQL estrictamente necesarios para operar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `37_integridad_y_seguridad.sql`:

```sql
PRAGMA integrity_check;
PRAGMA foreign_key_check;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 aurora.db < 37_integridad_y_seguridad.sql
```

`integrity_check` devuelve `ok` y `foreign_key_check` no devuelve filas, confirmando que no existe ni un solo registro corrupto ni huérfano en `aurora.db`.

**Salida esperada:**
```text
ok
```

> **Trampa común:** Conectar tu API web con el usuario `postgres` superusuario porque «es más fácil configurar».

**Si algo falla:**
- **Si una tabla recibe nombres de columna dinámicos en `ORDER BY`:** Los parámetros `$1` no sirven para identificadores; valida contra una lista blanca cerrada (`const ALLOWED = new Set(["precio", "nombre"])`).

#### Ejercicio verificable 1
¿Por qué las consultas parametrizadas (`?` / `$1`) neutralizan la inyección SQL?

**Respuesta esperada:** Porque el motor compila la estructura SQL por separado y trata los parámetros estrictamente como datos literales, nunca como comandos ejecutables

</details>

### Tema 2: Backups en caliente consistentes y prueba obligatoria de restauración · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- generar respaldo consistente con `.backup`: Seguro incluso en modo WAL con lectores activos
- probar la restauración verificando `integrity_check` y conteo de pedidos: Confirma que el backup sirve de verdad
- conocer pitr (point-in-time recovery) en postgresql: Combina backup base + archivado WAL para volver al segundo exacto antes de un borrado accidental

**Problema real:** Se rompe el disco de producción, intentan restaurar el backup diario y descubren que llevaba 3 meses vacío.

**Modelo mental:** Un backup profesional usa el mecanismo consistente del motor (`.backup` en SQLite, `pg_dump`/`pg_basebackup` en PostgreSQL) y se verifica restaurándolo en una copia temporal.

#### Cómo funciona

```mermaid
flowchart LR
  DB["aurora.db (en vivo)"] -->|"sqlite3 .backup"| Bkp["backup_aurora.db"]
  Bkp -->|"PRAGMA integrity_check"| Ver["Restauración verificada (ok)"]
```

1. **Generar respaldo consistente con `.backup`:** Seguro incluso en modo WAL con lectores activos.
2. **Probar la restauración verificando `integrity_check` y conteo de pedidos:** Confirma que el backup sirve de verdad.
3. **Conocer PITR (Point-in-Time Recovery) en PostgreSQL:** Combina backup base + archivado WAL para volver al segundo exacto antes de un borrado accidental.

#### Conceptos clave
- **PITR (Point-in-Time Recovery):** Capacidad de restaurar una base de datos a un instante exacto (por ejemplo, 1 minuto antes de un error humano).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `38_verificar_backup.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
sqlite3 aurora.db ".backup 'backup_aurora.db'"
sqlite3 backup_aurora.db "PRAGMA integrity_check;"
sqlite3 backup_aurora.db "SELECT COUNT(*) AS pedidos_respaldados FROM pedidos;"
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
bash 38_verificar_backup.sh
```

Creas `backup_aurora.db` en caliente, verificas su integridad estructural (`ok`) y confirmas que contiene todos tus pedidos.

**Salida esperada:**
```text
ok
4
```

> **Trampa común:** Guardar los backups en el mismo disco duro que la base de datos principal: si muere el disco, pierdes ambos.

**Si algo falla:**
- **En PostgreSQL:** Usa `pg_dump -Fc` (formato custom comprimido) y `pg_restore` para restauraciones rápidas y selectivas.

#### Ejercicio verificable 2
¿Por qué no debes copiar `aurora.db` usando un simple `cp` mientras una aplicación está escribiendo en modo WAL?

**Respuesta esperada:** Porque puede copiar páginas a medio escribir o sin el archivo -wal, dejando un backup corrupto; debe usarse .backup

</details>

### Tema 3: Migraciones sin tiempo de inactividad: patrón Expand & Contract · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- añadir columnas nuevas siempre nullable o con `default`: Operación instantánea en PostgreSQL 11+ y SQLite
- en postgresql, crear índices con `create index concurrently`: Evita bloquear escrituras mientras se construye el índice
- versionar cada migración en orden (`v001__...`, `v002__...`): Permite despliegues repetibles con Flyway, Liquibase o Prisma

**Problema real:** Un `ALTER TABLE pedidos ADD COLUMN ... NOT NULL` sin valor por defecto bloquea toda la tabla durante minutos tumbando las ventas.

**Modelo mental:** **Expand & Contract** divide cualquier cambio rompedor en 3 pasos seguros sin cortes: **1. Expandir** (añades la columna nueva manteniendo la vieja), **2. Migrar** (código escribe en ambas y rellenas datos antiguos), **3. Contraer** (cuando ya nadie usa la vieja, la borras).

#### Cómo funciona

```mermaid
flowchart LR
  E["1. Expand: añadir columna nueva"] --> M["2. Migrate: doble escritura + backfill"] --> C["3. Contract: borrar columna vieja"]
```

1. **Añadir columnas nuevas siempre nullable o con `DEFAULT`:** Operación instantánea en PostgreSQL 11+ y SQLite.
2. **En PostgreSQL, crear índices con `CREATE INDEX CONCURRENTLY`:** Evita bloquear escrituras mientras se construye el índice.
3. **Versionar cada migración en orden (`V001__...`, `V002__...`):** Permite despliegues repetibles con Flyway, Liquibase o Prisma.

#### Conceptos clave
- **Expand & Contract:** Estrategia en 3 fases para evolucionar esquemas SQL sin caídas ni romper réplicas activas durante despliegues graduales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `39_migracion_expand.sql`:

```sql
-- Fase 1 (Expand): añadir columna nueva segura con valor por defecto sin romper consultas existentes
CREATE TABLE IF NOT EXISTS historial_migraciones (
  version TEXT PRIMARY KEY,
  descripcion TEXT NOT NULL,
  aplicada_en TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT OR IGNORE INTO historial_migraciones (version, descripcion)
VALUES ('V001', 'Esquema inicial, indices, vistas, FTS5 y auditoria de Tienda Aurora');

SELECT version, descripcion FROM historial_migraciones;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 39_migracion_expand.sql
```

Así funciona exactamente la tabla interna de control de migraciones (`flyway_schema_history` / `_prisma_migrations`) de las herramientas profesionales.

**Salida esperada:**
```text
V001  Esquema inicial, indices, vistas, FTS5 y auditoria de Tienda Aurora
```

**Trampa común:** Ejecutar `CREATE INDEX` normal sobre una tabla de 50 millones de filas en horario laboral en PostgreSQL: bloquea todos los `INSERT`/`UPDATE` hasta terminar (usa `CONCURRENTLY`).

**Si algo falla:**
- **Backfill seguro:** Actualiza filas antiguas en lotes pequeños de 1 000–5 000 filas con pausas breves para no saturar el disco.

#### Ejercicio verificable 3
¿Por qué en el patrón Expand & Contract no renombramos ni borramos una columna en uso durante el mismo despliegue?

**Respuesta esperada:** Porque durante un despliegue gradual conviven instancias viejas y nuevas de la app, y borrar la columna rompería las instancias anteriores

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Prevenir SQL Injection y aplicar principio de mínimo privilegio**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una consulta filtra `WHERE fecha_baja = NULL` y devuelve 0 filas aunque hay decenas de registros sin fecha de baja. ¿Por qué `= NULL` siempre evalúa a `UNKNOWN` frente a `IS NULL`?

#### Procedimiento recomendado antes de programar (Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/sql/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 13](/curso/sql/13).
