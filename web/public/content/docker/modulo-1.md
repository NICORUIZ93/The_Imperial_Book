# Módulo 1: Imágenes, capas (UnionFS) y tu primer `Dockerfile` desde cero

> **Tu punto de partida real:** Ya manejas contenedores existentes descargados de Docker Hub. Ahora aprenderás cómo se fabrican las imágenes por dentro capa por capa, escribirás tu primer `Dockerfile` paso a paso, distinguirás `CMD` de `ENTRYPOINT` y evitarás copiar secretos locales usando `.dockerignore`.

> **De dónde venimos:** En el [Módulo 0: Ciclo de vida y CLI](/curso/docker/0) cerraste *Contenedor web levantado, inspeccionado en vivo con logs/exec y limpiado sin dejar basura en disco*. Ahora abres `~/labs/docker/m1` dentro del proyecto **Pila contenerizada de Tienda Aurora** para dar el siguiente paso lógico: **Imágenes, capas (UnionFS) y tu primer Dockerfile desde cero**.

## Aprende construyendo

### Tema 1: Anatomía de una imagen en capas y sistema de archivos en unión (OverlayFS) · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo se apilan capas de solo lectura mediante **OverlayFS / UnionFS** y por qué se reutilizan entre imágenes;
- inspeccionar exactamente cada capa y tamaño individual mediante `docker history`;
- anticipar qué instrucciones de un `Dockerfile` invalidan la caché de las líneas posteriores.

> **Antes de seguir:** Una imagen Docker no es un archivo `.zip` gigante único; es una **pila de capas ordenadas** donde cada instrucción (`FROM`, `COPY`, `RUN`) añade únicamente la diferencia respecto a la capa anterior.

> **Problema real:** Cada vez que cambias una coma en un archivo fuente de tu app, `docker build` vuelve a descargar e instalar los 300 MB de librerías desde internet durante 3 minutos porque pusiste `COPY . .` *antes* de instalar dependencias.

> **Modelo mental:** Imagina hojas de acetato transparentes apiladas sobre un proyector: la base (`FROM`) dibuja el sistema, la segunda instala Node/Python, la tercera copia `package.json` y corre `npm install`, y solo la última hoja arriba del todo contiene tu código fuente. Si modificas tu código, Docker reutiliza al instante todas las hojas inferiores desde caché y reconstruye únicamente la última hoja en 1 segundo.

#### Cómo funciona

```mermaid
flowchart LR
  L1["Capa 1: FROM node:22-alpine (base SO + Node)"] --> L2["Capa 2: COPY package*.json (rara vez cambia)"]
  L2 --> L3["Capa 3: RUN npm ci (caché reutilizada si package no cambió)"]
  L3 --> L4["Capa 4: COPY src/ . (solo cambia al editar código)"]
```

1. **Inmutabilidad y caché por hash:** Si una instrucción y los archivos que copia no han cambiado respecto al build previo, Docker salta la ejecución (`CACHED`).
2. **Invalidación en cascada:** En cuanto **una sola capa** cambia o se invalida, **todas las líneas debajo de ella** también deben ejecutarse de nuevo.
3. **Deduplicación en disco:** Diez imágenes distintas basadas en `node:22-alpine` comparten en disco la misma Capa 1 física una sola vez.

#### Glosario del tema
- **Capa de imagen (Layer):** Cambio inmutable en el sistema de archivos generado por instrucciones como `FROM`, `RUN` o `COPY`, identificado por un hash criptográfico.
- **Invalidación de caché:** Efecto por el cual modificar un archivo o instrucción obliga a reconstruir esa capa y todas las instrucciones posteriores del `Dockerfile`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m1` · Archivo/entorno `package.json` · Estado previo: arrancas limpio en `~/labs/docker/m1` tras completar la preparación inicial del capítulo · Ejecución: `docker pull alpine:3.20`.

Inspecciona las capas reales de una imagen existente y comprueba cuánto ocupa cada una:

```bash
docker pull alpine:3.20
docker history alpine:3.20
docker image ls alpine:3.20
```

> **Salida esperada:** `docker history` lista las capas exactas que originaron `alpine:3.20` (la descarga base de sistema de ~7.8 MB y el metadato `CMD ["/bin/sh"]` de `0B`).

> **Trampa común:** Encadenar `RUN apt-get update` y `RUN apt-get install -y curl` en dos líneas separadas de `RUN`: Docker cachea para siempre la lista vieja de paquetes en la primera capa y semanas después falla el `apt-get install` con HTTP 404. Combínalos siempre en un solo `RUN`: `RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*`.

> **Si algo falla:**
> - **Un cambio en el comando `RUN` usó datos cacheados obsoletos cuando no querías:** Fuerza reconstrucción limpia puntual ejecutando `docker build --no-cache -t mi-img .`.

> **Dudas frecuentes:**
> - *¿Puedo borrar un archivo pesado de 200 MB añadiendo `RUN rm archivo.tar` en la línea siguiente?* No ahorra tamaño! La capa previa ya quedó sellada con los 200 MB dentro; el `rm` en la siguiente capa solo lo oculta visualmente (por eso descargas y borrados temporales deben ocurrir dentro del **mismo** `RUN` unido por `&&`).

#### Ejercicio verificable 1
Si modificas únicamente un archivo en `src/app.js`, pero tu `Dockerfile` tiene `COPY . .` en la línea 3 y `RUN npm ci` en la línea 4, ¿qué ocurre con la caché de `npm ci` al recompilar?

**Respuesta esperada:** Se invalida|se pierde y vuelve a ejecutar npm ci
</details>

### Tema 2: Escribir tu primer `Dockerfile` limpio (`FROM`, `WORKDIR`, `COPY`, `RUN`, `EXPOSE`) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- construir desde una carpeta vacía un `Dockerfile` funcional con `FROM`, `WORKDIR`, `COPY`, `RUN` y `EXPOSE`;
- diferenciar `COPY` (copia directa y predecible) de `ADD` (auto-extrae tar/URLs de forma implícita);
- compilar tu propia imagen con `docker build -t nombre:version .` y probarla al instante.

> **Antes de seguir:** El punto `.` al final de `docker build -t mi-app:1.0 .` **no** es la ruta del `Dockerfile`; es el **contexto de build** (la carpeta cuyo contenido se envía al demonio Docker para que `COPY` pueda leerlo).

> **Problema real:** Un principiante ejecuta `RUN cd /app` seguido de `COPY index.html .`, esperando que el archivo caiga dentro de `/app`; como cada `RUN` corre en su propia subshell temporal, `COPY` lo deja tirado en `/` y falla al arrancar.

> **Modelo mental:** En un `Dockerfile` no navegas con `cd` de una instrucción a la siguiente: fijar la carpeta actual se hace con **`WORKDIR /app`** (crea el directorio si no existe y fija la ruta para todas las instrucciones siguientes: `RUN`, `COPY`, `CMD`). Y el orden correcto de oro siempre pone lo que **menos cambia arriba** (dependencias) y lo que **más cambia abajo** (código de app).

#### Cómo funciona

```mermaid
flowchart LR
  Ctx["Contexto local (carpeta .)"] -->|"Filtrado por .dockerignore"| Daemon["Docker Build Daemon"]
  Daemon -->|"Lee Dockerfile línea a línea"| Build["FROM -> WORKDIR -> COPY deps -> RUN install -> COPY app"]
  Build --> Img["Imagen lista: mi-app:1.0"]
```

1. **Base explícita (`FROM`):** Evita tags vagos sin versión; fija versión menor o mayor (`python:3.12-alpine`, `node:22-alpine`).
2. **Directorio de trabajo (`WORKDIR /app`):** Crea la carpeta automáticamente y evita rutas sueltas en la raíz `/`.
3. **Copia explícita (`COPY` frente a `ADD`):** Usa siempre `COPY` salvo que necesites explícitamente descomprimir un `.tar.gz` local en el mismo paso.

#### Glosario del tema
- **Contexto de build:** Carpeta indicada al final de `docker build ... .` que Docker comprime y envía al motor de compilación para ejecutar instrucciones `COPY`.
- **`WORKDIR`:** Instrucción que define el directorio de trabajo activo dentro de la imagen para todos los `RUN`, `COPY`, `CMD` y `ENTRYPOINT` posteriores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m1` · Archivo/entorno `Dockerfile` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/docker/m1` · Ejecución: `mkdir -p lab-docker-m1 && cd lab-docker-m1`.

Crea un servidor mínimo sin dependencias externas en Python o Node, compila su imagen Docker propia con buen orden de capas y pruébalo en vivo:

```bash
mkdir -p lab-docker-m1 && cd lab-docker-m1
cat <<'EOF' > index.html
<h1>Hola desde mi propia imagen Docker</h1>
EOF

cat <<'EOF' > Dockerfile
FROM python:3.12-alpine
WORKDIR /srv/web
COPY index.html .
EXPOSE 8000
CMD ["python3", "-m", "http.server", "8000"]
EOF

docker build -t mi-web-local:1.0 .
docker run -d --rm --name test-web -p 127.0.0.1:8090:8000 mi-web-local:1.0
curl -s http://127.0.0.1:8090/
docker stop test-web
```

> **Salida esperada:** `docker build` etiqueta `mi-web-local:1.0`, `curl` devuelve `<h1>Hola desde mi propia imagen Docker</h1>` y `docker stop` detiene y auto-elimina el contenedor.

> **Trampa común:** Creer que `EXPOSE 8000` publica automáticamente el puerto hacia tu máquina. `EXPOSE` es únicamente **documentación** declarada en los metadatos de la imagen; el puerto solo se abre hacia tu máquina cuando añades `-p 8090:8000` en `docker run` o `ports:` en Compose.

> **Si algo falla:**
> - **`COPY failed: file not found in build context`:** El archivo que intentas copiar está *fuera* de la carpeta `.` o está listado dentro de `.dockerignore`.
> - **`curl` tarda 10 segundos cuando haces `docker stop`:** El módulo `http.server` no maneja señales con rapidez salvo usar forma exec JSON correcta; en el Módulo 7 verás el manejo fino de `SIGTERM` en PID 1.

> **Dudas frecuentes:**
> - *¿Puedo tener varios archivos de Dockerfile (ej. `Dockerfile.dev`)?* Sí, indicando la ruta con la bandera `-f Dockerfile.dev` dentro de `docker build -f Dockerfile.dev -t ... .`.

#### Ejercicio verificable 2
Si escribes `EXPOSE 8000` en tu `Dockerfile` y luego ejecutas `docker run -d mi-web-local:1.0` **sin** `-p`, ¿podrás entrar desde tu navegador en `http://127.0.0.1:8000`?

**Respuesta esperada:** No
</details>

### Tema 3: `CMD` vs `ENTRYPOINT` (forma exec vs shell) y `.dockerignore` · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir exactamente qué hace **`ENTRYPOINT`** (comando fijo de la imagen) frente a **`CMD`** (argumentos por defecto reemplazables);
- escribir ambos siempre en formato arreglo JSON (`["bin", "arg"]`, *exec form*) para no ocultar señales del SO bajo `/bin/sh -c`;
- proteger tus imágenes contra filtración de `.env`, `.git` y `node_modules` pesados creando un `.dockerignore` desde el primer minuto.

> **Antes de seguir:** Cada vez que agregas algo al final de `docker run mi-imagen arg1 arg2`, estás sobrescribiendo el **`CMD`** del `Dockerfile`, no el `ENTRYPOINT`.

> **Problema real:** Un equipo construye su imagen sin `.dockerignore`; `COPY . .` copia adentro toda la carpeta `.git` (con historial de secretos antiguos), el `.env` de desarrollo y `node_modules` compilados para macOS dentro de una imagen Linux Alpine, inflando el build a 1.4 GB y rompiendo librerías nativas.

> **Modelo mental:** Combina **`ENTRYPOINT` + `CMD`** como un programa CLI con flags por defecto: `ENTRYPOINT ["ping"]` convierte tu imagen en la herramienta `ping`, y `CMD ["-c", "3", "1.1.1.1"]` aporta sus argumentos predeterminados si el usuario no pasa otros en `docker run`. Mientras tanto, **`.dockerignore`** actúa igual que `.gitignore`: filtra la entrada *antes* de enviarla al compilador.

#### Cómo funciona

```mermaid
flowchart LR
  Files["Carpeta proyecto local"] -->|".dockerignore filtra .git/.env/node_modules"| Build["Build rápido y seguro"]
  Run1["docker run img"] --> Exec1["ENTRYPOINT + CMD por defecto"]
  Run2["docker run img --port 9000"] --> Exec2["ENTRYPOINT + [--port 9000] (reemplaza solo CMD)"]
```

1. **`.dockerignore` obligatorio:** Incluye siempre `.git`, `.env*`, `node_modules`, `dist`, `target`, `.venv` y archivos temporales de IDE.
2. **Exec form (`["ejecutable", "arg"]`) frente a Shell form (`ejecutable arg`):** La forma JSON arranca directamente tu proceso como **PID 1** sin envolverlo en `/bin/sh -c`, respetando señales `SIGTERM` limpiamente.
3. **`ENTRYPOINT` vs `CMD`:** En imágenes de servicio web suele bastar `CMD ["node", "server.js"]`; en imágenes CLI utilitarias combinas `ENTRYPOINT ["curl"]` + `CMD ["--help"]`.

#### Glosario del tema
- **`.dockerignore`:** Archivo en la raíz del contexto de build que excluye archivos y directorios para acelerar `docker build` y evitar empaquetar secretos (`.env`, `.git`).
- **Exec form (`["...", "..."]`):** Sintaxis de arreglo JSON para `CMD` y `ENTRYPOINT` que ejecuta el proceso directamente como PID 1 sin invocar un shell intermedio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m1` · Archivo/entorno `Dockerfile` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/docker/m1` · Ejecución: `.git`.

Crea un `.dockerignore` protector y verifica cómo `CMD` permite pasar argumentos alternativos sobre un `ENTRYPOINT` fijo:

```bash
cat <<'EOF' > .dockerignore
.git
.env
.env.*
node_modules
__pycache__
dist
EOF

cat <<'EOF' > Dockerfile.cli
FROM alpine:3.20
ENTRYPOINT ["echo", "Saludo fijo:"]
CMD ["mundo por defecto"]
EOF

docker build -f Dockerfile.cli -t mi-echo:1.0 .
docker run --rm mi-echo:1.0
docker run --rm mi-echo:1.0 "desde parametro CLI"
```

> **Salida esperada:** La primera ejecución imprime `Saludo fijo: mundo por defecto`; la segunda reemplaza únicamente `CMD` e imprime `Saludo fijo: desde parametro CLI`.

> **Trampa común:** Usar el formato string simple (`CMD python app.py` en lugar de `CMD ["python", "app.py"]`). Aunque parece más corto, Docker ejecuta `/bin/sh -c "python app.py"`: `sh` se queda como PID 1, a menudo no reenvía `SIGTERM` a Python y obliga a esperar los 10 segundos enteros de timeout hasta que `SIGKILL` mata tu contenedor en cada despliegue.

> **Si algo falla:**
> - **Al poner variables como `$PORT` en forma JSON exec `["node", "$PORT"]` no las expande:** Como el exec form no pasa por `/bin/sh`, las variables `$VAR` literales en comandos no se interpolan salvo que el propio programa las lea desde `process.env` / `os.environ` (que es lo recomendable).

> **Dudas frecuentes:**
> - *¿Puedo tener varios `CMD` en el mismo `Dockerfile`?* Solo tiene efecto el **último** `CMD` declarado; los anteriores quedan ignorados.

#### Ejercicio verificable 3
Si tu `Dockerfile` define `ENTRYPOINT ["echo", "Hola"]` y `CMD ["Mundo"]`, ¿qué imprime ejecutar `docker run --rm mi-img "Docker"`?

**Respuesta esperada:** Hola Docker
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Construye en una carpeta limpia:
1. Un `.dockerignore` que excluya `.git`, `.env*`, `node_modules` y archivos temporales.
2. Un `Dockerfile` usando `WORKDIR`, buen orden de caché de dependencias (`COPY` selectivo antes de código) y forma JSON exec en `CMD`.
3. Construye dos veces seguidas comprobando que la segunda compilación usa `CACHED` y mide el resultado con `docker history`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Imagen propia compilada en dos iteraciones con caché conservada y .dockerignore protector* en `~/labs/docker/m1`. En el [Módulo 2: Volúmenes y permisos](/curso/docker/2) tomarás exactamente esta base para construir **Persistencia real: Volúmenes nombrados, Bind Mounts, tmpfs y permisos**.
