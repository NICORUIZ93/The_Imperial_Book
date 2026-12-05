# Módulo 3: Redes internas, endurecimiento de contenedores y BuildKit

> Aísla contenedores por segmento de red, ejecuta procesos sin privilegios de `root` ni capacidades peligrosas, y aprovecha BuildKit para caché persistente de paquetes y secretos sin dejar huella en ninguna capa.

## Aprende construyendo

### Tema 1: Redes Docker, DNS embebido y aislamiento backend-frontend · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir la red `bridge` por defecto (sin DNS automático por nombre) de una red bridge definida por el usuario;
- aislar la base de datos en una red `internal: true` sin salida a internet;
- diagnosticar conectividad y puertos expuestos entre contenedores con `docker network inspect`.

> **Problema real:** publicas el puerto `5432` de PostgreSQL con `ports: ["5432:5432"]` en `docker-compose.yml` "para probar rápido"; en producción ese servicio queda escuchando en `0.0.0.0:5432` directo hacia internet, exponiendo la base fuera del firewall de Docker.

> **Modelo mental:** cada red bridge creada por el usuario actúa como un switch virtual privado con servidor DNS integrado (`127.0.0.11`). Si el proxy web vive en `public_net` + `private_net`, y PostgreSQL vive solo en `private_net` con `internal: true`, el frontend ve al proxy, el proxy ve la base, y nadie desde fuera alcanza la base ni el puerto necesita exponerse al host.

#### Cómo funciona

```mermaid
flowchart LR
  Host["Host / Internet"] -->|"puerto 80:8080"| Proxy["API / Proxy (red_publica + red_datos)"]
  Proxy -->|"DNS interno: db:5432"| DB["PostgreSQL (solo red_datos, internal: true)"]
```

1. El tráfico externo entra desde el host o internet únicamente hacia el puerto publicado (`80:8080`) del servicio **API / Proxy**, que actúa como frontera al estar conectado tanto a `red_publica` como a `red_datos`.
2. Desde allí, el proxy consulta a **PostgreSQL** usando el DNS embebido (`db:5432`) a través de `red_datos`, donde la base de datos vive aislada.
3. Como `red_datos` declara `internal: true` (sin puerta de enlace exterior) y PostgreSQL omite `ports:`, la base nunca queda expuesta en `0.0.0.0:5432` ni tiene salida no autorizada a internet.

#### Glosario del tema
- **User-defined bridge:** red virtual creada explícitamente (`docker network create` o Compose) que habilita resolución DNS automática por nombre de servicio o alias.
- **Red `internal: true`:** red Docker sin puerta de enlace exterior, garantizando que bases de datos o colas internas no tengan tráfico entrante ni saliente hacia internet.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Declara dos redes separadas en `docker-compose.yml` eliminando `ports:` en la base de datos:

```yaml
services:
  api:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8080:80"
    networks:
      - borde
      - privada

  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: demo
    networks:
      - privada

networks:
  borde:
  privada:
    internal: true
```

> **Trampa común:** enlazar puertos en Docker sin prefijo de IP (`- "5432:5432"` en vez de `- "127.0.0.1:5432:5432"`). Docker inyecta reglas en `iptables` antes que muchos firewalls locales como `ufw`, exponiendo el puerto al exterior salvo que restringas la interfaz a `127.0.0.1`.

#### Ejercicio verificable 1
En Docker Compose, ¿qué propiedad bajo la definición de una red impide que los contenedores conectados únicamente a ella accedan o sean alcanzados desde redes externas o internet?

**Respuesta esperada:** internal: true|internal
</details>

### Tema 2: Seguridad en ejecución: `USER`, `cap_drop`, `read_only` y límites de recursos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar usuario no privilegiado (`USER nonroot`) dentro del `Dockerfile` y en tiempo de ejecución;
- eliminar todas las capacidades Linux del kernel (`--cap-drop=ALL`) y reactivar solo lo mínimo imprescindible;
- proteger el contenedor contra modificaciones en disco (`--read-only`) y bombas fork (`--pids-limit`).

> **Problema real:** un atacante explota una vulnerabilidad en un endpoint de subida de archivos dentro de un contenedor ejecutándose como `root` (`UID 0`); logra descargar binarios adicionales a `/usr/local/bin` y escribir un script persistente dentro del contenedor.

> **Modelo mental:** un contenedor no es una máquina virtual completa: comparte el kernel del host. Si corre como `root` con el sistema de archivos grabable y todas las capacidades Linux activas, cualquier vulnerabilidad en tu app corre con el máximo permiso posible dentro de ese espacio de nombres. Endurecerlo implica quitar escritura en rootfs (`read_only`), usar un `UID >= 1000` y quitar todas las capabilities (`cap_drop: ALL`).

#### Cómo funciona

```mermaid
flowchart LR
  Run["docker run endurecido"] --> Uid["--user 10001:10001 (sin root)"]
  Run --> Cap["--cap-drop=ALL + no-new-privileges"]
  Run --> RO["--read-only + tmpfs /tmp"]
  Run --> Lim["--memory=256m --cpus=1 --pids-limit=100"]
```

Un comando `docker run` endurecido aplica cuatro defensas simultáneas sobre el mismo kernel compartido del host. `--user 10001:10001` elimina la identidad `root`, mientras `--cap-drop=ALL` junto a `no-new-privileges` revocan capacidades del kernel e impiden escalaciones mediante binarios `setuid`. En paralelo, `--read-only` con `--tmpfs /tmp` inmoviliza el rootfs contra alteraciones en `/usr/local/bin` o `/etc`, y `--memory=256m --cpus=1 --pids-limit=100` imponen límites por *cgroups* que neutralizan fugas de RAM y bombas fork.

#### Glosario del tema
- **Linux Capabilities:** subdivisión granular de privilegios de `root` (ej. `NET_BIND_SERVICE` para abrir puertos < 1024) que conviene eliminar con `ALL` salvo necesidad demostrada.
- **`no-new-privileges`:** bandera de seguridad que impide a procesos hijos ganar privilegios adicionales mediante binarios `setuid` o capacidades de archivo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Ejecuta un contenedor endurecido verificando su UID, capacidades activas y sistema de archivos de solo lectura:

```bash
docker run --rm \
  --user 10001:10001 \
  --read-only \
  --tmpfs /tmp:rw,noexec,nosuid,size=64m \
  --cap-drop=ALL \
  --security-opt=no-new-privileges:true \
  --pids-limit=64 \
  --memory=128m \
  alpine:3.20 sh -c 'id && touch /etc/prueba 2>&1 || true'
```

> **Trampa común:** configurar `USER appuser` en el `Dockerfile` pero no otorgar propiedad previa de las carpetas de logs o caché, haciendo que el contenedor aborte al arrancar con `Permission denied`; cuando uses `--read-only`, monta únicamente los directorios temporales necesarios con `--tmpfs` (`noexec,nosuid`).

#### Ejercicio verificable 2
¿Qué par de banderas impiden en `docker run` que el proceso dentro del contenedor escriba en cualquier carpeta del rootfs de la imagen o retenga capacidades de `root`?

**Respuesta esperada:** --read-only y --cap-drop=ALL
</details>

### Tema 3: BuildKit avanzado: cache mounts, secretos en build y `.dockerignore` · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- acelerar builds de Node, Maven o Go montando caché persistente con `--mount=type=cache`;
- usar tokens privados de registro en el `Dockerfile` con `--mount=type=secret` sin filtrarlos al historial de capas;
- reducir el contexto enviado al daemon con un `.dockerignore` estricto.

> **Problema real:** pasas un token de npm privado con `ARG NPM_TOKEN` seguido de `RUN echo $NPM_TOKEN > ~/.npmrc && npm ci && rm ~/.npmrc`; aunque borres el archivo en una línea posterior o pongas `rm`, cualquier persona con la imagen ve el token en claro ejecutando `docker history --no-trunc`.

> **Modelo mental:** las capas de una imagen Docker son acumulativas e inmutables: borrar un archivo en un `RUN` posterior solo añade una máscara encima, jamás elimina los bytes de la capa anterior. Los montajes `--mount=type=secret` inyectan el archivo temporalmente en memoria solo durante ese `RUN` específico y desaparecen antes de hacer commit de la capa.

#### Cómo funciona

```mermaid
flowchart LR
  Host["Host .npmrc secreto"] -->|"--mount=type=secret,id=npmrc"| Build["RUN npm ci (BuildKit RAM temporal)"]
  Cache["BuildKit cache /root/.npm"] -->|"--mount=type=cache"| Build
  Build --> Img["Capa final: sin secreto en historia ni caché extra"]
```

1. Durante `RUN npm ci`, **BuildKit** inyecta el archivo `.npmrc` del host únicamente en memoria temporal mediante `--mount=type=secret,id=npmrc` y enlaza la caché persistente `/root/.npm` con `--mount=type=cache`.
2. Al concluir la instalación, ambos montajes se desmontan automáticamente antes de confirmar la nueva capa de la imagen.
3. La capa resultante instala dependencias mucho más rápido sin engordar con cachés redundantes y evita el fallo clásico de filtrar credenciales privadas en `docker history --no-trunc` incluso tras ejecutar `rm`.

#### Glosario del tema
- **BuildKit secret mount:** montaje efímero (`--mount=type=secret`) disponible únicamente durante la ejecución de un paso `RUN`, sin persistirse en las capas resultantes ni en `docker history`.
- **Contexto de build:** conjunto completo de archivos que el CLI de Docker comprime y envía al daemon antes de leer la línea 1 del `Dockerfile`, filtrado por `.dockerignore`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Escribe un `Dockerfile` que usa caché persistente de dependencias y secreto efímero en `RUN`:

```dockerfile
# syntax=docker/dockerfile:1.7
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    --mount=type=secret,id=npmrc,target=/root/.npmrc \
    npm ci --omit=dev
```

Construye pasando el secreto desde host:

```bash
DOCKER_BUILDKIT=1 docker build --secret id=npmrc,src=.npmrc -t mi-app:secure .
```

> **Trampa común:** olvidar añadir `.git`, `node_modules`, `.env` y `dist/` a `.dockerignore`. Sin `.dockerignore`, un simple `COPY . .` invalida la caché ante cambios irrelevantes de docs y puede empaquetar `.env` locales dentro de la imagen final.

#### Ejercicio verificable 3
¿Qué mecanismo de BuildKit permite usar una llave SSH o un token `.npmrc` privado durante `npm ci` o `pip install` dentro de un `Dockerfile` sin que el secreto quede guardado en ninguna capa ni en `docker history`?

**Respuesta esperada:** --mount=type=secret
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Audita y reconstruye el empaquetado de una API propia:
- Divide la red de Compose en `frontend` y `backend` (`internal: true`) sin publicar puertos de base de datos al exterior;
- Configura el contenedor con `--user`, `--read-only`, `--cap-drop=ALL`, `no-new-privileges` y `--pids-limit`;
- Valida con `docker history` que no existen secretos ni herramientas de compilación en la imagen final.
