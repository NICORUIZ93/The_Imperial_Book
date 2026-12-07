# Módulo 0: Qué es un contenedor y tu primer comando Docker desde cero

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **docker** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Qué es un contenedor y tu primer comando Docker desde cero**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué es Docker explicado simple: imagen vs contenedor**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Qué es un contenedor y tu primer comando Docker desde cero**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Un contenedor no es una máquina virtual completa: es un proceso aislado del kernel Linux mediante **namespaces** (visibilidad de procesos, red, archivos) y **cgroups** (límites de CPU y memoria), construido desde un sistema de archivos por **capas inmutables en caché**. Ordenar capas de menor a mayor frecuencia de cambio y usar imágenes mínimas define calidad y seguridad. En este módulo aplicas exactamente ese principio al trabajar con **Qué es un contenedor y tu primer comando Docker desde cero**.

**Ficha conceptual (las 5 preguntas clave para Qué es un contenedor y tu primer comando Docker desde cero):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Qué es un contenedor y tu primer comando Docker desde cero** dentro de `docker`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Qué es un contenedor y tu primer comando Docker desde cero** en proyectos de docker. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `docker`. |
| **Por qué se aplica aquí** | Porque dominar **Qué es un contenedor y tu primer comando Docker desde cero** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Qué es un contenedor y tu primer comando Docker desde cero**. |


### Tema 1: Qué es Docker explicado simple: imagen vs contenedor · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar que docker responde: Ejecuta `docker --version` para confirmar que el motor está activo
- correr un contenedor mínimo de prueba: `docker run --rm alpine echo "Hola desde Tienda Aurora"` descarga Alpine (8 MB), imprime y se borra solo
- guardar tus comandos iniciales en `01_verificar.sh`: Todo el curso vivirá en la misma carpeta `~/labs/docker/aurora-ops`

**Problema real:** Un equipo pierde dos días instalando versiones distintas de Node, Java o PostgreSQL en cada portátil.

#### Cómo funciona

```mermaid
flowchart LR
  Img["Imagen (receta inmutable)"] -->|"docker run"| C1["Contenedor #1 (vivo)"]
  Img -->|"docker run"| C2["Contenedor #2 (aislado)"]
```

1. **Comprobar que Docker responde:** Ejecuta `docker --version` para confirmar que el motor está activo.
2. **Correr un contenedor mínimo de prueba:** `docker run --rm alpine echo "Hola desde Tienda Aurora"` descarga Alpine (8 MB), imprime y se borra solo.
3. **Guardar tus comandos iniciales en `01_verificar.sh`:** Todo el curso vivirá en la misma carpeta `~/labs/docker/aurora-ops`.

#### Conceptos clave
- **Imagen:** Plantilla inmutable de solo lectura con el sistema mínimo, librerías y tu app.
- **Contenedor:** Instancia en ejecución creada a partir de una imagen, con su propio proceso y sistema de archivos aislado.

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

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

#### Mapa técnico completo de Docker en producción (cero brechas)
- **Construcción moderna:** activa **BuildKit** (`DOCKER_BUILDKIT=1`) para cachés de montaje (`--mount=type=cache`) y **`docker buildx`** para imágenes multi-arquitectura (`linux/amd64,linux/arm64`).
- **Internals y operación:** conoce los *storage drivers* (`overlay2` por capas *copy-on-write*), redes `bridge` locales frente a redes **`overlay`** multi-host, y despliegue de un **registry privado** seguro con TLS.
- **Seguridad de cadena y runtime:** analiza vulnerabilidades y SBOM de tus imágenes con **Docker Scout** / Trivy en CI, y detecta comportamientos anómalos en tiempo de ejecución (como una shell inesperada dentro de un contenedor) con **Falco**.

#### Vista previa visual: Imagen inmutable vs Contenedores en ejecución

Una sola **Imagen** (plantilla de solo lectura) puede instanciar múltiples **Contenedores** aislados con distintos puertos en el host:

```preview
<style>
  .grid { display: grid; grid-template-columns: 1fr 1.5fr; gap: 10px; }
  .box { border: 1px solid var(--border); background: var(--card); border-radius: 8px; padding: 10px; font-size: 12px; }
  button { padding: 5px 10px; border-radius: 6px; border: 0; background: var(--accent); color: #fff; cursor: pointer; font-weight: 600; font-size: 12px; margin-top: 8px; }
  .ctr { display: flex; justify-content: space-between; padding: 5px 8px; border: 1px solid var(--border); border-radius: 6px; margin-bottom: 5px; background: var(--bg); }
</style>
<div class="grid">
  <div class="box"><strong>Imagen (solo lectura)</strong><br/><code>aurora-api:1.0</code><br/><button id="run">docker run -d</button></div>
  <div class="box"><strong>Contenedores vivos</strong><div id="list" style="margin-top:6px"></div></div>
</div>
<script>
  let port = 8081;
  const list = document.getElementById('list');
  function spawn() {
    const p = port++;
    const el = document.createElement('div');
    el.className = 'ctr';
    el.innerHTML = `<span><code>host:${p} → :8080</code> (UP)</span><button style="margin:0;padding:2px 6px;background:#ef4444">stop</button>`;
    el.querySelector('button').onclick = () => el.remove();
    list.appendChild(el);
  }
  document.getElementById('run').onclick = spawn;
  spawn();
</script>
```

[Laboratorio visual interactivo: Caché de capas Docker y persistencia de volúmenes](/visuals/temas/docker/capas-cache-volumenes.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Docker version 27.x
Hola desde Tienda Aurora en Docker
```

> **Trampa común:** Olvidar `--rm` en contenedores de prueba rápidos: deja decenas de contenedores detenidos ocupando espacio.

**Si algo falla:**
- **`Cannot connect to the Docker daemon`:** Abre Docker Desktop (o inicia Colima / `sudo systemctl start docker` en Linux) y reintenta.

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

**Problema real:** Principiantes lanzan contenedores en primer plano y creen que su terminal se trabó, o no saben cómo ver los mensajes de error dentro.

#### Cómo funciona

```mermaid
flowchart LR
  Run["docker run -d -p 8088:80 nginx"] --> Ps["docker ps"] --> Logs["docker logs"] --> Rm["docker rm -f"]
```

1. **Ejecutar en segundo plano con `-d` y publicar puerto `-p 8088:80`:** Mapea tu puerto local `8088` al puerto `80` interno de Nginx.
2. **Listar vivos (`docker ps`) y todos (`docker ps -a`):** Sabes siempre qué está corriendo.
3. **Inspeccionar logs y limpiar con `docker rm -f`:** Deja cero contenedores huérfanos.

#### Conceptos clave
- **`-p HOST:CONTENEDOR`:** Conecta un puerto de tu computadora con el puerto donde escucha el programa dentro del contenedor.
- **`docker logs`:** Muestra la salida estándar (`stdout/stderr`) del proceso principal del contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
NAMES       STATUS         PORTS
aurora-web  Up 1 second    0.0.0.0:8088->80/tcp
```

> **Trampa común:** Invertir los puertos en `-p 80:8088`: el lado izquierdo SIEMPRE es tu computadora y el derecho SIEMPRE es el contenedor.

**Si algo falla:**
- **`Bind for 0.0.0.0:8088 failed: port is already allocated`:** Cambia `8088` por otro puerto libre como `8089`.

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

**Problema real:** Usar `:latest` hace que un lunes todo funcione y el martes tu app se rompa sola porque el autor publicó una versión nueva con cambios incompatibles.

#### Cómo funciona

```mermaid
flowchart LR
  Reg["Registry (Docker Hub / GHCR)"] -->|"docker pull node:22-alpine"| Loc["Caché local de imágenes"]
```

1. **Descargar y listar imágenes locales con `docker images`:** Comprueba el tamaño real en MB (Alpine vs imágenes completas).
2. **Fijar siempre versiones explícitas (`:22-alpine`):** Builds reproducibles hoy y dentro de 6 meses.
3. **Limpiar imágenes viejas con `docker image prune`:** Recupera espacio en disco de forma segura.

#### Conceptos clave
- **Tag:** Etiqueta de versión de una imagen (ej. `postgres:16-alpine`).
- **Registry:** Servidor que almacena y distribuye imágenes Docker (Docker Hub, GHCR, ECR, GAR).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
alpine:3.20 -> ~8MB
```

**Trampa común:** Dejar `:latest` en archivos de producción o CI: dos servidores desplegados con 1 día de diferencia pueden terminar corriendo versiones distintas.

**Si algo falla:**
- **Poco espacio en disco tras semanas de práctica:** Revisa con `docker system df` y limpia cachés con `docker builder prune`.

#### Ejercicio verificable 3
¿Por qué debes fijar una versión concreta como `nginx:1.27-alpine` en lugar de usar `:latest`?

**Respuesta esperada:** Para garantizar compilaciones y despliegues reproducibles sin cambios inesperados cuando el autor actualiza latest

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué es Docker explicado simple: imagen vs contenedor**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Qué es un contenedor y tu primer comando Docker desde cero** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Dockerfile` usa `FROM node:latest` y dos meses después el build falla sin haber tocado el código. ¿Por qué fijar la versión exacta y el digest evita builds irreproducibles?

#### Procedimiento recomendado antes de programar (Qué es un contenedor y tu primer comando Docker desde cero)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Qué es un contenedor y tu primer comando Docker desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Qué es un contenedor y tu primer comando Docker desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es un contenedor y tu primer comando Docker desde cero** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es un contenedor y tu primer comando Docker desde cero** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Qué es un contenedor y tu primer comando Docker desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Qué es un contenedor y tu primer comando Docker desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/docker/1).
