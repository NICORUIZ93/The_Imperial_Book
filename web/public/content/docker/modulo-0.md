# Módulo 0: ¿Qué es un contenedor? Ciclo de vida desde cero

> **Tu punto de partida real:** Empiezas desde cero absoluto sin asumir experiencia previa en infraestructura. Aquí entiendes qué problema real resuelven los contenedores frente a las máquinas virtuales, instalas Docker y controlas el ciclo completo de un contenedor (`pull`, `run`, `ps`, `logs`, `exec`, `stop`, `rm`).

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Pila contenerizada de Tienda Aurora**. Crea tu espacio de trabajo con `mkdir -p ~/labs/docker/m0 && cd ~/labs/docker/m0` (herramientas base: Docker, Docker CLI); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

### Tema 1: Virtualización frente a contenedores (namespaces y cgroups) · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué un contenedor arranca en milisegundos y ocupa megabytes frente a los gigabytes de una máquina virtual;
- nombrar las dos primitivas reales del kernel Linux que hacen posible un contenedor (**namespaces** y **cgroups**);
- distinguir **imagen** (plantilla inmutable en disco) de **contenedor** (proceso vivo ejecutándose).

> **Antes de seguir:** Tu computadora corre un **sistema operativo** cuyo núcleo se llama **kernel**; él reparte CPU, memoria y red entre todos los programas abiertos.

> **Problema real:** *"En mi máquina sí funciona"* — instalas Node 22 y Python 3.12 en tu portátil, subes el proyecto al servidor que tiene Node 18 y librerías viejas, y toda la aplicación falla al arrancar el viernes por la tarde.

> **Modelo mental:** Una **máquina virtual (VM)** construye una casa completa nueva con fontanería y electricidad propias (emula otro sistema operativo entero encima del tuyo). Un **contenedor** alquila un apartamento dentro del mismo edificio: **comparte el kernel del anfitrión**, pero mantiene su propia puerta cerrada (**namespaces** para procesos, archivos y red) y sus propios contadores de luz y agua (**cgroups** para limitar CPU y RAM).

#### Cómo funciona

```mermaid
flowchart LR
  Host["Host Linux (o Docker Desktop VM en macOS/Windows)"] --> Kernel["Kernel Linux único compartido"]
  Kernel -->|"Namespaces (aislamiento) + Cgroups (límites)"| C1["Contenedor A: Node 22 + App"]
  Kernel -->|"Namespaces + Cgroups"| C2["Contenedor B: PostgreSQL 16"]
```

1. **Aislamiento por Namespaces:** Cada contenedor ve únicamente su propia lista de procesos (`PID`), su árbol de archivos y sus tarjetas de red, aunque por debajo todo corra sobre el mismo kernel.
2. **Cuotas por Cgroups:** Limitas que un contenedor no consuma más de `512 MB` de RAM o `1 CPU`, evitando que un bug tire al resto.
3. **Imagen vs Contenedor:** La **imagen** es una fotografía inmutable solo-lectura de sistema + tu app; un **contenedor** es la instancia en ejecución nacida desde esa foto más una fina capa escribible arriba.

#### Glosario del tema
- **Contenedor:** Proceso estándar del sistema operativo aislado mediante *namespaces* y acotado en recursos con *cgroups*, empaquetado junto a sus dependencias.
- **Imagen Docker:** Plantilla inmutable compuesta por capas de solo lectura desde la cual puedes crear decenas de contenedores idénticos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m0` · Archivo/entorno terminal en `~/labs/docker/m0` · Estado previo: arrancas limpio en `~/labs/docker/m0` tras completar la preparación inicial del capítulo · Ejecución: `docker version`.

Verifica tu instalación de Docker y ejecuta tu primer contenedor de comprobación observando cliente y demonio:

```bash
docker version
docker run --rm hello-world
```

> **Salida esperada:** Muestra versión de Cliente y Server (`Engine`) y un mensaje `Hello from Docker!` explicando que descargó `hello-world`, creó el contenedor, imprimió la salida estándar y salió limpio.

> **Trampa común:** En Linux o macOS pensar que instalar el binario CLI `docker` basta cuando el demonio (`Docker Engine` / `Docker Desktop` / `Colima`) no está encendido, obteniendo `Cannot connect to the Docker daemon`.

> **Si algo falla:**
> - **`Cannot connect to the Docker daemon at unix:///...docker.sock`:** Abre **Docker Desktop** (Windows/macOS) o arranca el servicio en Linux (`sudo systemctl enable --now docker`) y en Colima ejecuta `colima start`.
> - **`permission denied while trying to connect to Docker daemon` (Linux):** Añade tu usuario al grupo docker (`sudo usermod -aG docker $USER`) y reinicia sesión.

> **Dudas frecuentes:**
> - *¿Docker corre nativo en macOS y Windows?* Como macOS (XNU) y Windows (NT) no tienen kernel Linux, Docker Desktop / Colima ejecutan silenciosamente una micro-VM Linux liviana transparente donde corren todos los contenedores Linux.

#### Ejercicio verificable 1
¿Qué dos mecanismos del kernel Linux permiten aislar lo que ve un contenedor (procesos/archivos/red) y acotar cuánta RAM o CPU puede consumir?

**Respuesta esperada:** namespaces y cgroups
</details>

### Tema 2: Ciclo de vida práctico: `run`, `ps`, `logs`, `exec`, `stop` y `rm` · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- lanzar contenedores en primer plano o segundo plano (`-d` *detached*) con nombre (`--name`) y puertos (`-p`);
- inspeccionar salida en vivo (`docker logs -f`) y entrar a depurar por dentro (`docker exec -it ... sh`);
- detener y limpiar contenedores e imágenes sin llenar tu disco de basura.

> **Antes de seguir:** Un contenedor vive **únicamente mientras siga vivo su proceso principal (PID 1)**. Si arrancas un contenedor `ubuntu` sin darle un trabajo continuo, termina en medio segundo y queda detenido (`Exited (0)`).

> **Problema real:** Ejecutas `docker run nginx` sin `-d`; tu terminal queda secuestrada mostrando peticiones HTTP, pulsas `Ctrl+C` y apagas el servidor; o lanzas cinco pruebas distintas y olvidaste borrarlas dejando puertos ocupados y errores `Conflict. The container name is already in use`.

> **Modelo mental:** Cada comando del ciclo de vida responde a una pregunta simple: **`run`** crea y enciende (como comprar coche y arrancarlo); **`ps -a`** lista vivos y apagados; **`logs`** mira el espejo de lo que escribió la app; **`exec`** abre la puerta del coche en marcha para asomarte adentro sin parar el motor; **`stop`** envía `SIGTERM` limpio; y **`rm`** desguaza el contenedor parado.

#### Cómo funciona

```mermaid
flowchart LR
  Img["Imagen nginx:alpine"] -->|"docker run -d --name web -p 8080:80"| Up["Estado: Up (corriendo PID 1)"]
  Up -->|"docker logs / docker exec -it"| Inspect["Inspeccionar sin detener"]
  Up -->|"docker stop web"| Exited["Estado: Exited (conserva disco temporal)"]
  Exited -->|"docker rm web"| Gone["Eliminado limpio"]
```

1. **`-d` vs `--rm`:** Usa `-d` para servidores largos (`nginx`, `postgres`), y `--rm` para comandos puntuales que deben autodestruirse apenas terminen.
2. **Mapeo `-p HOST:CONTENEDOR`:** El primer puerto pertenece a **tu PC** (`localhost:8080`), el segundo puerto es donde escucha el proceso **dentro del contenedor** (`80`).
3. **Limpieza controlada:** `docker container prune` borra únicamente contenedores detenidos sin tocar nada que esté corriendo.

#### Glosario del tema
- **Modo detached (`-d`):** Ejecuta el contenedor en segundo plano liberando tu terminal inmediatamente y mostrando el ID del contenedor.
- **`docker exec -it`:** Lanza un proceso interactivo temporal (como `/bin/sh` o `psql`) dentro de un contenedor que **ya está en marcha**.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m0` · Archivo/entorno terminal en `~/labs/docker/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/docker/m0` · Ejecución: `docker run -d --name mi-web -p 127.0.0.1:8080:80 nginx:alpine`.

Levanta un servidor NGINX en segundo plano, verifica HTTP, entra adentro con `exec` y limpia todo:

```bash
docker run -d --name mi-web -p 127.0.0.1:8080:80 nginx:alpine
docker ps
curl -sI http://127.0.0.1:8080 | head -n 3
docker logs --tail 5 mi-web
docker exec mi-web nginx -v
docker stop mi-web && docker rm mi-web
```

> **Salida esperada:** `docker ps` muestra `mi-web` en estado `Up`; `curl` imprime `HTTP/1.1 200 OK`; `exec` devuelve `nginx version: ...`; al final `mi-web` desaparece de `docker ps -a`.

> **Trampa común:** Ejecutar `docker run` de nuevo cuando el contenedor falló pensando que "reinicia" el existente; `docker run` siempre crea un contenedor **nuevo**, mientras `docker start <nombre>` arranca uno ya existente detenido.

> **Si algo falla:**
> - **`Bind for 0.0.0.0:8080 failed: port is already allocated`:** Ya tienes otra app o contenedor usando el puerto `8080` en tu host; cámbialo al primer puerto (`-p 127.0.0.1:8081:80`).
> - **`exec` dice `bash: executable file not found`:** Las imágenes livianas `alpine` no traen `bash`, usan `sh` (`docker exec -it mi-web sh`).

> **Dudas frecuentes:**
> - *Si modifico un archivo dentro del contenedor con `docker exec` y lo borro con `docker rm`, ¿sobrevive?* No; el sistema de archivos propio del contenedor muere con `docker rm`. Los datos que deben persistir van en **Volúmenes** (Módulo 2).

#### Ejercicio verificable 2
En la bandera `-p 9090:3000` de `docker run`, ¿a qué lado pertenece el puerto `3000`: a tu computadora (host) o al proceso dentro del contenedor?

**Respuesta esperada:** Al contenedor|dentro del contenedor|contenedor
</details>

### Tema 3: Inspección de recursos, variables de entorno y limpieza del sistema · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- pasar configuración dinámica sin reconstruir imágenes usando `-e VAR=valor` o `--env-file`;
- explorar metadatos internos (IP, variables, estado de salida, montaje) con `docker inspect`;
- liberar gigabytes de caché de build e imágenes huérfanas con `docker system df` y `prune`.

> **Antes de seguir:** Nunca compiles una imagen diferente por cada entorno (`imagen-dev`, `imagen-prod`) cambiando únicamente una URL o puerto; la **misma imagen exacta** recibe sus variables al momento de arrancarla (`docker run -e`).

> **Problema real:** Después de un mes usando Docker ves que te quedaste con 0 MB libres en el disco duro del portátil aunque borraste tus contenedores; acumulas decenas de imágenes intermedias (`<none>`) y caché vieja de compilación ocupando 35 GB ocultos.

> **Modelo mental:** `docker inspect` es la radiografía JSON completa de cualquier contenedor o imagen; y `docker system df` te muestra el desglose exacto de cuánto ocupan tus **imágenes**, **contenedores**, **volúmenes** y **build cache** antes de limpiar.

#### Cómo funciona

```mermaid
flowchart LR
  Img["Misma Imagen v1.0"] -->|"run -e PORT=3000 -e LOG_LEVEL=debug"| Dev["Contenedor Dev"]
  Img -->|"run --env-file .env.prod"| Prod["Contenedor Prod"]
  Inspect["docker system df"] -->|"¿Caché viejo o dangling?"| Prune["docker system prune (libera espacio sin romper activos)"]
```

1. **Inyección de entorno:** `-e CLAVE=valor` o `--env-file archivo.env` configura el proceso sin tocar los archivos de la imagen.
2. **Radiografía exacta (`inspect`):** Usa `--format '{{...}}'` para consultar IP, `ExitCode` o variables al instante sin leer 300 líneas JSON.
3. **Auditoría de disco:** `docker system df` diagnostica primero qué ocupa espacio; `docker image prune` limpia capas huérfanas (`dangling`) con seguridad.

#### Glosario del tema
- **Imágenes dangling (`<none>`):** Capas o imágenes antiguas sin etiqueta que quedaron huérfanas tras reconstruir una nueva versión con el mismo tag.
- **`--env-file`:** Bandera que carga pares `CLAVE=VALOR` desde un archivo externo hacia las variables de entorno del contenedor al arrancar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m0` · Archivo/entorno terminal en `~/labs/docker/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/docker/m0` · Ejecución: `docker system df`.

Inyecta variables en un contenedor efímero, inspecciona su entorno y mide el uso actual de disco de Docker:

```bash
docker run --rm -e APP_ENV=staging -e PORT=4000 alpine:3.20 sh -c 'echo "Entorno=$APP_ENV Puerto=$PORT"'
docker system df
```

> **Salida esperada:** Imprime `Entorno=staging Puerto=4000` y una tabla con 4 filas (`Images`, `Containers`, `Local Volumes`, `Build Cache`) mostrando tamaño total y cuánto es `RECLAIMABLE` (recuperable).

> **Trampa común:** Ejecutar `docker system prune -a --volumes` a ciegas en caliente: la bandera **`--volumes`** destruirá volúmenes de bases de datos locales que no estén asociados a un contenedor encendido en ese instante! Usa `docker image prune` o `docker builder prune` por separado y reserva `--volumes` solo cuando quieras borrar datos de verdad.

> **Si algo falla:**
> - **Variables con `$` o espacios se rompen al pasar `-e`:** Envuelve entre comillas simples `'...'` o guárdalas en un `.env` pasado con `--env-file .env`.

> **Dudas frecuentes:**
> - *¿Cuánto espacio suele ocupar `alpine:3.20` comparado con `ubuntu:24.04`?* `alpine` ronda los `7–8 MB` comprimidos; `ubuntu` ronda `75–80 MB`, y una imagen base completa de lenguaje como `node:22` puede superar `1 GB` si no usas variantes ligeras.

#### Ejercicio verificable 3
¿Qué comando muestra el desglose exacto de cuánto espacio en disco ocupan tus imágenes, contenedores, volúmenes y caché de build de Docker?

**Respuesta esperada:** docker system df
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu arranque en Docker desde cero ejecutando y comprobando:
1. Levanta un contenedor `nginx:alpine` con nombre `lab-m0` en segundo plano mapeando el puerto `127.0.0.1:8085:80`.
2. Comprueba con `curl -sI http://127.0.0.1:8085` que responde `200 OK` y mira ese acceso reflejado con `docker logs lab-m0`.
3. Detén y elimina el contenedor (`docker stop lab-m0 && docker rm lab-m0`) verificando con `docker system df` tu estado de disco limpio.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Contenedor web levantado, inspeccionado en vivo con logs/exec y limpiado sin dejar basura en disco* en `~/labs/docker/m0`. En el [Módulo 1: Imágenes y Dockerfile](/curso/docker/1) tomarás exactamente esta base para construir **Imágenes, capas (UnionFS) y tu primer Dockerfile desde cero**.
