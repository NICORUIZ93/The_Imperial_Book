# Módulo 4: Migraciones sin caída (zero-downtime) y operación en producción

> Evoluciona el esquema de una base de datos viva sin congelar el tráfico de usuarios ni perder compatibilidad durante despliegues escalonados (*rolling updates*).

## Aprende construyendo

### Tema 1: Bloqueos DDL y patrón Expand-and-Contract · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- identificar qué comandos `ALTER TABLE` adquieren `ACCESS EXCLUSIVE` bloqueando lecturas y escrituras;
- diseñar cambios incompatibles mediante **Expand → Migrar → Contract** en tres despliegues seguros;
- usar `lock_timeout` y `NOT VALID` + `VALIDATE CONSTRAINT` para no paralizar la aplicación.

> **Problema real:** lanzas una migración con `ALTER TABLE pedidos RENAME COLUMN cliente TO comprador;` mientras hay 4 pods activos de la versión anterior; en cuanto aplica la migración, todos los pods vivos empiezan a fallar con `column "cliente" does not exist` y una consulta lenta anterior retiene la cola de `ACCESS EXCLUSIVE`.

> **Modelo mental:** cambiar columnas destruyendo las viejas durante un despliegue es como cambiar el ancho de la vía del tren mientras pasa el convoy: con **Expand-and-Contract** primero pones la vía nueva en paralelo (`Expand`), cambias poco a poco los vagones (`Backfill` + doble escritura) y solo al final retiras los rieles viejos (`Contract`).

#### Cómo funciona

```mermaid
flowchart LR
  S1["1. Expand: añade columna nueva nullable + sync código v2"] --> S2["2. Backfill: rellena histórico en lotes pequeños"]
  S2 --> S3["3. Contract: elimina columna vieja cuando 100% corre v2+"]
```

1. **Expand:** en lugar de renombrar o borrar columnas en vivo (lo que rompe pods antiguos y toma `ACCESS EXCLUSIVE`), añades la nueva columna `nullable` (y `CHECK ... NOT VALID` con `lock_timeout`) mientras el código v2 escribe en ambos campos.
2. **Backfill:** rellenas las filas históricas en lotes pequeños y validas restricciones con `VALIDATE CONSTRAINT` o `CREATE INDEX CONCURRENTLY` sin frenar el tráfico de usuarios.
3. **Contract:** solo cuando el `100%` de las réplicas corre v2+ y dejó de leer la columna vieja, la eliminas de forma segura logrando cero tiempo de inactividad.

#### Glosario del tema
- **Expand-and-Contract:** estrategia en fases para migrar esquemas manteniendo retrocompatibilidad con la versión anterior de la app durante despliegues sin tiempo de inactividad.
- **`lock_timeout`:** límite máximo que una migración DDL espera para adquirir un lock de tabla antes de abortar en lugar de apilar todas las consultas de usuarios detrás.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Agrega una restricción `CHECK` y un índice sobre una tabla en producción sin bloquear tráfico concurrente:

```sql
SET lock_timeout = '2s';

-- Paso 1: agregar CHECK sin escanear ni bloquear toda la tabla al momento
ALTER TABLE envios_log
  ADD CONSTRAINT chk_estado_valido
  CHECK (estado IN ('PENDIENTE', 'EN_RUTA', 'ENTREGADO')) NOT VALID;

-- Paso 2: validar filas históricas solo con lock ligero (ShareUpdateExclusive)
ALTER TABLE envios_log VALIDATE CONSTRAINT chk_estado_valido;

-- Paso 3: índice sin bloquear escrituras (siempre fuera de bloque BEGIN/COMMIT)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_envios_estado_creado
  ON envios_log (estado, creado_en);
```

> **Trampa común:** ejecutar `CREATE INDEX CONCURRENTLY` dentro de una transacción (`BEGIN ... COMMIT` o frameworks que envuelven toda migración en una transacción) falla inmediatamente en PostgreSQL. Configura la migración como no-transaccional.

#### Ejercicio verificable 1
¿Qué opción de `ALTER TABLE ... ADD CONSTRAINT` evita validar todas las filas históricas mientras sostiene un `ACCESS EXCLUSIVE LOCK`?

**Respuesta esperada:** NOT VALID
</details>

### Tema 2: Respaldos verificables (`pg_dump` / `pg_restore`) y simulacro de recuperación · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- generar respaldos lógicos consistentes en formato personalizado (`-Fc`) con `pg_dump`;
- entender por qué un backup no restaurado periódicamente no cuenta como backup confiable;
- automatizar comprobaciones mínimas de integridad tras `pg_restore`.

> **Problema real:** tras un borrado accidental en producción intentas restaurar el backup diario nocturno, y descubres que el script llevaba cuatro meses generando archivos de 0 bytes por un error de contraseña silencioso.

> **Modelo mental:** un respaldo sin prueba automática de restauración es un paracaídas que nunca se inspeccionó antes de saltar.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["PostgreSQL Activo"] -->|"pg_dump -Fc (snapshot consistente MVCC)"| File["respaldo.dump"]
  File -->|"pg_restore a DB temporal de verificación"| Check["Validar conteos e integridad -> Backup certificado"]
```

1. `pg_dump -Fc` extrae un snapshot lógico consistente gracias a **MVCC** sobre el PostgreSQL activo y genera `respaldo.dump` en formato binario comprimido, sin bloquear lecturas ni escrituras de producción.
2. Ese archivo no se da por bueno al guardarlo: se ejecuta `pg_restore` (compatible con paralelismo `-j N`) sobre una base temporal efímera para comprobar que el volcado es legible y restaura sin errores de esquema.
3. Al validar conteos de tablas e integridad básica en la base temporal, certificas el respaldo y detectas al instante archivos vacíos o corruptos antes de una emergencia real.

#### Glosario del tema
- **Formato personalizado (`-Fc`):** formato binario comprimido de `pg_dump` que permite restauración paralela (`-j N`) y selección selectiva de tablas con `pg_restore`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Realiza un volcado comprimido consistente y comprueba su restauración limpia en una base efímera:

```bash
pg_dump "$DATABASE_URL" -Fc -f backup-rutaflow.dump
createdb rutaflow_verificacion
pg_restore --no-owner --dbname=rutaflow_verificacion -j 2 backup-rutaflow.dump
psql rutaflow_verificacion -c "SELECT COUNT(*) FROM envios_log;"
dropdb rutaflow_verificacion
```

> **Trampa común:** depender únicamente de backups lógicos (`pg_dump`) para recuperar el último segundo tras un desastre: para RPO cercano a cero se combina `pg_basebackup` + archivado WAL continuo (*Point-In-Time Recovery*, PITR).

#### Ejercicio verificable 2
¿Qué flag de `pg_dump` produce un archivo comprimido compatible con restauración paralela e inspección selectiva mediante `pg_restore`?

**Respuesta esperada:** -Fc|--format=custom|--format=c
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Simula una migración Expand-and-Contract en dos pasos sobre una tabla existente y valida `CREATE INDEX CONCURRENTLY` + respaldo con `pg_dump -Fc` y `pg_restore` sobre una base temporal.
