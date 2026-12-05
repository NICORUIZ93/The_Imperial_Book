# Módulo 2: Fundamentos de Docker y contenedores

## Aprende construyendo

### Tema 1: Virtualización vs contenedores · Básico · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Distinguir la arquitectura de aislamiento de procesos por kernel compartido (contenedores) frente a la virtualización por hipervisor (máquinas virtuales).
- Comprobar experimentalmente que un contenedor Linux hereda el kernel del host mientras aísla su espacio de usuario y árbol de procesos.

> **Problema real:** Un equipo intenta ejecutar contenedores Linux compilados para `x86_64` o que requieren un módulo de kernel específico dentro de una máquina Windows/macOS antigua o con otra versión de kernel, sorprendiéndose cuando `uname -r` revela que el kernel no pertenece a la imagen Ubuntu del `FROM`.

> **Modelo mental:** Una máquina virtual virtualiza hardware completo y arranca su propio sistema operativo con su propio kernel; un contenedor es simplemente un proceso (o grupo de procesos) normal en el kernel Linux del host, aislado mediante *namespaces* (qué ve: PID, red, archivos) y limitado mediante *cgroups* (cuánta CPU/RAM consume).

#### Glosario del tema
- **Hipervisor:** Capa de software o hardware que emula recursos físicos para ejecutar múltiples kernels de sistemas operativos independientes en una sola máquina.
- **Namespace (Linux):** Mecanismo del kernel que aísla vistas de recursos globales (PID, red, montajes, usuarios) para que un proceso crea tener su propio entorno.
- **Control Group (`cgroup`):** Mecanismo del kernel que contabiliza y limita el consumo físico de CPU, memoria y E/S de un grupo de procesos.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph VM["VIRTUALIZACIÓN TRADICIONAL — 3 SO completos, más pesado"]
        direction TB
        VA["App A — SO A"]
        VB["App B — SO B"]
        VC["App C — SO C"]
        VH["Hipervisor"]
        VHW["Hardware físico"]
        VA --> VH
        VB --> VH
        VC --> VH
        VH --> VHW
    end
    subgraph CT["CONTENEDORES — 1 kernel compartido, más ligero"]
        direction TB
        CA["App A"]
        CB["App B"]
        CC["App C"]
        CE["Docker Engine"]
        CK["Kernel del host (Linux)"]
        CHW["Hardware físico"]
        CA --> CE
        CB --> CE
        CC --> CE
        CE --> CK
        CK --> CHW
    end
```

Bajo virtualización tradicional, un **hipervisor** emula hardware físico para que cada aplicación arranque su propio sistema operativo completo con kernel independiente, multiplicando el consumo de RAM y el tiempo de inicio. Con contenedores, **Docker Engine** ejecuta `App A`, `App B` y `App C` como procesos nativos sobre el mismo **kernel Linux del host**, aislándolos con *namespaces* (PID, red, montajes) y acotándolos con *cgroups*. El resultado es un arranque casi instantáneo y mayor densidad de servicios, reservando las VMs para cuando necesitas aislar kernels distintos.

#### REGLA PRÁCTICA
Usa contenedores cuando varias apps pueden compartir el mismo kernel Linux del host; usa una VM completa cuando necesitas aislar sistemas operativos distintos entre sí o del host, no solo procesos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-contenedores && cd ejemplo-contenedores
uname -r
docker run --rm ubuntu:24.04 uname -r
docker run --rm ubuntu:24.04 sh -c '. /etc/os-release; echo "$PRETTY_NAME"'
docker run --rm ubuntu:24.04 ps -e
```

> **Trampa común:** Pensar que ejecutar `FROM ubuntu:24.04` en un contenedor otorga un kernel Ubuntu independiente o un aislamiento de seguridad equivalente al de una VM; una vulnerabilidad en el kernel del host afecta potencialmente a todos los contenedores que lo comparten.

#### Ejercicio verificable 1
Al ejecutar `uname -r` en el host Linux y luego `docker run --rm ubuntu:24.04 uname -r`, ¿por qué ambos comandos imprimen exactamente la misma versión de kernel aunque `PRETTY_NAME` diga Ubuntu 24.04 y `ps -e` muestre solo los procesos del contenedor?

**Respuesta esperada:** Porque el contenedor comparte el mismo kernel Linux del host (`uname -r`), pero corre dentro de un *mount namespace* con el sistema de archivos de Ubuntu 24.04 y un *PID namespace* aislado donde solo ve sus propios procesos.

</details>

### Tema 2: Imágenes y capas · Básico · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Construir una imagen OCI personalizada desde un `Dockerfile` entendiendo cómo cada instrucción genera capas inmutables.
- Inspeccionar la composición e historial de capas de una imagen usando `docker history`.

> **Problema real:** Un desarrollador ejecuta `apt-get install` y luego borra archivos pesados de caché en una instrucción `RUN` separada esperando reducir la imagen, pero el tamaño final sigue siendo enorme porque la capa anterior ya quedó sellada e inmutable con esos archivos dentro.

> **Modelo mental:** Una imagen Docker es una pila de capas de solo lectura (*UnionFS / OverlayFS*). Cada instrucción `FROM`, `RUN` o `COPY` crea una capa nueva encima de la anterior; cuando ejecutas un contenedor, Docker simplemente monta una delgada capa efímera de lectura/escritura sobre esa pila inmutable.

#### Glosario del tema
- **Capa (*layer*):** Diferencia de sistema de archivos de solo lectura generada por una instrucción del `Dockerfile`, identificada por un digest criptográfico y reutilizable entre imágenes.
- **`Dockerfile`:** Receta declarativa paso a paso que describe la base, dependencias, archivos copiados y comando inicial para construir una imagen.
- **Capa escribible del contenedor:** Capa temporal superior montada con *copy-on-write* mientras el contenedor corre; se pierde al eliminarlo salvo que uses volúmenes.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    D1["FROM node:20"] --> L1["Capa 1: node:20 base"]
    D2["RUN npm install"] --> L2["Capa 2: dependencias"]
    D3["COPY . ."] --> L3["Capa 3: código app"]
    D4["CMD node app.js"]
    L1 --> L2 --> L3 --> IMG["Imagen (capas apiladas)"]
    IMG -->|"docker run"| CNT["Contenedor (instancia en ejecución,\ncon su propio estado)"]
```

1. Cada instrucción del `Dockerfile` que altera archivos (`FROM node:20`, `RUN npm install`, `COPY . .`) produce una capa inmutable de solo lectura en **OverlayFS**, mientras `CMD node app.js` añade metadatos de arranque.
2. Docker apila estas diferencias criptográficas para formar la **imagen** final, que puedes auditar paso a paso con `docker history`.
3. Al ejecutar `docker run`, el motor monta una fina capa escribible (*copy-on-write*) sobre la pila inmutable para instanciar el contenedor, garantizando builds reproducibles y compartición eficiente de disco entre instancias.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p ejemplo-imagen/src && cd ejemplo-imagen
printf '#!/bin/sh\necho "Hola desde la imagen ejemplo-imagen:1.0"\n' > src/saludo.sh
```

Crea el archivo `Dockerfile`:

```dockerfile
FROM ubuntu:24.04
WORKDIR /app
COPY src/saludo.sh .
CMD ["sh", "saludo.sh"]
```

```bash
docker build -t ejemplo-imagen:1.0 .
docker run --rm ejemplo-imagen:1.0
docker history ejemplo-imagen:1.0
```

> **Trampa común:** Guardar cambios manuales dentro de un contenedor en ejecución (`docker exec ... apt install`) o escribir secretos en un `COPY` y borrarlos en un `RUN rm` posterior; la capa previa conserva el archivo intacto en `docker history` y cualquier usuario puede extraerlo.

#### Ejercicio verificable 2
En el `Dockerfile` de este tema, ¿cuántas capas de datos adicionales añades sobre `ubuntu:24.04` con `WORKDIR /app`, `COPY src/saludo.sh .` y `CMD ["sh", "saludo.sh"]`, y qué comando te permite comprobar los metadatos de cada paso?

**Respuesta esperada:** `COPY src/saludo.sh .` añade la capa con el archivo copiado y `WORKDIR`/`CMD` registran metadatos de configuración en la imagen (visibles como pasos con tamaño `0B`); puedes verificar cada capa y metadato ejecutando `docker history ejemplo-imagen:1.0`.

</details>

### Tema 3: Registros de contenedores (Docker Hub) · Básico · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Etiquetar imágenes locales con convenciones explícitas de usuario, repositorio y versión (`docker tag`) evitando depender de `:latest`.
- Inspeccionar el *digest* inmutable (`RepoDigests`) de una imagen descargada desde Docker Hub para garantizar reproducibilidad.

> **Problema real:** Un Deployment en Kubernetes usa `mi-app:latest`; al escalar un nodo nuevo semanas después, descarga una nueva imagen bajo la misma etiqueta `:latest` que incluye cambios incompatibles, dejando dos versiones distintas corriendo simultáneamente en producción.

> **Modelo mental:** Una etiqueta (*tag*) como `:latest` o `:1.0` es solo un puntero mutable hacia un manifiesto en el registry; lo único verdaderamente inmutable e identificable de forma criptográfica es el **digest SHA-256** (`RepoDigests`) de la imagen.

#### Glosario del tema
- **Tag:** Alias legible y mutable asignado a una imagen en un registry (ejemplo: `1.0`, `24.04`, `latest`).
- **Digest (`sha256:...`):** Identificador criptográfico inmutable calculado sobre el manifiesto de la imagen; garantiza que descargas exactamente los mismos bits.
- **Registry:** Servicio remoto (Docker Hub, ECR, Harbor) que almacena y distribuye repositorios de imágenes OCI mediante API HTTP.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["Tu máquina\n(construyes)"] -->|"docker push"| B["Docker Hub\nfloci/floci:latest"]
    B -->|"docker pull"| C["Tu máquina\n(descargas)"]
```

1. Construyes una imagen en tu máquina local, le asignas una referencia explícita con `docker tag` y la subes al registro remoto (como **Docker Hub**) mediante `docker push`.
2. El registry almacena sus capas y calcula un manifiesto identificado por un **digest SHA-256** inmutable (`RepoDigests`), aunque el puntero de etiqueta (`:latest` o `:1.0`) sea mutable.
3. Cuando cualquier servidor ejecuta `docker pull`, descarga solo las capas faltantes; fijar versiones explícitas o digests evita que distintos nodos ejecuten código diferente bajo el mismo tag `:latest`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-registry && cd ejemplo-registry
docker pull ubuntu:24.04
docker image inspect ubuntu:24.04 --format '{{index .RepoDigests 0}}'
docker tag ubuntu:24.04 miusuario/base-rutaflow:1.0
docker images miusuario/base-rutaflow
```

> **Trampa común:** Etiquetar y desplegar en producción usando `:latest` o reutilizar el mismo tag (`:v1.0`) tras recompilar la imagen; los nodos con caché local no volverán a descargar la nueva versión y los logs no distinguirán qué artefacto está corriendo realmente.

#### Ejercicio verificable 3
Al ejecutar `docker image inspect ubuntu:24.04 --format '{{index .RepoDigests 0}}'` y luego `docker tag ubuntu:24.04 miusuario/base-rutaflow:1.0`, ¿ocupas el doble de espacio en disco o qué ocurre internamente?

**Respuesta esperada:** No ocupas el doble de espacio: `docker tag` solo crea una nueva referencia apuntando al mismo ID y capas ya almacenadas en disco; `RepoDigests` muestra el identificador SHA-256 inmutable asociado al registry de origen.

</details>

### Tema 4: Comandos esenciales de Docker · Básico · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Controlar el ciclo de vida completo de un contenedor (`run`, `ps`, `logs`, `exec`, `stop`, `rm`).
- Inspeccionar procesos y salida estándar de contenedores en segundo plano (`-d`) sin perder visibilidad operativa.

> **Problema real:** Un servicio en contenedor falla silenciosamente en producción y un operador ejecuta `docker rm -f` de inmediato para recrearlo; al eliminar el contenedor sin capturar `docker logs` ni inspeccionar su código de salida (`docker ps -a`), destruye toda la evidencia del incidente.

> **Modelo mental:** Un contenedor existe como proceso vivo mientras su proceso principal (PID 1) siga corriendo. `docker logs` lee lo que el PID 1 envía a `stdout`/`stderr`; `docker exec` lanza un proceso secundario dentro de los mismos namespaces del contenedor para depurar sin reiniciar el servicio.

#### Glosario del tema
- **Modo detached (`-d`):** Ejecución del contenedor en segundo plano liberando la terminal mientras el PID 1 sigue activo.
- **`docker logs`:** Comando que consulta el driver de logging del motor para leer `stdout` y `stderr` emitidos por el contenedor.
- **`docker exec`:** Comando que ejecuta un proceso adicional dentro de los namespaces de un contenedor ya en ejecución.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    P["docker pull"] --> IMG["imagen en disco"]
    IMG --> R["docker run"]
    R --> C["contenedor corriendo"]
    C --> PS["docker ps\n(ver si corre)"]
    C --> LOGS["docker logs\n(ver su salida)"]
    C --> EXEC["docker exec\n(entrar dentro)"]
    C --> STOP["docker stop\n(apagarlo)"]
    STOP --> RM["docker rm\n(eliminarlo)"]
```

1. El ciclo arranca descargando la imagen al disco local con `docker pull` e instanciando su proceso principal (PID 1) mediante `docker run`.
2. Mientras corre, operas sobre él sin reiniciarlo: `docker ps` confirma su estado, `docker logs` lee `stdout`/`stderr` del PID 1 y `docker exec` abre procesos secundarios dentro de sus mismos *namespaces* para depurar.
3. Al finalizar, `docker stop` envía `SIGTERM` dejando el contenedor en estado `Exited` y `docker rm` libera su capa escribible y nombre, evitando borrar evidencia antes de revisar logs o fallar por nombres ocupados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-comandos && cd ejemplo-comandos
docker run -d --name rutaflow-demo ubuntu:24.04 sh -c 'echo "servicio iniciado"; sleep 300'
docker ps --filter name=rutaflow-demo
docker logs rutaflow-demo
docker exec rutaflow-demo cat /etc/os-release
docker stop rutaflow-demo
docker ps -a --filter name=rutaflow-demo
docker rm rutaflow-demo
```

> **Trampa común:** Ejecutar `docker rm <nombre>` sobre un contenedor aún en ejecución sin detenerlo primero, o bien lanzar `docker run -d` con un comando que termina de inmediato (como `echo hola` sin bucle/servidor): el contenedor pasa a `Exited (0)` en milisegundos y no aparece en `docker ps` sin `-a`.

#### Ejercicio verificable 4
Tras ejecutar `docker stop rutaflow-demo`, ¿por qué `docker ps` deja de mostrar el contenedor pero `docker ps -a --filter name=rutaflow-demo` todavía lo lista y no permite reutilizar el nombre `rutaflow-demo` hasta ejecutar `docker rm`?

**Respuesta esperada:** Porque `docker stop` envía `SIGTERM` para detener el proceso manteniendo el contenedor detenido (estado `Exited`) y su capa escribible/nombre reservados en disco; solo `docker rm` (o usar `--rm` al crearlo) libera el contenedor y su nombre.

</details>

### Tema 5: Docker Compose — servicios, redes y volúmenes · Básico · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Orquestar múltiples servicios con dependencias de finalización (`service_completed_successfully`) en `compose.yaml`.
- Comprobar el ciclo de persistencia de un volumen nombrado frente a `docker compose down` y `docker compose down -v`.

> **Problema real:** En un entorno de desarrollo con base de datos en Compose, alguien ejecuta `docker compose down -v` para "reiniciar todo limpio" sin notar la bandera `-v`, borrando el volumen nombrado con todos los datos y migraciones cargadas durante días.

> **Modelo mental:** Docker Compose separa el ciclo de vida del cómputo (contenedores y redes efímeras que se recrean con `up`/`down`) del ciclo de vida del estado (volúmenes nombrados declarados en `volumes:`, que sobreviven a `down` y solo se destruyen explícitamente con `-v`).

#### Glosario del tema
- **`condition: service_completed_successfully`:** Condición de `depends_on` ideal para contenedores tipo tarea (migraciones, semillas) que deben terminar con código `0` antes de arrancar los servicios consumidores.
- **Volumen nombrado (`volumes:`):** Almacenamiento persistente administrado por Docker cuyo contenido sobrevive al borrado de contenedores y a `docker compose down`.
- **`docker compose down -v`:** Comando destructivo que además de detener y eliminar contenedores y redes del stack, elimina los volúmenes nombrados declarados en el archivo Compose.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph YML["docker-compose.yml"]
        Y1["services:"]
        Y2["floci:"]
        Y3["image: floci/floci:latest"]
        Y4["ports: 4566 to 4566"]
        Y5["persistent volume: ./data to /state"]
    end
    YML -->|"docker compose up"| NET["Red compartida compose_default"]
    NET --> CNT["Contenedor: floci\nPuerto 4566 expuesto\nVolumen ./data ↔ /state"]
```

1. Partiendo de un manifiesto declarativo `docker-compose.yml` (con imagen `floci/floci:latest`, mapeo de puerto `4566:4566` y montaje `./data` en `/state`), `docker compose up` coordina toda la topología en un solo paso.
2. Compose crea primero la red compartida `compose_default` para la comunicación entre servicios y después arranca el contenedor enlazando puertos y almacenamiento.
3. El servicio queda accesible en el puerto `4566` con estado persistente desacoplado del contenedor, evitando perder datos tras `docker compose down` salvo que invoques explícitamente `down -v`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```yaml
services:
  escritor:
    image: ubuntu:24.04
    command: sh -c 'date -u +%FT%TZ >> /datos/registro.txt && echo "escribí una línea"'
    volumes:
      - datos-entregas:/datos
  lector:
    image: ubuntu:24.04
    command: sh -c 'wc -l < /datos/registro.txt'
    volumes:
      - datos-entregas:/datos
    depends_on:
      escritor:
        condition: service_completed_successfully

volumes:
  datos-entregas:
```

```bash
docker compose run --rm lector
docker compose run --rm lector
docker compose down
docker compose run --rm lector
docker compose down -v
docker compose run --rm lector
```

> **Trampa común:** Olvidar el sufijo `-v` cuando realmente quieres resetear el estado de inicialización de una base de datos (por ejemplo tras cambiar `POSTGRES_PASSWORD` en `compose.yaml`), o usarlo por costumbre en comandos rutinarios destruyendo datos persistentes.

#### Ejercicio verificable 5
En el último bloque de comandos ejecutas `docker compose run --rm lector` dos veces, luego `docker compose down` y otra vez `lector`, y finalmente `docker compose down -v` seguido de `lector`. ¿Qué cambia en la salida de `wc -l < /datos/registro.txt` después de `down` frente a después de `down -v`?

**Respuesta esperada:** Tras `docker compose down`, el volumen `datos-entregas` se conserva, por lo que `escritor` añade una nueva línea y el conteo sigue incrementándose (3 líneas). Tras `docker compose down -v`, el volumen se elimina y se crea uno vacío nuevo, reiniciando el conteo a 1 línea.

</details>

#### Laboratorio 1.1 — Comandos esenciales con una imagen de prueba

Ejecuta un contenedor efímero, inspecciona sus procesos y logs, y comprueba que `--rm` lo limpia al salir:

```bash
docker pull alpine:3.21
docker run --rm --name prueba-env -e APP_ENV=local alpine:3.21 sh -c 'echo "Entorno=$APP_ENV"; uname -a'
docker ps -a --filter "name=prueba-env"
docker images alpine:3.21
```

#### Laboratorio 1.2 — Instalar `floci-cli` y levantar Floci

Instala la CLI local (o verifica el servicio mediante Docker Compose en el laboratorio 1.3) y comprueba la respuesta de salud en el puerto `4566`:

```bash
docker run -d --name floci-local -p 4566:4566 floci/floci:2.2.0
curl -fsS http://localhost:4566/_floci/health || docker logs --tail 20 floci-local
docker stop floci-local && docker rm floci-local
```

#### Laboratorio 1.3 — Probar la AWS CLI contra Floci

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```yaml
services:
  aws-local:
    image: floci/floci:2.2.0@sha256:e97cd0c1dc2aa14e7697fb5ef5018404c4d6345169dbd276315f0bed2c7b0520
    container_name: floci-aws
    ports:
      - "${AWS_LOCAL_PORT:-4566}:4566"
```

```bash
docker compose up -d aws-local
# equivalente manual a `eval $(floci env)`:
export AWS_ENDPOINT_URL=http://localhost:4566
export AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test AWS_DEFAULT_REGION=us-east-1
```

</details>

#### Laboratorio 1.4 — Usar StackPort y Floci UI

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
docker compose up -d aws-local stackport
```

```bash
git clone https://github.com/floci-io/floci-ui.git
cd floci-ui
docker compose up -d
docker compose ps
```

```bash
aws --endpoint-url=http://localhost:4566 s3 mb s3://mi-primer-bucket-visual
```

</details>
