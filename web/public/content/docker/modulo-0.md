# Módulo 0: Qué es un contenedor y tu primer comando Docker desde cero

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/docker/aurora-ops` construyendo paso a paso **Tienda Aurora Ops (aurora-ops)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Qué es Docker explicado simple: imagen vs contenedor · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar que docker responde: Ejecuta `docker --version` para confirmar que el motor está activo
- correr un contenedor mínimo de prueba: `docker run --rm alpine echo "Hola desde Tienda Aurora"` descarga Alpine (8 MB), imprime y se borra solo
- guardar tus comandos iniciales en `01_verificar.sh`: Todo el curso vivirá en la misma carpeta `~/labs/docker/aurora-ops`

> **Antes de empezar:** ¿Alguna vez escuchaste «en mi computadora sí funciona, pero en la tuya no»? Docker nació exactamente para terminar con ese problema.

> **Problema real:** Un equipo pierde dos días instalando versiones distintas de Node, Java o PostgreSQL en cada portátil.

> **En palabras sencillas:** Una **imagen Docker** es una lonchera sellada con la comida exacta y los cubiertos dentro; un **contenedor** es esa lonchera abierta y lista para comer en tu mesa (y puedes abrir 5 iguales sin que se mezclen).

#### Cómo funciona

```mermaid
flowchart LR
  Img["Imagen (receta inmutable)"] -->|"docker run"| C1["Contenedor #1 (vivo)"]
  Img -->|"docker run"| C2["Contenedor #2 (aislado)"]
```

1. **Comprobar que Docker responde:** Ejecuta `docker --version` para confirmar que el motor está activo.
2. **Correr un contenedor mínimo de prueba:** `docker run --rm alpine echo "Hola desde Tienda Aurora"` descarga Alpine (8 MB), imprime y se borra solo.
3. **Guardar tus comandos iniciales en `01_verificar.sh`:** Todo el curso vivirá en la misma carpeta `~/labs/docker/aurora-ops`.

#### Glosario del tema
- **Imagen:** Plantilla inmutable de solo lectura con el sistema mínimo, librerías y tu app.
- **Contenedor:** Instancia en ejecución creada a partir de una imagen, con su propio proceso y sistema de archivos aislado.


[Laboratorio visual interactivo: Caché de capas Docker y persistencia de volúmenes](/visuals/temas/docker/capas-cache-volumenes.html)


> **En 60 segundos:** **Qué resuelve:** empaquetar tu aplicación con sus dependencias exactas para eliminar para siempre el «en mi máquina sí funciona». **Úsalo** en desarrollo, CI y despliegue. **Evita** meter secretos en `ENV` o correr producción como `root`.

> **Sí vs No:**
> - Sí — Copia `package.json`/`build.gradle` antes que `src/` (caché veloz), usa builds *multi-stage*, `.dockerignore` y `USER nonroot`.
> - No — Usar imágenes `:latest` sin versión fija, olvidar `.dockerignore` (copiando `node_modules` y `.git`) o guardar datos de BD sin volúmenes.

> **Predice antes de ejecutar:** En un `Dockerfile`, si pones `COPY . .` **antes** de `RUN npm ci`, ¿qué pasa cada vez que cambias una sola línea de tu código?
>
> Respuesta: Se invalida la caché de `RUN npm ci` y Docker vuelve a descargar e instalar todas las dependencias desde cero en cada build, multiplicando el tiempo por 10×.

> **Consejo de comunidad y producción:** **TechWorld with Nana** y ingenieros DevOps en Reddit destacan siempre las mismas 3 reglas de oro: usa imágenes `slim`/`alpine`, añade siempre `.dockerignore` y ejecuta `docker stats` + escaneo Trivy antes de subir a producción. Referente en YouTube: [TechWorld with Nana](https://www.youtube.com/@TechWorldwithNana).

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Docker Desktop (Windows/macOS) o Docker Engine + Compose v2 (Linux)** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id Docker.DockerDesktop   # Requiere WSL2 habilitado` |
| **macOS** (Terminal + Homebrew) | `brew install --cask docker   # Abre Docker Desktop una vez para iniciar el daemon` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y docker.io docker-compose-v2 && sudo usermod -aG docker "$USER"` |

**Verificación rápida en tu terminal:**
```bash
docker --version && docker compose version && docker run --rm hello-world
```

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.


#### Mapa técnico completo de Docker en producción (cero brechas)
- **Construcción moderna:** activa **BuildKit** (`DOCKER_BUILDKIT=1`) para cachés de montaje (`--mount=type=cache`) y **`docker buildx`** para imágenes multi-arquitectura (`linux/amd64,linux/arm64`).
- **Internals y operación:** conoce los *storage drivers* (`overlay2` por capas *copy-on-write*), redes `bridge` locales frente a redes **`overlay`** multi-host, y despliegue de un **registry privado** seguro con TLS.
- **Seguridad de cadena y runtime:** analiza vulnerabilidades y SBOM de tus imágenes con **Docker Scout** / Trivy en CI, y detecta comportamientos anómalos en tiempo de ejecución (como una shell inesperada dentro de un contenedor) con **Falco**.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `01_verificar.sh` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/docker/aurora-ops` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `bash 01_verificar.sh`.

**Paso 1 — Crea la carpeta del proyecto** (solo la primera vez):

```bash
mkdir -p ~/labs/docker/aurora-ops && cd ~/labs/docker/aurora-ops
```

**Paso 2 — Crea el archivo `01_verificar.sh`** dentro de `~/labs/docker/aurora-ops`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker --version
docker run --rm alpine:3.20 echo "Hola desde Tienda Aurora en Docker"
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 01_verificar.sh
```

La bandera `--rm` borra el contenedor apenas termina de imprimir, manteniendo tu computadora limpia.

> **Salida esperada:**
> ```text
> Docker version 27.x
> Hola desde Tienda Aurora en Docker
> ```

> **Trampa común:** Olvidar `--rm` en contenedores de prueba rápidos: deja decenas de contenedores detenidos ocupando espacio.

> **Si algo falla:**
> - **`Cannot connect to the Docker daemon`:** Abre Docker Desktop (o inicia Colima / `sudo systemctl start docker` en Linux) y reintenta.

> **Dudas frecuentes:**
> - *¿Un contenedor es una máquina virtual?* No: comparte el kernel del sistema anfitrión, por eso arranca en menos de 1 segundo y pesa megabytes en vez de gigabytes.

#### Ejercicio verificable 1
¿Qué diferencia hay entre una imagen Docker y un contenedor Docker?

**Respuesta esperada:** La imagen es la plantilla inmutable de solo lectura y el contenedor es una instancia viva ejecutándose a partir de esa imagen

</details>

### Tema 2: Ciclo de vida de un contenedor: run, ps, logs, exec y rm · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- ejecutar en segundo plano con `-d` y publicar puerto `-p 8088:80`: Mapea tu puerto local `8088` al puerto `80` interno de Nginx
- listar vivos (`docker ps`) y todos (`docker ps -a`): Sabes siempre qué está corriendo
- inspeccionar logs y limpiar con `docker rm -f`: Deja cero contenedores huérfanos

> **Antes de empezar:** Ahora que corriste un contenedor efímero, veamos uno que se queda encendido en segundo plano (como un servidor web real) y cómo inspeccionarlo.

> **Problema real:** Principiantes lanzan contenedores en primer plano y creen que su terminal se trabó, o no saben cómo ver los mensajes de error dentro.

> **En palabras sencillas:** Piensa en `-d` (detached) como encender la radio en la sala y seguir haciendo tus cosas; `docker logs` es acercar el oído y `docker exec` es abrir la tapa para revisar.

#### Cómo funciona

```mermaid
flowchart LR
  Run["docker run -d -p 8088:80 nginx"] --> Ps["docker ps"] --> Logs["docker logs"] --> Rm["docker rm -f"]
```

1. **Ejecutar en segundo plano con `-d` y publicar puerto `-p 8088:80`:** Mapea tu puerto local `8088` al puerto `80` interno de Nginx.
2. **Listar vivos (`docker ps`) y todos (`docker ps -a`):** Sabes siempre qué está corriendo.
3. **Inspeccionar logs y limpiar con `docker rm -f`:** Deja cero contenedores huérfanos.

#### Glosario del tema
- **`-p HOST:CONTENEDOR`:** Conecta un puerto de tu computadora con el puerto donde escucha el programa dentro del contenedor.
- **`docker logs`:** Muestra la salida estándar (`stdout/stderr`) del proceso principal del contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `02_ciclo_vida.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `01_verificar.sh` · Comando para probarlo: `bash 02_ciclo_vida.sh`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `02_ciclo_vida.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker rm -f aurora-web >/dev/null 2>&1 || true
docker run -d --name aurora-web -p 8088:80 nginx:1.27-alpine
docker ps --filter "name=aurora-web" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
docker rm -f aurora-web
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 02_ciclo_vida.sh
```

En 4 líneas levantas un servidor Nginx real, compruebas que está vivo en el puerto `8088` y lo eliminas limpiamente.

> **Salida esperada:**
> ```text
> NAMES       STATUS         PORTS
> aurora-web  Up 1 second    0.0.0.0:8088->80/tcp
> ```

> **Trampa común:** Invertir los puertos en `-p 80:8088`: el lado izquierdo SIEMPRE es tu computadora y el derecho SIEMPRE es el contenedor.

> **Si algo falla:**
> - **`Bind for 0.0.0.0:8088 failed: port is already allocated`:** Cambia `8088` por otro puerto libre como `8089`.

> **Dudas frecuentes:**
> - *¿Cómo entro a una terminal dentro de un contenedor vivo?* Con `docker exec -it aurora-web sh`.

#### Ejercicio verificable 2
En `-p 8088:80`, ¿cuál número corresponde al puerto de tu computadora y cuál al del contenedor?

**Respuesta esperada:** 8088 es el puerto de tu computadora (host) y 80 es el puerto interno del contenedor

</details>

### Tema 3: Imágenes, etiquetas (tags) y registros (Docker Hub / GHCR) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- descargar y listar imágenes locales con `docker images`: Comprueba el tamaño real en MB (Alpine vs imágenes completas)
- fijar siempre versiones explícitas (`:22-alpine`): Builds reproducibles hoy y dentro de 6 meses
- limpiar imágenes viejas con `docker image prune`: Recupera espacio en disco de forma segura

> **Antes de empezar:** Habrás notado que escribimos `alpine:3.20` y `nginx:1.27-alpine` en vez de `:latest`. Aprenderás por qué fijar versiones te salva de sorpresas.

> **Problema real:** Usar `:latest` hace que un lunes todo funcione y el martes tu app se rompa sola porque el autor publicó una versión nueva con cambios incompatibles.

> **En palabras sencillas:** Un **tag** (`node:22-alpine`) es la edición exacta de un libro; un **registry** (Docker Hub, GitHub Container Registry) es la biblioteca pública donde se guardan todas las ediciones.

#### Cómo funciona

```mermaid
flowchart LR
  Reg["Registry (Docker Hub / GHCR)"] -->|"docker pull node:22-alpine"| Loc["Caché local de imágenes"]
```

1. **Descargar y listar imágenes locales con `docker images`:** Comprueba el tamaño real en MB (Alpine vs imágenes completas).
2. **Fijar siempre versiones explícitas (`:22-alpine`):** Builds reproducibles hoy y dentro de 6 meses.
3. **Limpiar imágenes viejas con `docker image prune`:** Recupera espacio en disco de forma segura.

#### Glosario del tema
- **Tag:** Etiqueta de versión de una imagen (ej. `postgres:16-alpine`).
- **Registry:** Servidor que almacena y distribuye imágenes Docker (Docker Hub, GHCR, ECR, GAR).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `03_imagenes_tags.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `01_verificar.sh` · Comando para probarlo: `bash 03_imagenes_tags.sh`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `03_imagenes_tags.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker pull -q alpine:3.20
docker images alpine:3.20 --format "{{.Repository}}:{{.Tag}} -> {{.Size}}"
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 03_imagenes_tags.sh
```

Observa que `alpine:3.20` pesa menos de 10 MB completos, lo que acelera descargas y reduce la superficie de ataque.

> **Salida esperada:**
> ```text
> alpine:3.20 -> ~8MB
> ```

> **Trampa común:** Dejar `:latest` en archivos de producción o CI: dos servidores desplegados con 1 día de diferencia pueden terminar corriendo versiones distintas.

> **Si algo falla:**
> - **Poco espacio en disco tras semanas de práctica:** Revisa con `docker system df` y limpia cachés con `docker builder prune`.

> **Dudas frecuentes:**
> - *¿Qué es un digest `sha256:...`?* La huella criptográfica inmutable de una imagen exacta, todavía más estricta que un tag.

#### Ejercicio verificable 3
¿Por qué debes fijar una versión concreta como `nginx:1.27-alpine` en lugar de usar `:latest`?

**Respuesta esperada:** Para garantizar compilaciones y despliegues reproducibles sin cambios inesperados cuando el autor actualiza latest

</details>

> **Hacia dónde vamos:** Ya tienes listo *Tu carpeta viva ~/labs/docker/aurora-ops creada y tu primer contenedor ejecutado y limpiado* dentro de `~/labs/docker/aurora-ops`. En el [Módulo 1: Tu primer Dockerfile](/curso/docker/1) continuaremos sobre estos mismos archivos para avanzar a **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora**.
