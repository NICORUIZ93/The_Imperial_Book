# Módulo 12: Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)

> **De dónde venimos:** En el [Módulo 11: JSON, Full-Text y particiones](/curso/sql/11) dejaste listo en `~/labs/sql/tienda-aurora`: *Atributos JSON consultables e índice de búsqueda Full-Text FTS5 en aurora.db*. Seguimos trabajando dentro de **la misma carpeta `~/labs/sql/tienda-aurora`** de **Base de datos Tienda Aurora (aurora.db)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Seguridad SQL, backups verificados y migraciones sin caídas (Expand & Contract)**.

## Aprende construyendo

### Tema 1: Prevenir SQL Injection y aplicar principio de mínimo privilegio · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar siempre placeholders (`?`, `$1`, `:sku`) desde tu aplicación: Jamás construyas SQL concatenando entradas del usuario
- separar usuarios en postgresql: usuario de migración vs usuario de aplicación: La app solo necesita `SELECT, INSERT, UPDATE, DELETE`, nunca `DROP TABLE` ni `SUPERUSER`
- verificar integridad interna de `aurora.db` con `pragma integrity_check`: Detecta corrupción de disco a tiempo

> **Antes de empezar:** SQL Injection sigue siendo una de las fallas más destructivas: basta concatenar un texto del usuario en una consulta para que un atacante lea toda la base de datos.

> **Problema real:** Un código arma `"SELECT * FROM clientes WHERE email = '" + input + "'"` y alguien envía `' OR '1'='1` extrayendo todos los clientes.

> **Modelo mental:** Una **consulta parametrizada** (`WHERE email = ?` o `$1`) separa físicamente el código SQL de los datos: aunque el usuario escriba `DROP TABLE`, el motor lo trata como una palabra inofensiva.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["Concatenar strings -> SQL Injection"] -.-> Fix["Prepared Statement ($1 / ?) -> Datos aislados del código"]
```

1. **Usar SIEMPRE placeholders (`?`, `$1`, `:sku`) desde tu aplicación:** Jamás construyas SQL concatenando entradas del usuario.
2. **Separar usuarios en PostgreSQL: usuario de migración vs usuario de aplicación:** La app solo necesita `SELECT, INSERT, UPDATE, DELETE`, nunca `DROP TABLE` ni `SUPERUSER`.
3. **Verificar integridad interna de `aurora.db` con `PRAGMA integrity_check`:** Detecta corrupción de disco a tiempo.

#### Glosario del tema
- **SQL Injection:** Ataque que inyecta sintaxis SQL maliciosa a través de entradas no parametrizadas.
- **Mínimo privilegio:** Otorgar a la aplicación únicamente los permisos SQL estrictamente necesarios para operar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos Tienda Aurora (aurora.db)** · Carpeta única `~/labs/sql/tienda-aurora` · Archivo que creas o editas ahora: `37_integridad_y_seguridad.sql` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/sql/tienda-aurora`: `aurora.db` · Comando para probarlo: `sqlite3 aurora.db < 37_integridad_y_seguridad.sql`.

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

> **Salida esperada:**
> ```text
> ok
> ```

> **Trampa común:** Conectar tu API web con el usuario `postgres` superusuario porque «es más fácil configurar».

> **Si algo falla:**
> - **Si una tabla recibe nombres de columna dinámicos en `ORDER BY`:** Los parámetros `$1` no sirven para identificadores; valida contra una lista blanca cerrada (`const ALLOWED = new Set(["precio", "nombre"])`).

> **Dudas frecuentes:**
> - *¿Los ORMs eliminan 100 % el SQL Injection?* Solo si no usas métodos `rawQuery` concatenando variables.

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

> **Antes de empezar:** Copiar un archivo de base de datos con `cp` mientras hay escrituras activas puede generar un archivo corrupto. Y un backup que nunca restauraste NO es un backup.

> **Problema real:** Se rompe el disco de producción, intentan restaurar el backup diario y descubren que llevaba 3 meses vacío.

> **Modelo mental:** Un backup profesional usa el mecanismo consistente del motor (`.backup` en SQLite, `pg_dump`/`pg_basebackup` en PostgreSQL) y se verifica restaurándolo en una copia temporal.

#### Cómo funciona

```mermaid
flowchart LR
  DB["aurora.db (en vivo)"] -->|"sqlite3 .backup"| Bkp["backup_aurora.db"]
  Bkp -->|"PRAGMA integrity_check"| Ver["Restauración verificada (ok)"]
```

1. **Generar respaldo consistente con `.backup`:** Seguro incluso en modo WAL con lectores activos.
2. **Probar la restauración verificando `integrity_check` y conteo de pedidos:** Confirma que el backup sirve de verdad.
3. **Conocer PITR (Point-in-Time Recovery) en PostgreSQL:** Combina backup base + archivado WAL para volver al segundo exacto antes de un borrado accidental.

#### Glosario del tema
- **PITR (Point-in-Time Recovery):** Capacidad de restaurar una base de datos a un instante exacto (por ejemplo, 1 minuto antes de un error humano).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos Tienda Aurora (aurora.db)** · Carpeta única `~/labs/sql/tienda-aurora` · Archivo que creas o editas ahora: `38_verificar_backup.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/sql/tienda-aurora`: `aurora.db` · Comando para probarlo: `bash 38_verificar_backup.sh`.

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

> **Salida esperada:**
> ```text
> ok
> 4
> ```

> **Trampa común:** Guardar los backups en el mismo disco duro que la base de datos principal: si muere el disco, pierdes ambos.

> **Si algo falla:**
> - **En PostgreSQL:** Usa `pg_dump -Fc` (formato custom comprimido) y `pg_restore` para restauraciones rápidas y selectivas.

> **Dudas frecuentes:**
> - *¿Cada cuánto probar una restauración?* Automatízala al menos semanalmente en un entorno efímero.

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

> **Antes de empezar:** En producción corren varias réplicas de tu aplicación a la vez. Si renombras una columna de golpe (`RENAME COLUMN`), las réplicas con la versión anterior fallan al instante.

> **Problema real:** Un `ALTER TABLE pedidos ADD COLUMN ... NOT NULL` sin valor por defecto bloquea toda la tabla durante minutos tumbando las ventas.

> **Modelo mental:** **Expand & Contract** divide cualquier cambio rompedor en 3 pasos seguros sin cortes: **1. Expandir** (añades la columna nueva manteniendo la vieja), **2. Migrar** (código escribe en ambas y rellenas datos antiguos), **3. Contraer** (cuando ya nadie usa la vieja, la borras).

#### Cómo funciona

```mermaid
flowchart LR
  E["1. Expand: añadir columna nueva"] --> M["2. Migrate: doble escritura + backfill"] --> C["3. Contract: borrar columna vieja"]
```

1. **Añadir columnas nuevas siempre nullable o con `DEFAULT`:** Operación instantánea en PostgreSQL 11+ y SQLite.
2. **En PostgreSQL, crear índices con `CREATE INDEX CONCURRENTLY`:** Evita bloquear escrituras mientras se construye el índice.
3. **Versionar cada migración en orden (`V001__...`, `V002__...`):** Permite despliegues repetibles con Flyway, Liquibase o Prisma.

#### Glosario del tema
- **Expand & Contract:** Estrategia en 3 fases para evolucionar esquemas SQL sin caídas ni romper réplicas activas durante despliegues graduales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos Tienda Aurora (aurora.db)** · Carpeta única `~/labs/sql/tienda-aurora` · Archivo que creas o editas ahora: `39_migracion_expand.sql` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/sql/tienda-aurora`: `aurora.db` · Comando para probarlo: `sqlite3 -header -column aurora.db < 39_migracion_expand.sql`.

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

> **Salida esperada:**
> ```text
> V001  Esquema inicial, indices, vistas, FTS5 y auditoria de Tienda Aurora
> ```

> **Trampa común:** Ejecutar `CREATE INDEX` normal sobre una tabla de 50 millones de filas en horario laboral en PostgreSQL: bloquea todos los `INSERT`/`UPDATE` hasta terminar (usa `CONCURRENTLY`).

> **Si algo falla:**
> - **Backfill seguro:** Actualiza filas antiguas en lotes pequeños de 1 000–5 000 filas con pausas breves para no saturar el disco.

> **Dudas frecuentes:**
> - *¿Cómo evito que dos servidores corran la misma migración al arrancar?* Las herramientas de migración adquieren un lock exclusivo en la BD antes de ejecutar scripts.

#### Ejercicio verificable 3
¿Por qué en el patrón Expand & Contract no renombramos ni borramos una columna en uso durante el mismo despliegue?

**Respuesta esperada:** Porque durante un despliegue gradual conviven instancias viejas y nuevas de la app, y borrar la columna rompería las instancias anteriores

</details>

> **Hacia dónde vamos:** Ya tienes listo *Backup verificado de aurora.db, chequeo de integridad y guía de migración sin cortes* dentro de `~/labs/sql/tienda-aurora`. En el [Módulo 13: Proyecto final SQL](/curso/sql/13) continuaremos sobre estos mismos archivos para avanzar a **Proyecto final master SQL: tablero analítico completo y auditoría de rendimiento**.
