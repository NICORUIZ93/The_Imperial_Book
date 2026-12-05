# Módulo 0: Docker — imágenes y buenas prácticas

> **Requisitos de este curso:** [Linux y terminal](/curso/linux). Lo que esos cursos enseñan aquí se usa sin volver a explicarlo; si algo no te suena, vuelve a su capítulo antes de seguir.


## Aprende construyendo


### Tema 1: Dockerfile multi-stage · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Escribir un `Dockerfile` multi-stage que separe las herramientas de compilación de la imagen de ejecución final.
- Copiar únicamente los artefactos necesarios desde la etapa `build` usando `COPY --from=build`.
- Medir con `docker images` la reducción real de tamaño y superficie de ataque frente a una imagen sin optimizar.

> **Problema real:** Un servicio Node.js se desplegaba con una sola etapa `FROM node:22` que incluía `gcc`, `python3`, `git`, `devDependencies` y el código fuente completo. La imagen pesaba más de 1.1 GB, retrasaba el autoescalado de pods en picos de tráfico y exponía cientos de CVEs en herramientas que nunca se usaban en producción.

> **Modelo mental:** Un build multi-stage es como una fábrica y una caja de envío: en la etapa `build` usas todas las máquinas pesadas (compiladores, `devDependencies`) para fabricar el producto, pero en el segundo `FROM` empiezas con una caja limpia y metes solo el artefacto listo para ejecutarse.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    B["FROM node:22-alpine AS build<br/>RUN npm ci && npm run build<br/>(etapa &quot;build&quot;: compiladores y deps de desarrollo)"]
    F["FROM node:22-alpine<br/>CMD [&quot;node&quot;, &quot;dist/index.js&quot;]<br/>(etapa final: imagen limpia)"]
    B -->|COPY --from=build solo el artefacto| F
```

1. La etapa inicial `FROM node:22-alpine AS build` recibe el código fuente y `package*.json`, instala las `devDependencies` con `RUN npm ci` y compila el artefacto con `npm run build`.
2. Al declarar un segundo `FROM node:22-alpine`, Docker descarta el sistema de archivos previo y trae únicamente los archivos compilados mediante `COPY --from=build`.
3. La imagen final arranca con `CMD ["node", "dist/index.js"]` pesando una fracción del original, acelerando el autoescalado y eliminando compiladores y CVEs innecesarios en producción.

#### Glosario del tema

- **Build multi-stage:** `Dockerfile` con múltiples instrucciones `FROM` donde las etapas intermedias compilan artefactos y solo la etapa final se empaqueta como imagen resultante.
- **Etapa nombrada (`AS build`):** Alias asignado a una etapa intermedia para referenciar sus archivos desde etapas posteriores con `COPY --from=build`.
- **Superficie de ataque:** Conjunto de binarios, librerías y herramientas presentes en la imagen que un atacante podría aprovechar si compromete el proceso del contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo2/multistage
cd academia-devops/src/modulo2/multistage
```

Crea el archivo `package.json`:

```json
{"name":"api-demo","version":"1.0.0","scripts":{"build":"echo 'compilado' > dist-marker.txt"},"main":"index.js"}
```

```bash
docker run --rm -v "$(pwd)":/app -w /app node:22-alpine npm install --package-lock-only
mkdir dist && echo "console.log('API corriendo')" > index.js
```

Crea el archivo `Dockerfile.sinoptimizar`:

```dockerfile
FROM node:22
WORKDIR /app
COPY . .
RUN npm ci --omit=dev
CMD ["node", "index.js"]
```

```bash
docker build -f Dockerfile.sinoptimizar -t api-demo:sin-optimizar .
```

Crea el archivo `Dockerfile`:

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/dist-marker.txt ./
COPY --from=build /app/index.js ./
CMD ["node", "index.js"]
```

```bash
docker build -t api-demo:multistage .
docker images | grep api-demo
```

> **Trampa común:** Copiar toda la carpeta `/app` desde la etapa `build` (`COPY --from=build /app .`), arrastrando `node_modules` con dependencias de desarrollo, archivos `.git` o código fuente y anulando la ventaja del multi-stage.

#### Ejercicio verificable 1
En el `Dockerfile` multi-stage de este tema, ¿por qué `api-demo:multistage` pesa drásticamente menos que `api-demo:sin-optimizar` al ejecutar `docker images | grep api-demo`?

**Respuesta esperada:** Porque parte de `node:22-alpine` en lugar de `node:22` (Debian completo) y la etapa final solo copia `dist-marker.txt` e `index.js`, descartando las capas intermedias de instalación y compilación de la etapa `build`.

</details>

### Tema 2: Capas e invalidación de caché · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Explicar cómo cada instrucción (`COPY`, `RUN`) genera una capa cacheable y cómo un cambio invalida todas las capas posteriores.
- Ordenar las instrucciones del `Dockerfile` de menos cambiantes (`package*.json`, `npm ci`) a más cambiantes (`COPY . .`) para reutilizar la caché.
- Comprobar con la salida de `docker build` qué pasos se marcaron como `CACHED` tras modificar solo el código fuente.

> **Problema real:** Un equipo colocó `COPY . .` antes de `RUN npm ci` en su `Dockerfile`. Cada vez que un desarrollador cambiaba una sola línea en `index.js`, el pipeline de CI invalidaba la caché y reinstalaba cientos de megabytes de dependencias desde cero, alargando cada despliegue de 40 segundos a 8 minutos.

> **Modelo mental:** La caché de Docker funciona como una torre de bloques apilados: si cambias un bloque en el medio (`COPY . .`), todos los bloques que están encima deben reconstruirse desde cero. Por eso los archivos que cambian poco (manifiestos de dependencias) siempre van abajo y el código fuente va arriba.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    subgraph Correcto["Orden CORRECTO (maximiza caché)"]
        direction TD
        C1["COPY package*.json ./ (cambia poco)"] --> C2["RUN npm ci (se cachea)"] --> C3["COPY . . (cambia)"]
    end
    subgraph Incorrecto["Orden INCORRECTO"]
        direction TD
        I1["COPY . . (cambia siempre)"] --> I2["RUN npm ci (se reinstala siempre)"]
    end
```

Cuando `docker build` evalúa cada instrucción de un `Dockerfile`, calcula una huella sobre los archivos copiados y reutiliza las capas inmutables previas mientras nada cambie. Colocar `COPY package*.json ./` antes de `RUN npm ci` aísla la instalación pesada de dependencias; así, al editar `index.js`, solo se invalida la capa posterior de `COPY . .` y `npm ci` aparece como `CACHED`. En el orden inverso, cualquier cambio menor en el código fuente invalida `COPY . .` primero y provoca un efecto cascada que reinstala todas las dependencias desde cero en cada despliegue.

#### Glosario del tema

- **Capa de imagen (*image layer*):** Diferencia inmutable del sistema de archivos producida por cada instrucción del `Dockerfile` y reutilizable entre builds.
- **Invalidación de caché:** Efecto cascada por el cual la modificación de un archivo o comando en una capa obliga a reejecutar esa instrucción y todas las siguientes.
- **`.dockerignore`:** Archivo que excluye rutas locales (como `node_modules` o `.git`) del contexto de build para evitar invalidaciones innecesarias de caché y copias lentas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo2/cache-test && cd academia-devops/src/modulo2/cache-test
```

Crea el archivo `package.json`:

```json
{"name":"api-demo","version":"1.0.0","scripts":{"build":"echo compilado > dist-marker.txt"}}
```

```bash
docker run --rm -v "$(pwd)":/app -w /app node:22-alpine npm install --package-lock-only
echo "console.log('v1')" > index.js
```

Crea el archivo `Dockerfile`:

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/dist-marker.txt ./
CMD ["cat", "dist-marker.txt"]
```

```bash
docker build -t api-demo:cache-test .
echo "console.log('cambio de código, sin tocar package.json')" >> index.js
docker build -t api-demo:cache-test . 2>&1 | grep -E "CACHED|npm ci"
```

> **Trampa común:** Olvidar crear un archivo `.dockerignore` que excluya `.git`, logs locales o `node_modules`. Sin él, cualquier cambio en archivos ajenos al código invalida `COPY . .` y envía cientos de megabytes innecesarios al daemon de Docker.

#### Ejercicio verificable 2
Tras añadir una línea a `index.js` y reejecutar `docker build`, ¿por qué la instrucción `RUN npm ci` aparece como `CACHED` mientras que `RUN npm run build` vuelve a ejecutarse?

**Respuesta esperada:** Porque `COPY package*.json ./` no cambió, así que `RUN npm ci` reutiliza su capa cacheada; en cambio `COPY . .` detecta el cambio en `index.js`, invalida su capa y obliga a reejecutar `RUN npm run build`.

</details>

### Tema 3: Imágenes base distroless/alpine · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Comparar el tamaño, las utilidades incluidas y la superficie de ataque entre una imagen completa (`node:22`), Alpine (`node:22-alpine`) y distroless (`gcr.io/distroless/nodejs22-debian12`).
- Elegir la imagen base adecuada según si el entorno requiere herramientas de diagnóstico interactivo o endurecimiento máximo en producción.
- Comprender las diferencias de biblioteca C (`glibc` vs `musl`) que pueden afectar a módulos nativos al migrar a Alpine.

> **Problema real:** Un atacante aprovechó una vulnerabilidad de ejecución remota en una API desplegada sobre `node:22` (Debian completo) y utilizó `curl` y `/bin/sh` presentes en el contenedor para descargar un binario malicioso y exfiltrar variables de entorno; con una imagen distroless ni siquiera habría tenido shell ni herramientas de red.

> **Modelo mental:** Cada paquete que sobra en tu imagen base es un posible punto de fallo y una herramienta gratis para un atacante. Las imágenes base forman un espectro: completa (máxima comodidad, máxima superficie), Alpine (mínima con shell y `musl`) y distroless (solo el runtime, sin shell ni gestor de paquetes).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    U["Imagen base completa (Ubuntu)<br/>Shell, gestor de cientos de utilidades<br/>~100-300 MB"]
    A["Alpine<br/>Shell mínimo<br/>~5 MB"]
    D["Distroless<br/>Solo el runtime<br/>SIN shell<br/>SIN paquetes"]
```

Al elegir la instrucción `FROM` decides qué sistema operativo de usuario acompaña a tu aplicación: una base completa como Ubuntu o `node:22` incluye gestor de paquetes, `curl` y cientos de utilidades (~100–300 MB), mientras **Alpine** reduce el tamaño a ~5 MB usando `musl` y BusyBox con un shell mínimo. **Distroless** recorta aún más la pila y deja únicamente el runtime necesario, eliminando `/bin/sh` y cualquier gestor de paquetes. Con esto disminuyes los CVEs reportados y bloqueas que un atacante abra una consola interactiva si logra ejecutar código en el contenedor.

#### Glosario del tema

- **Alpine Linux:** Distribución Linux minimalista (~5 MB) basada en `musl libc` y BusyBox, muy usada como base ligera en contenedores.
- **Imagen Distroless:** Imagen que contiene únicamente la aplicación y sus dependencias de tiempo de ejecución, eliminando shell (`/bin/sh`), gestores de paquetes y utilidades del sistema operativo.
- **`musl` vs `glibc`:** Implementaciones distintas de la biblioteca estándar de C; binarios precompilados contra `glibc` pueden fallar o comportarse distinto en Alpine (`musl`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo2/imagenes-base
cd academia-devops/src/modulo2/imagenes-base
echo 'console.log("hola")' > app.js
for base in "node:22" "node:22-alpine" "gcr.io/distroless/nodejs22-debian12"; do
  echo "--- $base ---"
  docker run --rm -v "$(pwd)":/app -w /app "$base" node app.js 2>&1 || echo "(sin shell disponible para depurar interactivamente)"
done
docker images node:22 node:22-alpine --format "{{.Repository}}:{{.Tag}} {{.Size}}"
```

> **Trampa común:** Migrar a `alpine` a ciegas cuando tu proyecto usa binarios nativos compilados para `glibc` (como ciertos drivers o librerías de procesamiento de imágenes), o intentar ejecutar `docker exec -it <contenedor> sh` en una imagen distroless (que falla porque no existe shell; para depurar se usan contenedores efímeros o `debug` tags).

#### Ejercicio verificable 3
Si ejecutas `docker run --rm gcr.io/distroless/nodejs22-debian12 sh -c "ls"`, ¿por qué falla el comando y qué beneficio de seguridad demuestra ese fallo?

**Respuesta esperada:** Falla porque las imágenes distroless no incluyen `/bin/sh` ni utilidades de shell (`ls`, `curl`, `apt`). Eso reduce drásticamente el número de CVEs y dificulta que un atacante ejecute comandos interactivos si compromete la aplicación.

</details>

### Tema 4: Volúmenes vs bind mounts · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Distinguir el comportamiento de un *bind mount* (`-v "$(pwd)":/app`) frente a un volumen nombrado gestionado por Docker (`docker volume create`).
- Aplicar cada tipo de montaje según el escenario: iteración rápida de código en desarrollo local frente a persistencia portable en producción.
- Comprobar que los datos escritos en un volumen nombrado sobreviven a la eliminación (`--rm`) del contenedor que los creó.

> **Problema real:** Un equipo ejecutó PostgreSQL en un contenedor sin montar ningún volumen en `/var/lib/postgresql/data`. Al actualizar la imagen de PostgreSQL y recrear el contenedor, todos los datos de clientes escritos dentro de la capa efímera del contenedor desaparecieron al instante.

> **Modelo mental:** El sistema de archivos interno de un contenedor es efímero: muere con el contenedor. Un *bind mount* abre una ventana directa hacia una carpeta específica de tu host (ideal para editar código en vivo), mientras que un *volumen gestionado* es un disco externo administrado por Docker que puedes enchufar a un contenedor nuevo cuando reemplazas el anterior.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph Bind["Bind mount (desarrollo)"]
        direction TD
        B1["Tu carpeta local ./src"] <-->|reflejo instantáneo| B2["/app/src dentro del contenedor"]
    end
    subgraph Vol["Volumen gestionado (producción)"]
        direction TD
        V1["Docker decide dónde vive"] --> V2["/data dentro del contenedor (portable, sobrevive a docker rm)"]
    end
```

Los archivos escritos en la capa efímera de un contenedor desaparecen al ejecutar `docker rm`, por lo que necesitas montar almacenamiento externo según tu entorno. Con un **bind mount** (`-v "$(pwd)":/app`), tu carpeta local `./src` se refleja de forma bidireccional e instantánea en `/app/src`, ideal para iterar código sin reconstruir imágenes. En cambio, un **volumen gestionado** (`docker volume create`) se monta en `/data` desacoplado de las rutas del host, haciendo que datos críticos como bases de datos sean portables y sobrevivan al borrado o reemplazo del contenedor.

#### REGLA PRÁCTICA
Usa bind mount cuando quieres ver reflejado al instante el código que editas en tu máquina (desarrollo local); usa un volumen gestionado cuando necesitas que los datos sobrevivan a `docker rm` y sean portables entre hosts, sin depender de una ruta específica de tu filesystem (bases de datos, uploads en producción).

#### Glosario del tema

- **Bind mount:** Montaje que enlaza una ruta absoluta concreta del host dentro del contenedor, reflejando cambios al instante en ambos sentidos.
- **Volumen gestionado (*named volume*):** Almacenamiento creado y administrado por Docker independiente del ciclo de vida del contenedor y de rutas específicas del host.
- **Capa escribible del contenedor:** Capa superior efímera de un contenedor que se pierde definitivamente al ejecutar `docker rm`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo2/volumenes
cd academia-devops/src/modulo2/volumenes
echo "console.log('version 1')" > app.js
docker run --rm -v "$(pwd)":/app -w /app node:22-alpine node app.js
echo "console.log('version 2, editado localmente')" > app.js
docker run --rm -v "$(pwd)":/app -w /app node:22-alpine node app.js
```

```bash
docker volume create datos-prueba
docker run --rm -v datos-prueba:/data alpine sh -c "echo 'dato persistente' > /data/registro.txt"
docker run --rm -v datos-prueba:/data alpine cat /data/registro.txt
```

> **Trampa común:** Montar un bind mount sobre una carpeta del contenedor que ya contiene dependencias instaladas durante el build (por ejemplo, `-v ./:/app` ocultando `/app/node_modules`), o usar `docker compose down -v` sin darse cuenta de que el flag `-v` borra también los volúmenes nombrados.

#### Ejercicio verificable 4
En el segundo bloque de comandos, el primer contenedor `alpine` se ejecuta con `--rm` y desaparece inmediatamente al terminar. ¿Por qué el segundo contenedor `alpine` logra leer `'dato persistente'` en `/data/registro.txt`?

**Respuesta esperada:** Porque `/data` estaba montado contra el volumen nombrado `datos-prueba`, cuyo ciclo de vida es independiente del contenedor; `--rm` elimina únicamente el contenedor y su capa efímera, no el volumen.

</details>

### Tema 5: Redes en Docker · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Crear una red bridge definida por el usuario (`docker network create`) y adjuntar varios contenedores a ella.
- Comunicar contenedores usando su nombre de contenedor mediante el servidor DNS embebido de Docker en lugar de direcciones IP efímeras.
- Explicar por qué la red `bridge` por defecto no ofrece resolución DNS automática entre contenedores.

> **Problema real:** Un servicio conectaba con su base de datos usando la IP `172.17.0.2` hardcodeada en la red `bridge` por defecto. Tras un reinicio del servidor, los contenedores arrancaron en otro orden, PostgreSQL recibió `172.17.0.3` y la aplicación quedó fuera de servicio hasta corregir la configuración manualmente.

> **Modelo mental:** Las IPs de los contenedores cambian cada vez que se recrean. Una red definida por el usuario actúa como una LAN privada con DNS propio: cada contenedor se registra automáticamente con su `--name` y los contenedores de otras redes quedan aislados por defecto.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph Bridge["Red bridge por defecto"]
        A1["contenedor A (solo por IP, sin nombres)"]
    end
    subgraph UserNet["Red definida por el usuario"]
        A2["contenedor A (puede llamar a &quot;b&quot; por NOMBRE)"]
    end
```

En la red `bridge` por defecto, cada contenedor recibe una IP dinámica distinta tras cada reinicio y carece de resolución automática por nombre, rompiendo conexiones basadas en IPs fijas. Al crear una red propia con `docker network create` y adjuntar los contenedores mediante `--network`, el **DNS embebido** de Docker (`127.0.0.11`) registra cada `--name` y traduce las llamadas de `contenedor A` hacia `b` a su IP vigente. Como resultado, los servicios se comunican de forma estable sin exponer puertos con `-p` y quedan aislados del resto de redes del host.

#### Glosario del tema

- **Red bridge definida por el usuario:** Red virtual creada con `docker network create` que proporciona aislamiento de tráfico y resolución DNS automática por nombre de contenedor.
- **DNS embebido de Docker:** Resolvedor interno (`127.0.0.11`) presente en redes definidas por el usuario que traduce `--name` o el nombre del servicio Compose a su IP actual.
- **Publicación de puertos (`-p`):** Exposición de un puerto interno del contenedor hacia el host; los contenedores en la misma red Docker no necesitan `-p` para hablar entre sí.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo2/redes && cd academia-devops/src/modulo2/redes
docker network create demo-red
docker run -d --name servicio-a --network demo-red alpine sleep 300
docker run --rm --network demo-red alpine ping -c 2 servicio-a
```

> **Trampa común:** Intentar conectarse desde un contenedor a otro usando `localhost:<puerto>`. Dentro de un contenedor, `localhost` apunta al propio contenedor, no al host ni a otros contenedores de la red; siempre debes usar el nombre del contenedor destino (por ejemplo, `servicio-a`).

#### Ejercicio verificable 5
Si lanzas un tercer contenedor sin el flag `--network demo-red` (quedando en la red `bridge` por defecto) y ejecutas `ping -c 2 servicio-a`, ¿qué ocurrirá y por qué?

**Respuesta esperada:** Fallará con error de resolución de nombre (`bad address 'servicio-a'`), porque está en una red distinta aislada de `demo-red` y además la red `bridge` por defecto no incluye resolución DNS automática por nombre.

</details>

### Tema 6: Registries — Docker Hub, AWS ECR, Azure Container Registry, Harbor · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Comparar Docker Hub, registros gestionados en la nube (AWS ECR, ACR) y registros autoalojados (Harbor) según seguridad, cuotas y control operativo.
- Levantar un registro OCI local (`registry:2`), etiquetar una imagen con el prefijo del registro (`localhost:5000/...`), subirla con `docker push` y descargarla con `docker pull`.
- Inspeccionar las etiquetas publicadas mediante la API HTTP v2 del registro.

> **Problema real:** Un clúster de Kubernetes desplegaba imágenes públicas directamente desde Docker Hub sin autenticarse ni usar mirror interno. Durante un evento de tráfico alto con autoescalado, el clúster alcanzó el límite de *rate limit* (`429 Too Many Requests`) de Docker Hub y los nuevos pods quedaron bloqueados en `ImagePullBackOff`.

> **Modelo mental:** Un *container registry* es para tus imágenes Docker lo que GitHub es para tu código o npm para tus paquetes: almacena capas inmutables indexadas por nombre y etiqueta (o digest SHA-256) para distribuirlas de forma reproducible desde CI hasta producción.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    DH["Docker Hub (público, o privado)"]
    ECR["AWS ECR (integrado con IAM AWS)"]
    ACR["Azure Container Registry"]
    HAR["Harbor (autoalojado, control total)"]
```

Tras compilar y etiquetar una imagen OCI localmente, `docker push` envía sus capas y manifiestos a través de la API `/v2/...` hacia un **container registry** desde donde cualquier nodo puede recuperarla con `docker pull`. **Docker Hub** cubre distribución pública o privada estándar, **AWS ECR** y **Azure Container Registry** se integran directamente con los permisos IAM de cada nube, y **Harbor** ofrece control total en instalaciones autoalojadas. Usar un registro privado o mirror evita bloqueos por *rate limit* (`429 Too Many Requests`) en autoescalados y garantiza entregas reproducibles.

#### Glosario del tema

- **Container Registry:** Servicio que almacena y distribuye imágenes de contenedores (capas y manifiestos OCI) mediante los comandos `docker push` y `docker pull`.
- **Etiqueta (*tag*) vs Digest (`@sha256:...`):** La etiqueta (`v1`, `latest`) es un puntero mutable hacia una imagen; el digest es el hash criptográfico inmutable del manifiesto exacto.
- **API OCI Distribution (`/v2/...`):** Interfaz HTTP estándar que implementan Docker Hub, ECR, ACR, Harbor y `registry:2` para consultar repositorios, tags y manifiestos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo2/registry && cd academia-devops/src/modulo2/registry
docker run -d -p 5000:5000 --name registro-local registry:2
echo "console.log('imagen de prueba')" > app.js
printf 'FROM node:22-alpine\nCOPY app.js .\nCMD ["node","app.js"]\n' > Dockerfile
docker build -t localhost:5000/app-demo:v1 .
docker push localhost:5000/app-demo:v1
```

```bash
curl -s http://localhost:5000/v2/app-demo/tags/list
docker rmi localhost:5000/app-demo:v1
docker pull localhost:5000/app-demo:v1
```

> **Trampa común:** Publicar y desplegar imágenes con la etiqueta mutable `:latest` en producción. Si una nueva build sobrescribe `:latest`, distintos nodos pueden ejecutar versiones distintas de la aplicación y un rollback rápido se vuelve imposible; usa versiones semánticas o el SHA del commit.

#### Ejercicio verificable 6
En el laboratorio de este tema, ¿qué devuelve `curl -s http://localhost:5000/v2/app-demo/tags/list` después del `docker push` y por qué `docker pull localhost:5000/app-demo:v1` logra recuperar la imagen tras haberla borrado localmente con `docker rmi`?

**Respuesta esperada:** Devuelve `{"name":"app-demo","tags":["v1"]}`. El `docker pull` funciona porque las capas y el manifiesto quedaron persistidos en el contenedor `registro-local` (`localhost:5000`), de modo que borrar la copia local no elimina la imagen del registry.

</details>

### Tema 7: Operación diaria: inspect, stats, events y respaldo de volúmenes · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Inspeccionar la configuración, imagen y montajes de un contenedor en ejecución con `docker inspect --format`.
- Medir consumo puntual de CPU y memoria con `docker stats --no-stream` y auditar acciones del daemon con `docker events`.
- Respaldar un volumen nombrado de PostgreSQL de forma consistente usando un contenedor auxiliar `alpine` y restaurarlo tras una pérdida simulada.

> **Problema real:** Un equipo hizo un respaldo copiando el volumen de PostgreSQL mientras el contenedor seguía recibiendo escrituras sin detenerlo ni usar `pg_dump`. Cuando intentaron restaurar el `.tgz` tras un fallo de disco, los archivos WAL y las páginas de datos estaban inconsistentes y la base de datos no arrancó.

> **Modelo mental:** Los volúmenes Docker no viven en una ruta estándar que debas copiar a mano en el host: para operar sobre ellos de forma portable usas un contenedor efímero (`alpine`) que monta el volumen en modo solo lectura (`:ro`) junto a una carpeta local, comprime los datos en un `.tgz` y luego hace el camino inverso para restaurar.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    V[(volumen datos-rutaflow)] --> A[alpine tar czf]
    A --> T[datos-rutaflow.tgz en el host]
    T --> B[alpine tar xzf]
    B --> N[(volumen nuevo)]
    N --> P[postgres:17 restaurado]
```

1. Primero detienes el contenedor de base de datos con `docker stop` para vaciar buffers a disco y lanzas un contenedor efímero `alpine` que monta `datos-rutaflow` en solo lectura (`:ro`) y comprime su contenido con `tar czf` hacia `datos-rutaflow.tgz` en el host.
2. Ante una pérdida del volumen, creas uno nuevo con `docker volume create` y otro `alpine --rm` ejecuta `tar xzf` para restaurar los archivos sobre el destino.
3. Al iniciar `postgres:17` montando ese volumen nuevo, la base arranca íntegra y evitas copias corruptas de páginas o archivos WAL.

#### Glosario del tema

- **`docker inspect --format`:** Comando que extrae campos concretos (imagen, montajes, red, estado) de un objeto Docker usando plantillas Go sin volcar todo el JSON.
- **Contenedor auxiliar de respaldo:** Contenedor efímero (`--rm`) que monta un volumen nombrado en `:ro` y un directorio del host para empaquetar o restaurar datos con `tar`.
- **`docker events`:** Flujo auditable de eventos del motor de Docker (`create`, `start`, `die`, `destroy`) filtrable por tipo y rango de tiempo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir respaldo-volumenes && cd respaldo-volumenes
```

```bash
#!/usr/bin/env bash
# Operación diaria de un contenedor con volumen: inspeccionar, medir, respaldar y restaurar
set -euo pipefail

docker volume create datos-rutaflow >/dev/null
docker run -d --name bd-rutaflow -e POSTGRES_PASSWORD=dev -v datos-rutaflow:/var/lib/postgresql/data postgres:17 >/dev/null
until docker exec bd-rutaflow pg_isready -U postgres >/dev/null 2>&1; do sleep 1; done
docker exec bd-rutaflow psql -U postgres -qc "CREATE TABLE entrega(guia text); INSERT INTO entrega VALUES ('BO-1'),('BO-2');"

echo "--- inspección: dónde vive el volumen y con qué imagen corre"
docker inspect bd-rutaflow --format '{{.Config.Image}} {{range .Mounts}}{{.Name}} -> {{.Destination}}{{end}}'
echo "--- consumo instantáneo"
docker stats --no-stream --format '{{.Name}} CPU={{.CPUPerc}} MEM={{.MemUsage}}' bd-rutaflow

echo "--- respaldo del volumen con un contenedor auxiliar (la BD se detiene para un respaldo consistente)"
docker stop bd-rutaflow >/dev/null
docker run --rm -v datos-rutaflow:/origen:ro -v "$(pwd)":/respaldo alpine tar czf /respaldo/datos-rutaflow.tgz -C /origen .
ls -lh datos-rutaflow.tgz | awk '{print $5, $9}'

echo "--- desastre: se borran el contenedor y el volumen"
docker rm bd-rutaflow >/dev/null && docker volume rm datos-rutaflow >/dev/null

echo "--- restauración en un volumen nuevo"
docker volume create datos-rutaflow >/dev/null
docker run --rm -v datos-rutaflow:/destino -v "$(pwd)":/respaldo alpine tar xzf /respaldo/datos-rutaflow.tgz -C /destino
docker run -d --name bd-rutaflow -e POSTGRES_PASSWORD=dev -v datos-rutaflow:/var/lib/postgresql/data postgres:17 >/dev/null
until docker exec bd-rutaflow pg_isready -U postgres >/dev/null 2>&1; do sleep 1; done
docker exec bd-rutaflow psql -U postgres -Atc "SELECT count(*) || ' entregas restauradas' FROM entrega;"

docker rm -f bd-rutaflow >/dev/null && docker volume rm datos-rutaflow >/dev/null
```

```bash
bash respaldo.sh
docker events --since 10m --filter type=container --format '{{.Action}} {{.Actor.Attributes.name}}' --until "$(date +%s)"
```

```text
--- inspección: dónde vive el volumen y con qué imagen corre
postgres:17 datos-rutaflow -> /var/lib/postgresql/data
--- consumo instantáneo
bd-rutaflow CPU=0.05% MEM=38.2MiB / 7.6GiB
--- respaldo del volumen con un contenedor auxiliar (la BD se detiene para un respaldo consistente)
6.5M datos-rutaflow.tgz
--- desastre: se borran el contenedor y el volumen
--- restauración en un volumen nuevo
2 entregas restauradas
```

> **Trampa común:** Respaldar a nivel de archivos (`/var/lib/postgresql/data`) con la base de datos en marcha sin detenerla primero (`docker stop`) ni usar `pg_dump`/`pg_basebackup`, lo que produce copias corruptas. También es un error olvidar el sufijo `:ro` en el montaje origen durante el backup.

#### Ejercicio verificable 7
En `respaldo.sh`, ¿por qué el script ejecuta `docker stop bd-rutaflow` antes de lanzar el contenedor `alpine` con `tar czf`, y qué función cumple `:ro` en `-v datos-rutaflow:/origen:ro`?

**Respuesta esperada:** Detiene `bd-rutaflow` para garantizar que PostgreSQL vacíe sus buffers a disco y no modifique archivos mientras `tar` lee el volumen (respaldo consistente). El flag `:ro` monta el volumen en solo lectura dentro del contenedor auxiliar para impedir cualquier escritura accidental sobre los datos originales.

</details>

### Tema 8: Contenedores sin privilegios: usuario no root, sistema de archivos de solo lectura y capacidades mínimas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Configurar un `Dockerfile` para ejecutar la aplicación bajo un usuario no root con UID/GID numéricos fijos (`USER 10001:10001`).
- Endurecer el contenedor en tiempo de ejecución combinando `--read-only`, `--tmpfs /tmp`, `--cap-drop ALL` y `--security-opt no-new-privileges`.
- Verificar experimentalmente que el proceso no puede modificar `/app` ni `/etc` (`EROFS`) mientras conserva escritura temporal controlada en `/tmp`.

> **Problema real:** Una API Node.js corría como `root` (`uid=0`) con el sistema de archivos escribible y las capacidades por defecto de Docker. Una vulnerabilidad en una dependencia permitió al atacante sobrescribir archivos en `/app`, instalar herramientas en `/etc` y escalar privilegios dentro del entorno.

> **Modelo mental:** Un contenedor por defecto sigue dando demasiado poder a su proceso (`root` interno, disco escribible, capacidades Linux). Endurecerlo consiste en quitarle cuatro cosas a la vez: identidad de root (`USER 10001`), escritura en disco (`--read-only` dejando solo un `--tmpfs /tmp`), capacidades del kernel (`--cap-drop ALL`) y posibilidad de ganar privilegios (`no-new-privileges`).

#### CÓMO FUNCIONA
```mermaid
flowchart TB
    I["Dockerfile: USER 10001"] --> C["docker run"]
    C --> R["--read-only + tmpfs /tmp"]
    C --> K["--cap-drop ALL"]
    C --> N["no-new-privileges"]
    R & K & N --> P["proceso con mínimo poder"]
```

1. Desde la construcción en el `Dockerfile`, `USER 10001:10001` fija un UID numérico sin privilegios de `root` para que el proceso nunca arranque como `uid=0`.
2. Al ejecutar `docker run`, se combinan tres restricciones del kernel: `--read-only` junto a `--tmpfs /tmp` (bloquea escrituras en `/app` o `/etc` con `EROFS` dejando solo memoria temporal en `/tmp`), `--cap-drop ALL` y `--security-opt no-new-privileges`.
3. Así obtienes un proceso confinado al mínimo poder posible, impidiendo modificar binarios o escalar privilegios si comprometen tu aplicación.

#### Glosario del tema

- **UID numérico fijo (`USER 10001:10001`):** Especificación de usuario no root por número en lugar de nombre para que políticas como `runAsNonRoot` en Kubernetes puedan verificarlo sin leer `/etc/passwd`.
- **Sistema de archivos raíz de solo lectura (`--read-only`):** Modo de ejecución que bloquea cualquier escritura en la capa del contenedor (`EROFS`), delegando archivos efímeros a montajes controlados como `--tmpfs /tmp`.
- **Capacidades Linux (`--cap-drop ALL`):** Privilegios granulares del kernel (como `NET_RAW` o `CHOWN`); eliminarlas todas reduce el impacto de una intrusión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
const http = require('node:http');
const fs = require('node:fs');

http.createServer((req, res) => {
  let escritura;
  try { fs.writeFileSync('/app/prueba.txt', 'x'); escritura = 'pude escribir en /app'; }
  catch (e) { escritura = `no puedo escribir en /app (${e.code})`; }
  fs.writeFileSync('/tmp/cache.txt', 'ok'); // /tmp es un tmpfs permitido
  res.end(`uid=${process.getuid()} · ${escritura} · /tmp ok\n`);
}).listen(8080);
```

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY server.js .
# Usuario sin privilegios con UID fijo (las políticas de Kubernetes revisan el número).
RUN addgroup -S -g 10001 app && adduser -S -u 10001 -G app app
USER 10001:10001
EXPOSE 8080
CMD ["node", "server.js"]
```

```bash
cd academia-labs/devops/sin-privilegios
docker build -t rutaflow/api-segura .
docker run -d --name api --read-only --tmpfs /tmp \
  --cap-drop ALL --security-opt no-new-privileges -p 8080:8080 rutaflow/api-segura
curl -s localhost:8080
docker exec api id
docker exec api sh -c 'touch /etc/hackeado' ; echo "código de salida: $?"
```

```text
uid=10001 · no puedo escribir en /app (EROFS) · /tmp ok
uid=10001(app) gid=10001(app) groups=10001(app)
touch: /etc/hackeado: Read-only file system
código de salida: 1
```

> **Trampa común:** Declarar `USER app` (por nombre) en lugar de un UID numérico (`USER 10001:10001`) —lo que hace fallar admisiones estrictas en Kubernetes—, o activar `--read-only` sin montar `--tmpfs /tmp` cuando el runtime o librerías necesitan escribir archivos temporales.

#### Ejercicio verificable 8
En la respuesta `uid=10001 · no puedo escribir en /app (EROFS) · /tmp ok`, ¿por qué el servidor sí pudo escribir `/tmp/cache.txt` pese a haberse lanzado con `--read-only`?

**Respuesta esperada:** Porque junto a `--read-only` se añadió `--tmpfs /tmp`, que monta un sistema de archivos temporal en memoria únicamente en `/tmp`, manteniendo el resto del sistema de archivos (`/app`, `/etc`) en modo solo lectura (`EROFS`).

</details>

### Tema 9: Elegir el motor de contenedores local: Docker Desktop, Podman, Colima y Rancher Desktop · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Evaluar la elegibilidad de licencia de Docker Desktop frente a alternativas abiertas (Podman, Colima, Rancher Desktop) según tamaño e ingresos de la organización.
- Seleccionar un motor de contenedores compatible con tu sistema operativo (macOS, Windows o Linux).
- Verificar que un proyecto estándar con `docker compose` funciona sin cambios al cambiar de motor local.

> **Problema real:** Una empresa de 900 empleados instaló Docker Desktop en todos los portátiles de ingeniería sin revisar los términos comerciales. Durante una auditoría de licencias tuvieron que elegir de urgencia entre contratar cientos de suscripciones o migrar los entornos de desarrollo a Colima, Podman o Rancher Desktop.

> **Modelo mental:** El formato de imágenes OCI y la interfaz de línea de comandos (`docker`, `docker compose`) son estándares abiertos, no exclusivos de Docker Desktop. Elegir el motor local es una decisión de compatibilidad (SO), consumo de recursos y cumplimiento de licencia: tu `Dockerfile` y tu `compose.yaml` no deberían quedar atados a un único instalador de escritorio.

#### CÓMO FUNCIONA
```mermaid
flowchart TB
    A["¿Empresa con 250+ empleados<br/>o 10 M USD+ al año?"] -->|sí| B["Docker Desktop con suscripción<br/>o un motor libre"]
    A -->|no| C["Docker Desktop gratis<br/>o un motor libre"]
    B --> D{"¿Sistema?"}
    C --> D
    D -->|"macOS"| E["Podman, Colima o Rancher Desktop"]
    D -->|"Windows"| F["Podman o Rancher Desktop"]
    D -->|"Linux"| G["Docker Engine o Podman nativo"]
```

La selección del motor local parte de un filtro de licencia: si tu empresa supera **250 empleados o 10 M USD anuales**, **Docker Desktop** exige suscripción comercial, mientras que por debajo es gratuito. A continuación el sistema operativo acota las alternativas compatibles con imágenes OCI y `docker compose`: **macOS** admite Podman, Colima o Rancher Desktop; **Windows** trabaja con Podman o Rancher Desktop (sin Colima); y **Linux** ejecuta Docker Engine o Podman de forma nativa. Seguir este árbol evita incumplimientos en auditorías sin reescribir tus `Dockerfile` ni `compose.yaml`.

#### Glosario del tema

- **Docker Engine vs Docker Desktop:** Docker Engine es el demonio nativo en Linux (Apache 2.0); Docker Desktop es la aplicación de escritorio para macOS/Windows/Linux con licencia comercial para empresas medianas y grandes.
- **Colima / Rancher Desktop:** Alternativas open-source que gestionan una máquina virtual Linux ligera (por ejemplo con Lima/WSL2) exponiendo un socket compatible con la CLI de Docker y Kubernetes.
- **Podman:** Motor de contenedores sin demonio (*daemonless*) y orientado a ejecución *rootless* compatible con imágenes OCI y comandos equivalentes a Docker.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

La licencia de Docker Desktop (revisada en las páginas oficiales el 2026-11-18) es gratis para empresas con
**menos de 250 empleados y menos de 10 M USD al año**. Con esa regla y el sistema operativo, la decisión queda así:

| Equipo | Sistema | Motores posibles | Nota |
|---|---|---|---|
| Estudiante | macOS | Docker Desktop, Podman, Colima, Rancher Desktop | Docker Desktop gratis |
| Startup de 40 personas, 3 M USD | Windows | Docker Desktop, Podman, Rancher Desktop | Colima no corre en Windows |
| Empresa de 900 personas | macOS | Podman, Colima, Rancher Desktop | Docker Desktop exige suscripción |

Con el motor elegido instalado, comprueba que tu Compose funciona igual:

```bash
cd academia-labs/devops/motor-local
docker compose up -d && docker compose ps
```

> **Trampa común:** Asumir que herramientas como Colima corren en Windows (Colima es solo para macOS/Linux) o acoplar scripts del equipo a rutas internas del socket de Docker Desktop sin respetar `DOCKER_HOST` / `docker context`.

#### Ejercicio verificable 9
Una empresa de 400 empleados con portátiles Windows necesita un motor de contenedores local sin pagar suscripción de Docker Desktop. Según el árbol de decisión y la tabla de este tema, ¿qué opciones válidas tiene y por qué se descarta Colima?

**Respuesta esperada:** Puede elegir **Podman** o **Rancher Desktop**. Docker Desktop requiere suscripción al superar los 250 empleados, y Colima se descarta porque no corre en Windows.

</details>

### Tema 10: BuildKit y Buildx: builds más rápidos, secretos seguros y varias arquitecturas · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Acelerar builds repetitivos con montajes de caché de BuildKit (`--mount=type=cache`) para dependencias como Maven (`.m2`).
- Inyectar credenciales en tiempo de compilación con `--mount=type=secret` sin dejar rastros en ninguna capa ni en `docker history`.
- Construir y publicar imágenes multiplataforma (`linux/amd64`, `linux/arm64`) usando `docker buildx` e inspeccionar su índice de manifiestos.

> **Problema real:** Un equipo con portátiles Apple Silicon (`arm64`) construía imágenes Docker en local y las subía al registro para desplegarlas en servidores Linux `amd64`, donde fallaban al arrancar con `exec format error`. Además, un compañero copió `settings.xml` con el token del repositorio Maven privado dentro de la imagen y lo expuso en una capa histórica.

> **Modelo mental:** BuildKit convierte `docker build` en un grafo de dependencias paralelo que soporta montajes efímeros: `--mount=type=cache` presta una carpeta persistente del builder fuera de la imagen, `--mount=type=secret` presta un archivo solo durante ese `RUN` sin grabarlo jamás en una capa, y Buildx empaqueta varias arquitecturas bajo un único índice (*manifest list*) en el registro.

#### Motivación

Cada cambio en el código de `api-pedidos` hace que Maven vuelva a descargar todas las dependencias dentro de `docker build`, y el build tarda cinco minutos. Además, el equipo trabaja con Mac de chip ARM y el servidor es x86: una imagen construida en el portátil no arranca en producción.

#### Concepto

**BuildKit** es el motor de construcción de imágenes de Docker; viene activado por defecto desde Docker 23. Frente al motor antiguo:
- construye en paralelo las etapas independientes de un multi-stage;
- añade **montajes de caché** que sobreviven entre builds;
- permite pasar **secretos** al build sin que queden guardados en ninguna capa.

**Buildx** es el comando (`docker buildx`) para usar todas las funciones de BuildKit. La más importante: construir **imágenes multiplataforma**. Una sola etiqueta (`api-pedidos:1.0`) contiene variantes para `linux/amd64` y `linux/arm64`, y cada máquina descarga la suya.

#### Cómo funciona por dentro

- **`--mount=type=cache`:** monta una carpeta que BuildKit guarda fuera de la imagen. La capa sigue invalidándose cuando cambia `src`, pero Maven encuentra las dependencias ya descargadas en `/root/.m2`.
- **`--mount=type=secret`:** el archivo existe solo durante ese `RUN`. Un `COPY settings.xml` o un `ARG PASSWORD`, en cambio, quedan grabados en el historial de la imagen y cualquiera que la descargue puede leerlos con `docker history`.
- **Imágenes multiplataforma:** Buildx compila cada arquitectura (con emulación QEMU o con nodos nativos) y publica un **índice de imágenes** (*manifest list*) que apunta a cada variante. Por eso necesita `--push` o una salida a registro: el almacén local clásico de Docker no guarda índices multiplataforma.

#### Reglas y casos límite

- **La línea `# syntax=docker/dockerfile:1`** fija la versión de la sintaxis del Dockerfile y habilita `--mount` en cualquier versión de Docker con BuildKit.
- **La emulación es lenta.** Compilar `arm64` en un x86 con QEMU puede tardar 5–10 veces más. En CI conviene usar runners nativos de cada arquitectura.
- **La caché de montaje es local al builder.** En CI efímera se pierde entre ejecuciones. Para conservarla se exporta con `--cache-to` y `--cache-from` (por ejemplo, `type=registry`).

#### Glosario del tema

- **BuildKit:** Motor moderno de construcción de Docker que ejecuta etapas independientes en paralelo y habilita montajes de caché y secretos (`--mount`).
- **Buildx:** Extensión CLI (`docker buildx`) que expone builders avanzados (como `docker-container`) para compilar y publicar imágenes multiplataforma.
- **Índice de imágenes (*manifest list*):** Manifiesto OCI publicado bajo una sola etiqueta que apunta a los digests específicos de cada arquitectura (`linux/amd64`, `linux/arm64`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Archivo:** `Dockerfile`

```dockerfile
# syntax=docker/dockerfile:1
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
# La carpeta .m2 se guarda entre builds: las dependencias se descargan una sola vez
RUN --mount=type=cache,target=/root/.m2 \
    --mount=type=secret,id=maven_settings,target=/root/.m2/settings.xml \
    mvn -B -q package -DskipTests

FROM eclipse-temurin:21-jre
COPY --from=build /app/target/*.jar /app.jar
ENTRYPOINT ["java", "-jar", "/app.jar"]
```

```bash
# Build normal, pasando el settings.xml con credenciales del registro Maven privado
docker build --secret id=maven_settings,src=$HOME/.m2/settings.xml -t api-pedidos:1.0 .

# Build multiplataforma con Buildx (crea una vez un builder que lo soporte)
docker buildx create --name multi --use
docker buildx build --platform linux/amd64,linux/arm64 \
  -t registro.ejemplo.com/api-pedidos:1.0 --push .
docker buildx imagetools inspect registro.ejemplo.com/api-pedidos:1.0
```

El último comando lista las dos plataformas que contiene la etiqueta.

> **Alcance del entorno:** estos comandos siguen la documentación oficial de cada herramienta (BuildKit, Trivy, Docker Scout y Helm) y requieren Docker o Kubernetes disponibles en tu equipo para ejecutarlos y verificar su salida.

> **Trampa común:** Pasar credenciales con `ARG TOKEN` o `COPY settings.xml` y luego borrarlas en un `RUN rm` posterior. En ambos casos el secreto queda incrustado para siempre en una capa anterior o en los metadatos visibles con `docker history`; para secretos de build usa siempre `--mount=type=secret`.

#### Compruébalo

1. Ejecuta `docker history api-pedidos:1.0` y busca el `settings.xml`. ¿Aparece? Repite con un `COPY settings.xml` y compara.
2. ¿Por qué `docker buildx build --platform linux/amd64,linux/arm64 -t api:1.0 --load .` falla con el almacén clásico de Docker?

#### Ejercicio verificable 10
¿Por qué `docker buildx build --platform linux/amd64,linux/arm64 -t api:1.0 --load .` falla cuando se usa el almacén de imágenes clásico de Docker, y qué diferencia hay entre pasar `settings.xml` con `--mount=type=secret` frente a `COPY settings.xml`?

**Respuesta esperada:** Falla porque el almacén clásico local de Docker solo puede cargar una imagen de una arquitectura a la vez y no soporta índices multiplataforma (*manifest lists*), por lo que debes publicarlos con `--push` (o usar el almacén de containerd). Con `--mount=type=secret`, `settings.xml` solo existe temporalmente durante ese `RUN` y no queda guardado en ninguna capa ni en `docker history`, mientras que `COPY` lo deja persistido en el historial de la imagen.

</details>

### Tema 11: Seguridad de la cadena de contenedores: Docker Scout, Trivy y Falco · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Combinar controles de seguridad preventivos antes del despliegue (Trivy y Docker Scout) con detección en tiempo de ejecución (Falco).
- Configurar un gate de CI con `trivy image --severity HIGH,CRITICAL --exit-code 1` para frenar imágenes vulnerables antes de subirlas al registro.
- Gestionar excepciones de CVE no explotables de forma auditable y comprender cómo Falco alerta ante comportamientos anómalos en el kernel.

> **Problema real:** Un equipo desplegó una imagen que pasaba todas las pruebas funcionales, pero arrastraba una librería OpenSSL con una CVE crítica publicada hacía meses; semanas después, un atacante explotó la aplicación y abrió una shell interactiva dentro del pod sin que saltara ninguna alerta de runtime.

> **Modelo mental:** La seguridad de contenedores tiene dos turnos complementarios: el control de aduana **antes** de despegar (Trivy y Docker Scout inspeccionan el inventario de paquetes contra bases de CVE en build/CI) y la cámara de vigilancia **durante** el vuelo (Falco observa las syscalls del kernel en tiempo real para alertar si un contenedor abre una shell o toca `/etc/shadow`).

#### Motivación

La imagen de `api-pedidos` pasa las pruebas, pero se construyó sobre una base con una librería vulnerable publicada hace meses. Además, nadie se enteraría si alguien abriera una terminal dentro de un contenedor en producción. Hacen falta dos controles distintos: revisar la imagen **antes** de desplegarla y vigilar el contenedor **mientras corre**.

#### Concepto

| Momento | Herramienta | Qué hace |
|---|---|---|
| Antes (build y CI) | **Trivy** (Aqua, código abierto) | Escanea la imagen, el sistema de archivos o un repositorio buscando vulnerabilidades conocidas (CVE), secretos y malas configuraciones. Puede romper el pipeline. |
| Antes (build y registro) | **Docker Scout** (Docker) | Analiza las CVE de la imagen y sus capas, y recomienda una imagen base mejor. Integrado en Docker Desktop y Docker Hub. |
| Durante (ejecución) | **Falco** (CNCF) | Observa las llamadas al sistema del kernel y alerta cuando un contenedor hace algo anómalo según sus reglas: abrir una shell, escribir en `/etc`, leer `/etc/shadow`. |

Una **CVE** es una vulnerabilidad registrada públicamente con un identificador (p. ej. `CVE-2024-XXXXX`) y una severidad: baja, media, alta o crítica. Los escáneres comparan las versiones de los paquetes de tu imagen con esas bases de datos.

#### Reglas y casos límite

- **No todas las CVE son explotables.** Una vulnerabilidad en una librería que tu código nunca carga sigue saliendo en el informe. Se documenta la excepción (p. ej., en un archivo `.trivyignore` con el motivo) en lugar de ignorar el escáner.
- **La base de la imagen es la mayor fuente de CVE.** Cambiar a una base mínima (distroless o slim, Tema 3) suele eliminar más vulnerabilidades que cualquier parche.
- **Escanear una vez no basta.** Aparecen CVE nuevas cada día sobre imágenes que ya están desplegadas: programa escaneos periódicos del registro.
- **Falco detecta, no bloquea.** Sus alertas deben ir a un canal que alguien vigile (Slack, correo o un SIEM); si nadie las lee, no protegen.

#### Glosario del tema

- **CVE (*Common Vulnerabilities and Exposures*):** Identificador público estandarizado para una vulnerabilidad de seguridad conocida, clasificada por severidad (baja, media, alta, crítica).
- **Escaneo estático de imagen (Trivy / Docker Scout):** Análisis previo al despliegue que compara los paquetes y librerías de cada capa de la imagen contra bases de datos de CVEs.
- **Detección en tiempo de ejecución (Falco):** Supervisión continua de llamadas al sistema (*syscalls*) del kernel Linux en cada nodo para emitir alertas ante acciones anómalas dentro de contenedores activos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# Trivy: falla (código de salida 1) si hay vulnerabilidades críticas
trivy image --severity HIGH,CRITICAL --exit-code 1 api-pedidos:1.0

# Docker Scout: resumen y recomendación de imagen base
docker scout quickview api-pedidos:1.0
docker scout cves --only-severity critical,high api-pedidos:1.0
docker scout recommendations api-pedidos:1.0
```

En el pipeline (módulo 4), el paso de Trivy va justo después del build y antes del push. Si encuentra una crítica, la imagen no llega al registro.

Falco se instala en el clúster con Helm y queda corriendo en cada nodo:

```bash
helm repo add falcosecurity https://falcosecurity.github.io/charts
helm install falco falcosecurity/falco --namespace falco --create-namespace
kubectl exec -it deploy/api-pedidos -- sh          # simula el ataque
kubectl logs -n falco -l app.kubernetes.io/name=falco | grep -i shell
```

El log muestra una alerta de la regla incluida *Terminal shell in container*, con el pod, la imagen y el comando.

> **Alcance del entorno:** estos comandos siguen la documentación oficial de cada herramienta (BuildKit, Trivy, Docker Scout y Helm) y requieren Docker o Kubernetes disponibles en tu equipo para ejecutarlos y verificar su salida.

> **Trampa común:** Ejecutar Trivy solo al construir la imagen (sin escaneos periódicos del registro cuando salen CVEs nuevas) o desplegar Falco sin conectar sus alertas a un canal vigilado (Slack/SIEM), dejando las alertas invisibles dentro de `kubectl logs`.

#### Compruébalo

1. Escanea con Trivy `eclipse-temurin:21-jre` y `gcr.io/distroless/java21-debian12`. ¿Cuál tiene menos CVE altas y por qué?
2. ¿En qué paso del pipeline pondrías Trivy para no gastar tiempo subiendo imágenes que luego se rechazan?

#### Ejercicio verificable 11
¿En qué punto exacto del pipeline CI/CD debe ubicarse `trivy image --severity HIGH,CRITICAL --exit-code 1` y por qué `gcr.io/distroless/java21-debian12` suele reportar menos CVEs altas que `eclipse-temurin:21-jre`?

**Respuesta esperada:** Debe ubicarse inmediatamente después de `docker build` y **antes** de `docker push`, para rechazar la imagen antes de perder tiempo subiéndola o exponerla en el registro. `distroless/java21-debian12` reporta menos CVEs porque elimina el gestor de paquetes, la shell y decenas de utilidades del sistema operativo que sí están presentes en la imagen base completa.

</details>

