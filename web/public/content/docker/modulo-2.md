# Módulo 2: Persistencia real: Volúmenes nombrados, Bind Mounts, `tmpfs` y permisos

> **Tu punto de partida real:** Ya sabes crear tus propias imágenes Docker. Ahora resolverás uno de los dolores más frecuentes al empezar: por qué los datos de una base en contenedor se pierden al actualizar o recrear el contenedor, cómo elegir entre **Volumen nombrado**, **Bind Mount** y **`tmpfs`**, cómo evitar problemas de permisos de archivos (`root` vs UID local) y cómo respaldar volúmenes.

> **De dónde venimos:** En el [Módulo 1: Imágenes y Dockerfile](/curso/docker/1) cerraste *Imagen propia compilada en dos iteraciones con caché conservada y .dockerignore protector*. Ahora abres `~/labs/docker/m2` dentro del proyecto **Pila contenerizada de Tienda Aurora** para dar el siguiente paso lógico: **Persistencia real: Volúmenes nombrados, Bind Mounts, tmpfs y permisos**.

## Aprende construyendo

### Tema 1: Por qué mueren los datos dentro del contenedor y tipos de montaje · Aplicación · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir exactamente los tres mecanismos de montaje en Docker: **Volumen nombrado (`-v nombre:/ruta`)**, **Bind mount (`-v ./ruta:/ruta`)** y **`tmpfs`**;
- decidir cuál usar según sea desarrollo con *hot reload*, persistencia de base de datos o secretos/caché en RAM;
- comprobar que borrar un contenedor no borra un volumen nombrado explícitamente.

> **Antes de seguir:** La capa superior escribible donde corre un contenedor está ligada a la vida de ese contenedor; apenas haces `docker rm`, esos archivos desaparecen para siempre salvo que esa ruta apunte a un montaje externo.

> **Problema real:** Levantas PostgreSQL en Docker para trabajar todo el viernes, cargan 200 registros de prueba; el lunes actualizas la imagen de Postgres haciendo `docker stop && docker rm && docker run`, y toda la base de datos arranca completamente vacía desde cero porque nunca montaste el directorio `/var/lib/postgresql/data` en un volumen.

> **Modelo mental:**
> - **Volumen nombrado:** Almacén administrado por Docker ideal para **datos persistentes** de bases de datos (Postgres, Redis, uploads) — rápido, portable y seguro.
> - **Bind mount:** Espejo directo hacia una carpeta exacta de tu proyecto local (ej. `./src:/app/src`) ideal únicamente en **desarrollo** para ver tus ediciones en vivo sin recompilar la imagen.
> - **`tmpfs`:** Carpeta temporal alojada exclusivamente en **RAM**, ideal para `/tmp` o secretos que jamás deben tocar el disco.

#### Cómo funciona

```mermaid
flowchart LR
  Cont["Contenedor /datos"] -->|"Volumen: -v datos_db:/var/lib/..."| Vol["Área gestionada por Docker (sobrevive a docker rm)"]
  Cont -->|"Bind mount: -v $(pwd)/src:/app/src"| Host["Tu carpeta local exacta (hot reload dev)"]
  Cont -->|"tmpfs: --tmpfs /tmp"| RAM["Memoria RAM volátil (cero escritura en disco)"]
```

1. **Desacoplamiento contenedor-estado:** Borras el contenedor viejo v1, arrancas el contenedor nuevo v2 apuntando al **mismo volumen nombrado**, y el estado sigue intacto.
2. **Separación por caso de uso:** Nunca uses *bind mounts* de carpetas enteras de host para bases de datos en macOS/Windows (además de permisos distintos, el puente virtual suele ser lento comparado con un volumen Linux nativo dentro de la VM).
3. **Limpieza explícita:** Los volúmenes nombrados **no** se eliminan con `docker rm`; solo se borran con `docker volume rm` (o `docker rm -v` si fue anónimo).

#### Glosario del tema
- **Volumen nombrado (`docker volume`):** Unidad de almacenamiento persistente gestionada íntegramente por Docker fuera del ciclo de vida del contenedor.
- **Bind mount:** Mapeo directo entre una ruta absoluta del host (`./src`) y una ruta dentro del contenedor (`/app/src`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m2` · Archivo/entorno terminal en `~/labs/docker/m2` · Estado previo: arrancas limpio en `~/labs/docker/m2` tras completar la preparación inicial del capítulo · Ejecución: `docker volume create datos-lab`.

Demuestra la supervivencia de datos tras destruir un contenedor usando un volumen nombrado y prueba `tmpfs` en memoria:

```bash
docker volume create datos-lab
docker run --rm -v datos-lab:/datos alpine:3.20 sh -c 'echo "persistido-ok" > /datos/nota.txt'

# El contenedor anterior ya murió (--rm), pero leemos el archivo desde uno NUEVO:
docker run --rm -v datos-lab:/datos alpine:3.20 cat /datos/nota.txt

# Limpiar el volumen de práctica al terminar
docker volume rm datos-lab
```

> **Salida esperada:** El segundo contenedor imprime `persistido-ok`, demostrando que los datos sobrevivieron a la destrucción completa del primer contenedor.

> **Trampa común:** Montar un bind mount sobre la ruta donde instalaste `node_modules` dentro de la imagen (`-v "$(pwd):/app"`), tapando las dependencias Linux recién compiladas de `/app/node_modules` con tu carpeta vacía o con binarios de macOS/Windows del host! Añade un volumen anónimo protector `-v /app/node_modules` o monta únicamente `./src:/app/src`.

> **Si algo falla:**
> - **`Error response from daemon: volume is in use`:** Hay algún contenedor (incluso detenido!) todavía montando ese volumen; encuéntralo con `docker ps -a --filter volume=datos-lab` y elimínalo primero con `docker rm`.

> **Dudas frecuentes:**
> - *¿Qué pasa si un `VOLUME` o un volumen nuevo apunta a una carpeta vacía vs ya poblada en la imagen?* En volúmenes nombrados vacíos, Docker **copia inicialmente** el contenido que ya traía la imagen en esa carpeta; en cambio, un **bind mount** del host **tapa por completo** el contenido que tuviera la imagen en esa ruta.

#### Ejercicio verificable 1
Si montas un **bind mount** `./codigo:/app` sobre una carpeta `/app` donde la imagen ya tenía archivos precompilados, ¿qué ve el contenedor dentro de `/app`: los archivos de la imagen o los de tu carpeta `./codigo`?

**Respuesta esperada:** Los de ./codigo|los del host|./codigo
</details>

### Tema 2: Permisos de usuario (`UID/GID`) en volúmenes y bind mounts · Aplicación · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diagnosticar por qué un contenedor crea archivos propiedad de `root` dentro de tu carpeta de proyecto en Linux;
- ejecutar contenedores mapeando tu `UID` y `GID` real mediante `--user "$(id -u):$(id -g)"`;
- preparar ownership (`chown`) correctamente en imágenes con usuarios no privilegiados.

> **Antes de seguir:** En Linux los permisos de archivos no se validan por el nombre del usuario (`"ana"`), sino por su número entero **UID** (ej. `1000` para tu usuario normal, `0` para `root`).

> **Problema real:** Ejecutas en Linux un contenedor generador de código con bind mount `-v "$(pwd):/work"`; el contenedor corre por defecto como `root` (`UID 0`) y crea la carpeta `dist/` propiedad de `root`. Luego intentas borrarla desde tu editor o git sin `sudo` y el sistema te bloquea con `Permission denied`.

> **Modelo mental:** El kernel del host y el kernel que ve el contenedor comparten el **mismo sistema numérico de UID/GID**. Si el proceso dentro del contenedor corre con `UID 0`, todo lo que escribe en tu bind mount queda firmado con `UID 0` en tu host. Pasando **`--user "$(id -u):$(id -g)"`**, el contenedor escribe exactamente con tus propios números `1000:1000`.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["Container UID 0 (root)"] -->|"Escribe en bind mount ./out"| Lock["Archivos quedan como root en host (Permission denied al editar)"]
  Good["Container --user 1000:1000"] -->|"Escribe en bind mount ./out"| Match["Archivos pertenecen a tu usuario local 1000"]
```

1. **Paridad numérica:** `id -u` devuelve tu UID numérico y `id -g` tu grupo; al pasarlo con `--user`, los archivos generados coinciden 1:1 con tu usuario host.
2. **Volúmenes nombrados:** Si creas una imagen con `USER appuser` (`UID 10001`) y montas un volumen nuevo vacío, asegúrate de crear y asignar el directorio dentro del `Dockerfile` (`mkdir -p /data && chown 10001:10001 /data`) *antes* de cambiar a `USER 10001`.

#### Glosario del tema
- **UID / GID:** Identificadores numéricos de usuario y grupo primario usados por el kernel Linux para autorizar lectura, escritura y ejecución en archivos.
- **`--user`:** Bandera de `docker run` que fuerza al proceso del contenedor a correr bajo un UID:GID específico en vez de `root`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m2` · Archivo/entorno `Dockerfile` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/docker/m2` · Ejecución: `mkdir -p lab-perms && cd lab-perms`.

Compara la propiedad de un archivo generado desde bind mount con tu `UID:GID` frente al usuario por defecto:

```bash
mkdir -p lab-perms && cd lab-perms
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd):/work" -w /work alpine:3.20 touch creado-sin-root.txt
ls -ln creado-sin-root.txt
```

> **Salida esperada:** La tercera y cuarta columna numérica de `ls -ln` muestran exactamente tu propio `UID` y `GID` (por ejemplo `1000 1000` o `501 20` en macOS), nunca `0 0`.

> **Trampa común:** Añadir `--user 10001:10001` a una imagen que exige escribir su caché en `/root/.cache` o abrir `/var/run/app.sock` propiedad de `root`, haciendo que falle al arrancar con `Permission denied` en un directorio interno. Usa `WORKDIR /app`, establece `ENV HOME=/tmp` si el proceso necesita escribir temporales en `$HOME` o concede permisos a `/app/data` en build.

> **Si algo falla:**
> - **Al pasar `--user "$(id -u):$(id -g)"` una herramienta dice `I have no name!` o falla mirando `/etc/passwd`:** Algunos programas viejos buscan el UID en `/etc/passwd`; en ese caso define un usuario real en el `Dockerfile` con `adduser -u 10001 -D appuser` o pasa `-e HOME=/tmp`.

> **Dudas frecuentes:**
> - *¿Docker Desktop en macOS sufre lo mismo?* Docker Desktop mapea permisos de forma más flexible mediante VirtioFS, pero en CI Linux (GitHub Actions) o servidores Linux reales este conflicto de `UID 0` es un clásico real que conviene dominar desde hoy.

#### Ejercicio verificable 2
En un servidor Linux, si ejecutas `docker run --rm -v "$(pwd):/work" alpine touch /work/salida.txt` **sin** la bandera `-u` / `--user`, ¿con qué `UID` numérico queda creado `salida.txt`?

**Respuesta esperada:** 0
</details>

### Tema 3: Respaldo, restauración y migración portátil de volúmenes · Aplicación · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- empaquetar todo el contenido de cualquier volumen nombrado en un archivo `.tar.gz` sin detener Docker Desktop ni hurgar en `/var/lib/docker`;
- restaurar ese archivo `.tar.gz` hacia un volumen limpio verificando que los datos reaparecen íntegros;
- aplicar la regla de oro de backups en bases de datos (`dump lógico` vs `copia en frío`).

> **Antes de seguir:** Nunca copies archivos directamente entrando como `root` al directorio interno de volúmenes dentro de `/var/lib/docker` (además en macOS/Windows ese directorio vive oculto dentro de la VM). Docker resuelve esto usando un pequeño contenedor efímero temporal con acceso al volumen.

> **Problema real:** Necesitas migrar una base de datos de prueba o archivos subidos en un volumen Docker desde un portátil a un servidor de staging, o quieres probar un cambio destructivo pudiendo volver atrás en 5 segundos.

> **Modelo mental:** Para respaldar o restaurar cualquier volumen Docker usas un **contenedor mensajero desechable (`alpine`)** que monta **dos rutas**: el volumen en `/origen` (de solo lectura `:ro` para no alterarlo) y tu carpeta actual en `/backup`. Corre `tar -czf`, termina y se autodestruye (`--rm`), dejándote un `.tar.gz` limpio y portable.

#### Cómo funciona

```mermaid
flowchart LR
  Vol["Volumen nombrado datos-app (:ro)"] -->|"tar -czf /backup/datos.tar.gz -C /origen ."| Tar["Contenedor mensajero alpine --rm"]
  Tar --> HostFile["./datos.tar.gz portable en tu host"]
  HostFile -->|"tar -xzf /backup/datos.tar.gz -C /destino"| NewVol["Nuevo volumen limpio datos-app-v2"]
```

1. **Snapshot lógico vs crudo:** Para PostgreSQL/MySQL en movimiento, **primero** haz dump lógico (`pg_dump`) o detén brevemente el contenedor de BD antes de empaquetar sus binarios físicos en `.tar.gz`, evitando copias inconsistentes a mitad de escritura.
2. **Montaje de solo lectura (`:ro`):** Protege el volumen original contra errores de escritura durante el respaldo.
3. **Verificación obligatoria:** Restaura en un volumen de prueba y comprueba el contenido antes de dar el backup por bueno.

#### Glosario del tema
- **Montaje `:ro` (*Read-Only*):** Bandera al final de `-v volumen:/ruta:ro` que impide al contenedor modificar archivos en ese volumen durante copias o inspecciones.
- **Copia lógica (`pg_dump`) vs copia de archivos:** La copia lógica exporta sentencias SQL consistentes mientras la base sigue encendida; empaquetar archivos crudos requiere detener la base de datos primero.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m2` · Archivo/entorno terminal en `~/labs/docker/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/docker/m2` · Ejecución: `docker volume create vol-origen`.

Respalda un volumen nombrado a `.tar.gz`, borra el original, crea uno nuevo y restaura los archivos verificando su integridad:

```bash
docker volume create vol-origen
docker run --rm -v vol-origen:/data alpine:3.20 sh -c 'echo "factura-2026" > /data/registro.txt'

# 1. Respaldar el volumen a backup-vol.tar.gz en tu carpeta actual
docker run --rm -v vol-origen:/origen:ro -v "$(pwd):/backup" alpine:3.20 \
  tar -czf /backup/backup-vol.tar.gz -C /origen .

# 2. Restaurar en un volumen limpio distinto y verificar contenido
docker volume create vol-restaurado
docker run --rm -v vol-restaurado:/destino -v "$(pwd):/backup:ro" alpine:3.20 \
  tar -xzf /backup/backup-vol.tar.gz -C /destino
docker run --rm -v vol-restaurado:/data alpine:3.20 cat /data/registro.txt

# 3. Limpiar volúmenes de práctica
docker volume rm vol-origen vol-restaurado
```

> **Salida esperada:** Tras restaurar, la lectura sobre `vol-restaurado` imprime exactamente `factura-2026`.

> **Trampa común:** Copiar con `tar` los archivos internos físicos de `/var/lib/postgresql/data` **mientras PostgreSQL está encendido recibiendo escrituras**: sin punto de chequeo coordinado ni WAL completo, al restaurar el archivo puedes obtener páginas corruptas. Detén primero el contenedor (`docker stop db`) o usa `docker exec db pg_dump`.

> **Si algo falla:**
> - **Al comprimir `tar` empaqueta la ruta `/origen/registro.txt` en lugar de `./registro.txt`:** Asegúrate de usar `-C /origen .` (con espacio y punto al final) para guardar rutas relativas desde la raíz del volumen.

> **Dudas frecuentes:**
> - *¿Cómo veo el listado de archivos dentro de un volumen sin borrar nada?* Lanza `docker run --rm -v mi-vol:/v:ro alpine ls -la /v`.

#### Ejercicio verificable 3
Al montar un volumen origen en un contenedor temporal de backup (`-v datos:/origen:...`), ¿qué sufijo de dos letras tras los dos puntos asegura que ese contenedor no pueda alterar ni borrar accidentalmente los datos originales?

**Respuesta esperada:** ro|:ro
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Completa en tu terminal:
1. Crea un volumen nombrado `tienda-data`, escribe dos archivos dentro y confirma que sobreviven tras eliminar el contenedor que los creó.
2. Usa `-u "$(id -u):$(id -g)"` con un bind mount local comprobando con `ls -ln` que los archivos creados pertenecen a tu usuario y no a `root`.
3. Exporta `tienda-data` a `tienda-data.tar.gz`, restaura en `tienda-data-test` y verifica los archivos antes de limpiar ambos volúmenes.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Estrategia de persistencia, corrección de ownership UID/GID y respaldo restaurable verificado* en `~/labs/docker/m2`. En el [Módulo 3: Redes y DNS interno](/curso/docker/3) tomarás exactamente esta base para construir **Redes en Docker: Bridge, DNS embebido, aislamiento y diagnóstico**.
