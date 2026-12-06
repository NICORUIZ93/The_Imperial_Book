# Módulo 3: Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs

> **De dónde venimos:** En el [Módulo 2: Multi-stage y caché](/curso/docker/2) dejaste listo en `~/labs/docker/aurora-ops`: *Dockerfile multi-stage optimizado en app/Dockerfile.multistage con imagen final mínima*. Seguimos trabajando dentro de **la misma carpeta `~/labs/docker/aurora-ops`** de **Tienda Aurora Ops (aurora-ops)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs**.

## Aprende construyendo

### Tema 1: Por qué el disco del contenedor es efímero y cómo crear un volumen nombrado · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear el volumen `aurora-data`: `docker volume create aurora-data`
- escribir un archivo desde un contenedor efímero `--rm`: Luego el contenedor se borra
- leer el mismo archivo desde un segundo contenedor nuevo: Demuestras persistencia real

> **Antes de empezar:** Si guardas archivos dentro de un contenedor sin volumen, en cuanto haces `docker rm` esos datos se borran para siempre.

> **Problema real:** Un equipo despliega PostgreSQL en Docker sin volumen y al actualizar la imagen pierde toda la base de datos de clientes.

> **Modelo mental:** El disco interno del contenedor es una pizarra borrable; un **volumen nombrado** es un disco duro externo enchufado por USB que sobrevive aunque cambies el contenedor entero.

#### Cómo funciona

```mermaid
flowchart LR
  C1["Contenedor v1"] -->|"monta /data"| Vol["Volumen aurora-data (persistente)"]
  C2["Contenedor v2"] -->|"monta /data"| Vol
```

1. **Crear el volumen `aurora-data`:** `docker volume create aurora-data`.
2. **Escribir un archivo desde un contenedor efímero `--rm`:** Luego el contenedor se borra.
3. **Leer el mismo archivo desde un segundo contenedor nuevo:** Demuestras persistencia real.

#### Glosario del tema
- **Volumen nombrado:** Almacenamiento gestionado por Docker fuera del ciclo de vida del contenedor, ideal para bases de datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `06_volumen_persistente.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `01_verificar.sh` · Comando para probarlo: `bash 06_volumen_persistente.sh`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `06_volumen_persistente.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker volume create aurora-data >/dev/null
docker run --rm -v aurora-data:/data alpine:3.20 sh -c 'echo "Pedido #1 guardado" > /data/registro.txt'
docker run --rm -v aurora-data:/data alpine:3.20 cat /data/registro.txt
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 06_volumen_persistente.sh
```

El primer contenedor escribió el archivo y desapareció; el segundo contenedor nuevo encontró intacto `Pedido #1 guardado`.

> **Salida esperada:**
> ```text
> Pedido #1 guardado
> ```

> **Trampa común:** Ejecutar `docker volume prune` o `docker compose down -v` en producción: la bandera `-v` destruye los volúmenes y borra tu base de datos.

> **Si algo falla:**
> - **Permisos al montar volumen con usuario `non-root`:** Ajusta el dueño de la carpeta en el entrypoint o usa el UID correcto.

> **Dudas frecuentes:**
> - *¿Cuándo usar `tmpfs`?* Para datos temporales muy sensibles en RAM que nunca deben tocar el disco duro.

#### Ejercicio verificable 1
¿Qué ocurre con los datos guardados en un volumen nombrado cuando eliminas el contenedor con `docker rm`?

**Respuesta esperada:** Permanecen intactos en el volumen para que un contenedor nuevo pueda volver a montarlos

</details>

### Tema 2: Bind mounts para desarrollo en vivo y bandera :ro (solo lectura) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- montar `./app` en modo solo lectura (`:ro`): Protege tus archivos locales de escrituras accidentales
- distinguir bind mount (desarrollo/configs) vs volumen nombrado (bases de datos/producción): Cada tipo tiene su propósito claro
- verificar lectura directa del código local: Confirma que el contenedor ve `server.mjs` sin reconstruir

> **Antes de empezar:** Mientras desarrollas quieres editar código en tu editor y verlo reflejado dentro del contenedor sin reconstruir la imagen cada segundo.

> **Problema real:** Un contenedor en desarrollo modifica accidentalmente archivos de configuración del anfitrión porque el bind mount tenía permiso de escritura.

> **Modelo mental:** Un **bind mount** comparte una carpeta exacta de tu computadora con el contenedor; añadir `:ro` (*read-only*) le pone un cristal protector para que el contenedor solo pueda leerla.

#### Cómo funciona

```mermaid
flowchart LR
  Host["./app (tu editor)"] -->|"-v $(pwd)/app:/app:ro"| C["Contenedor solo lectura"]
```

1. **Montar `./app` en modo solo lectura (`:ro`):** Protege tus archivos locales de escrituras accidentales.
2. **Distinguir bind mount (desarrollo/configs) vs volumen nombrado (bases de datos/producción):** Cada tipo tiene su propósito claro.
3. **Verificar lectura directa del código local:** Confirma que el contenedor ve `server.mjs` sin reconstruir.

#### Glosario del tema
- **Bind mount:** Montaje directo de una ruta específica del sistema anfitrión dentro del contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `07_bind_mount.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/server.mjs` · Comando para probarlo: `bash 07_bind_mount.sh`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `07_bind_mount.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker run --rm -v "$(pwd)/app:/app:ro" alpine:3.20 ls -1 /app
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 07_bind_mount.sh
```

El contenedor lee directamente los archivos de `./app` en modo solo lectura (`:ro`).

> **Salida esperada:**
> ```text
> Dockerfile
> Dockerfile.multistage
> package.json
> server.mjs
> ```

> **Trampa común:** Montar `.:/app` en desarrollo pisando el `node_modules` compilado dentro de la imagen (solución: añadir volumen anónimo `-v /app/node_modules`).

> **Si algo falla:**
> - **En Windows PowerShell:** Sustituye `$(pwd)` por `${PWD}`.

> **Dudas frecuentes:**
> - *¿Debo usar bind mounts de código fuente en producción?* No: en producción el código siempre viaja empaquetado dentro de la imagen inmutable.

#### Ejercicio verificable 2
¿Qué garantiza añadir `:ro` al final de un montaje `-v ./config:/etc/app:ro`?

**Respuesta esperada:** Que el contenedor solo tiene permiso de lectura sobre esos archivos y no puede modificarlos ni borrarlos

</details>

### Tema 3: Backup y restauración reproducible de un volumen Docker · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear carpeta `backups/`: Mantiene tus respaldos organizados dentro de `~/labs/docker/aurora-ops`
- respaldar `aurora-data` con un contenedor auxiliar `alpine`: Funciona igual en macOS, Linux y Windows
- listar el contenido del `.tar.gz` para comprobarlo: Verifica que `registro.txt` está dentro del archivo

> **Antes de empezar:** Si guardas tu base de datos en un volumen nombrado, necesitas saber extraer un respaldo comprimido (`.tar.gz`) y restaurarlo en otro servidor.

> **Problema real:** Se migra de servidor y nadie sabe dónde guarda Docker físicamente los archivos del volumen.

> **Modelo mental:** Lanzas un contenedor temporal `alpine` que monta el volumen `aurora-data` y tu carpeta local `./backups`, comprime `/data` en un `.tar.gz` y sale limpio.

#### Cómo funciona

```mermaid
flowchart LR
  Vol["Volumen aurora-data"] -->|"tar -czf"| File["backups/aurora-data.tar.gz"]
```

1. **Crear carpeta `backups/`:** Mantiene tus respaldos organizados dentro de `~/labs/docker/aurora-ops`.
2. **Respaldar `aurora-data` con un contenedor auxiliar `alpine`:** Funciona igual en macOS, Linux y Windows.
3. **Listar el contenido del `.tar.gz` para comprobarlo:** Verifica que `registro.txt` está dentro del archivo.

#### Glosario del tema
- **Contenedor auxiliar de backup:** Contenedor efímero `--rm` que monta un volumen en solo lectura para empaquetarlo sin depender de rutas internas del daemon.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `08_backup_volumen.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `06_volumen_persistente.sh` · Comando para probarlo: `bash 08_backup_volumen.sh`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `08_backup_volumen.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
mkdir -p backups
docker run --rm -v aurora-data:/data:ro -v "$(pwd)/backups:/backup" alpine:3.20 tar -czf /backup/aurora-data.tar.gz -C /data .
tar -tzf backups/aurora-data.tar.gz
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 08_backup_volumen.sh
```

Comprimiste el volumen montado en modo solo lectura y verificaste su contenido real con `tar -tzf`.

> **Salida esperada:**
> ```text
> ./
> ./registro.txt
> ```

> **Trampa común:** Respaldar un volumen de PostgreSQL en vivo solo con `tar` mientras hay escrituras: para bases SQL usa `pg_dump` dentro del contenedor de Postgres para consistencia transaccional.

> **Si algo falla:**
> - **Restaurar en otro servidor:** Crea el volumen destino y corre `tar -xzf /backup/aurora-data.tar.gz -C /data`.

> **Dudas frecuentes:**
> - *¿Puedo usar `docker cp`?* Para un archivo suelto sí, pero `tar` conserva permisos, enlaces y directorios completos.

#### Ejercicio verificable 3
Para una base de datos PostgreSQL activa en un volumen Docker, ¿por qué conviene usar `pg_dump` antes que copiar archivos crudos con `tar`?

**Respuesta esperada:** Porque pg_dump genera un respaldo transaccionalmente consistente sin riesgo de copiar archivos de disco a medio escribir

</details>

> **Hacia dónde vamos:** Ya tienes listo *Volumen nombrado aurora-data verificado entre reinicios y borrado de contenedores* dentro de `~/labs/docker/aurora-ops`. En el [Módulo 4: Redes y DNS interno](/curso/docker/4) continuaremos sobre estos mismos archivos para avanzar a **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento**.
